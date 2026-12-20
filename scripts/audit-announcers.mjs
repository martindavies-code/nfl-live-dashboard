#!/usr/bin/env node
/**
 * Live announcer audit.
 *
 * Compares the fact-checked registry (src/data/announcerRegistry.ts) with ESPN's live schedule.
 *
 * WARNINGS (exit 0, tracked in the single "Announcer crews missing" issue):
 *   - a game kicking off within --within-hours (default 72) has no verified crew yet.
 *     Missing crews are expected while networks have not published pairings; the dashboard
 *     shows "Crew not yet published" for those games and never guesses a crew, so a missing
 *     crew alone never fails the workflow (and never sends a failure email).
 *
 * HARD FAILURES (exit 1):
 *   - a registry entry names a matchup that is not on ESPN's schedule for that week (typo / wrong week)
 *   - a registry entry's network disagrees with ESPN's listed network
 *   - a game's kickoff moved by > 30 min since the crew was verified (flex scheduling => re-verify)
 *
 * Exits 2 if ESPN cannot be reached or the audit otherwise crashes, so a scheduled run can
 * never go green silently.
 *
 * Usage:
 *   npm run audit:announcers
 *   npm run audit:announcers -- --within-hours 72 --weeks 2 [--report-file out.json] [--update-report update.json]
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { ANNOUNCER_REGISTRY, findVerifiedCrew, normalizeTeamAbbr } from '../src/data/announcerRegistry.ts'
import { resolveTargetWeeks } from './update-announcers.mjs'

const args = process.argv.slice(2)
const argValue = (name, fallback) => {
  const i = args.indexOf(name)
  return i >= 0 && args[i + 1] !== undefined ? args[i + 1] : fallback
}
const WITHIN_HOURS = Number(argValue('--within-hours', 72))
const WEEKS_AHEAD = Math.max(1, Number(argValue('--weeks', 2)))
const ALL_SEASON = args.includes('--all-season')
const REPORT_FILE = argValue('--report-file', null)
const UPDATE_REPORT_FILE = argValue('--update-report', null)
const BASE = 'https://site.api.espn.com/apis/site/v2/sports/football/nfl/scoreboard'
const KICKOFF_DRIFT_MS = 30 * 60 * 1000
const DOUBLE_BOOK_WINDOW_MS = 8 * 60 * 60 * 1000

const canonNetwork = (n) => {
  const u = String(n || '').toUpperCase()
  if (/PRIME|AMAZON/.test(u)) return 'PRIME'
  if (/ESPN|ABC/.test(u)) return 'ESPN'
  if (/NFL ?N/.test(u)) return 'NFLN'
  if (/NETFLIX/.test(u)) return 'NETFLIX'
  if (/PEACOCK/.test(u)) return 'PEACOCK'
  if (/YOUTUBE/.test(u)) return 'YOUTUBE'
  return u.replace(/[^A-Z]/g, '')
}

async function fetchJson(url) {
  const res = await fetch(url, { signal: AbortSignal.timeout(15000) })
  if (!res.ok) throw new Error(`${url} -> HTTP ${res.status}`)
  return res.json()
}

function summarise(event, season, week, seasonType = 2) {
  const comp = event.competitions?.[0]
  const away = normalizeTeamAbbr(comp?.competitors?.find((c) => c.homeAway === 'away')?.team?.abbreviation)
  const home = normalizeTeamAbbr(comp?.competitors?.find((c) => c.homeAway === 'home')?.team?.abbreviation)
  const networks = (comp?.broadcasts || []).flatMap((b) => b.names || []).join(', ')
  return {
    season,
    seasonType,
    week,
    away,
    home,
    kickoff: event.date,
    networks,
    name: event.shortName || `${away} @ ${home}`,
  }
}

function loadUpdateReasons() {
  const map = new Map()
  if (!UPDATE_REPORT_FILE || !fs.existsSync(UPDATE_REPORT_FILE)) return map
  try {
    const data = JSON.parse(fs.readFileSync(UPDATE_REPORT_FILE, 'utf8'))
    for (const u of data.unmatched || []) {
      const st = u.seasonType ?? 2
      const key = `${u.season}|${st}|${u.week}|${[u.away, u.home].sort().join('|')}`
      map.set(key, { reason: u.reason, detail: u.detail })
      // Legacy fallback key without seasonType
      const legacyKey = `${u.season}|${u.week}|${[u.away, u.home].sort().join('|')}`
      if (!map.has(legacyKey)) map.set(legacyKey, { reason: u.reason, detail: u.detail })
    }
  } catch {
    /* ignore malformed update report */
  }
  return map
}

