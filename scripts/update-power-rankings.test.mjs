import test from 'node:test'
import assert from 'node:assert/strict'
import {
  parseCbsPowerRankings,
  parseNumberedListRankings,
  validateBallot,
  buildConsensus,
  serializeEdition,
  insertEditionIntoRegistrySource,
  extractWeekFromTitle,
} from './update-power-rankings.mjs'
import { NFL_TEAM_ABBREVIATIONS } from '../src/data/powerRankingsRegistry.ts'

const ALL_TEAMS = [...new Set(Object.values(NFL_TEAM_ABBREVIATIONS))].sort()

const fullBallotFromOrder = (order) =>
  Object.fromEntries(order.map((abbr, i) => [abbr, i + 1]))

const CBS_FIXTURE = `
<html><head><title>Prisco's NFL Week 14 Power Rankings: Steelers changing the narrative - CBS Sports</title>
<script type="application/ld+json">{"datePublished":"2026-12-08T09:59:23+00:00","author":[{"name":"Pete Prisco"}]}</script></head>
<body><table class="table-power-rankings"><tbody>
<tr class="team-rankings-stats"><td><span class="rank">1</span></td><td class="team"><a href="https://www.cbssports.com/nfl/teams/SF/san-francisco-49ers/">49ers</a></td></tr>
<tr class="team-rankings-stats"><td><span class="rank">2</span></td><td class="team"><a href="https://www.cbssports.com/nfl/teams/JAC/jacksonville-jaguars/">Jaguars</a></td></tr>
<tr class="team-rankings-stats"><td><span class="rank">3</span></td><td class="team"><a href="https://www.cbssports.com/nfl/teams/WAS/washington-commanders/">Commanders</a></td></tr>
</tbody></table></body></html>`

const LIST_FIXTURE = `
<html><head><title>Week 14 NFL Power Rankings: 49ers emerge at No. 1 in top 5 shake-up - Yahoo Sports</title>
<script type="application/ld+json">{"author":{"name":"Joe Smith, Touchdown Wire"},"datePublished":"2026-12-09T21:36:25Z"}</script></head>
<body><article>
<p>The latest edition of our NFL Power Rankings is here. Advertisement Advertisement 1. San Francisco 49ers (11-1) The 49ers kept their win streak alive.</p>
<p>They hold a four-game lead in the NFC.2. Buffalo Bills (10-2) The Bills fell victim to a divisional sweep.</p>
<p>3. Chicago Bears (10-2) The Bears picked up a marquee win.</p>
<p>4. Denver Broncos (9-3) The Broncos got back on track. 5. Kansas City Chiefs (9-3) Speaking of the Chiefs.</p>
</article></body></html>`

test('extractWeekFromTitle reads week labels from article titles', () => {
  assert.equal(extractWeekFromTitle("Prisco's NFL Week 14 Power Rankings - CBS Sports"), 14)
  assert.equal(extractWeekFromTitle('Week 9 NFL Power Rankings: Broncos climb'), 9)
  assert.equal(extractWeekFromTitle('No week here'), null)
})

test('parseCbsPowerRankings parses the stable CBS table and normalises aliases', () => {
  const ballot = parseCbsPowerRankings(CBS_FIXTURE)
  assert.equal(ballot.publisher, 'CBS Sports')
  assert.equal(ballot.week, 14)
  assert.equal(ballot.publishedDate, '2026-12-08')
  assert.equal(ballot.author, 'Pete Prisco')
  assert.equal(ballot.rankings.SF, 1)
  assert.equal(ballot.rankings.JAX, 2, 'CBS alias JAC must map to JAX')
  assert.equal(ballot.rankings.WSH, 3, 'CBS alias WAS must map to WSH')
})

test('parseNumberedListRankings survives ad glue and sentence boundaries', () => {
  const ballot = parseNumberedListRankings(LIST_FIXTURE)
  assert.equal(ballot.publisher, 'USA TODAY Sports')
  assert.equal(ballot.week, 14)
  assert.equal(ballot.publishedDate, '2026-12-09')
  assert.equal(ballot.author, 'Joe Smith, Touchdown Wire')
  assert.equal(ballot.rankings.SF, 1, 'Entry after Advertisement glue must parse')
  assert.equal(ballot.rankings.BUF, 2, 'Entry glued to a sentence period must parse')
  assert.equal(ballot.rankings.CHI, 3)
  assert.equal(ballot.rankings.DEN, 4)
  assert.equal(ballot.rankings.KC, 5)
})

