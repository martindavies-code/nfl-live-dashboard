#!/usr/bin/env node
/**
 * Automated weekly NFL Power Rankings ingestion script.
 *
 *  1. Identifies the active season and week from the ESPN Scoreboard API.
 *  2. Collects published weekly Power Rankings ballots from multiple sources:
 *       - CBS Sports stable rankings page (https://www.cbssports.com/nfl/powerrankings/)
 *       - USA TODAY ballot via Yahoo Sports syndication, discovered through Bing News RSS
 *       - any --url overrides (parser auto-detected from page content)
 *  3. Validates every ballot (all 32 teams, ranks a clean 1..32 permutation, week label).
 *  4. Merges ballots for the newest available week into a consensus (mean rank);
 *     a single valid ballot is used as-is and labelled with its publisher.
 *  5. Writes the new edition into POWER_RANKINGS_REGISTRY in
 *     src/data/powerRankingsRegistry.ts, computing week-over-week movement against
 *     the registry's previous latest edition.
 *
 * Usage:
 *   node --experimental-strip-types scripts/update-power-rankings.mjs [--week N] [--url <article>] [--dry-run] [--report-file <path>]
 */

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import * as cheerio from 'cheerio'
import {
  NFL_TEAM_ABBREVIATIONS,
  POWER_RANKINGS_REGISTRY,
} from '../src/data/powerRankingsRegistry.ts'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const REGISTRY_FILE = path.resolve(__dirname, '../src/data/powerRankingsRegistry.ts')
const ESPN_API = 'https://site.api.espn.com/apis/site/v2/sports/football/nfl/scoreboard'
const CBS_POWER_RANKINGS_URL = 'https://www.cbssports.com/nfl/powerrankings/'
const UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'
const BROWSER_HEADERS = {
  'User-Agent': UA,
  Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
  'Accept-Language': 'en-US,en;q=0.9',
}

/** Source-specific abbreviation aliases mapped to the registry's canonical abbreviations. */
export const SOURCE_TEAM_ALIASES = {
  JAC: 'JAX',
  WAS: 'WSH',
  FNE: 'NE',
}

const CANONICAL_ABBREVIATIONS = [...new Set(Object.values(NFL_TEAM_ABBREVIATIONS))].sort()

const args = process.argv.slice(2)
const argValues = (name) => {
  const values = []
  for (let i = 0; i < args.length; i += 1) {
    if (args[i] === name && args[i + 1] !== undefined) values.push(args[i + 1])
  }
  return values
}
const DRY_RUN = args.includes('--dry-run')
const URL_OVERRIDES = argValues('--url')
const WEEK_OVERRIDE = argValues('--week')[0] ? Number(argValues('--week')[0]) : null
const REPORT_FILE = argValues('--report-file')[0] || null

async function fetchJson(url) {
  const res = await fetch(url, { signal: AbortSignal.timeout(15000) })
  if (!res.ok) throw new Error(`${url} -> HTTP ${res.status}`)
  return res.json()
}

async function fetchHtml(url) {
  const res = await fetch(url, { headers: BROWSER_HEADERS, signal: AbortSignal.timeout(20000) })
  if (!res.ok) throw new Error(`${url} -> HTTP ${res.status}`)
  return res.text()
}

function normalizeSourceAbbr(abbr) {
  const clean = String(abbr || '').trim().toUpperCase()
  return SOURCE_TEAM_ALIASES[clean] || clean
}

/** Extracts the NFL week number from an article title such as "NFL Week 14 Power Rankings". */
export function extractWeekFromTitle(title) {
  const match = String(title || '').match(/week\s+(\d{1,2})/i)
  return match ? Number(match[1]) : null
}

/**
 * Validates a parsed ballot: every canonical team exactly once, ranks a clean 1..32 permutation.
 * Returns { ok, missing, duplicates, badRanks }.
 */
export function validateBallot(rankings) {
  const teams = Object.keys(rankings)
  const missing = CANONICAL_ABBREVIATIONS.filter((a) => !(a in rankings))
  const ranks = teams.map((t) => rankings[t]).sort((a, b) => a - b)
  const expected = Array.from({ length: 32 }, (_, i) => i + 1)
  const badRanks = ranks.length !== 32 || ranks.some((r, i) => r !== expected[i])
  return { ok: missing.length === 0 && !badRanks, missing, badRanks }
}

/**
 * Parses the CBS Sports power rankings page (stable URL, server-rendered table).
 * Rows: tr.team-rankings-stats with span.rank and td.team a href="/nfl/teams/<ABBR>/...".
 */
