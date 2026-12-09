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