function writeAuditReport(payload) {
  if (!REPORT_FILE) return
  fs.writeFileSync(REPORT_FILE, JSON.stringify(payload, null, 2), 'utf8')
}

const entryPeople = (e) => [e.playByPlay, ...(e.analysts || []), ...(e.sideline || [])].filter(Boolean)

/**
 * Pure classification of scheduled games against the registry. Exported for tests.
 */
export function evaluateGames(
  games,
  {
    now,
    withinHours = WITHIN_HOURS,
    updateReasons = new Map(),
    findEntry = findVerifiedCrew,
    registryEntries = ANNOUNCER_REGISTRY,
  }
) {
  const errors = []
  const missingSoon = []
  const rows = []
  const matchedEntries = []

  for (const g of games) {
    const st = g.seasonType ?? 2
    const entry = findEntry(g.season, g.week, g.away, g.home, g.kickoff, st)
    const hours = (Date.parse(g.kickoff) - now) / 3600000
    let status = 'verified'

    if (!entry) {
      status = hours < -4 ? 'played (no crew recorded)' : 'MISSING'
      if (hours >= -4 && hours <= withinHours) {
        const key = `${g.season}|${st}|${g.week}|${[g.away, g.home].sort().join('|')}`
        const legacyKey = `${g.season}|${g.week}|${[g.away, g.home].sort().join('|')}`
        const updateInfo = updateReasons.get(key) || updateReasons.get(legacyKey)
        missingSoon.push({
          ...g,
          hours,
          reason: updateInfo?.reason || 'no verified crew in registry',
          detail: updateInfo?.detail || '',
        })
      }
    } else {
      matchedEntries.push({ g, entry })
      if (g.networks && canonNetwork(entry.network) !== canonNetwork(g.networks)) {
        status = 'NETWORK MISMATCH'
        errors.push(`${g.name} (W${g.week}): registry says "${entry.network}" but ESPN lists "${g.networks}"`)
      }
      const drift = Math.abs(Date.parse(entry.kickoffUtc) - Date.parse(g.kickoff))
      if (drift > KICKOFF_DRIFT_MS) {
        status = 'KICKOFF MOVED'
        errors.push(
          `${g.name} (W${g.week}): kickoff moved ${entry.kickoffUtc} -> ${g.kickoff}; re-verify the crew and update kickoffUtc/verifiedOn`
        )
      }
    }
    rows.push({
      game: `${st === 3 ? 'PO' : 'W'}${g.week} ${g.away}@${g.home}`,
      kickoff: g.kickoff,
      network: g.networks || '-',
      crew: status,
    })
  }

  // Same-day / < 8h double-booking check across matched entries
  for (let i = 0; i < matchedEntries.length; i++) {
    for (let j = i + 1; j < matchedEntries.length; j++) {
      const a = matchedEntries[i]
      const b = matchedEntries[j]
      const gapMs = Math.abs(Date.parse(a.g.kickoff) - Date.parse(b.g.kickoff))
      if (!Number.isFinite(gapMs) || gapMs >= DOUBLE_BOOK_WINDOW_MS) continue
      const pA = entryPeople(a.entry)
      const pB = entryPeople(b.entry)
      const shared = pA.filter((n) => pB.includes(n))
      if (shared.length > 0) {
        errors.push(
          `Double-booking (${(gapMs / 3600000).toFixed(1)}h apart): ${shared.join(', ')} assigned to both W${a.g.week} ${a.g.away}@${a.g.home} and W${b.g.week} ${b.g.away}@${b.g.home}`
        )
      }
    }
  }

  // Registry entries in the audited weeks that ESPN doesn't recognise
  const scheduled = new Set(games.map((g) => `${g.season}|${g.seasonType ?? 2}|${g.week}|${[g.away, g.home].sort().join('|')}`))
  const auditedWeeks = new Set(games.map((g) => `${g.season}|${g.seasonType ?? 2}|${g.week}`))
  for (const e of registryEntries) {
    const est = e.seasonType ?? 2
    if (!auditedWeeks.has(`${e.season}|${est}|${e.week}`)) continue
    if (!scheduled.has(`${e.season}|${est}|${e.week}|${[e.away, e.home].sort().join('|')}`)) {
      errors.push(`Registry entry ${e.season} ${est === 3 ? 'PO' : 'W'}${e.week} ${e.away}@${e.home} is not on ESPN's schedule — wrong teams or week?`)
    }
  }

  return { rows, missingSoon, errors }
}