export function parseCbsPowerRankings(html) {
  const $ = cheerio.load(html)
  const title = $('title').first().text().replace(/\s+/g, ' ').trim()
  const rankings = {}
  $('tr.team-rankings-stats').each((_, tr) => {
    const rank = Number($(tr).find('span.rank').first().text().trim())
    const href = $(tr).find('td.team a').attr('href') || ''
    const abbrMatch = href.match(/\/nfl\/teams\/([A-Za-z]+)\//)
    if (!abbrMatch || !Number.isInteger(rank) || rank < 1 || rank > 32) return
    const canonical = normalizeSourceAbbr(abbrMatch[1])
    if (!(canonical in rankings)) rankings[canonical] = rank
  })

  let publishedDate = null
  const datePublished = html.match(/"datePublished":"([^"]+)"/)
  if (datePublished) publishedDate = datePublished[1].slice(0, 10)
  const author = html.match(/"author":\[[^\]]*?"name":"([^"]+)"/) || html.match(/"author":\s*\{[^}]*?"name":"([^"]+)"/)

  return {
    publisher: 'CBS Sports',
    title,
    week: extractWeekFromTitle(title),
    publishedDate,
    author: author ? author[1] : undefined,
    rankings,
  }
}

/**
 * Parses a numbered-list rankings article ("1. San Francisco 49ers (11-1) ..."),
 * the format used by the USA TODAY ballot syndicated on Yahoo Sports. The parenthetical
 * may be a record (10-2) or the author's previous rank (18); both are accepted and the
 * parenthetical is not used for movement either way (movement comes from the registry).
 */
export function parseNumberedListRankings(html) {
  const $ = cheerio.load(html)
  const title = $('title').first().text().replace(/\s+/g, ' ').trim()
  $('script,style,svg,noscript').remove()
  const text = $.root()
    .text()
    .replace(/(\s*Advertisement)+/gi, ' ')
    .replace(/\s+/g, ' ')

  // Find every "N." rank marker independently, then parse the team name and
  // parenthetical immediately after it. Iterating markers (instead of one global
  // entry regex) means a failed entry cannot swallow the following valid entries.
  const rankings = {}
  const markerPattern = /(?<!\d)(\d{1,2})\.\s+/g
  let marker
  while ((marker = markerPattern.exec(text)) !== null) {
    const rank = Number(marker[1])
    if (rank < 1 || rank > 32) continue
    const rest = text.slice(markerPattern.lastIndex, markerPattern.lastIndex + 80)
    const entry = rest.match(/^([A-Z][A-Za-z0-9 ']{1,39}?)\s+\((?:\d+-\d+(?:-\d+)?|\d{1,2})\)/)
    if (!entry) continue
    const name = entry[1].trim()
    for (const [nickname, abbr] of Object.entries(NFL_TEAM_ABBREVIATIONS)) {
      if (new RegExp(`\\b${nickname}\\b`, 'i').test(name)) {
        const canonical = normalizeSourceAbbr(abbr)
        if (!(canonical in rankings)) rankings[canonical] = rank
        break
      }
    }
  }

  let publishedDate = null
  const meta =
    html.match(/property="article:published_time" content="([^"]+)"/) ||
    html.match(/"datePublished":"([^"]+)"/)
  if (meta) publishedDate = meta[1].slice(0, 10)
  const author = html.match(/"author":\s*\{[^}]*?"name":"([^"]+)"/)

  return {
    publisher: 'USA TODAY Sports',
    title,
    week: extractWeekFromTitle(title),
    publishedDate,
    author: author ? author[1] : undefined,
    rankings,
  }
}

/**
 * Merges multiple validated ballots into a consensus ordering.
 * Teams are ordered by mean rank across ballots; ties break on median, then abbreviation
 * (deterministic). Returns { order: [abbr...], sourceRanks: { abbr: { publisher: rank } } }.
 */
export function buildConsensus(ballots) {
  const sourceRanks = {}
  for (const abbr of CANONICAL_ABBREVIATIONS) {
    sourceRanks[abbr] = {}
    for (const ballot of ballots) sourceRanks[abbr][ballot.publisher] = ballot.rankings[abbr]
  }
  const statsFor = (abbr) => {
    const values = Object.values(sourceRanks[abbr]).sort((a, b) => a - b)
    const mean = values.reduce((s, v) => s + v, 0) / values.length
    const mid = Math.floor(values.length / 2)
    const median = values.length % 2 ? values[mid] : (values[mid - 1] + values[mid]) / 2
    return { mean, median }
  }
  const order = [...CANONICAL_ABBREVIATIONS].sort((a, b) => {
    const sa = statsFor(a)
    const sb = statsFor(b)
    if (sa.mean !== sb.mean) return sa.mean - sb.mean
    if (sa.median !== sb.median) return sa.median - sb.median
    return a.localeCompare(b)
  })
  return { order, sourceRanks }
}

