import test from 'node:test'
import assert from 'node:assert/strict'
import { evaluateGames } from './audit-announcers.mjs'

const NOW = Date.parse('2026-12-09T12:00:00Z')
const at = (hoursFromNow) => new Date(NOW + hoursFromNow * 3600000).toISOString()

const game = (over = {}) => ({
  season: 2026,
  week: 15,
  away: 'KC',
  home: 'BUF',
  kickoff: at(24),
  networks: 'CBS',
  name: 'KC @ BUF',
  ...over,
})

const noEntry = () => undefined
const opts = (over = {}) => ({
  now: NOW,
  withinHours: 72,
  updateReasons: new Map(),
  findEntry: noEntry,
  registryEntries: [],
  ...over,
})

test('a game within 72h without a verified crew is a warning, never an error', () => {
  const { rows, missingSoon, errors } = evaluateGames([game()], opts())
  assert.equal(missingSoon.length, 1)
  assert.equal(missingSoon[0].reason, 'no verified crew in registry')
  assert.equal(errors.length, 0)
  assert.equal(rows[0].crew, 'MISSING')
})

test('a live game (kickoff under 4h ago) without a crew still warns but does not error', () => {
  const { missingSoon, errors } = evaluateGames([game({ kickoff: at(-2) })], opts())
  assert.equal(missingSoon.length, 1)
  assert.equal(errors.length, 0)
})

test('a game beyond the 72h window without a crew is neither warning nor error', () => {
  const { missingSoon, errors } = evaluateGames([game({ kickoff: at(96) })], opts())
  assert.equal(missingSoon.length, 0)
  assert.equal(errors.length, 0)
})

test('a long-played game without a recorded crew is ignored', () => {
  const { rows, missingSoon, errors } = evaluateGames([game({ kickoff: at(-6) })], opts())
  assert.equal(missingSoon.length, 0)
  assert.equal(errors.length, 0)
  assert.equal(rows[0].crew, 'played (no crew recorded)')
})

test('unmatched reasons from the updater are attached to the warning', () => {
  const updateReasons = new Map([['2026|15|BUF|KC', { reason: 'single source only', detail: 'Yahoo only' }]])
  const { missingSoon } = evaluateGames([game()], opts({ updateReasons }))
  assert.equal(missingSoon[0].reason, 'single source only')
  assert.equal(missingSoon[0].detail, 'Yahoo only')
})

test('a network mismatch stays a hard error', () => {
  const findEntry = () => ({ network: 'FOX', kickoffUtc: at(24) })
  const { errors, missingSoon } = evaluateGames([game()], opts({ findEntry }))
  assert.equal(errors.length, 1)
  assert.match(errors[0], /registry says "FOX" but ESPN lists "CBS"/)
  assert.equal(missingSoon.length, 0)
})

test('a kickoff moved by more than 30 minutes stays a hard error', () => {
  const findEntry = () => ({ network: 'CBS', kickoffUtc: at(25.5) })
  const { errors } = evaluateGames([game()], opts({ findEntry }))
  assert.equal(errors.length, 1)
  assert.match(errors[0], /kickoff moved/)
})

test('a registry entry ESPN does not recognise stays a hard error', () => {
  const registryEntries = [{ season: 2026, week: 15, away: 'DAL', home: 'PHI' }]
  const { errors } = evaluateGames([game()], opts({ registryEntries }))
  assert.equal(errors.length, 1)
  assert.match(errors[0], /not on ESPN's schedule/)
})

test('a verified entry with matching network and kickoff produces no warnings or errors', () => {
  const findEntry = () => ({ network: 'CBS', kickoffUtc: at(24) })
  const { rows, missingSoon, errors } = evaluateGames([game()], opts({ findEntry }))
  assert.equal(missingSoon.length, 0)
  assert.equal(errors.length, 0)
  assert.equal(rows[0].crew, 'verified')
})

test('same-day double-booking within 8 hours is a hard error', () => {
  const g1 = game({ away: 'LV', home: 'NYJ', kickoff: '2026-11-01T18:00:00Z', networks: 'FOX', name: 'LV @ NYJ' })
  const g2 = game({ away: 'LAC', home: 'LAR', kickoff: '2026-11-01T21:05:00Z', networks: 'FOX', name: 'LAC @ LAR' })
  const findEntry = (_s, _w, away) =>
    away === 'LV'
      ? { network: 'FOX', kickoffUtc: g1.kickoff, playByPlay: 'Chris Myers', analysts: ['Jonathan Vilma'], sideline: ['Megan Olivi'] }
      : { network: 'FOX', kickoffUtc: g2.kickoff, playByPlay: 'Adam Amin', analysts: ['Jonathan Vilma'], sideline: ['Kristina Pink'] }
  const { errors } = evaluateGames([g1, g2], opts({ findEntry }))
  assert.equal(errors.length, 1)
  assert.match(errors[0], /Double-booking.*Jonathan Vilma/)
})

test('postseason registry entries do not trigger errors when auditing regular season weeks', () => {
  const registryEntries = [{ season: 2026, seasonType: 3, week: 1, away: 'DAL', home: 'PHI' }]
  const { errors } = evaluateGames([game({ week: 1, seasonType: 2 })], opts({ registryEntries }))
  assert.equal(errors.length, 0)
})
