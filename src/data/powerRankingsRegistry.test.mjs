import test from 'node:test'
import assert from 'node:assert/strict'
import {
  POWER_RANKINGS_REGISTRY,
  NFL_TEAM_ABBREVIATIONS,
  normalizePowerRankingTeam,
  getLatestPowerRankingsEdition,
  getWeeklyPowerRankingsEdition,
  getAuthoritativePowerRankingsMap,
  getTeamPowerRank,
  getTeamPowerRankDetail,
  getPowerRankTierStyle,
  NFL_POWER_RANKINGS,
} from './powerRankingsRegistry.ts'

test('Power Rankings Registry: Ingestion and structure integrity', () => {
  assert.ok(Array.isArray(POWER_RANKINGS_REGISTRY), 'Registry should be an array')
  assert.ok(POWER_RANKINGS_REGISTRY.length >= 2, 'Should contain at least the two most recent editions')

  const latest = getLatestPowerRankingsEdition()
  const newestWeek = Math.max(...POWER_RANKINGS_REGISTRY.map((e) => e.week))
  assert.equal(latest, POWER_RANKINGS_REGISTRY[0], 'Latest edition should sit at the top of the registry')
  assert.equal(latest.week, newestWeek, 'Latest edition should be the newest week in the registry')
  assert.ok(latest.season >= 2026)
  assert.ok(latest.source.title.length > 0)
  assert.ok(latest.source.url.startsWith('https://'))
  assert.ok(typeof latest.source.publisher === 'string' && latest.source.publisher.length > 0)
  if (latest.consensus) {
    assert.ok(Array.isArray(latest.sources) && latest.sources.length >= 2, 'Consensus editions record every ballot')
    for (const entry of Object.values(latest.rankings)) {
      assert.ok(entry.sourceRanks && Object.keys(entry.sourceRanks).length >= 2, 'Consensus entries record per-source ranks')
    }
  }

  // Verify all 32 franchises are accounted for in latest edition
  const abbreviations = Object.values(NFL_TEAM_ABBREVIATIONS)
  for (const abbr of abbreviations) {
    const entry = latest.rankings[abbr]
    assert.ok(entry, `Expected team ${abbr} to be ranked in the latest edition`)
    assert.ok(entry.rank >= 1 && entry.rank <= 32, `Rank for ${abbr} should be between 1 and 32`)
  }

  // Ranks form a clean 1..32 permutation (FNE alias aside)
  const ranks = abbreviations.map((a) => latest.rankings[a].rank).sort((x, y) => x - y)
  assert.deepEqual(ranks, Array.from({ length: 32 }, (_, i) => i + 1), 'Latest edition ranks must be a 1-32 permutation')
})

test('Power Rankings Registry: normalizePowerRankingTeam handles aliases, casing, whitespace, and nullish inputs', () => {
  assert.equal(normalizePowerRankingTeam('kc'), 'KC')
  assert.equal(normalizePowerRankingTeam('  buf  '), 'BUF')
  assert.equal(normalizePowerRankingTeam('fne'), 'NE')
  assert.equal(normalizePowerRankingTeam('FNE'), 'NE')
  assert.equal(normalizePowerRankingTeam('NE'), 'NE')
  assert.equal(normalizePowerRankingTeam(null), '')
  assert.equal(normalizePowerRankingTeam(undefined), '')
  assert.equal(normalizePowerRankingTeam(''), '')
})

test('Power Rankings Registry: getWeeklyPowerRankingsEdition falls back cleanly on unknown week/season', () => {
  const w9 = getWeeklyPowerRankingsEdition(9, 2026)
  assert.equal(w9.week, 9)

  const w8 = getWeeklyPowerRankingsEdition(8, 2026)
  assert.equal(w8.week, 8)

  const fallback = getWeeklyPowerRankingsEdition(99, 1999)
  assert.equal(fallback, getLatestPowerRankingsEdition(), 'Unknown week/season should fall back to latest edition')
})

test('Power Rankings Registry: getAuthoritativePowerRankingsMap generates complete map', () => {
  const latest = getLatestPowerRankingsEdition()
  const map = getAuthoritativePowerRankingsMap(latest.week)
  assert.equal(map.SF, latest.rankings.SF.rank)
  assert.equal(map.BUF, latest.rankings.BUF.rank)
  assert.equal(Object.keys(map).length >= 32, true)

  // Backward compatibility object mirrors the latest edition
  assert.equal(NFL_POWER_RANKINGS.SF, latest.rankings.SF.rank)
  assert.equal(NFL_POWER_RANKINGS.MIA, latest.rankings.MIA.rank)
})

test('Power Rankings Registry: getTeamPowerRank handles unranked teams and Patriots alias fallback', () => {
  const latest = getLatestPowerRankingsEdition()
  assert.equal(getTeamPowerRank('NONEXISTENT'), 20)
  assert.equal(getTeamPowerRank(''), 20)
  assert.equal(getTeamPowerRank(undefined), 20)
  assert.equal(getTeamPowerRank('FNE'), latest.rankings.NE.rank)
  assert.equal(getTeamPowerRank('NE'), latest.rankings.NE.rank)
  assert.equal(getTeamPowerRank('SF'), latest.rankings.SF.rank)
})

test('Power Rankings Registry: getTeamPowerRankDetail calculates change and handles missing entries', () => {
  const latest = getLatestPowerRankingsEdition()
  const denEntry = latest.rankings.DEN
  const den = getTeamPowerRankDetail('DEN')
  assert.equal(den.rank, denEntry.rank)
  assert.equal(den.previousRank, denEntry.previousRank)
  assert.equal(
    den.change,
    typeof denEntry.change === 'number'
      ? denEntry.change
      : typeof denEntry.previousRank === 'number'
        ? denEntry.previousRank - denEntry.rank
        : 0
  )
  assert.equal(den.source, latest.source)

  const unk = getTeamPowerRankDetail('NONEXISTENT')
  assert.equal(unk.rank, 20)
  assert.equal(unk.change, 0)

  const fne = getTeamPowerRankDetail('FNE')
  assert.equal(fne.rank, latest.rankings.NE.rank)

  // Edge case: explicit historical week where change property is not present in entry (derives previousRank - rank or 0)
  const detW8 = getTeamPowerRankDetail('DET', 8)
  assert.equal(detW8.rank, 4)
  assert.equal(detW8.previousRank, 4)
  assert.equal(detW8.change, 0)
})

test('Power Rankings Registry: getPowerRankTierStyle returns proper tokens across all tiers', () => {
  assert.equal(getPowerRankTierStyle(3).tierLabel, 'Top 5 Elite')
  assert.equal(getPowerRankTierStyle(7).tierLabel, 'Top 10 Contender')
  assert.equal(getPowerRankTierStyle(12).tierLabel, 'Playoff Hunt')
  assert.equal(getPowerRankTierStyle(18).tierLabel, 'Mid Tier')
  assert.equal(getPowerRankTierStyle(29).tierLabel, 'Rebuilding')
})