const escapeTs = (value) => String(value).replace(/\\/g, '\\\\').replace(/'/g, "\\'")

/**
 * Serializes a registry edition to a TypeScript object literal matching the
 * existing POWER_RANKINGS_REGISTRY style (two-space indent, single quotes).
 */
export function serializeEdition(edition) {
  const lines = []
  lines.push('  {')
  lines.push(`    season: ${edition.season},`)
  lines.push(`    week: ${edition.week},`)
  lines.push(`    verifiedOn: '${edition.verifiedOn}',`)
  if (edition.consensus) lines.push('    consensus: true,')
  lines.push('    source: {')
  lines.push(`      publisher: '${escapeTs(edition.source.publisher)}',`)
  lines.push(`      title: '${escapeTs(edition.source.title)}',`)
  lines.push(`      url: '${escapeTs(edition.source.url)}',`)
  lines.push(`      publishedDate: '${edition.source.publishedDate}',`)
  lines.push(`      season: ${edition.source.season},`)
  lines.push(`      week: ${edition.source.week},`)
  if (edition.source.author) lines.push(`      author: '${escapeTs(edition.source.author)}',`)
  lines.push('    },')
  if (edition.sources && edition.sources.length > 1) {
    lines.push('    sources: [')
    for (const s of edition.sources) {
      lines.push('      {')
      lines.push(`        publisher: '${escapeTs(s.publisher)}',`)
      lines.push(`        title: '${escapeTs(s.title)}',`)
      lines.push(`        url: '${escapeTs(s.url)}',`)
      lines.push(`        publishedDate: '${s.publishedDate}',`)
      lines.push(`        season: ${s.season},`)
      lines.push(`        week: ${s.week},`)
      if (s.author) lines.push(`        author: '${escapeTs(s.author)}',`)
      lines.push('      },')
    }
    lines.push('    ],')
  }
  lines.push('    rankings: {')
  const ordered = Object.entries(edition.rankings).sort((a, b) => a[1].rank - b[1].rank)
  for (const [abbr, entry] of ordered) {
    const parts = [`rank: ${entry.rank}`]
    if (typeof entry.previousRank === 'number') parts.push(`previousRank: ${entry.previousRank}`)
    if (typeof entry.change === 'number') parts.push(`change: ${entry.change}`)
    if (entry.sourceRanks) {
      const inner = Object.entries(entry.sourceRanks)
        .map(([pub, r]) => `'${escapeTs(pub)}': ${r}`)
        .join(', ')
      parts.push(`sourceRanks: { ${inner} }`)
    }
    if (entry.note) parts.push(`note: '${escapeTs(entry.note)}'`)
    lines.push(`      ${abbr}: { ${parts.join(', ')} },`)
  }
  lines.push('    },')
  lines.push('  },')
  return lines.join('\n')
}

/** Inserts a serialized edition at the top of POWER_RANKINGS_REGISTRY in the registry source. */
export function insertEditionIntoRegistrySource(sourceText, serializedEdition) {
  const marker = 'export const POWER_RANKINGS_REGISTRY: WeeklyPowerRankingsEdition[] = ['
  const idx = sourceText.indexOf(marker)
  if (idx < 0) throw new Error('POWER_RANKINGS_REGISTRY marker not found in registry file')
  const insertAt = idx + marker.length
  return `${sourceText.slice(0, insertAt)}\n${serializedEdition}${sourceText.slice(insertAt)}`
}

/**
 * Discovers USA TODAY / Yahoo Sports power rankings articles via Bing News RSS.
 */
async function discoverYahooArticles(week) {
  const queries = [
    `site:sports.yahoo.com NFL power rankings week ${week}`,
    `"NFL Power Rankings" week ${week} Yahoo Sports`,
    `NFL power rankings week ${week}`,
  ]
  const urls = []
  const seen = new Set()
  for (const q of queries) {
    try {
      const res = await fetch(
        `https://www.bing.com/news/search?format=rss&q=${encodeURIComponent(q)}`,
        { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(15000) }
      )
      if (!res.ok) continue
      const xml = await res.text()
      const $ = cheerio.load(xml, { xmlMode: true })
      $('item').each((_, item) => {
        const link = $(item).children('link').text()
        const real = new URL(link.replace(/&amp;/g, '&')).searchParams.get('url') || link
        if (/^https:\/\/sports\.yahoo\.com\/(nfl\/)?articles\//.test(real) && !seen.has(real)) {
          seen.add(real)
          urls.push(real)
        }
      })
    } catch {
      // Continue with the next query
    }
  }
  return urls.slice(0, 6)
}

async function collectBallots(targetWeek, season) {
  const ballots = []
  const attempts = []

  const tryBallot = async (label, url, parser) => {
    try {
      const html = await fetchHtml(url)
      const parsed = parser(html)
      const validation = validateBallot(parsed.rankings)
      if (!parsed.week) {
        attempts.push({ source: label, url, ok: false, reason: 'no week label in title', title: parsed.title })
        return
      }
      if (parsed.week > targetWeek) {
        attempts.push({ source: label, url, ok: false, reason: `labelled future week ${parsed.week}`, title: parsed.title })
        return
      }
      if (!validation.ok) {
        attempts.push({
          source: label,
          url,
          ok: false,
          reason: `incomplete ballot (${32 - validation.missing.length}/32 teams${validation.badRanks ? ', ranks not a 1-32 permutation' : ''})`,
          title: parsed.title,
        })
        return
      }
      if (ballots.some((b) => b.publisher === parsed.publisher && b.week === parsed.week)) {
        attempts.push({ source: label, url, ok: false, reason: 'duplicate publisher ballot', title: parsed.title })
        return
      }
      ballots.push({ ...parsed, url, season })
      attempts.push({ source: label, url, ok: true, week: parsed.week, title: parsed.title })
    } catch (err) {
      attempts.push({ source: label, url, ok: false, reason: err.message })
    }
  }

  // Source 1: CBS Sports stable rankings page
  await tryBallot('cbs', CBS_POWER_RANKINGS_URL, parseCbsPowerRankings)

  // Source 2: USA TODAY Sports ballot via Yahoo Sports syndication (Bing News discovery)
  const yahooUrls = URL_OVERRIDES.length ? [] : await discoverYahooArticles(targetWeek)
  for (const url of yahooUrls) {
    if (ballots.some((b) => b.publisher === 'USA TODAY Sports' && b.week === targetWeek)) break
    await tryBallot('yahoo', url, parseNumberedListRankings)
  }

  // Manual URL overrides: parser auto-detected from content
  for (const url of URL_OVERRIDES) {
    await tryBallot('manual', url, (html) =>
      html.includes('table-power-rankings') ? parseCbsPowerRankings(html) : parseNumberedListRankings(html)
    )
  }

  return { ballots, attempts }
}

async function main() {
  console.log('🏈 NFL Power Rankings Ingestion Starting...')

  const latestEdition = POWER_RANKINGS_REGISTRY[0]
  console.log(`📚 Registry latest: Season ${latestEdition.season}, Week ${latestEdition.week} (${latestEdition.source.publisher})`)

  let targetWeek = WEEK_OVERRIDE
  let targetSeason = 2026
  if (!targetWeek) {
    try {
      const sb = await fetchJson(ESPN_API)
      targetWeek = sb.week?.number || latestEdition.week + 1
      targetSeason = sb.season?.year || 2026
    } catch (err) {
      console.warn(`Could not reach ESPN schedule (${err.message}); targeting Week ${latestEdition.week + 1}.`)
      targetWeek = latestEdition.week + 1
    }
  }
  console.log(`🎯 Target: Season ${targetSeason}, Week ${targetWeek}`)

  const report = {
    status: 'no-new-ballots',
    targetWeek,
    targetSeason,
    registryWeek: latestEdition.week,
    registrySeason: latestEdition.season,
    ballots: [],
    attempts: [],
  }

  if (latestEdition.week >= targetWeek && latestEdition.season === targetSeason) {
    report.status = 'up-to-date'
    console.log(`✅ Registry already covers Week ${latestEdition.week}; nothing to do.`)
    if (REPORT_FILE) fs.writeFileSync(REPORT_FILE, JSON.stringify(report, null, 2))
    return
  }

  const { ballots, attempts } = await collectBallots(targetWeek, targetSeason)
  report.attempts = attempts
  report.ballots = ballots.map((b) => ({ publisher: b.publisher, week: b.week, url: b.url, title: b.title }))

  for (const attempt of attempts) {
    console.log(`  ${attempt.ok ? '✅' : '⚠️'} ${attempt.source}: ${attempt.ok ? `Week ${attempt.week} ballot OK` : attempt.reason} (${attempt.url})`)
  }

  const usable = ballots.filter((b) => b.week > latestEdition.week)
  if (usable.length === 0) {
    console.log('No newer valid power rankings ballot found; registry unchanged.')
    if (REPORT_FILE) fs.writeFileSync(REPORT_FILE, JSON.stringify(report, null, 2))
    return
  }

  const newestWeek = Math.max(...usable.map((b) => b.week))
  const weekBallots = usable
    .filter((b) => b.week === newestWeek)
    .sort((a, b) => a.publisher.localeCompare(b.publisher))
  const isConsensus = weekBallots.length > 1
  console.log(`🗳️  Week ${newestWeek}: ${weekBallots.length} valid ballot(s): ${weekBallots.map((b) => b.publisher).join(', ')}${isConsensus ? ' (consensus)' : ''}`)

  // Build the new edition's rankings with movement against the registry's previous edition.
  const previous = latestEdition.season === targetSeason ? latestEdition : null
  const previousRankOf = (abbr) => previous?.rankings?.[abbr]?.rank

  const publishers = weekBallots.map((b) => b.publisher)
  const rankings = {}
  let sourceRanks = null
  if (isConsensus) {
    const consensus = buildConsensus(weekBallots)
    sourceRanks = consensus.sourceRanks
    consensus.order.forEach((abbr, i) => {
      const previousRank = previousRankOf(abbr)
      rankings[abbr] = {
        rank: i + 1,
        ...(typeof previousRank === 'number' ? { previousRank, change: previousRank - (i + 1) } : {}),
        sourceRanks: sourceRanks[abbr],
      }
    })
  } else {
    const ballot = weekBallots[0]
    for (const abbr of CANONICAL_ABBREVIATIONS) {
      const rank = ballot.rankings[abbr]
      const previousRank = previousRankOf(abbr)
      rankings[abbr] = {
        rank,
        ...(typeof previousRank === 'number' ? { previousRank, change: previousRank - rank } : {}),
      }
    }
  }
  rankings.FNE = {
    ...rankings.NE,
    note: 'Patriots alias',
  }

  const publishedDate = weekBallots.map((b) => b.publishedDate).filter(Boolean).sort().at(-1) || ''
  const edition = {
    season: targetSeason,
    week: newestWeek,
    verifiedOn: new Date().toISOString().slice(0, 10),
    consensus: isConsensus || undefined,
    source: {
      publisher: isConsensus ? publishers.join(' / ') : weekBallots[0].publisher,
      title: isConsensus
        ? `NFL power rankings Week ${newestWeek} consensus (${publishers.join(' + ')})`
        : weekBallots[0].title,
      url: weekBallots[0].url,
      publishedDate,
      season: targetSeason,
      week: newestWeek,
      author: isConsensus ? `Consensus of ${weekBallots.length} ballots (mean rank)` : weekBallots[0].author,
    },
    sources: isConsensus
      ? weekBallots.map((b) => ({
          publisher: b.publisher,
          title: b.title,
          url: b.url,
          publishedDate: b.publishedDate || '',
          season: targetSeason,
          week: b.week,
          author: b.author,
        }))
      : undefined,
    rankings,
  }

  console.log(`🏆 Week ${newestWeek} top 5: ${Object.entries(rankings).filter(([a]) => a !== 'FNE').sort((a, b) => a[1].rank - b[1].rank).slice(0, 5).map(([a, e]) => `${a} #${e.rank}`).join(', ')}`)

  if (DRY_RUN) {
    console.log('[dry-run] Registry not written. Serialized edition preview:')
    console.log(serializeEdition(edition))
    report.status = 'updated'
    report.dryRun = true
    report.edition = { week: newestWeek, publishers }
    if (REPORT_FILE) fs.writeFileSync(REPORT_FILE, JSON.stringify(report, null, 2))
    return
  }

  const sourceText = fs.readFileSync(REGISTRY_FILE, 'utf8')
  const updated = insertEditionIntoRegistrySource(sourceText, serializeEdition(edition))
  fs.writeFileSync(REGISTRY_FILE, updated)
  console.log(`✅ Ingested Week ${newestWeek} power rankings into the registry (${edition.source.publisher}).`)

  report.status = 'updated'
  report.edition = { week: newestWeek, publishers }
  if (REPORT_FILE) fs.writeFileSync(REPORT_FILE, JSON.stringify(report, null, 2))
}

const isMainModule =
  process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href

if (isMainModule) {
  main().catch((err) => {
    console.error('Fatal ingestion error:', err)
    process.exit(1)
  })
}
