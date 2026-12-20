import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react'
import type { GameFilter, NFLScoreboardData, NFLEvent, NFLDrivePlay } from '../types/nfl'
import { WeekSelector } from './WeekSelector'
import {
  isRedZoneSituation,
  isHalftimeSituation,
  getWeekLabel,
  getNextWeek,
  getPrevWeek,
  sanitizePatriotsInEvent,
  reconcileScoreboardData,
  isGameFinished,
} from '../utils/nflHelpers'
import { sortLiveEventsByCompetitiveness } from '../utils/winProbability'
import { fetchNFLScoreboard, fetchEventDrivePlays, type ScoreboardQueryParams } from '../services/espnApi'
import { HeroMatchup } from './HeroMatchup'
import { GameCard } from './GameCard'
import { SlateBriefing } from './SlateBriefing'
import {
  RefreshCw,
  Search,
  AlertTriangle,
  WifiOff,
  X,
  Flame,
  Pause,
  Volume2,
  VolumeX,
  Keyboard,
  Compass,
  Server,
  Database,
  Mic,
  Sparkles,
} from 'lucide-react'
import { playRedZoneSound, playScoreChime, playTactileClick } from '../utils/audioFeedback'
import { getBestMatchupByPowerRanking } from '../utils/powerRankings'

const KeyboardShortcutsModal = React.lazy(() =>
  import('./KeyboardShortcutsModal').then((m) => ({ default: m.KeyboardShortcutsModal }))
)
const DataSourcesModal = React.lazy(() =>
  import('./DataSourcesModal').then((m) => ({ default: m.DataSourcesModal }))
)

interface AutoSyncTickerProps {
  liveCount: number
  isRefreshing: boolean
  onRefreshTrigger: () => void
}

const AutoSyncTicker: React.FC<AutoSyncTickerProps> = React.memo(({
  liveCount,
  isRefreshing,
  onRefreshTrigger,
}) => {
  const [countdown, setCountdown] = useState<number>(10)
  const [prevIsRefreshing, setPrevIsRefreshing] = useState<boolean>(isRefreshing)
  const triggerRef = useRef(onRefreshTrigger)

  if (isRefreshing !== prevIsRefreshing) {
    setPrevIsRefreshing(isRefreshing)
    if (isRefreshing) {
      setCountdown(10)
    }
  }

  useEffect(() => {
    triggerRef.current = onRefreshTrigger
  }, [onRefreshTrigger])

  useEffect(() => {
    const interval = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          triggerRef.current()
          return 10
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(interval)
  }, [])

  return (
    <div
      className="hidden xl:flex h-9 items-center gap-2 rounded-lg bg-[#111927] border border-white/[0.08] px-3 text-xs select-none"
      aria-hidden="true"
    >
      <div className="relative flex h-2 w-2 items-center justify-center">
        {liveCount > 0 && (
          <span className="absolute h-full w-full rounded-full bg-rose-500 opacity-75 animate-ping" />
        )}
        <span
          className={`h-2 w-2 rounded-full ${
            liveCount > 0 ? 'bg-rose-500' : 'bg-emerald-500'
          }`}
        />
      </div>
      <span className="text-slate-300 font-mono text-xs tabular-nums">
        Sync in <strong className="text-white">{countdown}s</strong>
      </span>
    </div>
  )
})