async function main() {
  const first = await fetchJson(BASE)
  let targetWeeks
  if (ALL_SEASON) {
    const season = first.season?.year
    const currentSt = first.season?.type ?? 2
    const currentWk = first.week?.number ?? 1
    targetWeeks = []
    const regMax = currentSt === 2 ? currentWk : 18
    for (let wk = 1; wk <= regMax; wk++) {
      targetWeeks.push({ season, seasonType: 2, week: wk })
    }
    if (currentSt === 3) {
      for (let wk = 1; wk <= currentWk; wk++) {
        targetWeeks.push({ season, seasonType: 3, week: wk })
      }
    }
  } else {
    targetWeeks = resolveTargetWeeks(first, { weeks: WEEKS_AHEAD })
  }
  const updateReasons = loadUpdateReasons()

  const games = []
  for (const target of targetWeeks) {
    const isDefault = target.seasonType === (first.season?.type ?? 2) && target.week === first.week?.number
    const data = isDefault ? first : await fetchJson(`${BASE}?seasontype=${target.seasonType}&week=${target.week}`)
    for (const e of data.events || []) games.push(summarise(e, target.season, target.week, target.seasonType))
  }

  const { rows, missingSoon, errors } = evaluateGames(games, {
    now: Date.now(),
    withinHours: WITHIN_HOURS,
    updateReasons,
  })

  if (ALL_SEASON) {
    const missingPast = rows.filter((r) => r.crew === 'played (no crew recorded)' || r.crew === 'MISSING')
    console.log(`All-season audit: ${games.length} games across ${targetWeeks.length} week(s), ${games.length - missingPast.length} verified, ${missingPast.length} missing/unrecorded.`)
    if (missingPast.length) console.table(missingPast)
  } else {
    console.table(rows)
  }

  for (const m of missingSoon) {
    const why = m.detail ? `${m.reason} (${m.detail})` : m.reason
    console.warn(
      `⚠️  No verified announcers for ${m.name} (W${m.week}) — kicks off ${m.hours < 0 ? 'now/started' : `in ${m.hours.toFixed(1)}h`} — reason: ${why}. ` +
        'Warning only: the dashboard shows "Crew not yet published" for this game and the audit does not fail.'
    )
  }

  // Missing crews never fail the audit: the report carries them either way so the workflow
  // can maintain its single tracking issue. Only hard errors fail.
  const status = errors.length ? 'fail' : 'pass'
  writeAuditReport({
    status,
    generatedAt: new Date().toISOString(),
    withinHours: WITHIN_HOURS,
    missingSoon,
    errors,
  })

  if (errors.length) {
    console.error(`\n❌ Announcer audit failed (${errors.length} hard error(s)):`)
    for (const e of errors) console.error(`  - ${e}`)
    process.exitCode = 1
    return
  }

  if (missingSoon.length) {
    console.log(
      `\n✅ Announcer audit passed with ${missingSoon.length} warning(s): ` +
        `${missingSoon.length} game(s) within ${WITHIN_HOURS}h still need a verified crew ` +
        `(tracked in the "Announcer crews missing" issue; no unverified crew is ever displayed).`
    )
    return
  }

  console.log(`\n✅ Announcer audit passed: every game within ${WITHIN_HOURS}h has a verified crew.`)
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
if (isMain) {
  main().catch((err) => {
    writeAuditReport({
      status: 'error',
      generatedAt: new Date().toISOString(),
      withinHours: WITHIN_HOURS,
      missingSoon: [],
      errors: [`Announcer audit could not run: ${err.message}`],
    })
    console.error('❌ Announcer audit could not run:', err.message)
    process.exitCode = 2
  })
}