test('validateBallot requires all 32 teams and a clean 1-32 permutation', () => {
  const full = fullBallotFromOrder(ALL_TEAMS)
  assert.equal(validateBallot(full).ok, true)

  const missingOne = { ...full }
  delete missingOne.MIA
  assert.equal(validateBallot(missingOne).ok, false)

  const duplicated = { ...full, MIA: full.SF }
  assert.equal(validateBallot(duplicated).ok, false)
})

test('buildConsensus orders by mean rank with deterministic tie-breaks', () => {
  const orderA = [...ALL_TEAMS]
  const orderB = [...ALL_TEAMS]
  // Swap the first two teams in ballot B: both end up with mean 1.5
  ;[orderB[0], orderB[1]] = [orderB[1], orderB[0]]
  const ballots = [
    { publisher: 'CBS Sports', rankings: fullBallotFromOrder(orderA) },
    { publisher: 'USA TODAY Sports', rankings: fullBallotFromOrder(orderB) },
  ]
  const { order, sourceRanks } = buildConsensus(ballots)
  assert.equal(order.length, 32)
  const tied = [orderA[0], orderA[1]].sort()
  assert.deepEqual([order[0], order[1]], tied, 'Tied means fall back to alphabetical order')
  assert.equal(order[2], orderA[2])
  assert.deepEqual(sourceRanks[orderA[0]], { 'CBS Sports': 1, 'USA TODAY Sports': 2 })
})

test('serializeEdition round-trips as a plain object and keeps provenance', () => {
  const edition = {
    season: 2026,
    week: 14,
    verifiedOn: '2026-12-10',
    consensus: true,
    source: {
      publisher: 'CBS Sports / USA TODAY Sports',
      title: "Prisco's NFL Week 14 Power Rankings",
      url: 'https://www.cbssports.com/nfl/powerrankings/',
      publishedDate: '2026-12-09',
      season: 2026,
      week: 14,
      author: 'Consensus of 2 ballots (mean rank)',
    },
    sources: [
      {
        publisher: 'CBS Sports',
        title: 'A title',
        url: 'https://example.com/a',
        publishedDate: '2026-12-08',
        season: 2026,
        week: 14,
      },
      {
        publisher: 'USA TODAY Sports',
        title: 'B title',
        url: 'https://example.com/b',
        publishedDate: '2026-12-09',
        season: 2026,
        week: 14,
      },
    ],
    rankings: {
      SF: { rank: 1, previousRank: 1, change: 0, sourceRanks: { 'CBS Sports': 1, 'USA TODAY Sports': 1 } },
      MIA: { rank: 32, previousRank: 30, change: -2, sourceRanks: { 'CBS Sports': 31, 'USA TODAY Sports': 32 } },
      NE: { rank: 15, previousRank: 16, change: 1, sourceRanks: { 'CBS Sports': 16, 'USA TODAY Sports': 15 } },
      FNE: { rank: 15, previousRank: 16, change: 1, note: 'Patriots alias' },
    },
  }
  const serialized = serializeEdition(edition)
  const roundTripped = new Function(`return (${serialized.replace(/,\s*$/, '')})`)()
  assert.equal(roundTripped.week, 14)
  assert.equal(roundTripped.consensus, true)
  assert.equal(roundTripped.source.title, "Prisco's NFL Week 14 Power Rankings", 'Single quotes must be escaped')
  assert.equal(roundTripped.sources.length, 2)
  assert.deepEqual(roundTripped.rankings.SF.sourceRanks, { 'CBS Sports': 1, 'USA TODAY Sports': 1 })
  assert.equal(roundTripped.rankings.FNE.note, 'Patriots alias')
})

test('insertEditionIntoRegistrySource inserts at the top of the registry array', () => {
  const sourceText = [
    'export const POWER_RANKINGS_REGISTRY: WeeklyPowerRankingsEdition[] = [',
    '  {',
    '    season: 2026,',
    '    week: 11,',
    '  },',
    ']',
  ].join('\n')
  const updated = insertEditionIntoRegistrySource(sourceText, '  {\n    week: 14,\n  },')
  const week14 = updated.indexOf('week: 14')
  const week11 = updated.indexOf('week: 11')
  assert.ok(week14 > -1 && week11 > -1)
  assert.ok(week14 < week11, 'New edition must be inserted before the existing latest')
  assert.throws(() => insertEditionIntoRegistrySource('no marker here', 'x'), /marker not found/)
})