export const Dashboard: React.FC = () => {
  const [data, setData] = useState<NFLScoreboardData | null>(null)
  const [isLoading, setIsLoading] = useState<boolean>(true)
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false)
  const [error, setError] = useState<string | null>(null)
  const [filter, setFilter] = useState<GameFilter>('all')
  const [searchQuery, setSearchQuery] = useState<string>('')
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date())
  const [selectedHeroId, setSelectedHeroId] = useState<string | null>(() => {
    try {
      return localStorage.getItem('nfl_spotlighted_game_id')
    } catch {
      return null
    }
  })
  const [autoRedZoneSpotlight, setAutoRedZoneSpotlight] = useState<boolean>(true)
  const [isOnline, setIsOnline] = useState<boolean>(typeof navigator !== 'undefined' ? navigator.onLine : true)
  const [globalExpandedTab, setGlobalExpandedTab] = useState<'radar' | 'broadcast' | 'scorigami' | null>(null)
  const [drivePlaysMap, setDrivePlaysMap] = useState<Record<string, NFLDrivePlay[]>>({})

  // Helper to persist user spotlight selection across browser refresh
  const handleSetSpotlight = useCallback((id: string | null) => {
    setSelectedHeroId(id)
    try {
      if (id) {
        localStorage.setItem('nfl_spotlighted_game_id', id)
      } else {
        localStorage.removeItem('nfl_spotlighted_game_id')
      }
    } catch {
      // ignore storage errors
    }
  }, [])

  // NFL Season & Week Navigation States (Regular Season W1-18 & Postseason/Playoffs)
  const [selectedSeasonType, setSelectedSeasonType] = useState<number>(2)
  const [selectedWeek, setSelectedWeek] = useState<number>(4)
  const [liveSeasonType, setLiveSeasonType] = useState<number>(2)
  const [liveWeek, setLiveWeek] = useState<number>(4)
  const [hasUserSelectedWeek, setHasUserSelectedWeek] = useState<boolean>(false)

  // 2026 Premier Accessibility & Audio States
  const [isMuted, setIsMuted] = useState<boolean>(() => {
    try {
      return localStorage.getItem('nfl_muted') === 'true'
    } catch {
      return false
    }
  })
  const [isShortcutsOpen, setIsShortcutsOpen] = useState<boolean>(false)
  const [srAnnouncement, setSrAnnouncement] = useState<string>('')

  const prevRedZoneSetRef = useRef<Set<string>>(new Set())
  const prevScoresMapRef = useRef<Map<string, string>>(new Map())
  const searchInputRef = useRef<HTMLInputElement>(null)

  const abortControllerRef = useRef<AbortController | null>(null)
  const latestDriveFetchIdRef = useRef<Record<string, number>>({})
  // Always-current reference to loadData so event listeners never capture stale closures
  const loadDataRef = useRef<((isManual?: boolean) => void) | null>(null)

  // Network online/offline listener — uses loadDataRef to always call latest version
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true)
      loadDataRef.current?.(true)
    }
    const handleOffline = () => {
      setIsOnline(false)
    }

    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)
    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, []) // stable — no deps needed thanks to loadDataRef

  // Fetch function with AbortController and resilience
  // Active redundant live source status
  const [activeSource, setActiveSource] = useState<{
    id: string
    name: string
    responseTimeMs: number
    isCached: boolean
    cachedTimestamp?: string
  }>({
    id: 'espn-cdn-fastly',
    name: 'ESPN Core CDN (Fastly Edge)',
    responseTimeMs: 0,
    isCached: false,
  })
  const [isSourcesModalOpen, setIsSourcesModalOpen] = useState<boolean>(false)

  // Fetch function with AbortController and multi-source real NFL redundancy
  const loadData = useCallback(async (isManual = false, overrideSeasonType?: number, overrideWeek?: number) => {
    if (!navigator.onLine) {
      setIsOnline(false)
    }

    if (isManual) setIsRefreshing(true)
    setError(null)

    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
    }
    const controller = new AbortController()
    abortControllerRef.current = controller

    const targetSeasonType = overrideSeasonType ?? selectedSeasonType
    const targetWeek = overrideWeek ?? selectedWeek
    const isTargetingLive = !overrideSeasonType ? !hasUserSelectedWeek : (targetSeasonType === liveSeasonType && targetWeek === liveWeek)

    try {
      const params: ScoreboardQueryParams | undefined = !isTargetingLive
        ? { seasonType: targetSeasonType, week: targetWeek }
        : undefined

      const result = await fetchNFLScoreboard(params, controller.signal)
      const scoreboard = result.data
      setData((prevData) => reconcileScoreboardData(prevData, scoreboard, { force: isManual }))
      setActiveSource({
        id: result.sourceId,
        name: result.sourceName,
        responseTimeMs: result.responseTimeMs,
        isCached: result.isCached,
        cachedTimestamp: result.cachedTimestamp,
      })

      // If user hasn't explicitly chosen a different week, sync to current live week
      if (scoreboard.week?.number && isTargetingLive) {
        setLiveWeek(scoreboard.week.number)
        setSelectedWeek(scoreboard.week.number)
      }
      if (scoreboard.season?.type && isTargetingLive) {
        setLiveSeasonType(scoreboard.season.type)
        setSelectedSeasonType(scoreboard.season.type)
      }

      setLastUpdated(new Date())
    } catch (err: unknown) {
      const isAbort = err instanceof Error && err.name === 'AbortError'
      if (!isAbort) {
        const errorMsg =
          err instanceof Error
            ? err.message
            : 'Unable to connect to live NFL scoreboard across redundant endpoints. Check your internet connection.'
        console.error('Data redundancy failover exhausted:', err)
        setError(errorMsg)
      }
    } finally {
      setIsLoading(false)
      setIsRefreshing(false)
    }
  }, [selectedSeasonType, selectedWeek, hasUserSelectedWeek, liveSeasonType, liveWeek])

  const handleSelectWeek = useCallback(
    (seasonType: number, weekNumber: number) => {
      const isLive = seasonType === liveSeasonType && weekNumber === liveWeek
      setHasUserSelectedWeek(!isLive)
      setSelectedSeasonType(seasonType)
      setSelectedWeek(weekNumber)
      handleSetSpotlight(null)
      setIsLoading(true)
      playTactileClick(isMuted)
      setSrAnnouncement(`Navigated to ${getWeekLabel(seasonType, weekNumber)}`)
      loadData(true, seasonType, weekNumber)
    },
    [liveSeasonType, liveWeek, isMuted, loadData, handleSetSpotlight]
  )

  const handleCardSpotlight = useCallback(
    (id?: string) => {
      if (!id) return
      setSelectedHeroId((prev) => {
        const next = prev === id ? null : id
        handleSetSpotlight(next)
        return next
      })
      setAutoRedZoneSpotlight(false)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    },
    [handleSetSpotlight]
  )

  // Brand home action: returns to the top of the page and refreshes the live scoreboard.
  // Shares the refresh guard with the manual Refresh button so the two never stack requests.
  const handleBrandHome = useCallback(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' })
    playTactileClick(isMuted)
    if (isRefreshing) {
      setSrAnnouncement('Returned to top. Scoreboard refresh already in progress.')
      return
    }
    setSrAnnouncement('Returned to top. Refreshing live scoreboard.')
    loadData(true)
  }, [isMuted, isRefreshing, loadData])

  const handleToggleRadar = useCallback(() => {
    setGlobalExpandedTab((prev) => (prev === 'radar' ? null : 'radar'))
  }, [])

  // Keep loadDataRef in sync with the latest loadData so stable event listeners always call the current version
  useEffect(() => {
    loadDataRef.current = loadData
  })

  // Memoized auto-refresh handler preventing ticker memo invalidation
  const handleAutoRefresh = useCallback(() => {
    loadDataRef.current?.(false)
  }, [])

  // Polling setup with Page Visibility awareness (battery & network preservation)
  // Uses loadDataRef so intervals and event listeners remain stable without thrashing
  useEffect(() => {
    queueMicrotask(() => {
      loadDataRef.current?.()
    })

    let pollInterval: ReturnType<typeof setInterval> | null = null

    const startTimers = () => {
      if (pollInterval) clearInterval(pollInterval)
      pollInterval = setInterval(() => {
        loadDataRef.current?.()
      }, 10000)
    }

    const stopTimers = () => {
      if (pollInterval) clearInterval(pollInterval)
      pollInterval = null
    }

    startTimers()

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        loadDataRef.current?.(true)
        startTimers()
      } else {
        stopTimers()
      }
    }

    document.addEventListener('visibilitychange', handleVisibilityChange)

    return () => {
      stopTimers()
      document.removeEventListener('visibilitychange', handleVisibilityChange)
      if (abortControllerRef.current) {
        abortControllerRef.current.abort()
      }
    }
  }, [])

  const events = useMemo(() => {
    const rawEvents = (data?.events || []).map(sanitizePatriotsInEvent)
    // Live games rank by competitiveness (blowouts sink); finished last; feed order otherwise preserved
    return sortLiveEventsByCompetitiveness(rawEvents)
  }, [data])

  // Sanitized filtered and searched events (memoized against events, filter, and searchQuery)
  const filteredEvents = useMemo(() => {
    const cleanQuery = searchQuery.trim().toLowerCase()

    return events.filter((ev) => {
      const comp = ev.competitions?.[0]
      const state = ev.status?.type?.state || comp?.status?.type?.state || 'pre'
      const isFinished = isGameFinished(ev)

      if (filter === 'live' && (state !== 'in' || isFinished)) return false
      if (filter === 'redzone') {
        const isRz = isRedZoneSituation(comp?.situation, ev.status || comp?.status, comp?.competitors || [])
        if (!isRz || isFinished) return false
      }
      if (filter === 'halftime') {
        const isHalf = isHalftimeSituation(ev.status || comp?.status, comp?.situation)
        if (!isHalf || isFinished) return false
      }
      if (filter === 'upcoming' && (state !== 'pre' || isFinished)) return false
      if (filter === 'final' && !isFinished) return false

      if (cleanQuery) {
        const home = comp?.competitors?.find((c) => c.homeAway === 'home')
        const away = comp?.competitors?.find((c) => c.homeAway === 'away')
        const matchesName = (ev.name || '').toLowerCase().includes(cleanQuery)
        const matchesShort = (ev.shortName || '').toLowerCase().includes(cleanQuery)
        const matchesHome =
          (home?.team?.displayName || '').toLowerCase().includes(cleanQuery) ||
          (home?.team?.name || '').toLowerCase().includes(cleanQuery) ||
          (home?.team?.abbreviation || '').toLowerCase().includes(cleanQuery) ||
          ((home?.team?.abbreviation === 'FNE' || home?.team?.abbreviation === 'NE') && (cleanQuery.includes('pat') || cleanQuery.includes('fuck') || cleanQuery === 'ne' || cleanQuery === 'fne'))
        const matchesAway =
          (away?.team?.displayName || '').toLowerCase().includes(cleanQuery) ||
          (away?.team?.name || '').toLowerCase().includes(cleanQuery) ||
          (away?.team?.abbreviation || '').toLowerCase().includes(cleanQuery) ||
          ((away?.team?.abbreviation === 'FNE' || away?.team?.abbreviation === 'NE') && (cleanQuery.includes('pat') || cleanQuery.includes('fuck') || cleanQuery === 'ne' || cleanQuery === 'fne'))

        if (!matchesName && !matchesShort && !matchesHome && !matchesAway) {
          return false
        }
      }

      return true
    })
  }, [events, filter, searchQuery])

  // Identify all active Red Zone games
  const redZoneThreats = useMemo(() => {
    return events.filter((e) => {
      const comp = e.competitions?.[0]
      return isRedZoneSituation(comp?.situation, e.status || comp?.status, comp?.competitors || [])
    })
  }, [events])

  // Identify matchups for the Hero Spotlight
  // If autoRedZoneSpotlight is active and multiple games are in the Red Zone, spotlight ALL of them simultaneously!
  // Priority order for Spotlighted Matchup:
  // 1. User pinned matchup (persisted in localStorage across browser refresh)
  // 2. NY Giants (NYG) if they are currently live and NOT at halftime
  // 3. Auto Red Zone threats (if autoRedZoneSpotlight is active and threats exist)
  // 4. Best matchup by power ranking (live active > live halftime > upcoming > final)
  const spotlightMatchups: NFLEvent[] = useMemo(() => {
    if (events.length === 0) return []

    // 1. User pinned matchup (persisted on browser refresh)
    if (selectedHeroId) {
      const found = events.find((e) => e.id === selectedHeroId)
      if (found) return [found]
    }

    // 2. Check if NYG is currently live and NOT at halftime
    const nygLiveGame = events.find((ev) => {
      const comp = ev.competitions?.[0]
      const competitors = comp?.competitors || []
      const isNyg = competitors.some((c) => c.team?.abbreviation?.toUpperCase() === 'NYG')
      if (!isNyg) return false
      const st = ev.status || comp?.status
      const state = st?.type?.state || 'pre'
      if (state !== 'in') return false
      return !isHalftimeSituation(st, comp?.situation)
    })
    if (nygLiveGame) {
      return [nygLiveGame]
    }

    // 3. If autoRedZoneSpotlight is active and there are red zone threats, spotlight them
    if (autoRedZoneSpotlight && redZoneThreats.length > 0) {
      return redZoneThreats
    }

    // 4. Best matchup by power ranking
    const bestByPower = getBestMatchupByPowerRanking(events)
    if (bestByPower) return [bestByPower]

    return [events[0]]
  }, [events, autoRedZoneSpotlight, redZoneThreats, selectedHeroId])

  const spotlightIds = useMemo(() => new Set(spotlightMatchups.map((m) => m.id)), [spotlightMatchups])

  // Primary hero matchup for keyboard shortcuts / single reference
  const heroMatchup = spotlightMatchups[0] || null

  // Track if current hero(es) are being spotlighted due to auto-redzone
  const isAutoSelectedRedZone = Boolean(autoRedZoneSpotlight && redZoneThreats.length > 0)

  // Fetch real-time play-by-play sequence for spotlighted game(s) from ESPN API
  const heroId = heroMatchup?.id
  const heroState = heroMatchup?.status?.type?.state || heroMatchup?.competitions?.[0]?.status?.type?.state
  const heroYardLine = heroMatchup?.competitions?.[0]?.situation?.yardLine
  const heroDown = heroMatchup?.competitions?.[0]?.situation?.down

  useEffect(() => {
    if (!heroId || heroState !== 'in') return

    let isMounted = true
    const abortCtrl = new AbortController()
    const reqId = (latestDriveFetchIdRef.current[heroId] || 0) + 1
    latestDriveFetchIdRef.current[heroId] = reqId

    fetchEventDrivePlays(heroId, abortCtrl.signal).then((plays) => {
      if (!isMounted || latestDriveFetchIdRef.current[heroId] !== reqId) return
      if (plays.length === 0) return

      setDrivePlaysMap((prev) => {
        const existing = prev[heroId] || []
        if (existing.length === 0) {
          return { ...prev, [heroId]: plays }
        }

        // Monotonic check: Never allow drive plays to go backwards to an earlier subset
        // If existing has 3 plays and incoming has only 2 plays matching the beginning of existing,
        // it's an outdated response from a stale CDN edge node — UNLESS a play was overturned on review!
        const isStaleSubset =
          plays.length < existing.length &&
          plays.every((p, idx) => existing[idx] && (existing[idx].id === p.id && existing[idx].text === p.text))

        if (isStaleSubset) {
          const isOverturn =
            existing.some((p) => /review|overturn|revers|penalt|nullif|cancel/i.test(p.text)) ||
            plays.some((p) => /review|overturn|revers|penalt|nullif|cancel/i.test(p.text))

          if (!isOverturn) {
            return prev
          }
        }

        return { ...prev, [heroId]: plays }
      })
    })

    return () => {
      isMounted = false
      abortCtrl.abort()
    }
  }, [heroId, heroState, heroYardLine, heroDown])

  // Decorate events with active drive plays map
  const decoratedSpotlightMatchups = useMemo(() => {
    return spotlightMatchups.map((ev) => {
      const plays = drivePlaysMap[ev.id] || ev.drivePlays
      return plays ? { ...ev, drivePlays: plays } : ev
    })
  }, [spotlightMatchups, drivePlaysMap])

  const decoratedFilteredEvents = useMemo(() => {
    return filteredEvents.map((ev) => {
      const plays = drivePlaysMap[ev.id] || ev.drivePlays
      return plays ? { ...ev, drivePlays: plays } : ev
    })
  }, [filteredEvents, drivePlaysMap])

  // Audio cue and screen reader announcement triggers on live events
  useEffect(() => {
    if (!data?.events) return

    const currentRzSet = new Set<string>()
    let newRzFound = false
    let newScoreFound = false
    let scoreAnnouncement = ''
    let rzAnnouncement = ''

    for (const ev of data.events) {
      const comp = ev.competitions?.[0]
      const isRz = isRedZoneSituation(comp?.situation, ev.status || comp?.status, comp?.competitors || [])
      if (isRz) {
        currentRzSet.add(ev.id)
        if (!prevRedZoneSetRef.current.has(ev.id)) {
          newRzFound = true
          const offAbbr = comp?.situation?.possessionText || ev.shortName || 'Team'
          rzAnnouncement = `Red zone alert: ${offAbbr} is driving inside the 20-yard line!`
        }
      }

      // Check scores
      const home = comp?.competitors?.find((c) => c.homeAway === 'home')
      const away = comp?.competitors?.find((c) => c.homeAway === 'away')
      const scoreKey = `${home?.score || 0}-${away?.score || 0}`
      const prevScore = prevScoresMapRef.current.get(ev.id)
      if (prevScore && prevScore !== scoreKey) {
        newScoreFound = true
        scoreAnnouncement = `Score update: ${ev.shortName || ev.name}, ${home?.team?.abbreviation || 'Home'} ${home?.score || 0}, ${away?.team?.abbreviation || 'Away'} ${away?.score || 0}.`
      }
      prevScoresMapRef.current.set(ev.id, scoreKey)
    }

    prevRedZoneSetRef.current = currentRzSet

    let timerId: ReturnType<typeof setTimeout> | null = null
    if (newRzFound) {
      playRedZoneSound(isMuted)
      timerId = setTimeout(() => setSrAnnouncement(rzAnnouncement), 0)
    } else if (newScoreFound) {
      playScoreChime(isMuted)
      timerId = setTimeout(() => setSrAnnouncement(scoreAnnouncement), 0)
    }

    return () => {
      if (timerId) clearTimeout(timerId)
    }
  }, [data, isMuted])

  // Sound cues toggle handler
  const toggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev
      try {
        localStorage.setItem('nfl_muted', String(next))
      } catch {}
      if (!next) playTactileClick(false)
      setSrAnnouncement(next ? 'Sound cues muted' : 'Sound cues active')
      return next
    })
  }, [])

  // Global Keyboard Shortcuts (WCAG 2.1.1 Keyboard Navigation & Power User Ergonomics)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName)) {
        if (e.key === 'Escape') {
          setSearchQuery('')
          ;(e.target as HTMLElement).blur()
        }
        return
      }

      if (e.key === '?' || (e.shiftKey && e.key === '/')) {
        e.preventDefault()
        setIsShortcutsOpen((prev) => !prev)
        return
      }

      if (e.key === 'Escape') {
        setIsShortcutsOpen(false)
        setSearchQuery('')
        return
      }

      if (e.key === '1') {
        setFilter('all')
        setSrAnnouncement('Filter changed: Showing all matchups')
      } else if (e.key === '2') {
        setFilter('live')
        setSrAnnouncement('Filter changed: Showing live games')
      } else if (e.key === '3') {
        setFilter('redzone')
        setSrAnnouncement('Filter changed: Showing Red Zone games')
      } else if (e.key === '4') {
        setFilter('halftime')
        setSrAnnouncement('Filter changed: Showing halftime games')
      } else if (e.key === '5') {
        setFilter('upcoming')
        setSrAnnouncement('Filter changed: Showing upcoming games')
      } else if (e.key.toLowerCase() === 'r') {
        e.preventDefault()
        playTactileClick(isMuted)
        loadData(true)
      } else if (e.key.toLowerCase() === 's' || e.key.toLowerCase() === 'd') {
        e.preventDefault()
        setIsSourcesModalOpen((prev) => !prev)
      } else if (e.key.toLowerCase() === 'a') {
        e.preventDefault()
        setAutoRedZoneSpotlight((prev) => !prev)
      } else if (e.key.toLowerCase() === 'm') {
        e.preventDefault()
        toggleMute()
      } else if (e.key === '/') {
        e.preventDefault()
        searchInputRef.current?.focus()
      } else if (e.key === '[') {
        e.preventDefault()
        const prev = getPrevWeek(selectedSeasonType, selectedWeek)
        handleSelectWeek(prev.seasonType, prev.weekNumber)
      } else if (e.key === ']') {
        e.preventDefault()
        const next = getNextWeek(selectedSeasonType, selectedWeek)
        handleSelectWeek(next.seasonType, next.weekNumber)
      } else if (e.key === '0' || e.key.toLowerCase() === 'w') {
        e.preventDefault()
        handleSelectWeek(liveSeasonType, liveWeek)
      } else if (e.key.toLowerCase() === 'p') {
        e.preventDefault()
        handleSelectWeek(3, 5) // Jump to Super Bowl / Playoffs
      } else if (e.key.toLowerCase() === 'j') {
        if (filteredEvents.length > 0) {
          const currentIndex = filteredEvents.findIndex((ev) => ev.id === heroMatchup?.id)
          const nextIndex = (currentIndex + 1) % filteredEvents.length
          handleSetSpotlight(filteredEvents[nextIndex].id)
          setAutoRedZoneSpotlight(false)
          setSrAnnouncement(`Spotlighted ${filteredEvents[nextIndex].name}`)
        }
      } else if (e.key.toLowerCase() === 'k') {
        if (filteredEvents.length > 0) {
          const currentIndex = filteredEvents.findIndex((ev) => ev.id === heroMatchup?.id)
          const prevIndex = (currentIndex - 1 + filteredEvents.length) % filteredEvents.length
          handleSetSpotlight(filteredEvents[prevIndex].id)
          setAutoRedZoneSpotlight(false)
          setSrAnnouncement(`Spotlighted ${filteredEvents[prevIndex].name}`)
        }
      } else if (e.key.toLowerCase() === 'f') {
        e.preventDefault()
        setGlobalExpandedTab((prev) => {
          const next = prev === 'radar' ? null : 'radar'
          playTactileClick(isMuted)
          setSrAnnouncement(next ? 'All 100-yard field radars expanded' : 'All field radars collapsed')
          return next
        })
      } else if (e.key.toLowerCase() === 'b') {
        e.preventDefault()
        setGlobalExpandedTab((prev) => {
          const next = prev === 'broadcast' ? null : 'broadcast'
          playTactileClick(isMuted)
          setSrAnnouncement(next ? 'All broadcast announcing crews expanded' : 'All broadcast booths collapsed')
          return next
        })
      } else if (e.key.toLowerCase() === 'c') {
        e.preventDefault()
        setGlobalExpandedTab((prev) => {
          const next = prev === 'scorigami' ? null : 'scorigami'
          playTactileClick(isMuted)
          setSrAnnouncement(next ? 'All Scorigami metrics expanded' : 'All Scorigami collapsed')
          return next
        })
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [
    filteredEvents,
    heroMatchup,
    isMuted,
    loadData,
    toggleMute,
    handleSelectWeek,
    selectedSeasonType,
    selectedWeek,
    liveSeasonType,
    liveWeek,
    handleSetSpotlight,
  ])

  // Single-pass O(N) status badge counts memoized strictly on events array
  const { liveCount, redZoneCount, halftimeCount, upcomingCount, finalCount } = useMemo(() => {
    let live = 0
    let rz = 0
    let half = 0
    let up = 0
    let fin = 0

    for (const e of events) {
      const comp = e.competitions?.[0]
      const state = e.status?.type?.state || comp?.status?.type?.state
      const isFinished = isGameFinished(e)
      if (isFinished) {
        fin++
      } else if (state === 'in') {
        live++
      } else if (state === 'pre') {
        up++
      }

      if (isRedZoneSituation(comp?.situation, e.status || comp?.status, comp?.competitors || [])) {
        rz++
      }
      if (isHalftimeSituation(e.status || comp?.status, comp?.situation)) {
        half++
      }
    }

    return { liveCount: live, redZoneCount: rz, halftimeCount: half, upcomingCount: up, finalCount: fin }
  }, [events])

  const seasonYear = data?.season?.year || 2026

  return (
    <div className="min-h-screen bg-[#0b0f19] text-slate-100 flex flex-col font-['Plus_Jakarta_Sans',sans-serif] high-contrast-pro">
      {/* Screen Reader Live Announcer */}
      <div aria-live="polite" aria-atomic="true" className="sr-only">
        {srAnnouncement}
      </div>

      {/* Skip to Main Content Link for Keyboard and Screen Reader Accessibility */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:rounded-lg focus:bg-sky-500 focus:px-4 focus:py-2.5 focus:text-sm focus:font-bold focus:text-white focus:shadow-2xl focus:ring-2 focus:ring-white focus:outline-none"
      >
        Skip to main content
      </a>

      {/* VERIFIED OFFLINE DATA BANNER */}
      {activeSource.isCached && (
        <aside
          role="alert"
          className="bg-amber-950/90 border-b border-amber-500/40 text-amber-200 px-3 sm:px-4 py-2 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2 shadow-md"
        >
          <div className="flex items-center gap-2 min-w-0">
            <Database className="h-4 w-4 text-amber-400 shrink-0" />
            <span className="leading-snug">
              <strong>Offline Resiliency Active:</strong> Displaying verified real NFL scoreboard data from {activeSource.name}
              {activeSource.cachedTimestamp && (
                <span className="font-semibold text-amber-100">
                  {' '}(snapshot from {new Date(activeSource.cachedTimestamp).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })})
                </span>
              )}. Feeds currently unreachable.
            </span>
          </div>
          <button
            onClick={() => loadData(true)}
            disabled={isRefreshing}
            className="px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-lg text-xs transition-colors shrink-0 disabled:opacity-50 min-h-[44px] sm:min-h-[36px] flex items-center justify-center self-start sm:self-auto"
          >
            {isRefreshing ? 'Reconnecting...' : 'Retry Live Feeds'}
          </button>
        </aside>
      )}

      {/* OFFLINE STATUS BANNER */}
      {!isOnline && !activeSource.isCached && (
        <div
          className="bg-amber-600/90 text-white text-xs py-2 px-4 text-center flex items-center justify-center gap-2 font-medium"
          role="status"
        >
          <WifiOff className="h-4 w-4" />
          <span>You are currently offline. Showing cached scoreboard data. Reconnecting automatically...</span>
        </div>
      )}

      {/* HEADER: Normal flow on mobile so it scrolls away cleanly and lets mobile browsers hide the URL bar; sticky on desktop */}
      <header className="border-b border-white/[0.08] bg-[#0b0f19] desktop-sticky:sticky desktop-sticky:top-0 desktop-sticky:z-50 desktop-sticky:bg-[#0b0f19]/90 desktop-sticky:backdrop-blur-xl">
        <div className="mx-auto max-w-7xl px-3 sm:px-8 lg:px-12">
          {/* Main Bar: Brand on Left, Action Controls on Right */}
          <div className="flex h-14 sm:h-16 items-center justify-between gap-2.5 sm:gap-4">
            {/* Logo, Brand & Desktop Week Navigation */}
            <div className="flex items-center gap-3 sm:gap-4 min-w-0">
              <h1 className="shrink-0">
                <button
                  type="button"
                  onClick={handleBrandHome}
                  className="flex items-center gap-2 sm:gap-3 min-h-[44px] rounded-xl select-none focus:outline-none focus:ring-2 focus:ring-sky-400"
                  title="Back to top and refresh live scores"
                  aria-label="NFL Command. Back to top and refresh live scores."
                >
                  <span
                    className="flex h-8.5 w-8.5 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-tr from-blue-700 via-indigo-700 to-indigo-900 shadow-lg shadow-indigo-950/40 ring-1 ring-white/20"
                    aria-hidden="true"
                  >
                    <span className="text-sm sm:text-xl">🏈</span>
                  </span>
                  <span className="min-w-0 text-left">
                    <span className="block font-bold title-page tracking-tight text-white uppercase whitespace-nowrap">
                      <span className="sm:hidden">NFL Command</span>
                      <span className="hidden sm:inline">NFL Live Command</span>
                    </span>
                    <span className="block text-xs text-slate-400 font-medium tracking-normal mt-0.5 hidden xs:block whitespace-nowrap">
                      <span className="hidden md:inline">{seasonYear} Season • </span>Real-Time Field Tracker
                    </span>
                  </span>
                </button>
              </h1>

              {/* Vertical Divider (Desktop Only) */}
              <div className="hidden sm:block h-6 w-px bg-white/10 shrink-0" aria-hidden="true" />

              {/* Week Navigation (Inlined on Desktop) */}
              <div className="hidden sm:flex items-center">
                <WeekSelector
                  currentSeasonType={selectedSeasonType}
                  currentWeek={selectedWeek}
                  liveSeasonType={liveSeasonType}
                  liveWeek={liveWeek}
                  seasonYear={seasonYear}
                  onSelectWeek={handleSelectWeek}
                />
              </div>
            </div>

            {/* Right-Side Telemetry & Action Controls */}
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              {/* Sound Cues Toggle */}
              <button
                onClick={toggleMute}
                className={`flex h-9 items-center justify-center gap-1.5 rounded-lg px-2.5 sm:px-3 text-xs font-semibold min-h-[44px] min-w-[44px] sm:min-h-[36px] sm:min-w-0 transition-all border focus:outline-none focus:ring-2 focus:ring-sky-400 ${
                  !isMuted
                    ? 'bg-sky-500/15 text-sky-300 border-sky-500/40 hover:bg-sky-500/25'
                    : 'bg-[#111927] text-slate-400 border-white/[0.08] hover:text-white hover:bg-[#162032]'
                }`}
                title="Toggle Audio Feedback Cues (Shortcut: M)"
                aria-pressed={!isMuted}
                aria-label={isMuted ? "Sound Cues Muted. Click to unmute." : "Sound Cues Active. Click to mute."}
              >
                {isMuted ? <VolumeX className="h-4 w-4 text-slate-400" /> : <Volume2 className="h-4 w-4 text-sky-400" />}
                <span className="hidden xl:inline">
                  {isMuted ? 'Muted' : 'Audio On'}
                </span>
              </button>

              {/* Keyboard Shortcuts Help Button */}
              <button
                onClick={() => setIsShortcutsOpen(true)}
                className="hidden lg:flex h-9 items-center justify-center gap-1.5 rounded-lg bg-[#111927] hover:bg-[#162032] border border-white/[0.08] px-2.5 sm:px-3 text-xs font-semibold text-slate-300 transition-all hover:text-white focus:outline-none focus:ring-2 focus:ring-sky-400"
                title="Keyboard Shortcuts & Accessibility Info (Shortcut: ?)"
                aria-label="Open Keyboard Shortcuts and Accessibility Guide"
              >
                <Keyboard className="h-4 w-4 text-indigo-400" />
                <span className="hidden xl:inline">Help (?)</span>
              </button>

              {/* Active Live Data Feed & Redundancy Inspector */}
              <button
                onClick={() => setIsSourcesModalOpen(true)}
                className={`hidden md:flex h-9 items-center gap-1.5 rounded-lg px-2.5 sm:px-3 text-xs font-semibold transition-all border focus:outline-none focus:ring-2 focus:ring-sky-400 ${
                  activeSource.isCached
                    ? 'bg-amber-500/20 text-amber-300 border-amber-500/40 hover:bg-amber-500/30'
                    : 'bg-emerald-950/40 text-emerald-300 border-emerald-500/30 hover:bg-emerald-900/50'
                }`}
                title={`Active Feed: ${activeSource.name}${activeSource.responseTimeMs ? ` (${activeSource.responseTimeMs}ms)` : ''}. Click to inspect all 5 redundant real sources.`}
                aria-label={`Active Data Source: ${activeSource.name}. Click to view redundant sources.`}
              >
                <Server className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                <span className="font-mono text-xs tabular-nums">
                  {activeSource.isCached
                    ? `Cached (${activeSource.cachedTimestamp ? new Date(activeSource.cachedTimestamp).toLocaleDateString(undefined, { month: 'numeric', day: 'numeric', hour: 'numeric', minute: '2-digit' }) : 'Offline'})`
                    : activeSource.name.includes('Fastly')
                    ? 'Fastly CDN'
                    : activeSource.name.includes('Akamai')
                    ? 'Akamai Edge'
                    : activeSource.name.includes('Web API')
                    ? 'ESPN API'
                    : activeSource.name.replace(/^ESPN\s+/, '').replace(/\s*\(.*\)/, '') || 'Live Feed'}
                </span>
                {activeSource.responseTimeMs > 0 && !activeSource.isCached && (
                  <span className="font-mono text-xs text-emerald-400/70 tabular-nums">
                    • {activeSource.responseTimeMs}ms
                  </span>
                )}
              </button>

              {/* Polling countdown badge (Desktop wide ticker) */}
              <AutoSyncTicker
                liveCount={liveCount}
                isRefreshing={isRefreshing}
                onRefreshTrigger={handleAutoRefresh}
              />

              {/* Manual Refresh Button */}
              <button
                onClick={() => {
                  loadData(true)
                }}
                disabled={isRefreshing}
                className="flex h-9 items-center justify-center gap-1.5 rounded-lg bg-[#162032] hover:bg-[#1e2c45] px-2.5 sm:px-3 text-xs font-semibold text-slate-200 min-h-[44px] min-w-[44px] sm:min-h-[36px] sm:min-w-0 transition-all border border-white/[0.08] active:scale-95 disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-sky-400"
                title="Force refresh live scoreboard"
                aria-label="Refresh scoreboard data"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 text-sky-400 ${
                    isRefreshing ? 'animate-spin' : ''
                  }`}
                />
                <span className="hidden sm:inline">Refresh</span>
              </button>
            </div>
          </div>

        </div>
      </header>

      {/* Mobile Week Navigation (in normal flow so it scrolls away; desktop week nav stays inline in the sticky header) */}
      <div className="sm:hidden flex items-center justify-center py-2 border-b border-white/[0.05]">
        <WeekSelector
          currentSeasonType={selectedSeasonType}
          currentWeek={selectedWeek}
          liveSeasonType={liveSeasonType}
          liveWeek={liveWeek}
          seasonYear={seasonYear}
          onSelectWeek={handleSelectWeek}
        />
      </div>

      {/* MAIN CONTAINER */}
      <main id="main-content" tabIndex={-1} className="mx-auto w-full max-w-7xl flex-1 px-4 sm:px-8 lg:px-12 py-5 sm:py-7 space-y-6 sm:space-y-8 focus:outline-none">
        {/* Error notification banner */}
        {error && (
          <div
            className="flex items-center justify-between rounded-xl border border-rose-500/40 bg-rose-950/40 p-4 text-xs text-rose-300"
            role="alert"
          >
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-rose-400 flex-shrink-0" />
              <span>{error}</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsSourcesModalOpen(true)}
                className="rounded bg-slate-800 hover:bg-slate-700 px-2.5 py-1 text-xs font-semibold text-slate-200 transition-colors"
              >
                Inspect Sources
              </button>
              <button
                onClick={() => loadData(true)}
                className="rounded bg-rose-800/80 px-2.5 py-1 text-xs font-semibold text-white hover:bg-rose-700 transition-colors"
              >
                Retry All 5 Real Feeds
              </button>
            </div>
          </div>
        )}

        {/* EXECUTIVE SLATE BRIEFING: Situational Orientation & Guided User Journey (Kucharski Reason #1) */}
        {!isLoading && events.length > 0 && (
          <SlateBriefing
            events={events}
            seasonType={selectedSeasonType}
            weekNumber={selectedWeek}
            seasonYear={seasonYear}
            activeFilter={filter}
            onSelectFilter={(newFilter) => {
              setFilter(newFilter)
              playTactileClick(isMuted)
            }}
            onSpotlightEvent={(id) => {
              handleSetSpotlight(id)
              setAutoRedZoneSpotlight(false)
              window.scrollTo({ top: 0, behavior: 'smooth' })
              playTactileClick(isMuted)
            }}
          />
        )}

        {/* SECTION 1: HERO SPOTLIGHT (Supports Multi-Threat Red Zone Spotlights) */}
        {!isLoading && decoratedSpotlightMatchups.length > 0 && (
          decoratedSpotlightMatchups.length === 1 ? (
            <div className="space-y-2">
              {/* Page-level spotlight control: Auto Red Zone steers which games get spotlighted, so it lives outside the card */}
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setAutoRedZoneSpotlight((prev) => !prev)}
                  className={`inline-flex items-center gap-1.5 rounded-md px-2.5 sm:px-3 py-1.5 text-xs font-semibold border transition-all min-h-[44px] sm:min-h-[36px] ${
                    autoRedZoneSpotlight
                      ? 'bg-rose-500/20 border-rose-500/50 text-rose-300 hover:bg-rose-500/30 shadow-sm'
                      : 'bg-slate-800/80 border-slate-700 text-slate-400 hover:text-slate-200'
                  }`}
                  title={
                    autoRedZoneSpotlight
                      ? 'Auto Red Zone is ON: automatically spotlights whichever matchup is driving inside the 20-yard line'
                      : 'Auto Red Zone is OFF: click to automatically follow active scoring threats'
                  }
                  aria-pressed={autoRedZoneSpotlight}
                >
                  <Flame className={`h-3.5 w-3.5 ${autoRedZoneSpotlight ? 'text-rose-400 fill-rose-400 animate-pulse' : 'text-slate-500'}`} />
                  <span>Auto Red Zone: <strong className="font-bold text-white">{autoRedZoneSpotlight ? 'ON' : 'OFF'}</strong></span>
                </button>
              </div>
              <HeroMatchup
                event={decoratedSpotlightMatchups[0]}
                isAutoSelectedRedZone={isAutoSelectedRedZone}
              />
            </div>
          ) : (
            <section className="space-y-4" aria-label="Simultaneous Red Zone Spotlights">
              {/* Multi-Threat Red Zone Header Banner */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-500/30 bg-[#160d18] p-4 shadow-md">
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-xl bg-rose-600/30 border border-rose-500/50 text-rose-300 shadow-md shrink-0">
                    <Flame className="h-5 w-5 sm:h-6 sm:w-6 text-rose-400 fill-rose-400 animate-pulse" />
                  </span>
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <h2 className="text-base sm:text-xl font-bold uppercase tracking-tight text-white">
                      Active Red Zone Threats
                    </h2>
                    <span className="rounded-full bg-rose-500/30 border border-rose-500/60 px-2.5 py-0.5 text-xs font-bold text-rose-200 animate-pulse">
                      {decoratedSpotlightMatchups.length} Active Threats
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setAutoRedZoneSpotlight((prev) => !prev)}
                    className="flex items-center gap-1.5 rounded-lg bg-rose-600 text-white border border-rose-400 px-3 py-1.5 text-xs font-bold shadow-md shadow-rose-950 hover:bg-rose-500 transition-all cursor-pointer"
                    title="Toggle Auto Red Zone Tracking"
                  >
                    <Flame className="h-3.5 w-3.5 text-amber-300 fill-amber-300" />
                    <span>Auto Red Zone Active</span>
                  </button>
                </div>
              </div>

              {/* Multi-Hero Grid */}
              <div className={`grid gap-5 ${
                decoratedSpotlightMatchups.length === 2
                  ? 'grid-cols-1 lg:grid-cols-2'
                  : 'grid-cols-1 lg:grid-cols-2 xl:grid-cols-3'
              }`}>
                {decoratedSpotlightMatchups.map((ev, index) => (
                  <HeroMatchup
                    key={`multi-spotlight-${ev.id}`}
                    event={ev}
                    isAutoSelectedRedZone={true}
                    threatIndex={index + 1}
                    totalThreats={decoratedSpotlightMatchups.length}
                  />
                ))}
              </div>
            </section>
          )
        )}

        {/* SECTION 2: SLATE DIRECTORY TOOLBAR */}
        <section className="space-y-5 scroll-mt-4 desktop-sticky:scroll-mt-24" aria-labelledby="all-matchups-title">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-white/[0.08] pb-4">
            <div className="space-y-0.5">
              <div className="flex items-center gap-2">
                <span className="h-4 w-1 rounded-full bg-sky-400 shrink-0" aria-hidden="true" />
                <h2
                  id="all-matchups-title"
                  className="title-section font-bold uppercase tracking-tight text-white"
                >
                  Matchup Directory
                </h2>
              </div>
              <p className="text-xs text-slate-400 pl-3">
                Tap any matchup for real-time drives and field position
              </p>
            </div>

            {/* Filter Tabs & Search */}
            <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5 w-full min-w-0">
              <div
                className="grid grid-cols-3 sm:flex sm:items-center gap-1 rounded-lg bg-[#111927] p-1 border border-white/[0.08] w-full sm:w-auto min-w-0 overflow-hidden sm:overflow-x-auto sm:no-scrollbar"
                role="tablist"
                aria-label="Filter games by state"
              >
                {[
                  { id: 'all' as GameFilter, label: 'All', mobileLabel: 'All', count: events.length },
                  { id: 'live' as GameFilter, label: 'Live', mobileLabel: 'Live', count: liveCount },
                  { id: 'redzone' as GameFilter, label: 'Red Zone', mobileLabel: 'RZ', count: redZoneCount },
                  { id: 'halftime' as GameFilter, label: 'At Halftime', mobileLabel: 'Half', count: halftimeCount },
                  { id: 'upcoming' as GameFilter, label: 'Upcoming', mobileLabel: 'Soon', count: upcomingCount },
                  { id: 'final' as GameFilter, label: 'Final', mobileLabel: 'Final', count: finalCount },
                ].map((tab, idx, arr) => {
                  const isSelected = filter === tab.id
                  return (
                    <button
                      key={tab.id}
                      role="tab"
                      id={`tab-${tab.id}`}
                      aria-controls="matchups-grid"
                      aria-selected={isSelected}
                      tabIndex={isSelected ? 0 : -1}
                      onClick={() => {
                        setFilter(tab.id)
                        playTactileClick(isMuted)
                        setSrAnnouncement(`Filter selected: ${tab.label} (${tab.count} games)`)
                      }}
                      onKeyDown={(e) => {
                        let targetIdx = -1
                        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
                          e.preventDefault()
                          targetIdx = (idx + 1) % arr.length
                        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
                          e.preventDefault()
                          targetIdx = (idx - 1 + arr.length) % arr.length
                        } else if (e.key === 'Home') {
                          e.preventDefault()
                          targetIdx = 0
                        } else if (e.key === 'End') {
                          e.preventDefault()
                          targetIdx = arr.length - 1
                        }

                        if (targetIdx !== -1) {
                          const target = arr[targetIdx]
                          setFilter(target.id)
                          playTactileClick(isMuted)
                          setSrAnnouncement(`Filter selected: ${target.label} (${target.count} games)`)
                          const btns = document.querySelectorAll<HTMLButtonElement>('[role="tablist"] [role="tab"]')
                          btns[targetIdx]?.focus()
                        }
                      }}
                      className={`flex items-center justify-center gap-1.5 rounded-md px-2 sm:px-2.5 py-1.5 sm:py-1 text-xs font-semibold transition-all whitespace-nowrap cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 min-h-[40px] sm:min-h-[34px] w-full sm:w-auto sm:shrink-0 ${
                        isSelected
                          ? tab.id === 'live'
                            ? 'bg-rose-600 text-white shadow-sm ring-1 ring-white/20'
                            : tab.id === 'redzone'
                            ? 'bg-gradient-to-r from-rose-600 to-amber-600 text-white shadow-sm ring-1 ring-white/20'
                            : tab.id === 'halftime'
                            ? 'bg-amber-600 text-white shadow-sm ring-1 ring-white/20'
                            : 'bg-slate-700 text-white shadow-sm ring-1 ring-white/20'
                          : 'text-slate-400 hover:text-white hover:bg-white/[0.04]'
                      }`}
                    >
                      {tab.id === 'live' && liveCount > 0 && (
                        <span className="h-1.5 w-1.5 rounded-full bg-white animate-ping" />
                      )}
                      {tab.id === 'redzone' && (
                        <Flame className={`h-3 w-3 ${isSelected ? 'text-amber-300 fill-amber-300' : redZoneCount > 0 ? 'text-rose-400 fill-rose-400 animate-pulse' : 'text-slate-400'}`} />
                      )}
                      {tab.id === 'halftime' && (
                        <Pause className={`h-3 w-3 ${isSelected ? 'text-amber-200 fill-amber-200' : halftimeCount > 0 ? 'text-amber-400' : 'text-slate-400'}`} />
                      )}
                      <span>
                        <span className="sm:hidden">{tab.mobileLabel}</span>
                        <span className="hidden sm:inline">{tab.label}</span> ({tab.count})
                      </span>
                    </button>
                  )
                })}
              </div>

              {/* Secondary Controls Row (Global Views & Search) */}
              <div className="flex items-center gap-2 w-full sm:w-auto min-w-0 flex-wrap sm:flex-nowrap">
                {/* Global Expand Buttons for Radars, Broadcast, Scorigami */}
                <div className="grid grid-cols-3 sm:flex sm:items-center rounded-lg bg-[#111927] p-1 border border-white/[0.08] gap-1 w-full sm:w-auto sm:shrink-0" role="group" aria-label="Global Card Views">
                  {/* 1. All Radars */}
                  <button
                    type="button"
                    onClick={() => {
                      setGlobalExpandedTab((prev) => {
                        const next = prev === 'radar' ? null : 'radar'
                        playTactileClick(isMuted)
                        setSrAnnouncement(next ? 'All field radars expanded' : 'All field radars collapsed')
                        return next
                      })
                    }}
                    className={`flex items-center justify-center gap-1.5 rounded-md px-3 sm:px-2.5 py-1.5 sm:py-1 text-xs font-semibold transition-all min-h-[42px] sm:min-h-[36px] cursor-pointer w-full sm:w-auto ${
                      globalExpandedTab === 'radar'
                        ? 'bg-sky-500/25 text-sky-300 border border-sky-500/50 shadow-sm'
                        : 'text-slate-400 hover:text-white hover:bg-white/[0.04]'
                    }`}
                    title="Toggle 100-yard field radar for all matchups (Shortcut: F)"
                    aria-pressed={globalExpandedTab === 'radar'}
                  >
                    <Compass className={`h-3.5 w-3.5 ${globalExpandedTab === 'radar' ? 'text-sky-400' : 'text-slate-400'}`} />
                    <span className="hidden lg:inline">{globalExpandedTab === 'radar' ? 'Hide Radars' : 'Expand Radars'}</span>
                    <span className="lg:hidden">Radars</span>
                  </button>

                  {/* 2. All Broadcast / Booths */}
                  <button
                    type="button"
                    onClick={() => {
                      setGlobalExpandedTab((prev) => {
                        const next = prev === 'broadcast' ? null : 'broadcast'
                        playTactileClick(isMuted)
                        setSrAnnouncement(next ? 'All broadcast announcing crews expanded' : 'All broadcast booths collapsed')
                        return next
                      })
                    }}
                    className={`flex items-center justify-center gap-1.5 rounded-md px-3 sm:px-2.5 py-1.5 sm:py-1 text-xs font-semibold transition-all min-h-[42px] sm:min-h-[36px] cursor-pointer w-full sm:w-auto ${
                      globalExpandedTab === 'broadcast'
                        ? 'bg-sky-500/25 text-sky-300 border border-sky-500/50 shadow-sm'
                        : 'text-slate-400 hover:text-white hover:bg-white/[0.04]'
                    }`}
                    title="Toggle US broadcast announcing crew for all matchups (Shortcut: B)"
                    aria-pressed={globalExpandedTab === 'broadcast'}
                  >
                    <Mic className={`h-3.5 w-3.5 ${globalExpandedTab === 'broadcast' ? 'text-sky-400' : 'text-slate-400'}`} />
                    <span className="hidden lg:inline">{globalExpandedTab === 'broadcast' ? 'Hide Broadcast' : 'Expand Broadcast'}</span>
                    <span className="lg:hidden">Broadcast</span>
                  </button>

                  {/* 3. All Scorigami */}
                  <button
                    type="button"
                    onClick={() => {
                      setGlobalExpandedTab((prev) => {
                        const next = prev === 'scorigami' ? null : 'scorigami'
                        playTactileClick(isMuted)
                        setSrAnnouncement(next ? 'All Scorigami metrics expanded' : 'All Scorigami collapsed')
                        return next
                      })
                    }}
                    className={`flex items-center justify-center gap-1.5 rounded-md px-3 sm:px-2.5 py-1.5 sm:py-1 text-xs font-semibold transition-all min-h-[42px] sm:min-h-[36px] cursor-pointer w-full sm:w-auto ${
                      globalExpandedTab === 'scorigami'
                        ? 'bg-indigo-500/25 text-indigo-300 border border-indigo-500/50 shadow-sm'
                        : 'text-slate-400 hover:text-white hover:bg-white/[0.04]'
                    }`}
                    title="Toggle historical Scorigami probability for all matchups (Shortcut: C)"
                    aria-pressed={globalExpandedTab === 'scorigami'}
                  >
                    <Sparkles className={`h-3.5 w-3.5 ${globalExpandedTab === 'scorigami' ? 'text-indigo-400 animate-pulse' : 'text-slate-400'}`} />
                    <span className="hidden lg:inline">{globalExpandedTab === 'scorigami' ? 'Hide Scorigami' : 'Expand Scorigami'}</span>
                    <span className="lg:hidden">Scorigami</span>
                  </button>
                </div>

                {/* Search Bar */}
                <div className="relative w-full sm:w-48 sm:flex-initial" role="search">
                  <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Escape') setSearchQuery('')
                    }}
                    placeholder="Filter team..."
                    aria-label="Filter teams by name or city"
                    className="w-full rounded-md border border-white/[0.08] bg-[#111927] pl-8 pr-8 py-1.5 sm:py-1 text-xs text-white placeholder-slate-500 focus:border-sky-500 focus:outline-none min-h-[40px] sm:min-h-[34px]"
                  />
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery('')}
                      aria-label="Clear search query"
                      className="absolute right-1 top-1/2 -translate-y-1/2 h-9 w-9 sm:h-7 sm:w-7 flex items-center justify-center text-slate-400 hover:text-white cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Loading Skeletons */}
          {isLoading && (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {[1, 2, 3, 4, 5, 6].map((idx) => (
                <div
                  key={`skel-${idx}`}
                  className="h-64 rounded-xl border border-white/[0.06] bg-[#0c121e] animate-pulse p-4 flex flex-col justify-between"
                >
                  <div className="h-5 w-1/3 bg-slate-800 rounded" />
                  <div className="space-y-3">
                    <div className="h-8 bg-slate-800/80 rounded" />
                    <div className="h-8 bg-slate-800/80 rounded" />
                  </div>
                  <div className="h-4 bg-slate-800/50 rounded" />
                </div>
              ))}
            </div>
          )}

          {/* Empty Search / Filter State */}
          {!isLoading && filteredEvents.length === 0 && (
            <div className="my-10 flex flex-col items-center justify-center rounded-xl border border-dashed border-white/[0.08] bg-[#0c121e]/50 p-10 text-center">
              <span className="text-3xl mb-2">{filter === 'redzone' ? '🔥' : filter === 'halftime' ? '⏸️' : '🏈'}</span>
              <h3 className="text-sm font-bold text-white">
                {filter === 'redzone'
                  ? 'No Games Currently in the Red Zone'
                  : filter === 'halftime'
                  ? 'No Games Currently at Halftime'
                  : 'No Matchups Found'}
              </h3>
              <p className="mt-1 text-xs text-slate-400 max-w-sm">
                {filter === 'redzone'
                  ? 'No teams are currently driving inside the 20-yard line. Games will automatically appear here the moment an offense crosses the 20.'
                  : filter === 'halftime'
                  ? 'No games are currently in intermission between the 2nd and 3rd quarters. Games will appear here automatically when the 2nd quarter clock reaches 0:00.'
                  : filter === 'live'
                  ? 'No games are currently in progress right now. Try switching to "All" to view scheduled or final games.'
                  : 'No games match your query.'}
              </p>
              <button
                onClick={() => {
                  setFilter('all')
                  setSearchQuery('')
                }}
                className="mt-3 rounded-lg bg-sky-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-sky-500 transition-colors"
              >
                Show All Games
              </button>
            </div>
          )}

          {/* GAME CARDS GRID */}
          {!isLoading && filteredEvents.length > 0 && (
            <div
              id="matchups-grid"
              role="tabpanel"
              aria-labelledby={`tab-${filter}`}
              className="grid grid-cols-1 md:grid-cols-[repeat(2,minmax(0,1fr))] xl:grid-cols-[repeat(3,minmax(0,1fr))] gap-5 items-stretch"
            >
              {decoratedFilteredEvents.map((event) => (
                <GameCard
                  key={event.id}
                  event={event}
                  isSpotlighted={spotlightIds.has(event.id)}
                  onSpotlight={handleCardSpotlight}
                  globalExpandedTab={globalExpandedTab}
                  onToggleAllRadars={handleToggleRadar}
                />
              ))}
            </div>
          )}
        </section>
      </main>

      {/* FOOTER */}
      <footer className="mt-auto border-t border-white/[0.06] bg-[#0b0f19] py-4 text-xs text-slate-400">
        <div className="mx-auto max-w-7xl px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>NFL Live Command • Real-Time Field Tracker & Scoreboard</span>
          <span>Last sync: {lastUpdated.toLocaleTimeString()} • Sourced from ESPN API</span>
        </div>
      </footer>

      {/* Keyboard Shortcuts & Accessibility Modal */}
      {isShortcutsOpen && (
        <React.Suspense fallback={null}>
          <KeyboardShortcutsModal
            isOpen={isShortcutsOpen}
            onClose={() => setIsShortcutsOpen(false)}
          />
        </React.Suspense>
      )}

      {/* Redundant Live Data Sources Modal */}
      {isSourcesModalOpen && (
        <React.Suspense fallback={null}>
          <DataSourcesModal
            isOpen={isSourcesModalOpen}
            onClose={() => setIsSourcesModalOpen(false)}
            activeSourceId={activeSource.id}
            activeSourceName={activeSource.name}
            responseTimeMs={activeSource.responseTimeMs}
            isCached={activeSource.isCached}
            cachedTimestamp={activeSource.cachedTimestamp}
            onRefresh={() => loadData(true)}
            isRefreshing={isRefreshing}
          />
        </React.Suspense>
      )}
    </div>
  )
}
