/**
 * Fact-checked NFL broadcast crews — the ONLY source of announcer names shown in the UI.
 *
 * RULES (enforced by announcerRegistry.test.mjs and scripts/audit-announcers.mjs):
 *  1. Never add a crew from memory, last season, or "who usually calls this network's games".
 *     Crews change game-to-game (Week 4 2026 alone had 7 distinct CBS crews and 5 FOX crews).
 *  2. Every entry needs at least one https source and the date you checked it (`verifiedOn`).
 *  3. Entries are keyed by season + week + the two teams. A crew never carries over to another
 *     week, even for the same matchup.
 *  4. Use ESPN's team abbreviations (the Patriots are `NE` here; the UI's `FNE` is normalised).
 *  5. If a game has no entry the UI shows "Crew not yet published" rather than guessing.
 *
 * Weekly workflow: run `npm run audit:announcers`, find the published pairings
 * (506sports.com, network press releases, or the Akron Beacon Journal / Yahoo weekly list),
 * add one entry per game, then re-run the audit and `npm test`.
 */

export interface AnnouncerSource {
  label: string
  url: string
}

export interface VerifiedGameCrew {
  season: number
  /** ESPN season type: 1 = preseason, 2 = regular season (default), 3 = postseason. */
  seasonType?: number
  week: number
  /** ESPN abbreviation of the visiting team. */
  away: string
  /** ESPN abbreviation of the home team. */
  home: string
  /** Scheduled kickoff (ISO-8601 UTC) — used to detect booth double-bookings. */
  kickoffUtc: string
  network: string
  playByPlay: string
  /** Colour analysts, in booth order. */
  analysts: string[]
  /** Sideline reporters, in on-air order. May be empty if none were announced. */
  sideline: string[]
  sources: AnnouncerSource[]
  /** Date (YYYY-MM-DD) the crew was last checked against the sources. */
  verifiedOn: string
  /** Confirmed UK TV broadcast partner (e.g. Channel 5 free-to-air, Sky Sports NFL) */
  ukTv?: string
  ukTvShort?: string
  ukTvChannelNumber?: string
  /** Confirmed UK Radio broadcast partner (e.g. talkSPORT 2, BBC Radio 5 Live) */
  ukRadio?: string
  ukRadioShort?: string
  ukRadioFrequency?: string
}

const YAHOO_WEEK4 = {
  label: 'Yahoo Sports / Akron Beacon Journal — NFL schedule and announcer pairings for Week 4',
  url: 'https://sports.yahoo.com/articles/nfl-schedule-announcer-pairings-week-125515895.html',
}

const SOURCES_WEEK5 = {
  label: '506 Sports / Yahoo Sports — NFL schedule and announcer pairings for Week 5',
  url: 'https://506sports.com/nfl.php?yr=2026&wk=5',
}

const SOURCES_WEEK6 = {
  label: '506 Sports / Yahoo Sports — NFL schedule and announcer pairings for Week 6',
  url: 'https://506sports.com/nfl.php?yr=2026&wk=6',
}

const SOURCES_WEEK7 = {
  label: '506 Sports / 210 Sports Blog — NFL schedule and announcer pairings for Week 7',
  url: 'https://506sports.com/nfl.php?yr=2026&wk=7',
}


export const ANNOUNCER_REGISTRY: readonly VerifiedGameCrew[] = [
  // ---------------------------------------------------------------------------
  // 2026 — Week 1 (retrospectively verified 2026-12-20)
  // ---------------------------------------------------------------------------
  {
    season: 2026, week: 1, away: 'NE', home: 'SEA', kickoffUtc: '2026-09-10T00:20Z',
    network: 'NBC',
    playByPlay: 'Mike Tirico', analysts: ['Cris Collinsworth'], sideline: ['Melissa Stark', 'Kaylee Hartung'],
    sources: [{ label: 'Awful Announcing — Your 2026 NFL Week 1 announcing schedule', url: 'https://awfulannouncing.com/nfl/week-1-announcing-schedule-2026.html' }, { label: 'NBC Sports — Sunday Night Football 2026 schedule', url: 'https://www.nbcuniversal.com/article/how-watch-everything-2026-fall-sports-lineup-across-nbcuniversal' }],
    verifiedOn: '2026-12-20',
  },
  {
    season: 2026, week: 1, away: 'SF', home: 'LAR', kickoffUtc: '2026-09-11T00:35Z',
    network: 'Netflix',
    playByPlay: 'Noah Eagle', analysts: ['Luke Kuechly'], sideline: ['Tom Pelissero', 'MJ Acosta-Ruiz'],
    sources: [{ label: 'Awful Announcing — Your 2026 NFL Week 1 announcing schedule', url: 'https://awfulannouncing.com/nfl/week-1-announcing-schedule-2026.html' }, { label: 'Netflix Tudum — NFL on Netflix 2026 schedule', url: 'https://www.netflix.com/tudum/features/nfl-on-netflix-schedule' }],
    verifiedOn: '2026-12-20',
  },
  {
    season: 2026, week: 1, away: 'TB', home: 'CIN', kickoffUtc: '2026-09-13T17:00Z',
    network: 'FOX',
    playByPlay: 'Kevin Kugler', analysts: ['Daryl Johnston'], sideline: ['Allison Williams'],
    sources: [{ label: 'Awful Announcing — Your 2026 NFL Week 1 announcing schedule', url: 'https://awfulannouncing.com/nfl/week-1-announcing-schedule-2026.html' }, { label: 'Programming Insider — NFL 2026 Regular Season Week 1 TV and Announcer Schedule', url: 'https://programminginsider.com/nfl-2026-regular-season-week-1-tv-and-announcer-schedule/' }],
    verifiedOn: '2026-12-20',
  },
  {
    season: 2026, week: 1, away: 'NO', home: 'DET', kickoffUtc: '2026-09-13T17:00Z',
    network: 'FOX',
    playByPlay: 'Kenny Albert', analysts: ['Jonathan Vilma'], sideline: ['Megan Olivi'],
    sources: [{ label: 'Awful Announcing — Your 2026 NFL Week 1 announcing schedule', url: 'https://awfulannouncing.com/nfl/week-1-announcing-schedule-2026.html' }, { label: 'Programming Insider — NFL 2026 Regular Season Week 1 TV and Announcer Schedule', url: 'https://programminginsider.com/nfl-2026-regular-season-week-1-tv-and-announcer-schedule/' }],
    verifiedOn: '2026-12-20',
  },
  {
    season: 2026, week: 1, away: 'NYJ', home: 'TEN', kickoffUtc: '2026-09-13T17:00Z',
    network: 'CBS',
    playByPlay: 'Spero Dedes', analysts: ['Adam Archuleta'], sideline: ['Aditi Kinkhabwala'],
    sources: [{ label: 'Awful Announcing — Your 2026 NFL Week 1 announcing schedule', url: 'https://awfulannouncing.com/nfl/week-1-announcing-schedule-2026.html' }, { label: 'Programming Insider — NFL 2026 Regular Season Week 1 TV and Announcer Schedule', url: 'https://programminginsider.com/nfl-2026-regular-season-week-1-tv-and-announcer-schedule/' }],
    verifiedOn: '2026-12-20',
  },
  {
    season: 2026, week: 1, away: 'BAL', home: 'IND', kickoffUtc: '2026-09-13T17:00Z',
    network: 'CBS',
    playByPlay: 'Andrew Catalon', analysts: ['Logan Ryan'], sideline: ['AJ Ross'],
    sources: [{ label: 'Awful Announcing — Your 2026 NFL Week 1 announcing schedule', url: 'https://awfulannouncing.com/nfl/week-1-announcing-schedule-2026.html' }, { label: 'Programming Insider — NFL 2026 Regular Season Week 1 TV and Announcer Schedule', url: 'https://programminginsider.com/nfl-2026-regular-season-week-1-tv-and-announcer-schedule/' }],
    verifiedOn: '2026-12-20',
  },
  {
    season: 2026, week: 1, away: 'ATL', home: 'PIT', kickoffUtc: '2026-09-13T17:00Z',
    network: 'FOX',
    playByPlay: 'Joe Davis', analysts: ['Greg Olsen'], sideline: ['Pam Oliver'],
    sources: [{ label: 'Awful Announcing — Your 2026 NFL Week 1 announcing schedule', url: 'https://awfulannouncing.com/nfl/week-1-announcing-schedule-2026.html' }, { label: 'Programming Insider — NFL 2026 Regular Season Week 1 TV and Announcer Schedule', url: 'https://programminginsider.com/nfl-2026-regular-season-week-1-tv-and-announcer-schedule/' }],
    verifiedOn: '2026-12-20',
  },
  {
    season: 2026, week: 1, away: 'CHI', home: 'CAR', kickoffUtc: '2026-09-13T17:00Z',
    network: 'FOX',
    playByPlay: 'Adam Amin', analysts: ['Drew Brees'], sideline: ['Kristina Pink'],
    sources: [{ label: 'Awful Announcing — Your 2026 NFL Week 1 announcing schedule', url: 'https://awfulannouncing.com/nfl/week-1-announcing-schedule-2026.html' }, { label: 'Programming Insider — NFL 2026 Regular Season Week 1 TV and Announcer Schedule', url: 'https://programminginsider.com/nfl-2026-regular-season-week-1-tv-and-announcer-schedule/' }],
    verifiedOn: '2026-12-20',
  },
  {
    season: 2026, week: 1, away: 'CLE', home: 'JAX', kickoffUtc: '2026-09-13T17:00Z',
    network: 'CBS',
    playByPlay: 'Tom McCarthy', analysts: ['Robert Turbin'], sideline: ['Tiffany Blackmon'],
    sources: [{ label: 'Awful Announcing — Your 2026 NFL Week 1 announcing schedule', url: 'https://awfulannouncing.com/nfl/week-1-announcing-schedule-2026.html' }, { label: 'Programming Insider — NFL 2026 Regular Season Week 1 TV and Announcer Schedule', url: 'https://programminginsider.com/nfl-2026-regular-season-week-1-tv-and-announcer-schedule/' }],
    verifiedOn: '2026-12-20',
  },
  {
    season: 2026, week: 1, away: 'BUF', home: 'HOU', kickoffUtc: '2026-09-13T17:00Z',
    network: 'CBS',
    playByPlay: 'Ian Eagle', analysts: ['Ross Tucker'], sideline: ['Evan Washburn'],
    sources: [{ label: 'Awful Announcing — Your 2026 NFL Week 1 announcing schedule', url: 'https://awfulannouncing.com/nfl/week-1-announcing-schedule-2026.html' }, { label: 'Programming Insider — NFL 2026 Regular Season Week 1 TV and Announcer Schedule', url: 'https://programminginsider.com/nfl-2026-regular-season-week-1-tv-and-announcer-schedule/' }],
    verifiedOn: '2026-12-20',
  },
  {
    season: 2026, week: 1, away: 'MIA', home: 'LV', kickoffUtc: '2026-09-13T20:25Z',
    network: 'FOX',
    playByPlay: 'Chris Myers', analysts: ['Mark Schlereth'], sideline: ['Jen Hale'],
    sources: [{ label: 'Awful Announcing — Your 2026 NFL Week 1 announcing schedule', url: 'https://awfulannouncing.com/nfl/week-1-announcing-schedule-2026.html' }, { label: 'Programming Insider — NFL 2026 Regular Season Week 1 TV and Announcer Schedule', url: 'https://programminginsider.com/nfl-2026-regular-season-week-1-tv-and-announcer-schedule/' }],
    verifiedOn: '2026-12-20',
  },
  {
    season: 2026, week: 1, away: 'GB', home: 'MIN', kickoffUtc: '2026-09-13T20:25Z',
    network: 'CBS',
    playByPlay: 'Jim Nantz', analysts: ['J.J. Watt'], sideline: ['Tracy Wolfson'],
    sources: [{ label: 'Awful Announcing — Your 2026 NFL Week 1 announcing schedule', url: 'https://awfulannouncing.com/nfl/week-1-announcing-schedule-2026.html' }, { label: 'Programming Insider — NFL 2026 Regular Season Week 1 TV and Announcer Schedule', url: 'https://programminginsider.com/nfl-2026-regular-season-week-1-tv-and-announcer-schedule/' }],
    verifiedOn: '2026-12-20',
  },
  {
    season: 2026, week: 1, away: 'WSH', home: 'PHI', kickoffUtc: '2026-09-13T20:25Z',
    network: 'FOX',
    playByPlay: 'Kevin Burkhardt', analysts: ['Tom Brady'], sideline: ['Erin Andrews', 'Tom Rinaldi'],
    sources: [{ label: 'Awful Announcing — Your 2026 NFL Week 1 announcing schedule', url: 'https://awfulannouncing.com/nfl/week-1-announcing-schedule-2026.html' }, { label: 'Programming Insider — NFL 2026 Regular Season Week 1 TV and Announcer Schedule', url: 'https://programminginsider.com/nfl-2026-regular-season-week-1-tv-and-announcer-schedule/' }],
    verifiedOn: '2026-12-20',
  },
  {
    season: 2026, week: 1, away: 'ARI', home: 'LAC', kickoffUtc: '2026-09-13T20:25Z',
    network: 'CBS',
    playByPlay: 'Kevin Harlan', analysts: ['Trent Green'], sideline: ['Melanie Collins'],
    sources: [{ label: 'Awful Announcing — Your 2026 NFL Week 1 announcing schedule', url: 'https://awfulannouncing.com/nfl/week-1-announcing-schedule-2026.html' }, { label: 'Programming Insider — NFL 2026 Regular Season Week 1 TV and Announcer Schedule', url: 'https://programminginsider.com/nfl-2026-regular-season-week-1-tv-and-announcer-schedule/' }],
    verifiedOn: '2026-12-20',
  },
  {
    season: 2026, week: 1, away: 'DAL', home: 'NYG', kickoffUtc: '2026-09-14T00:20Z',
    network: 'NBC',
    playByPlay: 'Mike Tirico', analysts: ['Cris Collinsworth'], sideline: ['Melissa Stark'],
    sources: [{ label: 'Awful Announcing — Your 2026 NFL Week 1 announcing schedule', url: 'https://awfulannouncing.com/nfl/week-1-announcing-schedule-2026.html' }, { label: 'NBC Sports — Sunday Night Football 2026 schedule', url: 'https://www.nbcuniversal.com/article/how-watch-everything-2026-fall-sports-lineup-across-nbcuniversal' }],
    verifiedOn: '2026-12-20',
  },
  {
    season: 2026, week: 1, away: 'DEN', home: 'KC', kickoffUtc: '2026-09-15T00:15Z',
    network: 'ESPN / ABC',
    playByPlay: 'Joe Buck', analysts: ['Troy Aikman'], sideline: ['Lisa Salters'],
    sources: [{ label: 'Awful Announcing — Your 2026 NFL Week 1 announcing schedule', url: 'https://awfulannouncing.com/nfl/week-1-announcing-schedule-2026.html' }, { label: 'Programming Insider — NFL 2026 Regular Season Week 1 TV and Announcer Schedule', url: 'https://programminginsider.com/nfl-2026-regular-season-week-1-tv-and-announcer-schedule/' }],
    verifiedOn: '2026-12-20',
  },
  // ---------------------------------------------------------------------------
  // 2026 — Week 2 (retrospectively verified 2026-12-20)
  // ---------------------------------------------------------------------------
  {
    season: 2026, week: 2, away: 'DET', home: 'BUF', kickoffUtc: '2026-09-18T00:15Z',
    network: 'Amazon Prime Video',
    playByPlay: 'Al Michaels', analysts: ['Kirk Herbstreit'], sideline: ['Kaylee Hartung'],
    sources: [{ label: 'Awful Announcing — Your 2026 NFL Week 2 announcing schedule', url: 'https://awfulannouncing.com/nfl/week-2-announcing-schedule-2026.html' }, { label: 'Programming Insider — NFL 2026 Regular Season Week 2 TV and Announcer Schedule', url: 'https://programminginsider.com/nfl-2026-regular-season-week-2-tv-and-announcer-schedule/' }],
    verifiedOn: '2026-12-20',
  },
  {
    season: 2026, week: 2, away: 'CAR', home: 'ATL', kickoffUtc: '2026-09-20T17:00Z',
    network: 'FOX',
    playByPlay: 'Tim Brando', analysts: ['Matt Millen'], sideline: ['Sarah Kustok'],
    sources: [{ label: 'Awful Announcing — Your 2026 NFL Week 2 announcing schedule', url: 'https://awfulannouncing.com/nfl/week-2-announcing-schedule-2026.html' }, { label: 'Programming Insider — NFL 2026 Regular Season Week 2 TV and Announcer Schedule', url: 'https://programminginsider.com/nfl-2026-regular-season-week-2-tv-and-announcer-schedule/' }],
    verifiedOn: '2026-12-20',
  },
  {
    season: 2026, week: 2, away: 'MIN', home: 'CHI', kickoffUtc: '2026-09-20T17:00Z',
    network: 'FOX',
    playByPlay: 'Joe Davis', analysts: ['Greg Olsen'], sideline: ['Pam Oliver'],
    sources: [{ label: 'Awful Announcing — Your 2026 NFL Week 2 announcing schedule', url: 'https://awfulannouncing.com/nfl/week-2-announcing-schedule-2026.html' }, { label: 'Programming Insider — NFL 2026 Regular Season Week 2 TV and Announcer Schedule', url: 'https://programminginsider.com/nfl-2026-regular-season-week-2-tv-and-announcer-schedule/' }],
    verifiedOn: '2026-12-20',
  },
  {
    season: 2026, week: 2, away: 'PHI', home: 'TEN', kickoffUtc: '2026-09-20T17:00Z',
    network: 'FOX',
    playByPlay: 'Adam Amin', analysts: ['Drew Brees'], sideline: ['Kristina Pink'],
    sources: [{ label: 'Awful Announcing — Your 2026 NFL Week 2 announcing schedule', url: 'https://awfulannouncing.com/nfl/week-2-announcing-schedule-2026.html' }, { label: 'Programming Insider — NFL 2026 Regular Season Week 2 TV and Announcer Schedule', url: 'https://programminginsider.com/nfl-2026-regular-season-week-2-tv-and-announcer-schedule/' }],
    verifiedOn: '2026-12-20',
  },
  {
    season: 2026, week: 2, away: 'PIT', home: 'NE', kickoffUtc: '2026-09-20T17:00Z',
    network: 'CBS',
    playByPlay: 'Jim Nantz', analysts: ['J.J. Watt'], sideline: ['Tracy Wolfson'],
    sources: [{ label: 'Awful Announcing — Your 2026 NFL Week 2 announcing schedule', url: 'https://awfulannouncing.com/nfl/week-2-announcing-schedule-2026.html' }, { label: 'Programming Insider — NFL 2026 Regular Season Week 2 TV and Announcer Schedule', url: 'https://programminginsider.com/nfl-2026-regular-season-week-2-tv-and-announcer-schedule/' }],
    verifiedOn: '2026-12-20',
  },
  {
    season: 2026, week: 2, away: 'GB', home: 'NYJ', kickoffUtc: '2026-09-20T17:00Z',
    network: 'FOX',
    playByPlay: 'Kenny Albert', analysts: ['Jonathan Vilma'], sideline: ['Jen Hale'],
    sources: [{ label: 'Awful Announcing — Your 2026 NFL Week 2 announcing schedule', url: 'https://awfulannouncing.com/nfl/week-2-announcing-schedule-2026.html' }, { label: 'Programming Insider — NFL 2026 Regular Season Week 2 TV and Announcer Schedule', url: 'https://programminginsider.com/nfl-2026-regular-season-week-2-tv-and-announcer-schedule/' }],
    verifiedOn: '2026-12-20',
  },
  {
    season: 2026, week: 2, away: 'CLE', home: 'TB', kickoffUtc: '2026-09-20T17:00Z',
    network: 'CBS',
    playByPlay: 'Tom McCarthy', analysts: ['Robert Turbin'], sideline: ['Tiffany Blackmon'],
    sources: [{ label: 'Awful Announcing — Your 2026 NFL Week 2 announcing schedule', url: 'https://awfulannouncing.com/nfl/week-2-announcing-schedule-2026.html' }, { label: 'Programming Insider — NFL 2026 Regular Season Week 2 TV and Announcer Schedule', url: 'https://programminginsider.com/nfl-2026-regular-season-week-2-tv-and-announcer-schedule/' }],
    verifiedOn: '2026-12-20',
  },
  {
    season: 2026, week: 2, away: 'NO', home: 'BAL', kickoffUtc: '2026-09-20T17:00Z',
    network: 'CBS',
    playByPlay: 'Spero Dedes', analysts: ['Adam Archuleta'], sideline: ['Aditi Kinkhabwala'],
    sources: [{ label: 'Awful Announcing — Your 2026 NFL Week 2 announcing schedule', url: 'https://awfulannouncing.com/nfl/week-2-announcing-schedule-2026.html' }, { label: 'Programming Insider — NFL 2026 Regular Season Week 2 TV and Announcer Schedule', url: 'https://programminginsider.com/nfl-2026-regular-season-week-2-tv-and-announcer-schedule/' }],
    verifiedOn: '2026-12-20',
  },
  {
    season: 2026, week: 2, away: 'CIN', home: 'HOU', kickoffUtc: '2026-09-20T17:00Z',
    network: 'CBS',
    playByPlay: 'Kevin Harlan', analysts: ['Trent Green'], sideline: ['Melanie Collins'],
    sources: [{ label: 'Awful Announcing — Your 2026 NFL Week 2 announcing schedule', url: 'https://awfulannouncing.com/nfl/week-2-announcing-schedule-2026.html' }, { label: 'Programming Insider — NFL 2026 Regular Season Week 2 TV and Announcer Schedule', url: 'https://programminginsider.com/nfl-2026-regular-season-week-2-tv-and-announcer-schedule/' }],
    verifiedOn: '2026-12-20',
  },
  {
    season: 2026, week: 2, away: 'JAX', home: 'DEN', kickoffUtc: '2026-09-20T20:05Z',
    network: 'CBS',
    playByPlay: 'Ian Eagle', analysts: ['Ross Tucker'], sideline: ['Evan Washburn'],
    sources: [{ label: 'Awful Announcing — Your 2026 NFL Week 2 announcing schedule', url: 'https://awfulannouncing.com/nfl/week-2-announcing-schedule-2026.html' }, { label: 'Programming Insider — NFL 2026 Regular Season Week 2 TV and Announcer Schedule', url: 'https://programminginsider.com/nfl-2026-regular-season-week-2-tv-and-announcer-schedule/' }],
    verifiedOn: '2026-12-20',
  },
  {
    season: 2026, week: 2, away: 'LV', home: 'LAC', kickoffUtc: '2026-09-20T20:05Z',
    network: 'CBS',
    playByPlay: 'Andrew Catalon', analysts: ['Logan Ryan'], sideline: ['AJ Ross'],
    sources: [{ label: 'Awful Announcing — Your 2026 NFL Week 2 announcing schedule', url: 'https://awfulannouncing.com/nfl/week-2-announcing-schedule-2026.html' }, { label: 'Programming Insider — NFL 2026 Regular Season Week 2 TV and Announcer Schedule', url: 'https://programminginsider.com/nfl-2026-regular-season-week-2-tv-and-announcer-schedule/' }],
    verifiedOn: '2026-12-20',
  },
  {
    season: 2026, week: 2, away: 'WSH', home: 'DAL', kickoffUtc: '2026-09-20T20:25Z',
    network: 'FOX',
    playByPlay: 'Kevin Burkhardt', analysts: ['Tom Brady'], sideline: ['Erin Andrews', 'Tom Rinaldi'],
    sources: [{ label: 'Awful Announcing — Your 2026 NFL Week 2 announcing schedule', url: 'https://awfulannouncing.com/nfl/week-2-announcing-schedule-2026.html' }, { label: 'Programming Insider — NFL 2026 Regular Season Week 2 TV and Announcer Schedule', url: 'https://programminginsider.com/nfl-2026-regular-season-week-2-tv-and-announcer-schedule/' }],
    verifiedOn: '2026-12-20',
  },
  {
    season: 2026, week: 2, away: 'SEA', home: 'ARI', kickoffUtc: '2026-09-20T20:25Z',
    network: 'FOX',
    playByPlay: 'Chris Myers', analysts: ['Mark Schlereth'], sideline: ['Megan Olivi'],
    sources: [{ label: 'Awful Announcing — Your 2026 NFL Week 2 announcing schedule', url: 'https://awfulannouncing.com/nfl/week-2-announcing-schedule-2026.html' }, { label: 'Programming Insider — NFL 2026 Regular Season Week 2 TV and Announcer Schedule', url: 'https://programminginsider.com/nfl-2026-regular-season-week-2-tv-and-announcer-schedule/' }],
    verifiedOn: '2026-12-20',
  },
  {
    season: 2026, week: 2, away: 'MIA', home: 'SF', kickoffUtc: '2026-09-20T20:25Z',
    network: 'FOX',
    playByPlay: 'Kevin Kugler', analysts: ['Daryl Johnston'], sideline: ['Allison Williams'],
    sources: [{ label: 'Awful Announcing — Your 2026 NFL Week 2 announcing schedule', url: 'https://awfulannouncing.com/nfl/week-2-announcing-schedule-2026.html' }, { label: 'Programming Insider — NFL 2026 Regular Season Week 2 TV and Announcer Schedule', url: 'https://programminginsider.com/nfl-2026-regular-season-week-2-tv-and-announcer-schedule/' }],
    verifiedOn: '2026-12-20',
  },
  {
    season: 2026, week: 2, away: 'IND', home: 'KC', kickoffUtc: '2026-09-21T00:20Z',
    network: 'NBC',
    playByPlay: 'Mike Tirico', analysts: ['Cris Collinsworth'], sideline: ['Melissa Stark'],
    sources: [{ label: 'Awful Announcing — Your 2026 NFL Week 2 announcing schedule', url: 'https://awfulannouncing.com/nfl/week-2-announcing-schedule-2026.html' }, { label: 'NBC Sports — Sunday Night Football 2026 schedule', url: 'https://www.nbcuniversal.com/article/how-watch-everything-2026-fall-sports-lineup-across-nbcuniversal' }],
    verifiedOn: '2026-12-20',
  },
  {
    season: 2026, week: 2, away: 'NYG', home: 'LAR', kickoffUtc: '2026-09-22T00:15Z',
    network: 'ESPN / ABC',
    playByPlay: 'Joe Buck', analysts: ['Troy Aikman'], sideline: ['Lisa Salters'],
    sources: [{ label: 'Awful Announcing — Your 2026 NFL Week 2 announcing schedule', url: 'https://awfulannouncing.com/nfl/week-2-announcing-schedule-2026.html' }, { label: 'ESPN Monday Night Football official crew', url: 'https://www.espn.com/nfl' }],
    verifiedOn: '2026-12-20',
  },
  // ---------------------------------------------------------------------------
  // 2026 — Week 3 (retrospectively verified 2026-12-20)
  // ---------------------------------------------------------------------------
  {
    season: 2026, week: 3, away: 'ATL', home: 'GB', kickoffUtc: '2026-09-25T00:15Z',
    network: 'Amazon Prime Video',
    playByPlay: 'Al Michaels', analysts: ['Kirk Herbstreit'], sideline: ['Kaylee Hartung'],
    sources: [{ label: 'Awful Announcing — Your 2026 NFL Week 3 announcing schedule', url: 'https://awfulannouncing.com/nfl/week-3-announcing-schedule-2026.html' }, { label: 'Programming Insider — NFL 2026 Regular Season Week 3 TV and Announcer Schedule', url: 'https://programminginsider.com/nfl-2026-regular-season-week-3-tv-and-announcer-schedule/' }],
    verifiedOn: '2026-12-20',
  },
  {
    season: 2026, week: 3, away: 'LAC', home: 'BUF', kickoffUtc: '2026-09-27T17:00Z',
    network: 'FOX',
    playByPlay: 'Kevin Burkhardt', analysts: ['Tom Brady'], sideline: ['Erin Andrews', 'Tom Rinaldi'],
    sources: [{ label: 'Awful Announcing — Your 2026 NFL Week 3 announcing schedule', url: 'https://awfulannouncing.com/nfl/week-3-announcing-schedule-2026.html' }, { label: 'Programming Insider — NFL 2026 Regular Season Week 3 TV and Announcer Schedule', url: 'https://programminginsider.com/nfl-2026-regular-season-week-3-tv-and-announcer-schedule/' }],
    verifiedOn: '2026-12-20',
  },
  {
    season: 2026, week: 3, away: 'CAR', home: 'CLE', kickoffUtc: '2026-09-27T17:00Z',
    network: 'FOX',
    playByPlay: 'Chris Myers', analysts: ['Mark Schlereth'], sideline: ['Jen Hale'],
    sources: [{ label: 'Awful Announcing — Your 2026 NFL Week 3 announcing schedule', url: 'https://awfulannouncing.com/nfl/week-3-announcing-schedule-2026.html' }, { label: 'Programming Insider — NFL 2026 Regular Season Week 3 TV and Announcer Schedule', url: 'https://programminginsider.com/nfl-2026-regular-season-week-3-tv-and-announcer-schedule/' }],
    verifiedOn: '2026-12-20',
  },
  {
    season: 2026, week: 3, away: 'NYJ', home: 'DET', kickoffUtc: '2026-09-27T17:00Z',
    network: 'FOX',
    playByPlay: 'Adam Amin', analysts: ['Drew Brees'], sideline: ['Kristina Pink'],
    sources: [{ label: 'Awful Announcing — Your 2026 NFL Week 3 announcing schedule', url: 'https://awfulannouncing.com/nfl/week-3-announcing-schedule-2026.html' }, { label: 'Detroit Lions — Ways to Watch Jets at Lions Week 3', url: 'https://www.detroitlions.com/news/lions-vs-jets-how-to-watch-listen-and-follow-2026' }],
    verifiedOn: '2026-12-20',
  },
  {
    season: 2026, week: 3, away: 'HOU', home: 'IND', kickoffUtc: '2026-09-27T17:00Z',
    network: 'CBS',
    playByPlay: 'Tom McCarthy', analysts: ['Robert Turbin'], sideline: ['Tiffany Blackmon'],
    sources: [{ label: 'Awful Announcing — Your 2026 NFL Week 3 announcing schedule', url: 'https://awfulannouncing.com/nfl/week-3-announcing-schedule-2026.html' }, { label: 'Programming Insider — NFL 2026 Regular Season Week 3 TV and Announcer Schedule', url: 'https://programminginsider.com/nfl-2026-regular-season-week-3-tv-and-announcer-schedule/' }],
    verifiedOn: '2026-12-20',
  },
  {
    season: 2026, week: 3, away: 'KC', home: 'MIA', kickoffUtc: '2026-09-27T17:00Z',
    network: 'CBS',
    playByPlay: 'Kevin Harlan', analysts: ['Trent Green'], sideline: ['Melanie Collins'],
    sources: [{ label: 'Awful Announcing — Your 2026 NFL Week 3 announcing schedule', url: 'https://awfulannouncing.com/nfl/week-3-announcing-schedule-2026.html' }, { label: 'Programming Insider — NFL 2026 Regular Season Week 3 TV and Announcer Schedule', url: 'https://programminginsider.com/nfl-2026-regular-season-week-3-tv-and-announcer-schedule/' }],
    verifiedOn: '2026-12-20',
  },
  {
    season: 2026, week: 3, away: 'TEN', home: 'NYG', kickoffUtc: '2026-09-27T17:00Z',
    network: 'CBS',
    playByPlay: 'Andrew Catalon', analysts: ['Logan Ryan'], sideline: ['AJ Ross'],
    sources: [{ label: 'Awful Announcing — Your 2026 NFL Week 3 announcing schedule', url: 'https://awfulannouncing.com/nfl/week-3-announcing-schedule-2026.html' }, { label: 'Programming Insider — NFL 2026 Regular Season Week 3 TV and Announcer Schedule', url: 'https://programminginsider.com/nfl-2026-regular-season-week-3-tv-and-announcer-schedule/' }],
    verifiedOn: '2026-12-20',
  },
  {
    season: 2026, week: 3, away: 'CIN', home: 'PIT', kickoffUtc: '2026-09-27T17:00Z',
    network: 'CBS',
    playByPlay: 'Ian Eagle', analysts: ['Ross Tucker'], sideline: ['Evan Washburn'],
    sources: [{ label: 'Awful Announcing — Your 2026 NFL Week 3 announcing schedule', url: 'https://awfulannouncing.com/nfl/week-3-announcing-schedule-2026.html' }, { label: 'Programming Insider — NFL 2026 Regular Season Week 3 TV and Announcer Schedule', url: 'https://programminginsider.com/nfl-2026-regular-season-week-3-tv-and-announcer-schedule/' }],
    verifiedOn: '2026-12-20',
  },
  {
    season: 2026, week: 3, away: 'SEA', home: 'WSH', kickoffUtc: '2026-09-27T17:00Z',
    network: 'FOX',
    playByPlay: 'Joe Davis', analysts: ['Greg Olsen'], sideline: ['Pam Oliver'],
    sources: [{ label: 'Awful Announcing — Your 2026 NFL Week 3 announcing schedule', url: 'https://awfulannouncing.com/nfl/week-3-announcing-schedule-2026.html' }, { label: 'Programming Insider — NFL 2026 Regular Season Week 3 TV and Announcer Schedule', url: 'https://programminginsider.com/nfl-2026-regular-season-week-3-tv-and-announcer-schedule/' }],
    verifiedOn: '2026-12-20',
  },
  {
    season: 2026, week: 3, away: 'NE', home: 'JAX', kickoffUtc: '2026-09-27T17:00Z',
    network: 'CBS',
    playByPlay: 'Spero Dedes', analysts: ['Adam Archuleta'], sideline: ['Aditi Kinkhabwala'],
    sources: [{ label: 'Awful Announcing — Your 2026 NFL Week 3 announcing schedule', url: 'https://awfulannouncing.com/nfl/week-3-announcing-schedule-2026.html' }, { label: 'Programming Insider — NFL 2026 Regular Season Week 3 TV and Announcer Schedule', url: 'https://programminginsider.com/nfl-2026-regular-season-week-3-tv-and-announcer-schedule/' }],
    verifiedOn: '2026-12-20',
  },
  {
    season: 2026, week: 3, away: 'ARI', home: 'SF', kickoffUtc: '2026-09-27T20:05Z',
    network: 'FOX',
    playByPlay: 'Kevin Kugler', analysts: ['Daryl Johnston'], sideline: ['Allison Williams'],
    sources: [{ label: 'Awful Announcing — Your 2026 NFL Week 3 announcing schedule', url: 'https://awfulannouncing.com/nfl/week-3-announcing-schedule-2026.html' }, { label: 'Programming Insider — NFL 2026 Regular Season Week 3 TV and Announcer Schedule', url: 'https://programminginsider.com/nfl-2026-regular-season-week-3-tv-and-announcer-schedule/' }],
    verifiedOn: '2026-12-20',
  },
  {
    season: 2026, week: 3, away: 'MIN', home: 'TB', kickoffUtc: '2026-09-27T20:05Z',
    network: 'FOX',
    playByPlay: 'Kenny Albert', analysts: ['Jonathan Vilma'], sideline: ['Megan Olivi'],
    sources: [{ label: 'Awful Announcing — Your 2026 NFL Week 3 announcing schedule', url: 'https://awfulannouncing.com/nfl/week-3-announcing-schedule-2026.html' }, { label: 'Programming Insider — NFL 2026 Regular Season Week 3 TV and Announcer Schedule', url: 'https://programminginsider.com/nfl-2026-regular-season-week-3-tv-and-announcer-schedule/' }],
    verifiedOn: '2026-12-20',
  },
  {
    season: 2026, week: 3, away: 'BAL', home: 'DAL', kickoffUtc: '2026-09-27T20:25Z',
    network: 'CBS',
    playByPlay: 'Jim Nantz', analysts: ['J.J. Watt'], sideline: ['Tracy Wolfson'],
    sources: [{ label: 'Awful Announcing — Your 2026 NFL Week 3 announcing schedule', url: 'https://awfulannouncing.com/nfl/week-3-announcing-schedule-2026.html' }, { label: 'Programming Insider — NFL 2026 Regular Season Week 3 TV and Announcer Schedule', url: 'https://programminginsider.com/nfl-2026-regular-season-week-3-tv-and-announcer-schedule/' }],
    verifiedOn: '2026-12-20',
  },
  {
    season: 2026, week: 3, away: 'LV', home: 'NO', kickoffUtc: '2026-09-27T20:25Z',
    network: 'CBS',
    playByPlay: 'Chris Lewis', analysts: ['Luke Kuechly'], sideline: ['Amanda Balionis'],
    sources: [{ label: 'Awful Announcing — Your 2026 NFL Week 3 announcing schedule', url: 'https://awfulannouncing.com/nfl/week-3-announcing-schedule-2026.html' }, { label: 'Programming Insider — NFL 2026 Regular Season Week 3 TV and Announcer Schedule', url: 'https://programminginsider.com/nfl-2026-regular-season-week-3-tv-and-announcer-schedule/' }],
    verifiedOn: '2026-12-20',
  },
  {
    season: 2026, week: 3, away: 'LAR', home: 'DEN', kickoffUtc: '2026-09-28T00:20Z',
    network: 'NBC',
    playByPlay: 'Mike Tirico', analysts: ['Cris Collinsworth'], sideline: ['Melissa Stark'],
    sources: [{ label: 'Awful Announcing — Your 2026 NFL Week 3 announcing schedule', url: 'https://awfulannouncing.com/nfl/week-3-announcing-schedule-2026.html' }, { label: 'NBC Sports — Sunday Night Football 2026 schedule', url: 'https://www.nbcuniversal.com/article/how-watch-everything-2026-fall-sports-lineup-across-nbcuniversal' }],
    verifiedOn: '2026-12-20',
  },
  {
    season: 2026, week: 3, away: 'PHI', home: 'CHI', kickoffUtc: '2026-09-29T00:15Z',
    network: 'ESPN / ABC',
    playByPlay: 'Joe Buck', analysts: ['Troy Aikman'], sideline: ['Lisa Salters', 'Laura Rutledge'],
    sources: [{ label: 'Awful Announcing — Your 2026 NFL Week 3 announcing schedule', url: 'https://awfulannouncing.com/nfl/week-3-announcing-schedule-2026.html' }, { label: 'Programming Insider — NFL 2026 Regular Season Week 3 TV and Announcer Schedule', url: 'https://programminginsider.com/nfl-2026-regular-season-week-3-tv-and-announcer-schedule/' }],
    verifiedOn: '2026-12-20',
  },
  // ---------------------------------------------------------------------------
  // 2026 — Week 4
  // ---------------------------------------------------------------------------
  {
    season: 2026, week: 4, away: 'PIT', home: 'CLE', kickoffUtc: '2026-10-02T00:15:00Z',
    network: 'Amazon Prime Video',
    playByPlay: 'Al Michaels', analysts: ['Kirk Herbstreit'], sideline: ['Kaylee Hartung'],
    sources: [
      { label: '506 Sports (via search; page itself blocked to automated fetch)', url: 'https://506sports.com' },
      { label: '210 Sports Blog (via search)', url: 'https://210sportsblog.com' },
    ],
    verifiedOn: '2026-10-04',
  },
  {
    season: 2026, week: 4, away: 'IND', home: 'WSH', kickoffUtc: '2026-10-04T13:30:00Z',
    network: 'NFL Network',
    playByPlay: 'Dave Pasch', analysts: ['Kurt Warner', 'Jason Kelce'], sideline: ['Molly McGrath'],
    sources: [YAHOO_WEEK4],
    verifiedOn: '2026-10-04',
    ukTv: 'Sky Sports NFL & Channel 5 (Free-to-Air)',
    ukTvShort: 'Sky Sports & Channel 5',
    ukTvChannelNumber: 'Freeview 5 • Sky 105/407 • Virgin 105/507',
    ukRadio: 'talkSPORT 2 (Full Live Match Commentary)',
    ukRadioShort: 'talkSPORT 2',
    ukRadioFrequency: 'DAB Digital Radio • talkSPORT App',
  },
  {
    season: 2026, week: 4, away: 'TEN', home: 'BAL', kickoffUtc: '2026-10-04T17:00:00Z',
    network: 'CBS',
    playByPlay: 'Chris Lewis', analysts: ['Luke Kuechly'], sideline: ['Amanda Balionis'],
    sources: [YAHOO_WEEK4],
    verifiedOn: '2026-10-04',
  },
  {
    season: 2026, week: 4, away: 'NE', home: 'BUF', kickoffUtc: '2026-10-04T17:00:00Z',
    network: 'CBS',
    playByPlay: 'Ian Eagle', analysts: ['Ross Tucker'], sideline: ['Evan Washburn'],
    sources: [YAHOO_WEEK4],
    verifiedOn: '2026-10-04',
  },
  {
    season: 2026, week: 4, away: 'NYJ', home: 'CHI', kickoffUtc: '2026-10-04T17:00:00Z',
    network: 'FOX',
    playByPlay: 'Tim Brando', analysts: ['Drew Brees'], sideline: ['Kristina Pink'],
    sources: [YAHOO_WEEK4],
    verifiedOn: '2026-10-04',
  },
  {
    season: 2026, week: 4, away: 'JAX', home: 'CIN', kickoffUtc: '2026-10-04T17:00:00Z',
    network: 'CBS',
    playByPlay: 'Tom McCarthy', analysts: ['Robert Turbin'], sideline: ['Tiffany Blackmon'],
    sources: [YAHOO_WEEK4],
    verifiedOn: '2026-10-04',
  },
  {
    season: 2026, week: 4, away: 'DAL', home: 'HOU', kickoffUtc: '2026-10-04T17:00:00Z',
    network: 'FOX',
    playByPlay: 'Kenny Albert', analysts: ['Greg Olsen'], sideline: ['Pam Oliver'],
    sources: [YAHOO_WEEK4],
    verifiedOn: '2026-10-04',
  },
  {
    season: 2026, week: 4, away: 'ARI', home: 'NYG', kickoffUtc: '2026-10-04T17:00:00Z',
    network: 'CBS',
    playByPlay: 'Spero Dedes', analysts: ['Adam Archuleta'], sideline: ['Aditi Kinkhabwala'],
    sources: [YAHOO_WEEK4],
    verifiedOn: '2026-10-04',
  },
  {
    season: 2026, week: 4, away: 'LAR', home: 'PHI', kickoffUtc: '2026-10-04T17:00:00Z',
    network: 'FOX',
    playByPlay: 'Kevin Burkhardt', analysts: ['Tom Brady'], sideline: ['Erin Andrews', 'Tom Rinaldi'],
    sources: [YAHOO_WEEK4],
    verifiedOn: '2026-10-04',
  },
  {
    season: 2026, week: 4, away: 'GB', home: 'TB', kickoffUtc: '2026-10-04T17:00:00Z',
    network: 'FOX',
    playByPlay: 'Chris Myers', analysts: ['Jonathan Vilma'], sideline: ['Jen Hale'],
    sources: [YAHOO_WEEK4],
    verifiedOn: '2026-10-04',
  },
  {
    season: 2026, week: 4, away: 'MIA', home: 'MIN', kickoffUtc: '2026-10-04T20:05:00Z',
    network: 'FOX',
    playByPlay: 'Kevin Kugler', analysts: ['Daryl Johnston'], sideline: ['Allison Williams'],
    sources: [YAHOO_WEEK4],
    verifiedOn: '2026-10-04',
  },
  {
    season: 2026, week: 4, away: 'KC', home: 'LV', kickoffUtc: '2026-10-04T20:25:00Z',
    network: 'CBS',
    playByPlay: 'Jim Nantz', analysts: ['J.J. Watt'], sideline: ['Tracy Wolfson'],
    sources: [YAHOO_WEEK4],
    verifiedOn: '2026-10-04',
  },
  {
    season: 2026, week: 4, away: 'LAC', home: 'SEA', kickoffUtc: '2026-10-04T20:25:00Z',
    network: 'CBS',
    playByPlay: 'Andrew Catalon', analysts: ['Logan Ryan'], sideline: ['AJ Ross'],
    sources: [YAHOO_WEEK4],
    verifiedOn: '2026-10-04',
  },
  {
    season: 2026, week: 4, away: 'DEN', home: 'SF', kickoffUtc: '2026-10-04T20:25:00Z',
    network: 'CBS',
    playByPlay: 'Kevin Harlan', analysts: ['Trent Green'], sideline: ['Melanie Collins'],
    sources: [YAHOO_WEEK4],
    verifiedOn: '2026-10-04',
  },
  {
    season: 2026, week: 4, away: 'DET', home: 'CAR', kickoffUtc: '2026-10-05T00:20:00Z',
    network: 'NBC',
    playByPlay: 'Mike Tirico', analysts: ['Cris Collinsworth'], sideline: ['Melissa Stark', 'Kaylee Hartung'],
    sources: [YAHOO_WEEK4],
    verifiedOn: '2026-10-04',
  },
  {
    season: 2026, week: 4, away: 'ATL', home: 'NO', kickoffUtc: '2026-10-06T00:15:00Z',
    network: 'ESPN / ABC',
    playByPlay: 'Joe Buck', analysts: ['Troy Aikman'], sideline: ['Lisa Salters', 'Laura Rutledge'],
    sources: [
      { label: 'neworleanssaints.com (via search)', url: 'https://www.neworleanssaints.com' },
      { label: 'The Big Lead (via search)', url: 'https://thebiglead.com' },
      { label: 'Sports Illustrated (via search)', url: 'https://www.si.com' },
    ],
    verifiedOn: '2026-10-04',
  },
  // ---------------------------------------------------------------------------
  // 2026 — Week 5
  // ---------------------------------------------------------------------------
  {
    season: 2026, week: 5, away: 'TB', home: 'DAL', kickoffUtc: '2026-10-09T00:15:00Z',
    network: 'Amazon Prime Video',
    playByPlay: 'Al Michaels', analysts: ['Kirk Herbstreit'], sideline: ['Kaylee Hartung'],
    sources: [
      { label: 'Amazon Prime Video Thursday Night Football official crew', url: 'https://www.amazon.com/tnf' },
    ],
    verifiedOn: '2026-10-08',
  },
  {
    season: 2026, week: 5, away: 'PHI', home: 'JAX', kickoffUtc: '2026-10-11T13:30:00Z',
    network: 'NFL Network',
    playByPlay: 'Dave Pasch', analysts: ['Kurt Warner', 'Jason Kelce'], sideline: ['Molly McGrath'],
    sources: [SOURCES_WEEK5],
    verifiedOn: '2026-10-09',
    ukTv: 'Sky Sports NFL & Channel 5 (Free-to-Air)',
    ukTvShort: 'Sky Sports & Channel 5',
    ukTvChannelNumber: 'Freeview 5 • Sky 105/407 • Virgin 105/507',
    ukRadio: 'talkSPORT 2 (Full Live Match Commentary)',
    ukRadioShort: 'talkSPORT 2',
    ukRadioFrequency: 'DAB Digital Radio • talkSPORT App',
  },
  {
    season: 2026, week: 5, away: 'CHI', home: 'GB', kickoffUtc: '2026-10-11T17:00:00Z',
    network: 'FOX',
    playByPlay: 'Kenny Albert', analysts: ['Greg Olsen'], sideline: ['Pam Oliver'],
    sources: [SOURCES_WEEK5],
    verifiedOn: '2026-10-09',
  },
  {
    season: 2026, week: 5, away: 'HOU', home: 'TEN', kickoffUtc: '2026-10-11T17:00:00Z',
    network: 'CBS',
    playByPlay: 'Spero Dedes', analysts: ['Adam Archuleta'], sideline: ['Aditi Kinkhabwala'],
    sources: [SOURCES_WEEK5],
    verifiedOn: '2026-10-09',
  },
  {
    season: 2026, week: 5, away: 'CIN', home: 'MIA', kickoffUtc: '2026-10-11T17:00:00Z',
    network: 'FOX',
    playByPlay: 'Eric Collins', analysts: ['Mark Schlereth'], sideline: ['Jen Hale'],
    sources: [SOURCES_WEEK5],
    verifiedOn: '2026-10-09',
  },
  {
    season: 2026, week: 5, away: 'LV', home: 'NE', kickoffUtc: '2026-10-11T17:00:00Z',
    network: 'CBS',
    playByPlay: 'Kevin Harlan', analysts: ['Trent Green'], sideline: ['Melanie Collins'],
    sources: [SOURCES_WEEK5],
    verifiedOn: '2026-10-09',
  },
  {
    season: 2026, week: 5, away: 'MIN', home: 'NO', kickoffUtc: '2026-10-11T17:00:00Z',
    network: 'FOX',
    playByPlay: 'Adam Amin', analysts: ['Drew Brees'], sideline: ['Kristina Pink'],
    sources: [SOURCES_WEEK5],
    verifiedOn: '2026-10-09',
  },
  {
    season: 2026, week: 5, away: 'CLE', home: 'NYJ', kickoffUtc: '2026-10-11T17:00:00Z',
    network: 'CBS',
    playByPlay: 'Andrew Catalon', analysts: ['Logan Ryan'], sideline: ['AJ Ross'],
    sources: [SOURCES_WEEK5],
    verifiedOn: '2026-10-09',
  },
  {
    season: 2026, week: 5, away: 'IND', home: 'PIT', kickoffUtc: '2026-10-11T17:00:00Z',
    network: 'CBS',
    playByPlay: 'Jim Nantz', analysts: ['J.J. Watt'], sideline: ['Tracy Wolfson'],
    sources: [SOURCES_WEEK5],
    verifiedOn: '2026-10-09',
  },
  {
    season: 2026, week: 5, away: 'NYG', home: 'WSH', kickoffUtc: '2026-10-11T17:00:00Z',
    network: 'FOX',
    playByPlay: 'Chris Myers', analysts: ['Jonathan Vilma'], sideline: ['Megan Olivi'],
    sources: [SOURCES_WEEK5],
    verifiedOn: '2026-10-09',
  },
  {
    season: 2026, week: 5, away: 'DEN', home: 'LAC', kickoffUtc: '2026-10-11T20:05:00Z',
    network: 'CBS',
    playByPlay: 'Ian Eagle', analysts: ['Ross Tucker'], sideline: ['Evan Washburn'],
    sources: [SOURCES_WEEK5],
    verifiedOn: '2026-10-09',
  },
  {
    season: 2026, week: 5, away: 'DET', home: 'ARI', kickoffUtc: '2026-10-11T20:25:00Z',
    network: 'FOX',
    playByPlay: 'Kevin Kugler', analysts: ['Daryl Johnston'], sideline: ['Allison Williams'],
    sources: [SOURCES_WEEK5],
    verifiedOn: '2026-10-09',
  },
  {
    season: 2026, week: 5, away: 'SF', home: 'SEA', kickoffUtc: '2026-10-11T20:25:00Z',
    network: 'FOX',
    playByPlay: 'Kevin Burkhardt', analysts: ['Tom Brady'], sideline: ['Erin Andrews', 'Tom Rinaldi'],
    sources: [SOURCES_WEEK5],
    verifiedOn: '2026-10-09',
  },
  {
    season: 2026, week: 5, away: 'BAL', home: 'ATL', kickoffUtc: '2026-10-12T00:20:00Z',
    network: 'NBC',
    playByPlay: 'Mike Tirico', analysts: ['Cris Collinsworth'], sideline: ['Melissa Stark'],
    sources: [
      { label: 'NBC Sports Sunday Night Football official crew', url: 'https://www.nbcsports.com/nfl/sunday-night-football' },
    ],
    verifiedOn: '2026-10-09',
  },
  {
    season: 2026, week: 5, away: 'BUF', home: 'LAR', kickoffUtc: '2026-10-13T00:15:00Z',
    network: 'ESPN / ABC',
    playByPlay: 'Joe Buck', analysts: ['Troy Aikman'], sideline: ['Lisa Salters', 'Laura Rutledge'],
    sources: [
      { label: 'ESPN Monday Night Football official crew', url: 'https://www.espn.com/nfl' },
    ],
    verifiedOn: '2026-10-09',
  },
  // ---------------------------------------------------------------------------
  // 2026 — Week 6
  // ---------------------------------------------------------------------------
  {
    season: 2026, week: 6, away: 'SEA', home: 'DEN', kickoffUtc: '2026-10-16T00:15:00Z',
    network: 'Amazon Prime Video',
    playByPlay: 'Al Michaels', analysts: ['Kirk Herbstreit'], sideline: ['Kaylee Hartung'],
    sources: [{ label: 'Amazon Prime Video Thursday Night Football official crew', url: 'https://www.amazon.com/tnf' }],
    verifiedOn: '2026-10-13',
  },
  {
    season: 2026, week: 6, away: 'HOU', home: 'JAX', kickoffUtc: '2026-10-18T13:30:00Z',
    network: 'NFL Network',
    playByPlay: 'Bob Wischusen', analysts: ['Louis Riddick'], sideline: ['Molly McGrath'],
    sources: [{ label: 'NFL Network London Game official announcement', url: 'https://espnpressroom.com' }],
    verifiedOn: '2026-10-13',
    ukTv: 'Sky Sports NFL & Channel 5 (Free-to-Air)',
    ukTvShort: 'Sky Sports & Channel 5',
    ukTvChannelNumber: 'Freeview 5 • Sky 105/407 • Virgin 105/507',
    ukRadio: 'talkSPORT 2 (Full Live Match Commentary)',
    ukRadioShort: 'talkSPORT 2',
    ukRadioFrequency: 'DAB Digital Radio • talkSPORT App',
  },
  {
    season: 2026, week: 6, away: 'CHI', home: 'ATL', kickoffUtc: '2026-10-18T17:00:00Z',
    network: 'FOX',
    playByPlay: 'Kevin Burkhardt', analysts: ['Tom Brady'], sideline: ['Erin Andrews', 'Tom Rinaldi'],
    sources: [{ label: 'Awful Announcing — Your 2026 NFL Week 6 announcing schedule', url: 'https://awfulannouncing.com/nfl/week-6-announcing-schedule-2026.html' }, { label: 'Programming Insider — NFL 2026 Regular Season Week 6 TV and Announcer Schedule', url: 'https://programminginsider.com/nfl-2026-regular-season-week-6-tv-and-announcer-schedule/' }],
    verifiedOn: '2026-12-20',
  },
  {
    season: 2026, week: 6, away: 'BAL', home: 'CLE', kickoffUtc: '2026-10-18T17:00:00Z',
    network: 'FOX',
    playByPlay: 'Kevin Kugler', analysts: ['Daryl Johnston'], sideline: ['Allison Williams'],
    sources: [{ label: 'Awful Announcing — Your 2026 NFL Week 6 announcing schedule', url: 'https://awfulannouncing.com/nfl/week-6-announcing-schedule-2026.html' }, { label: 'Programming Insider — NFL 2026 Regular Season Week 6 TV and Announcer Schedule', url: 'https://programminginsider.com/nfl-2026-regular-season-week-6-tv-and-announcer-schedule/' }],
    verifiedOn: '2026-12-20',
  },
  {
    season: 2026, week: 6, away: 'TEN', home: 'IND', kickoffUtc: '2026-10-18T17:00:00Z',
    network: 'FOX',
    playByPlay: 'Chris Myers', analysts: ['Jonathan Vilma'], sideline: ['Jen Hale'],
    sources: [{ label: 'Awful Announcing — Your 2026 NFL Week 6 announcing schedule', url: 'https://awfulannouncing.com/nfl/week-6-announcing-schedule-2026.html' }, { label: 'Programming Insider — NFL 2026 Regular Season Week 6 TV and Announcer Schedule', url: 'https://programminginsider.com/nfl-2026-regular-season-week-6-tv-and-announcer-schedule/' }],
    verifiedOn: '2026-12-20',
  },
  {
    season: 2026, week: 6, away: 'NYJ', home: 'NE', kickoffUtc: '2026-10-18T17:00:00Z',
    network: 'CBS',
    playByPlay: 'Spero Dedes', analysts: ['Adam Archuleta'], sideline: ['Aditi Kinkhabwala'],
    sources: [SOURCES_WEEK6],
    verifiedOn: '2026-10-13',
  },
  {
    season: 2026, week: 6, away: 'NO', home: 'NYG', kickoffUtc: '2026-10-18T17:00:00Z',
    network: 'FOX',
    playByPlay: 'Adam Amin', analysts: ['Drew Brees'], sideline: ['Kristina Pink'],
    sources: [{ label: 'Awful Announcing — Your 2026 NFL Week 6 announcing schedule', url: 'https://awfulannouncing.com/nfl/week-6-announcing-schedule-2026.html' }, { label: 'Programming Insider — NFL 2026 Regular Season Week 6 TV and Announcer Schedule', url: 'https://programminginsider.com/nfl-2026-regular-season-week-6-tv-and-announcer-schedule/' }],
    verifiedOn: '2026-12-20',
  },
  {
    season: 2026, week: 6, away: 'CAR', home: 'PHI', kickoffUtc: '2026-10-18T17:00:00Z',
    network: 'CBS',
    playByPlay: 'Ian Eagle', analysts: ['Ross Tucker'], sideline: ['Evan Washburn'],
    sources: [SOURCES_WEEK6],
    verifiedOn: '2026-10-13',
  },
  {
    season: 2026, week: 6, away: 'PIT', home: 'TB', kickoffUtc: '2026-10-18T17:00:00Z',
    network: 'CBS',
    playByPlay: 'Andrew Catalon', analysts: ['Logan Ryan'], sideline: ['AJ Ross'],
    sources: [SOURCES_WEEK6],
    verifiedOn: '2026-10-13',
  },
  {
    season: 2026, week: 6, away: 'ARI', home: 'LAR', kickoffUtc: '2026-10-18T20:05:00Z',
    network: 'FOX',
    playByPlay: 'Kenny Albert', analysts: ['Greg Olsen'], sideline: ['Pam Oliver'],
    sources: [{ label: 'Awful Announcing — Your 2026 NFL Week 6 announcing schedule', url: 'https://awfulannouncing.com/nfl/week-6-announcing-schedule-2026.html' }, { label: 'Programming Insider — NFL 2026 Regular Season Week 6 TV and Announcer Schedule', url: 'https://programminginsider.com/nfl-2026-regular-season-week-6-tv-and-announcer-schedule/' }],
    verifiedOn: '2026-12-20',
  },
  {
    season: 2026, week: 6, away: 'LAC', home: 'KC', kickoffUtc: '2026-10-18T20:25:00Z',
    network: 'CBS',
    playByPlay: 'Kevin Harlan', analysts: ['Trent Green'], sideline: ['Melanie Collins'],
    sources: [SOURCES_WEEK6],
    verifiedOn: '2026-10-13',
  },
  {
    season: 2026, week: 6, away: 'BUF', home: 'LV', kickoffUtc: '2026-10-18T20:25:00Z',
    network: 'CBS',
    playByPlay: 'Jim Nantz', analysts: ['J.J. Watt'], sideline: ['Tracy Wolfson'],
    sources: [SOURCES_WEEK6],
    verifiedOn: '2026-10-13',
  },
  {
    season: 2026, week: 6, away: 'DAL', home: 'GB', kickoffUtc: '2026-10-19T00:20:00Z',
    network: 'NBC',
    playByPlay: 'Mike Tirico', analysts: ['Cris Collinsworth'], sideline: ['Melissa Stark'],
    sources: [{ label: 'NBC Sports Sunday Night Football official crew', url: 'https://www.nbcsports.com/nfl/sunday-night-football' }],
    verifiedOn: '2026-10-13',
  },
  {
    season: 2026, week: 6, away: 'WSH', home: 'SF', kickoffUtc: '2026-10-20T00:15:00Z',
    network: 'ESPN / ABC',
    playByPlay: 'Joe Buck', analysts: ['Troy Aikman'], sideline: ['Lisa Salters', 'Laura Rutledge'],
    sources: [{ label: 'Awful Announcing — Your 2026 NFL Week 6 announcing schedule', url: 'https://awfulannouncing.com/nfl/week-6-announcing-schedule-2026.html' }, { label: 'Programming Insider — NFL 2026 Regular Season Week 6 TV and Announcer Schedule', url: 'https://programminginsider.com/nfl-2026-regular-season-week-6-tv-and-announcer-schedule/' }],
    verifiedOn: '2026-12-20',
  },
  {
    season: 2026, week: 7, away: 'NE', home: 'CHI', kickoffUtc: '2026-10-23T00:15Z',
    network: 'Amazon Prime Video',
    playByPlay: 'Al Michaels', analysts: ['Kirk Herbstreit'], sideline: ['Kaylee Hartung'],
    sources: [{ label: 'Amazon Prime Video Thursday Night Football official crew', url: 'https://www.amazon.com/tnf' }],
    verifiedOn: '2026-10-20',
  },
  {
    season: 2026, week: 7, away: 'PIT', home: 'NO', kickoffUtc: '2026-10-25T13:30:00Z',
    network: 'NFL Network',
    playByPlay: 'Dave Pasch', analysts: ['Kurt Warner', 'Jason Kelce'], sideline: ['Molly McGrath', 'Peter Schrager'],
    sources: [
      SOURCES_WEEK7,
      { label: 'NFL International Series Paris Official Announcement', url: 'https://www.neworleanssaints.com' },
    ],
    verifiedOn: '2026-10-23',
    ukTv: 'Sky Sports NFL',
    ukTvShort: 'Sky Sports',
    ukRadio: 'talkSPORT 2 (Full Live Match Commentary)',
    ukRadioShort: 'talkSPORT 2',
    ukRadioFrequency: 'DAB Digital Radio • talkSPORT App',
  },
  {
    season: 2026, week: 7, away: 'SF', home: 'ATL', kickoffUtc: '2026-10-25T17:00:00Z',
    network: 'FOX',
    playByPlay: 'Kenny Albert', analysts: ['Greg Olsen'], sideline: ['Pam Oliver'],
    sources: [SOURCES_WEEK7],
    verifiedOn: '2026-10-23',
  },
  {
    season: 2026, week: 7, away: 'CLE', home: 'TEN', kickoffUtc: '2026-10-25T17:00:00Z',
    network: 'CBS',
    playByPlay: 'Andrew Catalon', analysts: ['Logan Ryan'], sideline: ['AJ Ross'],
    sources: [SOURCES_WEEK7],
    verifiedOn: '2026-10-23',
  },
  {
    season: 2026, week: 7, away: 'IND', home: 'MIN', kickoffUtc: '2026-10-25T17:00:00Z',
    network: 'CBS',
    playByPlay: 'Ian Eagle', analysts: ['Ross Tucker'], sideline: ['Evan Washburn'],
    sources: [SOURCES_WEEK7],
    verifiedOn: '2026-10-23',
  },
  {
    season: 2026, week: 7, away: 'MIA', home: 'NYJ', kickoffUtc: '2026-10-25T17:00:00Z',
    network: 'CBS',
    playByPlay: 'Spero Dedes', analysts: ['Adam Archuleta'], sideline: ['Aditi Kinkhabwala'],
    sources: [SOURCES_WEEK7],
    verifiedOn: '2026-10-23',
  },
  {
    season: 2026, week: 7, away: 'TB', home: 'CAR', kickoffUtc: '2026-10-25T17:00:00Z',
    network: 'FOX',
    playByPlay: 'Kevin Kugler', analysts: ['Daryl Johnston'], sideline: ['Allison Williams'],
    sources: [SOURCES_WEEK7],
    verifiedOn: '2026-10-23',
  },
  {
    season: 2026, week: 7, away: 'CIN', home: 'BAL', kickoffUtc: '2026-10-25T17:00:00Z',
    network: 'CBS',
    playByPlay: 'Jim Nantz', analysts: ['J.J. Watt'], sideline: ['Tracy Wolfson'],
    sources: [SOURCES_WEEK7],
    verifiedOn: '2026-10-23',
  },
  {
    season: 2026, week: 7, away: 'NYG', home: 'HOU', kickoffUtc: '2026-10-25T17:00:00Z',
    network: 'FOX',
    playByPlay: 'Adam Amin', analysts: ['Drew Brees'], sideline: ['Kristina Pink'],
    sources: [SOURCES_WEEK7],
    verifiedOn: '2026-10-23',
  },
  {
    season: 2026, week: 7, away: 'DEN', home: 'ARI', kickoffUtc: '2026-10-25T20:05:00Z',
    network: 'CBS',
    playByPlay: 'Kevin Harlan', analysts: ['Trent Green'], sideline: ['Melanie Collins'],
    sources: [SOURCES_WEEK7],
    verifiedOn: '2026-10-23',
  },
  {
    season: 2026, week: 7, away: 'GB', home: 'DET', kickoffUtc: '2026-10-25T20:25:00Z',
    network: 'FOX',
    playByPlay: 'Kevin Burkhardt', analysts: ['Tom Brady'], sideline: ['Erin Andrews', 'Tom Rinaldi'],
    sources: [SOURCES_WEEK7],
    verifiedOn: '2026-10-23',
  },
  {
    season: 2026, week: 7, away: 'LAR', home: 'LV', kickoffUtc: '2026-10-25T20:25:00Z',
    network: 'FOX',
    playByPlay: 'Chris Myers', analysts: ['Jonathan Vilma'], sideline: ['Megan Olivi'],
    sources: [SOURCES_WEEK7],
    verifiedOn: '2026-10-23',
  },
  {
    season: 2026, week: 7, away: 'KC', home: 'SEA', kickoffUtc: '2026-10-26T00:20Z',
    network: 'NBC',
    playByPlay: 'Mike Tirico', analysts: ['Cris Collinsworth'], sideline: ['Melissa Stark'],
    sources: [{ label: 'NBC Sports Sunday Night Football official crew', url: 'https://www.nbcsports.com/nfl/sunday-night-football' }],
    verifiedOn: '2026-10-20',
  },
  {
    season: 2026, week: 7, away: 'DAL', home: 'PHI', kickoffUtc: '2026-10-27T00:15Z',
    network: 'ESPN / ABC',
    playByPlay: 'Joe Buck', analysts: ['Troy Aikman'], sideline: ['Lisa Salters', 'Laura Rutledge'],
    sources: [{ label: 'Awful Announcing — Your 2026 NFL Week 7 announcing schedule', url: 'https://awfulannouncing.com/nfl/week-7-announcing-schedule-2026.html' }, { label: 'Programming Insider — NFL 2026 Regular Season Week 7 TV and Announcer Schedule', url: 'https://programminginsider.com/nfl-2026-regular-season-week-7-tv-and-announcer-schedule/' }],
    verifiedOn: '2026-12-20',
  },
  // Auto-ingested by scripts/update-announcers.mjs
  {
    season: 2026, week: 8, away: 'CAR', home: 'GB', kickoffUtc: '2026-10-30T00:15Z',
    network: 'Amazon Prime Video',
    playByPlay: 'Al Michaels', analysts: ['Kirk Herbstreit'], sideline: ['Kaylee Hartung'],
    sources: [{ label: 'Yahoo Sports / Akron Beacon Journal — NFL schedule and announcer pairings for Week 8', url: 'https://sports.yahoo.com/articles/see-full-list-nfl-week-211608334.html' }],
    verifiedOn: '2026-10-29',
  },
  {
    season: 2026, week: 8, away: 'BAL', home: 'BUF', kickoffUtc: '2026-11-01T18:00Z',
    network: 'CBS',
    playByPlay: 'Ian Eagle', analysts: ['Ross Tucker'], sideline: ['Evan Washburn'],
    sources: [{ label: 'Yahoo Sports / Akron Beacon Journal — NFL schedule and announcer pairings for Week 8', url: 'https://sports.yahoo.com/articles/see-full-list-nfl-week-211608334.html' }],
    verifiedOn: '2026-10-29',
  },
  {
    season: 2026, week: 8, away: 'TEN', home: 'CIN', kickoffUtc: '2026-11-01T18:00Z',
    network: 'CBS',
    playByPlay: 'Tom McCarthy', analysts: ['Robert Turbin'], sideline: ['Tiffany Blackmon'],
    sources: [{ label: 'Yahoo Sports / Akron Beacon Journal — NFL schedule and announcer pairings for Week 8', url: 'https://sports.yahoo.com/articles/see-full-list-nfl-week-211608334.html' }],
    verifiedOn: '2026-10-29',
  },
  {
    season: 2026, week: 8, away: 'ARI', home: 'DAL', kickoffUtc: '2026-11-01T18:00Z',
    network: 'FOX',
    playByPlay: 'Kenny Albert', analysts: ['Greg Olsen'], sideline: ['Pam Oliver'],
    sources: [{ label: 'Yahoo Sports / Akron Beacon Journal — NFL schedule and announcer pairings for Week 8', url: 'https://sports.yahoo.com/articles/see-full-list-nfl-week-211608334.html' }],
    verifiedOn: '2026-10-29',
  },
  {
    season: 2026, week: 8, away: 'MIN', home: 'DET', kickoffUtc: '2026-11-01T18:00Z',
    network: 'FOX',
    playByPlay: 'Kevin Burkhardt', analysts: ['Tom Brady'], sideline: ['Erin Andrews', 'Tom Rinaldi'],
    sources: [{ label: 'Yahoo Sports / Akron Beacon Journal — NFL schedule and announcer pairings for Week 8', url: 'https://sports.yahoo.com/articles/see-full-list-nfl-week-211608334.html' }],
    verifiedOn: '2026-10-29',
  },
  {
    season: 2026, week: 8, away: 'LV', home: 'NYJ', kickoffUtc: '2026-11-01T18:00Z',
    network: 'FOX',
    playByPlay: 'Chris Myers', analysts: ['Jonathan Vilma'], sideline: ['Megan Olivi'],
    sources: [{ label: 'Yahoo Sports / Akron Beacon Journal — NFL schedule and announcer pairings for Week 8', url: 'https://sports.yahoo.com/articles/see-full-list-nfl-week-211608334.html' }],
    verifiedOn: '2026-10-29',
  },
  {
    season: 2026, week: 8, away: 'CLE', home: 'PIT', kickoffUtc: '2026-11-01T18:00Z',
    network: 'CBS',
    playByPlay: 'Kevin Harlan', analysts: ['Trent Green'], sideline: ['Melanie Collins'],
    sources: [{ label: 'Yahoo Sports / Akron Beacon Journal — NFL schedule and announcer pairings for Week 8', url: 'https://sports.yahoo.com/articles/see-full-list-nfl-week-211608334.html' }],
    verifiedOn: '2026-10-29',
  },
  {
    season: 2026, week: 8, away: 'ATL', home: 'TB', kickoffUtc: '2026-11-01T18:00Z',
    network: 'FOX',
    playByPlay: 'Mark Followill', analysts: ['Daryl Johnston'], sideline: ['Allison Williams'],
    sources: [{ label: 'Yahoo Sports / Akron Beacon Journal — NFL schedule and announcer pairings for Week 8', url: 'https://sports.yahoo.com/articles/see-full-list-nfl-week-211608334.html' }],
    verifiedOn: '2026-10-29',
  },
  {
    season: 2026, week: 8, away: 'IND', home: 'JAX', kickoffUtc: '2026-11-01T18:00Z',
    network: 'CBS',
    playByPlay: 'Spero Dedes', analysts: ['Adam Archuleta'], sideline: ['Aditi Kinkhabwala'],
    sources: [{ label: 'Yahoo Sports / Akron Beacon Journal — NFL schedule and announcer pairings for Week 8', url: 'https://sports.yahoo.com/articles/see-full-list-nfl-week-211608334.html' }],
    verifiedOn: '2026-10-29',
  },
  {
    season: 2026, week: 8, away: 'LAC', home: 'LAR', kickoffUtc: '2026-11-01T21:05Z',
    network: 'FOX',
    playByPlay: 'Adam Amin', analysts: ['Drew Brees'], sideline: ['Kristina Pink'],
    sources: [{ label: 'Awful Announcing — Your 2026 NFL Week 8 announcing schedule', url: 'https://awfulannouncing.com/nfl/week-8-announcing-schedule-2026.html' }, { label: 'Programming Insider — NFL 2026 Regular Season Week 8 TV and Announcer Schedule', url: 'https://programminginsider.com/nfl-2026-regular-season-week-8-tv-and-announcer-schedule/' }],
    verifiedOn: '2026-12-20',
  },
  {
    season: 2026, week: 8, away: 'KC', home: 'DEN', kickoffUtc: '2026-11-01T21:25Z',
    network: 'CBS',
    playByPlay: 'Jim Nantz', analysts: ['J.J. Watt'], sideline: ['Tracy Wolfson'],
    sources: [{ label: 'Yahoo Sports / Akron Beacon Journal — NFL schedule and announcer pairings for Week 8', url: 'https://sports.yahoo.com/articles/see-full-list-nfl-week-211608334.html' }],
    verifiedOn: '2026-10-29',
  },
  {
    season: 2026, week: 8, away: 'NE', home: 'MIA', kickoffUtc: '2026-11-01T21:25Z',
    network: 'CBS',
    playByPlay: 'Andrew Catalon', analysts: ['Logan Ryan'], sideline: ['AJ Ross'],
    sources: [{ label: 'Yahoo Sports / Akron Beacon Journal — NFL schedule and announcer pairings for Week 8', url: 'https://sports.yahoo.com/articles/see-full-list-nfl-week-211608334.html' }],
    verifiedOn: '2026-10-29',
  },
  {
    season: 2026, week: 8, away: 'PHI', home: 'WSH', kickoffUtc: '2026-11-02T01:20Z',
    network: 'NBC',
    playByPlay: 'Mike Tirico', analysts: ['Cris Collinsworth'], sideline: ['Melissa Stark'],
    sources: [{ label: 'Yahoo Sports / Akron Beacon Journal — NFL schedule and announcer pairings for Week 8', url: 'https://sports.yahoo.com/articles/see-full-list-nfl-week-211608334.html' }],
    verifiedOn: '2026-10-29',
  },
  {
    season: 2026, week: 8, away: 'CHI', home: 'SEA', kickoffUtc: '2026-11-03T01:15Z',
    network: 'ESPN',
    playByPlay: 'Joe Buck', analysts: ['Troy Aikman'], sideline: ['Lisa Salters', 'Laura Rutledge'],
    sources: [{ label: 'Yahoo Sports / Akron Beacon Journal — NFL schedule and announcer pairings for Week 8', url: 'https://sports.yahoo.com/articles/see-full-list-nfl-week-211608334.html' }],
    verifiedOn: '2026-10-29',
  },
  {
    season: 2026, week: 9, away: 'JAX', home: 'BAL', kickoffUtc: '2026-11-06T01:15Z',
    network: 'Amazon Prime Video',
    playByPlay: 'Al Michaels', analysts: ['Kirk Herbstreit'], sideline: ['Kaylee Hartung'],
    sources: [{ label: 'Amazon Prime Video Thursday Night Football official crew', url: 'https://www.amazon.com/tnf' }],
    verifiedOn: '2026-11-03',
  },
  // Auto-ingested by scripts/update-announcers.mjs
  {
    season: 2026, week: 9, away: 'CIN', home: 'ATL', kickoffUtc: '2026-11-08T14:30Z',
    network: 'NFL Network',
    playByPlay: 'Bob Wischusen', analysts: ['Louis Riddick'], sideline: ['Molly McGrath'],
    sources: [{ label: 'Yahoo Sports / Akron Beacon Journal — NFL schedule and announcer pairings for Week 9', url: 'https://sports.yahoo.com/articles/nfl-week-9-announcers-tv-110113252.html' }],
    verifiedOn: '2026-11-05',
  },
  {
    season: 2026, week: 9, away: 'DAL', home: 'IND', kickoffUtc: '2026-11-08T18:00Z',
    network: 'FOX',
    playByPlay: 'Adam Amin', analysts: ['Drew Brees'], sideline: ['Kristina Pink'],
    sources: [{ label: 'Yahoo Sports / Akron Beacon Journal — NFL schedule and announcer pairings for Week 9', url: 'https://sports.yahoo.com/articles/nfl-week-9-announcers-tv-110113252.html' }],
    verifiedOn: '2026-11-05',
  },
  {
    season: 2026, week: 9, away: 'NYJ', home: 'KC', kickoffUtc: '2026-11-08T18:00Z',
    network: 'CBS',
    playByPlay: 'Jim Nantz', analysts: ['J.J. Watt'], sideline: ['Tracy Wolfson'],
    sources: [{ label: 'Yahoo Sports / Akron Beacon Journal — NFL schedule and announcer pairings for Week 9', url: 'https://sports.yahoo.com/articles/nfl-week-9-announcers-tv-110113252.html' }],
    verifiedOn: '2026-11-05',
  },
  {
    season: 2026, week: 9, away: 'DET', home: 'MIA', kickoffUtc: '2026-11-08T18:00Z',
    network: 'CBS',
    playByPlay: 'Kevin Harlan', analysts: ['Trent Green'], sideline: ['Melanie Collins'],
    sources: [{ label: 'Awful Announcing — Your 2026 NFL Week 9 announcing schedule', url: 'https://awfulannouncing.com/nfl/week-9-announcing-schedule-2026.html' }, { label: 'Yahoo Sports / Akron Beacon Journal — NFL schedule and announcer pairings for Week 9', url: 'https://sports.yahoo.com/articles/nfl-week-9-announcers-tv-110113252.html' }],
    verifiedOn: '2026-12-20',
  },
  {
    season: 2026, week: 9, away: 'CLE', home: 'NO', kickoffUtc: '2026-11-08T18:00Z',
    network: 'CBS',
    playByPlay: 'Andrew Catalon', analysts: ['Logan Ryan'], sideline: ['AJ Ross'],
    sources: [{ label: 'Yahoo Sports / Akron Beacon Journal — NFL schedule and announcer pairings for Week 9', url: 'https://sports.yahoo.com/articles/nfl-week-9-announcers-tv-110113252.html' }],
    verifiedOn: '2026-11-05',
  },
  {
    season: 2026, week: 9, away: 'NYG', home: 'PHI', kickoffUtc: '2026-11-08T18:00Z',
    network: 'FOX',
    playByPlay: 'Joe Davis', analysts: ['Greg Olsen'], sideline: ['Pam Oliver'],
    sources: [{ label: 'Yahoo Sports / Akron Beacon Journal — NFL schedule and announcer pairings for Week 9', url: 'https://sports.yahoo.com/articles/nfl-week-9-announcers-tv-110113252.html' }],
    verifiedOn: '2026-11-05',
  },
  {
    season: 2026, week: 9, away: 'LAR', home: 'WSH', kickoffUtc: '2026-11-08T18:00Z',
    network: 'FOX',
    playByPlay: 'Chris Myers', analysts: ['Mark Schlereth'], sideline: ['Jen Hale'],
    sources: [{ label: 'Yahoo Sports / Akron Beacon Journal — NFL schedule and announcer pairings for Week 9', url: 'https://sports.yahoo.com/articles/nfl-week-9-announcers-tv-110113252.html' }],
    verifiedOn: '2026-11-05',
  },
  {
    season: 2026, week: 9, away: 'DEN', home: 'CAR', kickoffUtc: '2026-11-08T18:00Z',
    network: 'CBS',
    playByPlay: 'Ian Eagle', analysts: ['Ross Tucker'], sideline: ['Evan Washburn'],
    sources: [{ label: 'Yahoo Sports / Akron Beacon Journal — NFL schedule and announcer pairings for Week 9', url: 'https://sports.yahoo.com/articles/nfl-week-9-announcers-tv-110113252.html' }],
    verifiedOn: '2026-11-05',
  },
  {
    season: 2026, week: 9, away: 'HOU', home: 'LAC', kickoffUtc: '2026-11-08T21:05Z',
    network: 'CBS',
    playByPlay: 'Spero Dedes', analysts: ['Adam Archuleta'], sideline: ['Aditi Kinkhabwala'],
    sources: [{ label: 'Yahoo Sports / Akron Beacon Journal — NFL schedule and announcer pairings for Week 9', url: 'https://sports.yahoo.com/articles/nfl-week-9-announcers-tv-110113252.html' }],
    verifiedOn: '2026-11-05',
  },
  {
    season: 2026, week: 9, away: 'GB', home: 'NE', kickoffUtc: '2026-11-08T21:25Z',
    network: 'FOX',
    playByPlay: 'Kevin Burkhardt', analysts: ['Tom Brady'], sideline: ['Erin Andrews', 'Tom Rinaldi'],
    sources: [{ label: 'Yahoo Sports / Akron Beacon Journal — NFL schedule and announcer pairings for Week 9', url: 'https://sports.yahoo.com/articles/nfl-week-9-announcers-tv-110113252.html' }],
    verifiedOn: '2026-11-05',
  },
  {
    season: 2026, week: 9, away: 'LV', home: 'SF', kickoffUtc: '2026-11-08T21:25Z',
    network: 'FOX',
    playByPlay: 'Kevin Kugler', analysts: ['Daryl Johnston'], sideline: ['Allison Williams'],
    sources: [{ label: 'Yahoo Sports / Akron Beacon Journal — NFL schedule and announcer pairings for Week 9', url: 'https://sports.yahoo.com/articles/nfl-week-9-announcers-tv-110113252.html' }],
    verifiedOn: '2026-11-05',
  },
  {
    season: 2026, week: 9, away: 'ARI', home: 'SEA', kickoffUtc: '2026-11-08T21:25Z',
    network: 'FOX',
    playByPlay: 'Kenny Albert', analysts: ['Jonathan Vilma'], sideline: ['Megan Olivi'],
    sources: [{ label: 'Yahoo Sports / Akron Beacon Journal — NFL schedule and announcer pairings for Week 9', url: 'https://sports.yahoo.com/articles/nfl-week-9-announcers-tv-110113252.html' }],
    verifiedOn: '2026-11-05',
  },
  {
    season: 2026, week: 9, away: 'TB', home: 'CHI', kickoffUtc: '2026-11-09T01:20Z',
    network: 'NBC',
    playByPlay: 'Noah Eagle', analysts: ['Cris Collinsworth'], sideline: ['Melissa Stark'],
    sources: [{ label: 'Awful Announcing — Your 2026 NFL Week 9 announcing schedule', url: 'https://awfulannouncing.com/nfl/week-9-announcing-schedule-2026.html' }, { label: 'NBC Sports ProFootballTalk — Noah Eagle fills in for Mike Tirico Week 9 SNF', url: 'https://www.nbcsports.com/nfl/profootballtalk/rumor-mill/news/mike-tirico-will-miss-sunday-nights-bucs-bears-game-due-to-a-health-issue' }],
    verifiedOn: '2026-12-20',
  },
  {
    season: 2026, week: 9, away: 'BUF', home: 'MIN', kickoffUtc: '2026-11-10T01:15Z',
    network: 'ESPN / ABC',
    playByPlay: 'Joe Buck', analysts: ['Troy Aikman'], sideline: ['Lisa Salters', 'Laura Rutledge'],
    sources: [{ label: 'Yahoo Sports / Akron Beacon Journal — NFL schedule and announcer pairings for Week 9', url: 'https://sports.yahoo.com/articles/nfl-week-9-announcers-tv-110113252.html' }],
    verifiedOn: '2026-11-05',
  },
  // Auto-ingested by scripts/update-announcers.mjs
  {
    season: 2026, week: 10, away: 'WSH', home: 'NYG', kickoffUtc: '2026-11-13T01:15Z',
    network: 'Amazon Prime Video',
    playByPlay: 'Al Michaels', analysts: ['Kirk Herbstreit'], sideline: ['Kaylee Hartung'],
    sources: [{ label: 'Yahoo Sports / Akron Beacon Journal — NFL schedule and announcer pairings for Week 10', url: 'https://sports.yahoo.com/articles/nfl-announcer-schedule-pairings-week-161542247.html' }],
    verifiedOn: '2026-11-12',
  },
  {
    season: 2026, week: 10, away: 'NE', home: 'DET', kickoffUtc: '2026-11-15T14:30Z',
    network: 'FOX',
    playByPlay: 'Joe Davis', analysts: ['Greg Olsen'], sideline: ['Pam Oliver'],
    sources: [{ label: 'Yahoo Sports / Akron Beacon Journal — NFL schedule and announcer pairings for Week 10', url: 'https://sports.yahoo.com/articles/nfl-announcer-schedule-pairings-week-161542247.html' }],
    verifiedOn: '2026-11-12',
  },
  {
    season: 2026, week: 10, away: 'KC', home: 'ATL', kickoffUtc: '2026-11-15T18:00Z',
    network: 'CBS',
    playByPlay: 'Jim Nantz', analysts: ['J.J. Watt'], sideline: ['Tracy Wolfson'],
    sources: [{ label: 'Yahoo Sports / Akron Beacon Journal — NFL schedule and announcer pairings for Week 10', url: 'https://sports.yahoo.com/articles/nfl-announcer-schedule-pairings-week-161542247.html' }],
    verifiedOn: '2026-11-12',
  },
  {
    season: 2026, week: 10, away: 'HOU', home: 'CLE', kickoffUtc: '2026-11-15T18:00Z',
    network: 'FOX',
    playByPlay: 'Kenny Albert', analysts: ['Jonathan Vilma'], sideline: ['Megan Olivi'],
    sources: [{ label: 'Yahoo Sports / Akron Beacon Journal — NFL schedule and announcer pairings for Week 10', url: 'https://sports.yahoo.com/articles/nfl-announcer-schedule-pairings-week-161542247.html' }],
    verifiedOn: '2026-11-12',
  },
  {
    season: 2026, week: 10, away: 'MIN', home: 'GB', kickoffUtc: '2026-11-15T18:00Z',
    network: 'FOX',
    playByPlay: 'Adam Amin', analysts: ['Drew Brees'], sideline: ['Kristina Pink'],
    sources: [{ label: 'Yahoo Sports / Akron Beacon Journal — NFL schedule and announcer pairings for Week 10', url: 'https://sports.yahoo.com/articles/nfl-announcer-schedule-pairings-week-161542247.html' }],
    verifiedOn: '2026-11-12',
  },
  {
    season: 2026, week: 10, away: 'JAX', home: 'TEN', kickoffUtc: '2026-11-15T18:00Z',
    network: 'FOX',
    playByPlay: 'Chris Myers', analysts: ['Mark Schlereth'], sideline: ['Jen Hale'],
    sources: [{ label: 'Yahoo Sports / Akron Beacon Journal — NFL schedule and announcer pairings for Week 10', url: 'https://sports.yahoo.com/articles/nfl-announcer-schedule-pairings-week-161542247.html' }],
    verifiedOn: '2026-11-12',
  },
  {
    season: 2026, week: 10, away: 'MIA', home: 'IND', kickoffUtc: '2026-11-15T18:00Z',
    network: 'CBS',
    playByPlay: 'Spero Dedes', analysts: ['Adam Archuleta'], sideline: ['Aditi Kinkhabwala'],
    sources: [{ label: 'Yahoo Sports / Akron Beacon Journal — NFL schedule and announcer pairings for Week 10', url: 'https://sports.yahoo.com/articles/nfl-announcer-schedule-pairings-week-161542247.html' }],
    verifiedOn: '2026-11-12',
  },
  {
    season: 2026, week: 10, away: 'CAR', home: 'NO', kickoffUtc: '2026-11-15T18:00Z',
    network: 'FOX',
    playByPlay: 'Kevin Kugler', analysts: ['Daryl Johnston'], sideline: ['Allison Williams'],
    sources: [{ label: 'Yahoo Sports / Akron Beacon Journal — NFL schedule and announcer pairings for Week 10', url: 'https://sports.yahoo.com/articles/nfl-announcer-schedule-pairings-week-161542247.html' }],
    verifiedOn: '2026-11-12',
  },
  {
    season: 2026, week: 10, away: 'BUF', home: 'NYJ', kickoffUtc: '2026-11-15T18:00Z',
    network: 'CBS',
    playByPlay: 'Kevin Harlan', analysts: ['Trent Green'], sideline: ['Melanie Collins'],
    sources: [{ label: 'Yahoo Sports / Akron Beacon Journal — NFL schedule and announcer pairings for Week 10', url: 'https://sports.yahoo.com/articles/nfl-announcer-schedule-pairings-week-161542247.html' }],
    verifiedOn: '2026-11-12',
  },
  {
    season: 2026, week: 10, away: 'SEA', home: 'LV', kickoffUtc: '2026-11-15T21:05Z',
    network: 'CBS',
    playByPlay: 'Ian Eagle', analysts: ['Ross Tucker'], sideline: ['Evan Washburn'],
    sources: [{ label: 'Yahoo Sports / Akron Beacon Journal — NFL schedule and announcer pairings for Week 10', url: 'https://sports.yahoo.com/articles/nfl-announcer-schedule-pairings-week-161542247.html' }],
    verifiedOn: '2026-11-12',
  },
  {
    season: 2026, week: 10, away: 'LAR', home: 'ARI', kickoffUtc: '2026-11-15T21:05Z',
    network: 'CBS',
    playByPlay: 'Andrew Catalon', analysts: ['Logan Ryan'], sideline: ['AJ Ross'],
    sources: [{ label: 'Yahoo Sports / Akron Beacon Journal — NFL schedule and announcer pairings for Week 10', url: 'https://sports.yahoo.com/articles/nfl-announcer-schedule-pairings-week-161542247.html' }],
    verifiedOn: '2026-11-12',
  },
  {
    season: 2026, week: 10, away: 'SF', home: 'DAL', kickoffUtc: '2026-11-15T21:25Z',
    network: 'FOX',
    playByPlay: 'Kevin Burkhardt', analysts: ['Tom Brady'], sideline: ['Erin Andrews', 'Tom Rinaldi'],
    sources: [{ label: 'Yahoo Sports / Akron Beacon Journal — NFL schedule and announcer pairings for Week 10', url: 'https://sports.yahoo.com/articles/nfl-announcer-schedule-pairings-week-161542247.html' }],
    verifiedOn: '2026-11-12',
  },
  {
    season: 2026, week: 10, away: 'PIT', home: 'CIN', kickoffUtc: '2026-11-16T01:20Z',
    network: 'NBC',
    playByPlay: 'Mike Tirico', analysts: ['Cris Collinsworth'], sideline: ['Melissa Stark'],
    sources: [{ label: 'Yahoo Sports / Akron Beacon Journal — NFL schedule and announcer pairings for Week 10', url: 'https://sports.yahoo.com/articles/nfl-announcer-schedule-pairings-week-161542247.html' }],
    verifiedOn: '2026-11-12',
  },
  {
    season: 2026, week: 10, away: 'LAC', home: 'BAL', kickoffUtc: '2026-11-17T01:15Z',
    network: 'ESPN',
    playByPlay: 'Joe Buck', analysts: ['Troy Aikman'], sideline: ['Lisa Salters', 'Laura Rutledge'],
    sources: [{ label: 'Yahoo Sports / Akron Beacon Journal — NFL schedule and announcer pairings for Week 10', url: 'https://sports.yahoo.com/articles/nfl-announcer-schedule-pairings-week-161542247.html' }],
    verifiedOn: '2026-11-12',
  },
  // Auto-ingested by scripts/update-announcers.mjs
  {
    season: 2026, week: 11, away: 'IND', home: 'HOU', kickoffUtc: '2026-11-20T01:15Z',
    network: 'Amazon Prime Video',
    playByPlay: 'Al Michaels', analysts: ['Kirk Herbstreit'], sideline: ['Kaylee Hartung'],
    sources: [{ label: 'Yahoo Sports / Akron Beacon Journal — NFL schedule and announcer pairings for Week 11', url: 'https://sports.yahoo.com/articles/tv-broadcast-maps-announcers-week-152521931.html' }],
    verifiedOn: '2026-11-19',
  },
  {
    season: 2026, week: 11, away: 'MIA', home: 'BUF', kickoffUtc: '2026-11-22T18:00Z',
    network: 'CBS',
    playByPlay: 'Spero Dedes', analysts: ['Adam Archuleta'], sideline: ['Aditi Kinkhabwala'],
    sources: [{ label: 'Yahoo Sports / Akron Beacon Journal — NFL schedule and announcer pairings for Week 11', url: 'https://sports.yahoo.com/articles/tv-broadcast-maps-announcers-week-152521931.html' }],
    verifiedOn: '2026-11-19',
  },
  {
    season: 2026, week: 11, away: 'NO', home: 'CHI', kickoffUtc: '2026-11-22T18:00Z',
    network: 'FOX',
    playByPlay: 'Kevin Burkhardt', analysts: ['Tom Brady'], sideline: ['Erin Andrews', 'Tom Rinaldi'],
    sources: [{ label: 'Yahoo Sports / Akron Beacon Journal — NFL schedule and announcer pairings for Week 11', url: 'https://sports.yahoo.com/articles/tv-broadcast-maps-announcers-week-152521931.html' }],
    verifiedOn: '2026-11-19',
  },
  {
    season: 2026, week: 11, away: 'TEN', home: 'DAL', kickoffUtc: '2026-11-22T18:00Z',
    network: 'FOX',
    playByPlay: 'Joe Davis', analysts: ['Greg Olsen'], sideline: ['Pam Oliver'],
    sources: [{ label: 'Yahoo Sports / Akron Beacon Journal — NFL schedule and announcer pairings for Week 11', url: 'https://sports.yahoo.com/articles/tv-broadcast-maps-announcers-week-152521931.html' }],
    verifiedOn: '2026-11-19',
  },
  {
    season: 2026, week: 11, away: 'TB', home: 'DET', kickoffUtc: '2026-11-22T18:00Z',
    network: 'FOX',
    playByPlay: 'Kevin Kugler', analysts: ['Daryl Johnston'], sideline: ['Allison Williams'],
    sources: [{ label: 'Yahoo Sports / Akron Beacon Journal — NFL schedule and announcer pairings for Week 11', url: 'https://sports.yahoo.com/articles/tv-broadcast-maps-announcers-week-152521931.html' }],
    verifiedOn: '2026-11-19',
  },
  {
    season: 2026, week: 11, away: 'ARI', home: 'KC', kickoffUtc: '2026-11-22T18:00Z',
    network: 'CBS',
    playByPlay: 'Ian Eagle', analysts: ['Ross Tucker'], sideline: ['Evan Washburn'],
    sources: [{ label: 'Yahoo Sports / Akron Beacon Journal — NFL schedule and announcer pairings for Week 11', url: 'https://sports.yahoo.com/articles/tv-broadcast-maps-announcers-week-152521931.html' }],
    verifiedOn: '2026-11-19',
  },
  {
    season: 2026, week: 11, away: 'PIT', home: 'PHI', kickoffUtc: '2026-11-22T18:00Z',
    network: 'CBS',
    playByPlay: 'Kevin Harlan', analysts: ['Trent Green'], sideline: ['Melanie Collins'],
    sources: [{ label: 'Yahoo Sports / Akron Beacon Journal — NFL schedule and announcer pairings for Week 11', url: 'https://sports.yahoo.com/articles/tv-broadcast-maps-announcers-week-152521931.html' }],
    verifiedOn: '2026-11-19',
  },
  {
    season: 2026, week: 11, away: 'BAL', home: 'CAR', kickoffUtc: '2026-11-22T18:00Z',
    network: 'FOX',
    playByPlay: 'Kenny Albert', analysts: ['Jonathan Vilma'], sideline: ['Megan Olivi'],
    sources: [{ label: 'Yahoo Sports / Akron Beacon Journal — NFL schedule and announcer pairings for Week 11', url: 'https://sports.yahoo.com/articles/tv-broadcast-maps-announcers-week-152521931.html' }],
    verifiedOn: '2026-11-19',
  },
  {
    season: 2026, week: 11, away: 'NYJ', home: 'LAC', kickoffUtc: '2026-11-22T21:05Z',
    network: 'FOX',
    playByPlay: 'Adam Amin', analysts: ['Drew Brees'], sideline: ['Kristina Pink'],
    sources: [{ label: 'Yahoo Sports / Akron Beacon Journal — NFL schedule and announcer pairings for Week 11', url: 'https://sports.yahoo.com/articles/tv-broadcast-maps-announcers-week-152521931.html' }],
    verifiedOn: '2026-11-19',
  },
  {
    season: 2026, week: 11, away: 'LV', home: 'DEN', kickoffUtc: '2026-11-22T21:25Z',
    network: 'CBS',
    playByPlay: 'Andrew Catalon', analysts: ['Logan Ryan'], sideline: ['AJ Ross'],
    sources: [{ label: 'Yahoo Sports / Akron Beacon Journal — NFL schedule and announcer pairings for Week 11', url: 'https://sports.yahoo.com/articles/tv-broadcast-maps-announcers-week-152521931.html' }],
    verifiedOn: '2026-11-19',
  },
  {
    season: 2026, week: 11, away: 'JAX', home: 'NYG', kickoffUtc: '2026-11-22T21:25Z',
    network: 'CBS',
    playByPlay: 'Jim Nantz', analysts: ['J.J. Watt'], sideline: ['Tracy Wolfson'],
    sources: [{ label: 'Yahoo Sports / Akron Beacon Journal — NFL schedule and announcer pairings for Week 11', url: 'https://sports.yahoo.com/articles/tv-broadcast-maps-announcers-week-152521931.html' }],
    verifiedOn: '2026-11-19',
  },
  {
    season: 2026, week: 11, away: 'MIN', home: 'SF', kickoffUtc: '2026-11-23T01:20Z',
    network: 'NBC',
    playByPlay: 'Mike Tirico', analysts: ['Cris Collinsworth'], sideline: ['Melissa Stark'],
    sources: [{ label: 'Yahoo Sports / Akron Beacon Journal — NFL schedule and announcer pairings for Week 11', url: 'https://sports.yahoo.com/articles/tv-broadcast-maps-announcers-week-152521931.html' }],
    verifiedOn: '2026-11-19',
  },
  {
    season: 2026, week: 11, away: 'CIN', home: 'WSH', kickoffUtc: '2026-11-24T01:15Z',
    network: 'ESPN',
    playByPlay: 'Joe Buck', analysts: ['Troy Aikman'], sideline: ['Lisa Salters', 'Laura Rutledge'],
    sources: [{ label: 'Awful Announcing — Your 2026 NFL Week 11 announcing schedule', url: 'https://awfulannouncing.com/nfl/week-11-schedule-2026-tv.html' }, { label: 'Programming Insider — NFL 2026 Regular Season Week 11 TV and Announcer Schedule', url: 'https://programminginsider.com/nfl-2026-regular-season-week-11-tv-and-announcer-schedule/' }],
    verifiedOn: '2026-12-20',
  },
  // 2026 - Week 12 (Thanksgiving week). Verified 2026-11-25 against two or more independent sources per game.
  {
    season: 2026, week: 12, away: 'GB', home: 'LAR', kickoffUtc: '2026-11-26T01:00:00Z',
    network: 'Netflix',
    playByPlay: 'Noah Eagle', analysts: ['Luke Kuechly'], sideline: ['Tom Pelissero', 'MJ Acosta-Ruiz'],
    sources: [{ label: 'Yahoo Sports / Panthers Wire (506sports maps) - TV broadcast maps and announcers for Week 12', url: 'https://sports.yahoo.com/nfl/articles/tv-broadcast-maps-announcers-week-151543372.html' }, { label: 'Awful Announcing - Your 2026 NFL Week 12 announcing schedule', url: 'https://awfulannouncing.com/nfl/week-12-schedule-2026-tv-seahawks-49ers-broncos-steelers.html' }],
    verifiedOn: '2026-11-25',
  },
  {
    season: 2026, week: 12, away: 'CHI', home: 'DET', kickoffUtc: '2026-11-26T18:00:00Z',
    network: 'CBS',
    playByPlay: 'Jim Nantz', analysts: ['J.J. Watt'], sideline: ['Tracy Wolfson'],
    sources: [{ label: 'Yahoo Sports / Panthers Wire (506sports maps) - TV broadcast maps and announcers for Week 12', url: 'https://sports.yahoo.com/nfl/articles/tv-broadcast-maps-announcers-week-151543372.html' }, { label: 'Awful Announcing - Your 2026 NFL Week 12 announcing schedule', url: 'https://awfulannouncing.com/nfl/week-12-schedule-2026-tv-seahawks-49ers-broncos-steelers.html' }],
    verifiedOn: '2026-11-25',
  },
  {
    season: 2026, week: 12, away: 'PHI', home: 'DAL', kickoffUtc: '2026-11-26T21:30:00Z',
    network: 'FOX',
    playByPlay: 'Kevin Burkhardt', analysts: ['Tom Brady'], sideline: ['Erin Andrews', 'Tom Rinaldi'],
    sources: [{ label: 'Yahoo Sports / Panthers Wire (506sports maps) - TV broadcast maps and announcers for Week 12', url: 'https://sports.yahoo.com/nfl/articles/tv-broadcast-maps-announcers-week-151543372.html' }, { label: 'Awful Announcing - Your 2026 NFL Week 12 announcing schedule', url: 'https://awfulannouncing.com/nfl/week-12-schedule-2026-tv-seahawks-49ers-broncos-steelers.html' }],
    verifiedOn: '2026-11-25',
  },
  {
    season: 2026, week: 12, away: 'KC', home: 'BUF', kickoffUtc: '2026-11-27T01:20:00Z',
    network: 'NBC',
    playByPlay: 'Mike Tirico', analysts: ['Cris Collinsworth'], sideline: ['Melissa Stark'],
    sources: [{ label: 'Yahoo Sports / Panthers Wire (506sports maps) - TV broadcast maps and announcers for Week 12', url: 'https://sports.yahoo.com/nfl/articles/tv-broadcast-maps-announcers-week-151543372.html' }, { label: 'Awful Announcing - Your 2026 NFL Week 12 announcing schedule', url: 'https://awfulannouncing.com/nfl/week-12-schedule-2026-tv-seahawks-49ers-broncos-steelers.html' }],
    verifiedOn: '2026-11-25',
  },
  {
    season: 2026, week: 12, away: 'DEN', home: 'PIT', kickoffUtc: '2026-11-27T20:00:00Z',
    network: 'Amazon Prime Video',
    playByPlay: 'Al Michaels', analysts: ['Kirk Herbstreit'], sideline: ['Kaylee Hartung'],
    sources: [{ label: 'Awful Announcing - Your 2026 NFL Week 12 announcing schedule', url: 'https://awfulannouncing.com/nfl/week-12-schedule-2026-tv-seahawks-49ers-broncos-steelers.html' }, { label: 'CableTV.com - Black Friday NFL game announcers', url: 'https://www.cabletv.com/sports/watch-nfl-black-friday-game' }, { label: 'Broncos Wire / USA Today - Broncos vs Steelers broadcast map', url: 'https://broncoswire.usatoday.com/story/sports/nfl/broncos/2026/11/25/broncos-vs-steelers-broadcast-map-will-game-be-on-tv/92947809007/' }],
    verifiedOn: '2026-11-25',
  },
  {
    season: 2026, week: 12, away: 'BAL', home: 'HOU', kickoffUtc: '2026-11-29T18:00:00Z',
    network: 'CBS',
    playByPlay: 'Kevin Harlan', analysts: ['Trent Green'], sideline: ['Melanie Collins'],
    sources: [{ label: 'Yahoo Sports / Panthers Wire (506sports maps) - TV broadcast maps and announcers for Week 12', url: 'https://sports.yahoo.com/nfl/articles/tv-broadcast-maps-announcers-week-151543372.html' }, { label: 'Awful Announcing - Your 2026 NFL Week 12 announcing schedule', url: 'https://awfulannouncing.com/nfl/week-12-schedule-2026-tv-seahawks-49ers-broncos-steelers.html' }],
    verifiedOn: '2026-11-25',
  },
  {
    season: 2026, week: 12, away: 'NO', home: 'CIN', kickoffUtc: '2026-11-29T18:00:00Z',
    network: 'CBS',
    playByPlay: 'Ian Eagle', analysts: ['Ross Tucker'], sideline: ['Evan Washburn'],
    sources: [{ label: 'Yahoo Sports / Panthers Wire (506sports maps) - TV broadcast maps and announcers for Week 12', url: 'https://sports.yahoo.com/nfl/articles/tv-broadcast-maps-announcers-week-151543372.html' }, { label: 'Awful Announcing - Your 2026 NFL Week 12 announcing schedule', url: 'https://awfulannouncing.com/nfl/week-12-schedule-2026-tv-seahawks-49ers-broncos-steelers.html' }],
    verifiedOn: '2026-11-25',
  },
  {
    season: 2026, week: 12, away: 'NYJ', home: 'MIA', kickoffUtc: '2026-11-29T18:00:00Z',
    network: 'CBS',
    playByPlay: 'Spero Dedes', analysts: ['Adam Archuleta'], sideline: ['Aditi Kinkhabwala'],
    sources: [{ label: 'Yahoo Sports / Panthers Wire (506sports maps) - TV broadcast maps and announcers for Week 12', url: 'https://sports.yahoo.com/nfl/articles/tv-broadcast-maps-announcers-week-151543372.html' }, { label: 'Awful Announcing - Your 2026 NFL Week 12 announcing schedule', url: 'https://awfulannouncing.com/nfl/week-12-schedule-2026-tv-seahawks-49ers-broncos-steelers.html' }],
    verifiedOn: '2026-11-25',
  },
  {
    season: 2026, week: 12, away: 'ATL', home: 'MIN', kickoffUtc: '2026-11-29T18:00:00Z',
    network: 'FOX',
    playByPlay: 'Joe Davis', analysts: ['Greg Olsen'], sideline: ['Pam Oliver'],
    sources: [{ label: 'Yahoo Sports / Panthers Wire (506sports maps) - TV broadcast maps and announcers for Week 12', url: 'https://sports.yahoo.com/nfl/articles/tv-broadcast-maps-announcers-week-151543372.html' }, { label: 'Awful Announcing - Your 2026 NFL Week 12 announcing schedule', url: 'https://awfulannouncing.com/nfl/week-12-schedule-2026-tv-seahawks-49ers-broncos-steelers.html' }],
    verifiedOn: '2026-11-25',
  },
  {
    season: 2026, week: 12, away: 'NYG', home: 'IND', kickoffUtc: '2026-11-29T18:00:00Z',
    network: 'FOX',
    playByPlay: 'Adam Amin', analysts: ['Drew Brees'], sideline: ['Kristina Pink'],
    sources: [{ label: 'Yahoo Sports / Panthers Wire (506sports maps) - TV broadcast maps and announcers for Week 12', url: 'https://sports.yahoo.com/nfl/articles/tv-broadcast-maps-announcers-week-151543372.html' }, { label: 'Awful Announcing - Your 2026 NFL Week 12 announcing schedule', url: 'https://awfulannouncing.com/nfl/week-12-schedule-2026-tv-seahawks-49ers-broncos-steelers.html' }],
    verifiedOn: '2026-11-25',
  },
  {
    season: 2026, week: 12, away: 'TEN', home: 'JAX', kickoffUtc: '2026-11-29T18:00:00Z',
    network: 'FOX',
    playByPlay: 'Kenny Albert', analysts: ['Jonathan Vilma'], sideline: ['Megan Olivi'],
    sources: [{ label: 'Yahoo Sports / Panthers Wire (506sports maps) - TV broadcast maps and announcers for Week 12', url: 'https://sports.yahoo.com/nfl/articles/tv-broadcast-maps-announcers-week-151543372.html' }, { label: 'Awful Announcing - Your 2026 NFL Week 12 announcing schedule', url: 'https://awfulannouncing.com/nfl/week-12-schedule-2026-tv-seahawks-49ers-broncos-steelers.html' }],
    verifiedOn: '2026-11-25',
  },
  {
    season: 2026, week: 12, away: 'NE', home: 'LAC', kickoffUtc: '2026-11-29T21:05:00Z',
    network: 'CBS',
    playByPlay: 'Andrew Catalon', analysts: ['Logan Ryan'], sideline: ['AJ Ross'],
    sources: [{ label: 'Yahoo Sports / Panthers Wire (506sports maps) - TV broadcast maps and announcers for Week 12', url: 'https://sports.yahoo.com/nfl/articles/tv-broadcast-maps-announcers-week-151543372.html' }, { label: 'Awful Announcing - Your 2026 NFL Week 12 announcing schedule', url: 'https://awfulannouncing.com/nfl/week-12-schedule-2026-tv-seahawks-49ers-broncos-steelers.html' }],
    verifiedOn: '2026-11-25',
  },
  {
    season: 2026, week: 12, away: 'SEA', home: 'SF', kickoffUtc: '2026-11-29T21:25:00Z',
    network: 'FOX',
    playByPlay: 'Kevin Burkhardt', analysts: ['Tom Brady'], sideline: ['Erin Andrews', 'Tom Rinaldi'],
    sources: [{ label: 'Yahoo Sports / Panthers Wire (506sports maps) - TV broadcast maps and announcers for Week 12', url: 'https://sports.yahoo.com/nfl/articles/tv-broadcast-maps-announcers-week-151543372.html' }, { label: 'Awful Announcing - Your 2026 NFL Week 12 announcing schedule', url: 'https://awfulannouncing.com/nfl/week-12-schedule-2026-tv-seahawks-49ers-broncos-steelers.html' }],
    verifiedOn: '2026-11-25',
  },
  {
    season: 2026, week: 12, away: 'WSH', home: 'ARI', kickoffUtc: '2026-11-29T21:25:00Z',
    network: 'FOX',
    playByPlay: 'Kevin Kugler', analysts: ['Daryl Johnston'], sideline: ['Allison Williams'],
    sources: [{ label: 'Yahoo Sports / Panthers Wire (506sports maps) - TV broadcast maps and announcers for Week 12', url: 'https://sports.yahoo.com/nfl/articles/tv-broadcast-maps-announcers-week-151543372.html' }, { label: 'Awful Announcing - Your 2026 NFL Week 12 announcing schedule', url: 'https://awfulannouncing.com/nfl/week-12-schedule-2026-tv-seahawks-49ers-broncos-steelers.html' }],
    verifiedOn: '2026-11-25',
  },
  {
    season: 2026, week: 12, away: 'LV', home: 'CLE', kickoffUtc: '2026-11-30T01:20:00Z',
    network: 'NBC',
    playByPlay: 'Mike Tirico', analysts: ['Jason Garrett'], sideline: ['Melissa Stark'],
    sources: [{ label: 'Yahoo Sports / Panthers Wire (506sports maps) - TV broadcast maps and announcers for Week 12', url: 'https://sports.yahoo.com/nfl/articles/tv-broadcast-maps-announcers-week-151543372.html' }, { label: 'Awful Announcing - Your 2026 NFL Week 12 announcing schedule', url: 'https://awfulannouncing.com/nfl/week-12-schedule-2026-tv-seahawks-49ers-broncos-steelers.html' }],
    verifiedOn: '2026-11-25',
  },
  {
    season: 2026, week: 12, away: 'CAR', home: 'TB', kickoffUtc: '2026-12-01T01:15:00Z',
    network: 'ESPN / ABC',
    playByPlay: 'Joe Buck', analysts: ['Troy Aikman'], sideline: ['Lisa Salters', 'Laura Rutledge'],
    sources: [{ label: 'Yahoo Sports / Panthers Wire (506sports maps) - TV broadcast maps and announcers for Week 12', url: 'https://sports.yahoo.com/nfl/articles/tv-broadcast-maps-announcers-week-151543372.html' }, { label: 'Awful Announcing - Your 2026 NFL Week 12 announcing schedule', url: 'https://awfulannouncing.com/nfl/week-12-schedule-2026-tv-seahawks-49ers-broncos-steelers.html' }],
    verifiedOn: '2026-11-25',
  },

  // 2026 - Week 13. Verified 2026-12-02: full slate from TheListWire/USA Today; five games cross-checked against team/network sources (see sources).
  {
    season: 2026, week: 13, away: 'KC', home: 'LAR', kickoffUtc: '2026-12-04T01:15:00Z',
    network: 'Amazon Prime Video',
    playByPlay: 'Al Michaels', analysts: ['Kirk Herbstreit'], sideline: ['Kaylee Hartung'],
    sources: [{ label: 'TheListWire / USA Today - NFL Week 13 announcers schedule', url: 'https://thelistwire.usatoday.com/story/sports/2026/11/30/nfl-week-13-announcers-schedule/93010076007/' }, { label: 'Thursday Night Football permanent exclusive crew (Amazon Prime Video)', url: 'https://www.amazon.com/tnf' }],
    verifiedOn: '2026-12-02',
  },
  {
    season: 2026, week: 13, away: 'DET', home: 'ATL', kickoffUtc: '2026-12-06T18:00:00Z',
    network: 'CBS',
    playByPlay: 'Andrew Catalon', analysts: ['Logan Ryan'], sideline: ['AJ Ross'],
    sources: [{ label: 'TheListWire / USA Today - NFL Week 13 announcers schedule', url: 'https://thelistwire.usatoday.com/story/sports/2026/11/30/nfl-week-13-announcers-schedule/93010076007/' }],
    verifiedOn: '2026-12-02',
  },
  {
    season: 2026, week: 13, away: 'JAX', home: 'CHI', kickoffUtc: '2026-12-06T18:00:00Z',
    network: 'FOX',
    playByPlay: 'Joe Davis', analysts: ['Greg Olsen'], sideline: ['Pam Oliver'],
    sources: [{ label: 'TheListWire / USA Today - NFL Week 13 announcers schedule', url: 'https://thelistwire.usatoday.com/story/sports/2026/11/30/nfl-week-13-announcers-schedule/93010076007/' }],
    verifiedOn: '2026-12-02',
  },
  {
    season: 2026, week: 13, away: 'CIN', home: 'CLE', kickoffUtc: '2026-12-06T18:00:00Z',
    network: 'CBS',
    playByPlay: 'Ian Eagle', analysts: ['Ross Tucker'], sideline: ['Evan Washburn'],
    sources: [{ label: 'TheListWire / USA Today - NFL Week 13 announcers schedule', url: 'https://thelistwire.usatoday.com/story/sports/2026/11/30/nfl-week-13-announcers-schedule/93010076007/' }],
    verifiedOn: '2026-12-02',
  },
  {
    season: 2026, week: 13, away: 'WSH', home: 'TEN', kickoffUtc: '2026-12-06T18:00:00Z',
    network: 'CBS',
    playByPlay: 'Tom McCarthy', analysts: ['Robert Turbin'], sideline: ['Tiffany Blackmon'],
    sources: [{ label: 'TheListWire / USA Today - NFL Week 13 announcers schedule', url: 'https://thelistwire.usatoday.com/story/sports/2026/11/30/nfl-week-13-announcers-schedule/93010076007/' }, { label: 'TennesseeTitans.com - How to watch Commanders vs Titans Week 13', url: 'https://www.tennesseetitans.com/news/washington-commanders-vs-tennessee-titans-how-to-watch-listen-and-live-stream' }],
    verifiedOn: '2026-12-02',
  },
  {
    season: 2026, week: 13, away: 'GB', home: 'NO', kickoffUtc: '2026-12-06T18:00:00Z',
    network: 'FOX',
    playByPlay: 'Adam Amin', analysts: ['Drew Brees'], sideline: ['Kristina Pink'],
    sources: [{ label: 'TheListWire / USA Today - NFL Week 13 announcers schedule', url: 'https://thelistwire.usatoday.com/story/sports/2026/11/30/nfl-week-13-announcers-schedule/93010076007/' }],
    verifiedOn: '2026-12-02',
  },
  {
    season: 2026, week: 13, away: 'SF', home: 'NYG', kickoffUtc: '2026-12-06T18:00:00Z',
    network: 'FOX',
    playByPlay: 'Kevin Burkhardt', analysts: ['Tom Brady'], sideline: ['Erin Andrews', 'Tom Rinaldi'],
    sources: [{ label: 'Awful Announcing — Your 2026 NFL Week 13 announcing schedule', url: 'https://awfulannouncing.com/nfl/week-13-schedule-2026-tv-announcers.html' }, { label: 'Programming Insider — NFL 2026 Regular Season Week 13 TV and Announcer Schedule', url: 'https://programminginsider.com/nfl-2026-regular-season-week-13-tv-and-announcer-schedule/' }],
    verifiedOn: '2026-12-20',
  },
  {
    season: 2026, week: 13, away: 'LAC', home: 'TB', kickoffUtc: '2026-12-06T18:00:00Z',
    network: 'CBS',
    playByPlay: 'Spero Dedes', analysts: ['Adam Archuleta'], sideline: ['Aditi Kinkhabwala'],
    sources: [{ label: 'TheListWire / USA Today - NFL Week 13 announcers schedule', url: 'https://thelistwire.usatoday.com/story/sports/2026/11/30/nfl-week-13-announcers-schedule/93010076007/' }],
    verifiedOn: '2026-12-02',
  },
  {
    season: 2026, week: 13, away: 'MIA', home: 'DEN', kickoffUtc: '2026-12-06T21:05:00Z',
    network: 'FOX',
    playByPlay: 'Kenny Albert', analysts: ['Jonathan Vilma'], sideline: ['Megan Olivi'],
    sources: [{ label: 'TheListWire / USA Today - NFL Week 13 announcers schedule', url: 'https://thelistwire.usatoday.com/story/sports/2026/11/30/nfl-week-13-announcers-schedule/93010076007/' }],
    verifiedOn: '2026-12-02',
  },
  {
    season: 2026, week: 13, away: 'PHI', home: 'ARI', kickoffUtc: '2026-12-06T21:05:00Z',
    network: 'FOX',
    playByPlay: 'Kevin Kugler', analysts: ['Daryl Johnston'], sideline: ['Allison Williams'],
    sources: [{ label: 'Awful Announcing — Your 2026 NFL Week 13 announcing schedule', url: 'https://awfulannouncing.com/nfl/week-13-schedule-2026-tv-announcers.html' }, { label: 'Programming Insider — NFL 2026 Regular Season Week 13 TV and Announcer Schedule', url: 'https://programminginsider.com/nfl-2026-regular-season-week-13-tv-and-announcer-schedule/' }],
    verifiedOn: '2026-12-20',
  },
  {
    season: 2026, week: 13, away: 'CAR', home: 'MIN', kickoffUtc: '2026-12-06T21:25:00Z',
    network: 'CBS',
    playByPlay: 'Kevin Harlan', analysts: ['Trent Green'], sideline: ['Melanie Collins'],
    sources: [{ label: 'TheListWire / USA Today - NFL Week 13 announcers schedule', url: 'https://thelistwire.usatoday.com/story/sports/2026/11/30/nfl-week-13-announcers-schedule/93010076007/' }],
    verifiedOn: '2026-12-02',
  },
  {
    season: 2026, week: 13, away: 'BUF', home: 'NE', kickoffUtc: '2026-12-06T21:25:00Z',
    network: 'CBS',
    playByPlay: 'Jim Nantz', analysts: ['J.J. Watt'], sideline: ['Tracy Wolfson'],
    sources: [{ label: 'TheListWire / USA Today - NFL Week 13 announcers schedule', url: 'https://thelistwire.usatoday.com/story/sports/2026/11/30/nfl-week-13-announcers-schedule/93010076007/' }, { label: 'NBC Sports Boston - How to watch Bills vs Patriots Week 13', url: 'https://www.nbcsportsboston.com/nfl/new-england-patriots/how-to-watch-bills-patriots-week-13-time-channel-stream/816483/' }],
    verifiedOn: '2026-12-02',
  },
  {
    season: 2026, week: 13, away: 'HOU', home: 'PIT', kickoffUtc: '2026-12-07T01:20:00Z',
    network: 'NBC',
    playByPlay: 'Mike Tirico', analysts: ['Cris Collinsworth'], sideline: ['Melissa Stark'],
    sources: [{ label: 'TheListWire / USA Today - NFL Week 13 announcers schedule', url: 'https://thelistwire.usatoday.com/story/sports/2026/11/30/nfl-week-13-announcers-schedule/93010076007/' }, { label: 'NBC Sports Pressbox - Texans at Steelers on Sunday Night Football', url: 'https://www.nbcsports.com/pressbox/press-releases/t-j-watt-and-pittsburgh-steelers-host-c-j-stroud-and-houston-texans-in-afc-wild-card-rematch-on-sunday-night-football-on-nbc-peacock-and-universo' }],
    verifiedOn: '2026-12-02',
  },
  {
    season: 2026, week: 13, away: 'DAL', home: 'SEA', kickoffUtc: '2026-12-08T01:15:00Z',
    network: 'ESPN / ABC',
    playByPlay: 'Joe Buck', analysts: ['Troy Aikman'], sideline: ['Lisa Salters', 'Laura Rutledge'],
    sources: [{ label: 'TheListWire / USA Today - NFL Week 13 announcers schedule', url: 'https://thelistwire.usatoday.com/story/sports/2026/11/30/nfl-week-13-announcers-schedule/93010076007/' }, { label: 'Seahawks.com - How to watch Seahawks vs Cowboys Week 13', url: 'https://www.seahawks.com/news/how-to-watch-listen-and-follow-seahawks-vs-cowboys-in-week-13-on-monday-december-7' }],
    verifiedOn: '2026-12-02',
  },

  // 2026 - Week 14. Verified 2026-12-09: every game matches in two independent sources (TheListWire / USA Today and Programming Insider).
  {
    season: 2026, week: 14, away: 'MIN', home: 'NE', kickoffUtc: '2026-12-11T01:15:00Z',
    network: 'Amazon Prime Video',
    playByPlay: 'Al Michaels', analysts: ['Kirk Herbstreit'], sideline: ['Kaylee Hartung'],
    sources: [{ label: 'TheListWire / USA Today - NFL Week 14 broadcast schedule and announcer lineup', url: 'https://thelistwire.usatoday.com/story/sports/2026/12/07/nfl-week-14-broadcast-schedule-and-announcer-lineup/93116914007/' }, { label: 'Programming Insider - NFL 2026 Regular Season Week 14 TV and Announcer Schedule', url: 'https://programminginsider.com/nfl-2026-regular-season-week-14-tv-and-announcer-schedule/' }],
    verifiedOn: '2026-12-09',
  },
  {
    season: 2026, week: 14, away: 'TB', home: 'BAL', kickoffUtc: '2026-12-13T18:00:00Z',
    network: 'FOX',
    playByPlay: 'Kevin Kugler', analysts: ['Daryl Johnston'], sideline: ['Allison Williams'],
    sources: [{ label: 'TheListWire / USA Today - NFL Week 14 broadcast schedule and announcer lineup', url: 'https://thelistwire.usatoday.com/story/sports/2026/12/07/nfl-week-14-broadcast-schedule-and-announcer-lineup/93116914007/' }, { label: 'Programming Insider - NFL 2026 Regular Season Week 14 TV and Announcer Schedule', url: 'https://programminginsider.com/nfl-2026-regular-season-week-14-tv-and-announcer-schedule/' }],
    verifiedOn: '2026-12-09',
  },
  {
    season: 2026, week: 14, away: 'NO', home: 'CAR', kickoffUtc: '2026-12-13T18:00:00Z',
    network: 'CBS',
    playByPlay: 'Tom McCarthy', analysts: ['Robert Turbin'], sideline: ['Tiffany Blackmon'],
    sources: [{ label: 'TheListWire / USA Today - NFL Week 14 broadcast schedule and announcer lineup', url: 'https://thelistwire.usatoday.com/story/sports/2026/12/07/nfl-week-14-broadcast-schedule-and-announcer-lineup/93116914007/' }, { label: 'Programming Insider - NFL 2026 Regular Season Week 14 TV and Announcer Schedule', url: 'https://programminginsider.com/nfl-2026-regular-season-week-14-tv-and-announcer-schedule/' }],
    verifiedOn: '2026-12-09',
  },
  {
    season: 2026, week: 14, away: 'KC', home: 'CIN', kickoffUtc: '2026-12-13T18:00:00Z',
    network: 'FOX',
    playByPlay: 'Kevin Burkhardt', analysts: ['Tom Brady'], sideline: ['Erin Andrews', 'Tom Rinaldi'],
    sources: [{ label: 'TheListWire / USA Today - NFL Week 14 broadcast schedule and announcer lineup', url: 'https://thelistwire.usatoday.com/story/sports/2026/12/07/nfl-week-14-broadcast-schedule-and-announcer-lineup/93116914007/' }, { label: 'Programming Insider - NFL 2026 Regular Season Week 14 TV and Announcer Schedule', url: 'https://programminginsider.com/nfl-2026-regular-season-week-14-tv-and-announcer-schedule/' }],
    verifiedOn: '2026-12-09',
  },
  {
    season: 2026, week: 14, away: 'ATL', home: 'CLE', kickoffUtc: '2026-12-13T18:00:00Z',
    network: 'CBS',
    playByPlay: 'Andrew Catalon', analysts: ['Logan Ryan'], sideline: ['AJ Ross'],
    sources: [{ label: 'TheListWire / USA Today - NFL Week 14 broadcast schedule and announcer lineup', url: 'https://thelistwire.usatoday.com/story/sports/2026/12/07/nfl-week-14-broadcast-schedule-and-announcer-lineup/93116914007/' }, { label: 'Programming Insider - NFL 2026 Regular Season Week 14 TV and Announcer Schedule', url: 'https://programminginsider.com/nfl-2026-regular-season-week-14-tv-and-announcer-schedule/' }],
    verifiedOn: '2026-12-09',
  },
  {
    season: 2026, week: 14, away: 'TEN', home: 'DET', kickoffUtc: '2026-12-13T18:00:00Z',
    network: 'FOX',
    playByPlay: 'Kenny Albert', analysts: ['Jonathan Vilma'], sideline: ['Megan Olivi'],
    sources: [{ label: 'TheListWire / USA Today - NFL Week 14 broadcast schedule and announcer lineup', url: 'https://thelistwire.usatoday.com/story/sports/2026/12/07/nfl-week-14-broadcast-schedule-and-announcer-lineup/93116914007/' }, { label: 'Programming Insider - NFL 2026 Regular Season Week 14 TV and Announcer Schedule', url: 'https://programminginsider.com/nfl-2026-regular-season-week-14-tv-and-announcer-schedule/' }],
    verifiedOn: '2026-12-09',
  },
  {
    season: 2026, week: 14, away: 'CHI', home: 'MIA', kickoffUtc: '2026-12-13T18:00:00Z',
    network: 'CBS',
    playByPlay: 'Kevin Harlan', analysts: ['Trent Green'], sideline: ['Melanie Collins'],
    sources: [{ label: 'TheListWire / USA Today - NFL Week 14 broadcast schedule and announcer lineup', url: 'https://thelistwire.usatoday.com/story/sports/2026/12/07/nfl-week-14-broadcast-schedule-and-announcer-lineup/93116914007/' }, { label: 'Programming Insider - NFL 2026 Regular Season Week 14 TV and Announcer Schedule', url: 'https://programminginsider.com/nfl-2026-regular-season-week-14-tv-and-announcer-schedule/' }],
    verifiedOn: '2026-12-09',
  },
  {
    season: 2026, week: 14, away: 'DEN', home: 'NYJ', kickoffUtc: '2026-12-13T18:00:00Z',
    network: 'CBS',
    playByPlay: 'Ian Eagle', analysts: ['Ross Tucker'], sideline: ['Evan Washburn'],
    sources: [{ label: 'TheListWire / USA Today - NFL Week 14 broadcast schedule and announcer lineup', url: 'https://thelistwire.usatoday.com/story/sports/2026/12/07/nfl-week-14-broadcast-schedule-and-announcer-lineup/93116914007/' }, { label: 'Programming Insider - NFL 2026 Regular Season Week 14 TV and Announcer Schedule', url: 'https://programminginsider.com/nfl-2026-regular-season-week-14-tv-and-announcer-schedule/' }],
    verifiedOn: '2026-12-09',
  },
  {
    season: 2026, week: 14, away: 'IND', home: 'PHI', kickoffUtc: '2026-12-13T18:00:00Z',
    network: 'FOX',
    playByPlay: 'Chris Myers', analysts: ['Mark Schlereth'], sideline: ['Jen Hale'],
    sources: [{ label: 'TheListWire / USA Today - NFL Week 14 broadcast schedule and announcer lineup', url: 'https://thelistwire.usatoday.com/story/sports/2026/12/07/nfl-week-14-broadcast-schedule-and-announcer-lineup/93116914007/' }, { label: 'Programming Insider - NFL 2026 Regular Season Week 14 TV and Announcer Schedule', url: 'https://programminginsider.com/nfl-2026-regular-season-week-14-tv-and-announcer-schedule/' }],
    verifiedOn: '2026-12-09',
  },
  {
    season: 2026, week: 14, away: 'HOU', home: 'WSH', kickoffUtc: '2026-12-13T18:00:00Z',
    network: 'CBS',
    playByPlay: 'Jim Nantz', analysts: ['J.J. Watt'], sideline: ['Tracy Wolfson'],
    sources: [{ label: 'TheListWire / USA Today - NFL Week 14 broadcast schedule and announcer lineup', url: 'https://thelistwire.usatoday.com/story/sports/2026/12/07/nfl-week-14-broadcast-schedule-and-announcer-lineup/93116914007/' }, { label: 'Programming Insider - NFL 2026 Regular Season Week 14 TV and Announcer Schedule', url: 'https://programminginsider.com/nfl-2026-regular-season-week-14-tv-and-announcer-schedule/' }],
    verifiedOn: '2026-12-09',
  },
  {
    season: 2026, week: 14, away: 'LAC', home: 'LV', kickoffUtc: '2026-12-13T21:05:00Z',
    network: 'CBS',
    playByPlay: 'Spero Dedes', analysts: ['Adam Archuleta'], sideline: ['Aditi Kinkhabwala'],
    sources: [{ label: 'TheListWire / USA Today - NFL Week 14 broadcast schedule and announcer lineup', url: 'https://thelistwire.usatoday.com/story/sports/2026/12/07/nfl-week-14-broadcast-schedule-and-announcer-lineup/93116914007/' }, { label: 'Programming Insider - NFL 2026 Regular Season Week 14 TV and Announcer Schedule', url: 'https://programminginsider.com/nfl-2026-regular-season-week-14-tv-and-announcer-schedule/' }],
    verifiedOn: '2026-12-09',
  },
  {
    season: 2026, week: 14, away: 'NYG', home: 'SEA', kickoffUtc: '2026-12-13T21:25:00Z',
    network: 'FOX',
    playByPlay: 'Adam Amin', analysts: ['Drew Brees'], sideline: ['Kristina Pink'],
    sources: [{ label: 'TheListWire / USA Today - NFL Week 14 broadcast schedule and announcer lineup', url: 'https://thelistwire.usatoday.com/story/sports/2026/12/07/nfl-week-14-broadcast-schedule-and-announcer-lineup/93116914007/' }, { label: 'Programming Insider - NFL 2026 Regular Season Week 14 TV and Announcer Schedule', url: 'https://programminginsider.com/nfl-2026-regular-season-week-14-tv-and-announcer-schedule/' }],
    verifiedOn: '2026-12-09',
  },
  {
    season: 2026, week: 14, away: 'LAR', home: 'SF', kickoffUtc: '2026-12-13T21:25:00Z',
    network: 'FOX',
    playByPlay: 'Joe Davis', analysts: ['Greg Olsen'], sideline: ['Pam Oliver'],
    sources: [{ label: 'TheListWire / USA Today - NFL Week 14 broadcast schedule and announcer lineup', url: 'https://thelistwire.usatoday.com/story/sports/2026/12/07/nfl-week-14-broadcast-schedule-and-announcer-lineup/93116914007/' }, { label: 'Programming Insider - NFL 2026 Regular Season Week 14 TV and Announcer Schedule', url: 'https://programminginsider.com/nfl-2026-regular-season-week-14-tv-and-announcer-schedule/' }],
    verifiedOn: '2026-12-09',
  },
  {
    season: 2026, week: 14, away: 'BUF', home: 'GB', kickoffUtc: '2026-12-14T01:20:00Z',
    network: 'NBC',
    playByPlay: 'Mike Tirico', analysts: ['Cris Collinsworth'], sideline: ['Melissa Stark'],
    sources: [{ label: 'TheListWire / USA Today - NFL Week 14 broadcast schedule and announcer lineup', url: 'https://thelistwire.usatoday.com/story/sports/2026/12/07/nfl-week-14-broadcast-schedule-and-announcer-lineup/93116914007/' }, { label: 'Programming Insider - NFL 2026 Regular Season Week 14 TV and Announcer Schedule', url: 'https://programminginsider.com/nfl-2026-regular-season-week-14-tv-and-announcer-schedule/' }],
    verifiedOn: '2026-12-09',
  },
  {
    season: 2026, week: 14, away: 'PIT', home: 'JAX', kickoffUtc: '2026-12-15T01:15:00Z',
    network: 'ESPN / ABC',
    playByPlay: 'Joe Buck', analysts: ['Troy Aikman'], sideline: ['Lisa Salters', 'Laura Rutledge'],
    sources: [{ label: 'TheListWire / USA Today - NFL Week 14 broadcast schedule and announcer lineup', url: 'https://thelistwire.usatoday.com/story/sports/2026/12/07/nfl-week-14-broadcast-schedule-and-announcer-lineup/93116914007/' }, { label: 'Programming Insider - NFL 2026 Regular Season Week 14 TV and Announcer Schedule', url: 'https://programminginsider.com/nfl-2026-regular-season-week-14-tv-and-announcer-schedule/' }],
    verifiedOn: '2026-12-09',
  },
  // Auto-ingested by scripts/update-announcers.mjs
  {
    season: 2026, week: 15, away: 'SF', home: 'LAC', kickoffUtc: '2026-12-18T01:15Z',
    network: 'Amazon Prime Video',
    playByPlay: 'Al Michaels', analysts: ['Kirk Herbstreit'], sideline: ['Kaylee Hartung'],
    sources: [{ label: 'Awful Announcing — Your 2026 NFL Week 15 announcing schedule', url: 'https://awfulannouncing.com/nfl/week-15-schedule-2026-tv-announcers.html' }, { label: 'Programming Insider', url: 'https://programminginsider.com/nfl-2026-regular-season-week-15-tv-and-announcer-schedule/' }, { label: 'NFL announcer assignments for Week 15 schedule revealed - Yahoo Sports', url: 'https://sports.yahoo.com/nfl/articles/nfl-announcer-assignments-week-15-165040105.html' }],
    verifiedOn: '2026-12-20',
  },
  {
    season: 2026, week: 15, away: 'MIA', home: 'GB', kickoffUtc: '2026-12-20T18:00Z',
    network: 'FOX',
    playByPlay: 'Adam Amin', analysts: ['Drew Brees'], sideline: ['Kristina Pink'],
    sources: [{ label: 'Programming Insider', url: 'https://programminginsider.com/nfl-2026-regular-season-week-15-tv-and-announcer-schedule/' }, { label: 'NFL announcer assignments for Week 15 schedule revealed - Yahoo Sports', url: 'https://sports.yahoo.com/nfl/articles/nfl-announcer-assignments-week-15-165040105.html' }],
    verifiedOn: '2026-12-16',
  },
  {
    season: 2026, week: 15, away: 'IND', home: 'TEN', kickoffUtc: '2026-12-20T18:00Z',
    network: 'CBS',
    playByPlay: 'Chris Lewis', analysts: ['Luke Kuechly'], sideline: ['Amanda Balionis'],
    sources: [{ label: 'Programming Insider', url: 'https://programminginsider.com/nfl-2026-regular-season-week-15-tv-and-announcer-schedule/' }, { label: 'NFL announcer assignments for Week 15 schedule revealed - Yahoo Sports', url: 'https://sports.yahoo.com/nfl/articles/nfl-announcer-assignments-week-15-165040105.html' }],
    verifiedOn: '2026-12-16',
  },
  {
    season: 2026, week: 15, away: 'CLE', home: 'NYG', kickoffUtc: '2026-12-20T18:00Z',
    network: 'CBS',
    playByPlay: 'Kevin Harlan', analysts: ['Trent Green'], sideline: ['Melanie Collins'],
    sources: [{ label: 'Awful Announcing — Your 2026 NFL Week 15 announcing schedule', url: 'https://awfulannouncing.com/nfl/week-15-schedule-2026-tv-announcers.html' }, { label: 'Programming Insider', url: 'https://programminginsider.com/nfl-2026-regular-season-week-15-tv-and-announcer-schedule/' }, { label: 'NFL announcer assignments for Week 15 schedule revealed - Yahoo Sports', url: 'https://sports.yahoo.com/nfl/articles/nfl-announcer-assignments-week-15-165040105.html' }],
    verifiedOn: '2026-12-20',
  },
  {
    season: 2026, week: 15, away: 'BAL', home: 'PIT', kickoffUtc: '2026-12-20T18:00Z',
    network: 'CBS',
    playByPlay: 'Spero Dedes', analysts: ['Adam Archuleta'], sideline: ['Aditi Kinkhabwala'],
    sources: [{ label: 'Programming Insider', url: 'https://programminginsider.com/nfl-2026-regular-season-week-15-tv-and-announcer-schedule/' }, { label: 'NFL announcer assignments for Week 15 schedule revealed - Yahoo Sports', url: 'https://sports.yahoo.com/nfl/articles/nfl-announcer-assignments-week-15-165040105.html' }],
    verifiedOn: '2026-12-16',
  },
  {
    season: 2026, week: 15, away: 'NO', home: 'TB', kickoffUtc: '2026-12-20T18:00Z',
    network: 'FOX',
    playByPlay: 'Kevin Kugler', analysts: ['Daryl Johnston'], sideline: ['Allison Williams'],
    sources: [{ label: 'Programming Insider', url: 'https://programminginsider.com/nfl-2026-regular-season-week-15-tv-and-announcer-schedule/' }, { label: 'NFL announcer assignments for Week 15 schedule revealed - Yahoo Sports', url: 'https://sports.yahoo.com/nfl/articles/nfl-announcer-assignments-week-15-165040105.html' }],
    verifiedOn: '2026-12-16',
  },
  {
    season: 2026, week: 15, away: 'ATL', home: 'WSH', kickoffUtc: '2026-12-20T18:00Z',
    network: 'FOX',
    playByPlay: 'Kenny Albert', analysts: ['Jonathan Vilma'], sideline: ['Megan Olivi'],
    sources: [{ label: 'Programming Insider', url: 'https://programminginsider.com/nfl-2026-regular-season-week-15-tv-and-announcer-schedule/' }, { label: 'NFL announcer assignments for Week 15 schedule revealed - Yahoo Sports', url: 'https://sports.yahoo.com/nfl/articles/nfl-announcer-assignments-week-15-165040105.html' }],
    verifiedOn: '2026-12-16',
  },
  {
    season: 2026, week: 15, away: 'CIN', home: 'CAR', kickoffUtc: '2026-12-20T18:00Z',
    network: 'FOX',
    playByPlay: 'Joe Davis', analysts: ['Greg Olsen'], sideline: ['Pam Oliver'],
    sources: [{ label: 'Programming Insider', url: 'https://programminginsider.com/nfl-2026-regular-season-week-15-tv-and-announcer-schedule/' }, { label: 'NFL announcer assignments for Week 15 schedule revealed - Yahoo Sports', url: 'https://sports.yahoo.com/nfl/articles/nfl-announcer-assignments-week-15-165040105.html' }],
    verifiedOn: '2026-12-16',
  },
  {
    season: 2026, week: 15, away: 'JAX', home: 'HOU', kickoffUtc: '2026-12-20T18:00Z',
    network: 'CBS',
    playByPlay: 'Tom McCarthy', analysts: ['Robert Turbin'], sideline: ['Tiffany Blackmon'],
    sources: [{ label: 'Programming Insider', url: 'https://programminginsider.com/nfl-2026-regular-season-week-15-tv-and-announcer-schedule/' }, { label: 'NFL announcer assignments for Week 15 schedule revealed - Yahoo Sports', url: 'https://sports.yahoo.com/nfl/articles/nfl-announcer-assignments-week-15-165040105.html' }],
    verifiedOn: '2026-12-16',
  },
  {
    season: 2026, week: 15, away: 'NYJ', home: 'ARI', kickoffUtc: '2026-12-20T21:05Z',
    network: 'FOX',
    playByPlay: 'Chris Myers', analysts: ['Mark Schlereth'], sideline: ['Jen Hale'],
    sources: [{ label: 'Programming Insider', url: 'https://programminginsider.com/nfl-2026-regular-season-week-15-tv-and-announcer-schedule/' }, { label: 'NFL announcer assignments for Week 15 schedule revealed - Yahoo Sports', url: 'https://sports.yahoo.com/nfl/articles/nfl-announcer-assignments-week-15-165040105.html' }],
    verifiedOn: '2026-12-16',
  },
  {
    season: 2026, week: 15, away: 'DEN', home: 'LV', kickoffUtc: '2026-12-20T21:25Z',
    network: 'CBS',
    playByPlay: 'Andrew Catalon', analysts: ['Logan Ryan'], sideline: ['AJ Ross'],
    sources: [{ label: 'Programming Insider', url: 'https://programminginsider.com/nfl-2026-regular-season-week-15-tv-and-announcer-schedule/' }, { label: 'NFL announcer assignments for Week 15 schedule revealed - Yahoo Sports', url: 'https://sports.yahoo.com/nfl/articles/nfl-announcer-assignments-week-15-165040105.html' }],
    verifiedOn: '2026-12-16',
  },
  {
    season: 2026, week: 15, away: 'DAL', home: 'LAR', kickoffUtc: '2026-12-20T21:25Z',
    network: 'CBS',
    playByPlay: 'Ian Eagle', analysts: ['Ross Tucker'], sideline: ['Evan Washburn'],
    sources: [{ label: 'Programming Insider', url: 'https://programminginsider.com/nfl-2026-regular-season-week-15-tv-and-announcer-schedule/' }, { label: 'NFL announcer assignments for Week 15 schedule revealed - Yahoo Sports', url: 'https://sports.yahoo.com/nfl/articles/nfl-announcer-assignments-week-15-165040105.html' }],
    verifiedOn: '2026-12-16',
  },
  {
    season: 2026, week: 15, away: 'SEA', home: 'PHI', kickoffUtc: '2026-12-19T22:00Z',
    network: 'FOX',
    playByPlay: 'Kevin Burkhardt', analysts: ['Tom Brady'], sideline: ['Erin Andrews', 'Tom Rinaldi'],
    sources: [{ label: 'Awful Announcing — Your 2026 NFL Week 15 announcing schedule', url: 'https://awfulannouncing.com/nfl/week-15-schedule-2026-tv-announcers.html' }, { label: 'Programming Insider', url: 'https://programminginsider.com/nfl-2026-regular-season-week-15-tv-and-announcer-schedule/' }, { label: 'NFL announcer assignments for Week 15 schedule revealed - Yahoo Sports', url: 'https://sports.yahoo.com/nfl/articles/nfl-announcer-assignments-week-15-165040105.html' }],
    verifiedOn: '2026-12-20',
  },
  {
    season: 2026, week: 15, away: 'CHI', home: 'BUF', kickoffUtc: '2026-12-20T01:20Z',
    network: 'CBS',
    playByPlay: 'Jim Nantz', analysts: ['J.J. Watt'], sideline: ['Tracy Wolfson'],
    sources: [{ label: 'Awful Announcing — Your 2026 NFL Week 15 announcing schedule', url: 'https://awfulannouncing.com/nfl/week-15-schedule-2026-tv-announcers.html' }, { label: 'Programming Insider', url: 'https://programminginsider.com/nfl-2026-regular-season-week-15-tv-and-announcer-schedule/' }, { label: 'NFL announcer assignments for Week 15 schedule revealed - Yahoo Sports', url: 'https://sports.yahoo.com/nfl/articles/nfl-announcer-assignments-week-15-165040105.html' }],
    verifiedOn: '2026-12-20',
  },
  {
    season: 2026, week: 15, away: 'DET', home: 'MIN', kickoffUtc: '2026-12-21T01:20Z',
    network: 'NBC',
    playByPlay: 'Mike Tirico', analysts: ['Cris Collinsworth'], sideline: ['Melissa Stark'],
    sources: [{ label: 'Awful Announcing — Your 2026 NFL Week 15 announcing schedule', url: 'https://awfulannouncing.com/nfl/week-15-schedule-2026-tv-announcers.html' }, { label: 'Programming Insider', url: 'https://programminginsider.com/nfl-2026-regular-season-week-15-tv-and-announcer-schedule/' }, { label: 'NFL announcer assignments for Week 15 schedule revealed - Yahoo Sports', url: 'https://sports.yahoo.com/nfl/articles/nfl-announcer-assignments-week-15-165040105.html' }],
    verifiedOn: '2026-12-20',
  },
  {
    season: 2026, week: 15, away: 'NE', home: 'KC', kickoffUtc: '2026-12-22T01:15Z',
    network: 'ESPN / ABC',
    playByPlay: 'Joe Buck', analysts: ['Troy Aikman'], sideline: ['Lisa Salters', 'Laura Rutledge'],
    sources: [{ label: 'Awful Announcing — Your 2026 NFL Week 15 announcing schedule', url: 'https://awfulannouncing.com/nfl/week-15-schedule-2026-tv-announcers.html' }, { label: 'Programming Insider', url: 'https://programminginsider.com/nfl-2026-regular-season-week-15-tv-and-announcer-schedule/' }, { label: 'NFL announcer assignments for Week 15 schedule revealed - Yahoo Sports', url: 'https://sports.yahoo.com/nfl/articles/nfl-announcer-assignments-week-15-165040105.html' }],
    verifiedOn: '2026-12-20',
  },
  // ---------------------------------------------------------------------------
  // 2026 — Week 16 (Christmas Day Netflix doubleheader officially announced 2026-12-03)
  // ---------------------------------------------------------------------------
  {
    season: 2026, week: 16, away: 'GB', home: 'CHI', kickoffUtc: '2026-12-25T18:00Z',
    network: 'Netflix',
    playByPlay: 'Noah Eagle', analysts: ['Luke Kuechly'], sideline: ['MJ Acosta-Ruiz', 'Tom Pelissero'],
    sources: [{ label: 'Netflix Tudum — NFL Christmas Gameday 2026 announcers', url: 'https://www.netflix.com/tudum/articles/nfl-christmas-day-2026-announcers' }, { label: 'Bleacher Nation — Bears-Packers Christmas broadcast crew', url: 'https://www.bleachernation.com/bears/2026/12/03/bears-packers-netflix-xmas/' }],
    verifiedOn: '2026-12-20',
  },
  {
    season: 2026, week: 16, away: 'BUF', home: 'DEN', kickoffUtc: '2026-12-25T21:30Z',
    network: 'Netflix',
    playByPlay: 'Ian Eagle', analysts: ['Drew Brees'], sideline: ['Jamie Erdahl', 'Melanie Collins'],
    sources: [{ label: 'Netflix Tudum — NFL Christmas Gameday 2026 announcers', url: 'https://www.netflix.com/tudum/articles/nfl-christmas-day-2026-announcers' }, { label: 'Bleacher Nation — Bears-Packers Christmas broadcast crew', url: 'https://www.bleachernation.com/bears/2026/12/03/bears-packers-netflix-xmas/' }],
    verifiedOn: '2026-12-20',
  },
  // Auto-ingested by scripts/update-announcers.mjs
  {
    season: 2026, week: 16, away: 'HOU', home: 'PHI', kickoffUtc: '2026-12-25T01:15Z',
    network: 'Amazon Prime Video',
    playByPlay: 'Al Michaels', analysts: ['Kirk Herbstreit'], sideline: ['Kaylee Hartung'],
    sources: [{ label: 'Programming Insider', url: 'https://programminginsider.com/nfl-2026-regular-season-week-16-tv-and-announcer-schedule/' }, { label: 'Your 2026 NFL Week 16 announcing schedule', url: 'https://awfulannouncing.com/nfl/week-16-schedule-2026-tv-announcers.html' }, { label: 'NFL Week 16 announcers revealed - Yahoo Sports', url: 'https://sports.yahoo.com/nfl/articles/nfl-week-16-announcers-revealed-133033769.html' }],
    verifiedOn: '2026-12-23',
  },
  {
    season: 2026, week: 16, away: 'LAR', home: 'SEA', kickoffUtc: '2026-12-26T01:15Z',
    network: 'FOX',
    playByPlay: 'Kevin Burkhardt', analysts: ['Tom Brady'], sideline: ['Erin Andrews', 'Tom Rinaldi'],
    sources: [{ label: 'Programming Insider', url: 'https://programminginsider.com/nfl-2026-regular-season-week-16-tv-and-announcer-schedule/' }, { label: 'Your 2026 NFL Week 16 announcing schedule', url: 'https://awfulannouncing.com/nfl/week-16-schedule-2026-tv-announcers.html' }, { label: 'NFL Week 16 announcers revealed - Yahoo Sports', url: 'https://sports.yahoo.com/nfl/articles/nfl-week-16-announcers-revealed-133033769.html' }],
    verifiedOn: '2026-12-23',
  },
  {
    season: 2026, week: 16, away: 'CIN', home: 'IND', kickoffUtc: '2026-12-26T21:30Z',
    network: 'NFL Network',
    playByPlay: 'Bob Wischusen', analysts: ['Louis Riddick'], sideline: ['Peter Schrager'],
    sources: [{ label: 'Your 2026 NFL Week 16 announcing schedule', url: 'https://awfulannouncing.com/nfl/week-16-schedule-2026-tv-announcers.html' }, { label: 'NFL Week 16 announcers revealed - Yahoo Sports', url: 'https://sports.yahoo.com/nfl/articles/nfl-week-16-announcers-revealed-133033769.html' }],
    verifiedOn: '2026-12-23',
  },
  {
    season: 2026, week: 16, away: 'WSH', home: 'MIN', kickoffUtc: '2026-12-27T01:00Z',
    network: 'NFL Network',
    playByPlay: 'Dave Pasch', analysts: ['Jason Kelce', 'Kurt Warner'], sideline: ['Molly McGrath'],
    sources: [{ label: 'Your 2026 NFL Week 16 announcing schedule', url: 'https://awfulannouncing.com/nfl/week-16-schedule-2026-tv-announcers.html' }, { label: 'NFL Week 16 announcers revealed - Yahoo Sports', url: 'https://sports.yahoo.com/nfl/articles/nfl-week-16-announcers-revealed-133033769.html' }],
    verifiedOn: '2026-12-23',
  },
  {
    season: 2026, week: 16, away: 'TB', home: 'ATL', kickoffUtc: '2026-12-27T18:00Z',
    network: 'CBS',
    playByPlay: 'Kevin Harlan', analysts: ['Trent Green'], sideline: ['Melanie Collins'],
    sources: [{ label: 'Programming Insider', url: 'https://programminginsider.com/nfl-2026-regular-season-week-16-tv-and-announcer-schedule/' }, { label: 'Your 2026 NFL Week 16 announcing schedule', url: 'https://awfulannouncing.com/nfl/week-16-schedule-2026-tv-announcers.html' }, { label: 'NFL Week 16 announcers revealed - Yahoo Sports', url: 'https://sports.yahoo.com/nfl/articles/nfl-week-16-announcers-revealed-133033769.html' }],
    verifiedOn: '2026-12-23',
  },
  {
    season: 2026, week: 16, away: 'LAC', home: 'MIA', kickoffUtc: '2026-12-27T18:00Z',
    network: 'FOX',
    playByPlay: 'Kenny Albert', analysts: ['Jonathan Vilma'], sideline: ['Megan Olivi'],
    sources: [{ label: 'Your 2026 NFL Week 16 announcing schedule', url: 'https://awfulannouncing.com/nfl/week-16-schedule-2026-tv-announcers.html' }, { label: 'NFL Week 16 announcers revealed - Yahoo Sports', url: 'https://sports.yahoo.com/nfl/articles/nfl-week-16-announcers-revealed-133033769.html' }],
    verifiedOn: '2026-12-23',
  },
  {
    season: 2026, week: 16, away: 'ARI', home: 'NO', kickoffUtc: '2026-12-27T18:00Z',
    network: 'FOX',
    playByPlay: 'Kevin Kugler', analysts: ['Daryl Johnston'], sideline: ['Allison Williams'],
    sources: [{ label: 'Your 2026 NFL Week 16 announcing schedule', url: 'https://awfulannouncing.com/nfl/week-16-schedule-2026-tv-announcers.html' }, { label: 'NFL Week 16 announcers revealed - Yahoo Sports', url: 'https://sports.yahoo.com/nfl/articles/nfl-week-16-announcers-revealed-133033769.html' }],
    verifiedOn: '2026-12-23',
  },
  {
    season: 2026, week: 16, away: 'NE', home: 'NYJ', kickoffUtc: '2026-12-27T18:00Z',
    network: 'CBS',
    playByPlay: 'Andrew Catalon', analysts: ['Logan Ryan'], sideline: ['AJ Ross'],
    sources: [{ label: 'Programming Insider', url: 'https://programminginsider.com/nfl-2026-regular-season-week-16-tv-and-announcer-schedule/' }, { label: 'Your 2026 NFL Week 16 announcing schedule', url: 'https://awfulannouncing.com/nfl/week-16-schedule-2026-tv-announcers.html' }, { label: 'NFL Week 16 announcers revealed - Yahoo Sports', url: 'https://sports.yahoo.com/nfl/articles/nfl-week-16-announcers-revealed-133033769.html' }],
    verifiedOn: '2026-12-23',
  },
  {
    season: 2026, week: 16, away: 'CAR', home: 'PIT', kickoffUtc: '2026-12-27T18:00Z',
    network: 'FOX',
    playByPlay: 'Joe Davis', analysts: ['Greg Olsen'], sideline: ['Pam Oliver'],
    sources: [{ label: 'Your 2026 NFL Week 16 announcing schedule', url: 'https://awfulannouncing.com/nfl/week-16-schedule-2026-tv-announcers.html' }, { label: 'NFL Week 16 announcers revealed - Yahoo Sports', url: 'https://sports.yahoo.com/nfl/articles/nfl-week-16-announcers-revealed-133033769.html' }],
    verifiedOn: '2026-12-23',
  },
  {
    season: 2026, week: 16, away: 'CLE', home: 'BAL', kickoffUtc: '2026-12-27T18:00Z',
    network: 'CBS',
    playByPlay: 'Ian Eagle', analysts: ['Ross Tucker'], sideline: ['Evan Washburn'],
    sources: [{ label: 'Programming Insider', url: 'https://programminginsider.com/nfl-2026-regular-season-week-16-tv-and-announcer-schedule/' }, { label: 'Your 2026 NFL Week 16 announcing schedule', url: 'https://awfulannouncing.com/nfl/week-16-schedule-2026-tv-announcers.html' }, { label: 'NFL Week 16 announcers revealed - Yahoo Sports', url: 'https://sports.yahoo.com/nfl/articles/nfl-week-16-announcers-revealed-133033769.html' }],
    verifiedOn: '2026-12-23',
  },
  {
    season: 2026, week: 16, away: 'TEN', home: 'LV', kickoffUtc: '2026-12-27T21:05Z',
    network: 'FOX',
    playByPlay: 'Adam Amin', analysts: ['Drew Brees'], sideline: ['Kristina Pink'],
    sources: [{ label: 'Your 2026 NFL Week 16 announcing schedule', url: 'https://awfulannouncing.com/nfl/week-16-schedule-2026-tv-announcers.html' }, { label: 'NFL Week 16 announcers revealed - Yahoo Sports', url: 'https://sports.yahoo.com/nfl/articles/nfl-week-16-announcers-revealed-133033769.html' }],
    verifiedOn: '2026-12-23',
  },
  {
    season: 2026, week: 16, away: 'SF', home: 'KC', kickoffUtc: '2026-12-27T21:25Z',
    network: 'CBS',
    playByPlay: 'Jim Nantz', analysts: ['J.J. Watt'], sideline: ['Tracy Wolfson'],
    sources: [{ label: 'Programming Insider', url: 'https://programminginsider.com/nfl-2026-regular-season-week-16-tv-and-announcer-schedule/' }, { label: 'Your 2026 NFL Week 16 announcing schedule', url: 'https://awfulannouncing.com/nfl/week-16-schedule-2026-tv-announcers.html' }, { label: 'NFL Week 16 announcers revealed - Yahoo Sports', url: 'https://sports.yahoo.com/nfl/articles/nfl-week-16-announcers-revealed-133033769.html' }],
    verifiedOn: '2026-12-23',
  },
  {
    season: 2026, week: 16, away: 'JAX', home: 'DAL', kickoffUtc: '2026-12-28T01:20Z',
    network: 'NBC',
    playByPlay: 'Mike Tirico', analysts: ['Cris Collinsworth'], sideline: ['Melissa Stark'],
    sources: [{ label: 'Programming Insider', url: 'https://programminginsider.com/nfl-2026-regular-season-week-16-tv-and-announcer-schedule/' }, { label: 'Your 2026 NFL Week 16 announcing schedule', url: 'https://awfulannouncing.com/nfl/week-16-schedule-2026-tv-announcers.html' }, { label: 'NFL Week 16 announcers revealed - Yahoo Sports', url: 'https://sports.yahoo.com/nfl/articles/nfl-week-16-announcers-revealed-133033769.html' }],
    verifiedOn: '2026-12-23',
  },
  {
    season: 2026, week: 16, away: 'NYG', home: 'DET', kickoffUtc: '2026-12-29T01:15Z',
    network: 'ESPN / ABC',
    playByPlay: 'Joe Buck', analysts: ['Troy Aikman'], sideline: ['Lisa Salters', 'Laura Rutledge'],
    sources: [{ label: 'Programming Insider', url: 'https://programminginsider.com/nfl-2026-regular-season-week-16-tv-and-announcer-schedule/' }, { label: 'Your 2026 NFL Week 16 announcing schedule', url: 'https://awfulannouncing.com/nfl/week-16-schedule-2026-tv-announcers.html' }, { label: 'NFL Week 16 announcers revealed - Yahoo Sports', url: 'https://sports.yahoo.com/nfl/articles/nfl-week-16-announcers-revealed-133033769.html' }],
    verifiedOn: '2026-12-23',
  },
  // Auto-ingested by scripts/update-announcers.mjs
  {
    season: 2026, week: 17, away: 'BAL', home: 'CIN', kickoffUtc: '2027-01-01T01:15Z',
    network: 'Amazon Prime Video',
    playByPlay: 'Al Michaels', analysts: ['Kirk Herbstreit'], sideline: ['Kaylee Hartung'],
    sources: [{ label: 'Your 2026 NFL Week 17 announcing schedule', url: 'https://awfulannouncing.com/nfl/week-17-schedule-2026-tv-announcers.html' }, { label: 'See the full list of NFL Week 17 announcer assignments - Yahoo Sports', url: 'https://sports.yahoo.com/nfl/articles/see-full-list-nfl-week-203017902.html' }],
    verifiedOn: '2026-12-30',
  },
  {
    season: 2026, week: 17, away: 'WSH', home: 'JAX', kickoffUtc: '2027-01-02T21:30Z',
    network: 'NBC',
    playByPlay: 'Noah Eagle', analysts: ['Todd Blackledge'], sideline: ['Kathryn Tappen'],
    sources: [{ label: 'Your 2026 NFL Week 17 announcing schedule', url: 'https://awfulannouncing.com/nfl/week-17-schedule-2026-tv-announcers.html' }, { label: 'See the full list of NFL Week 17 announcer assignments - Yahoo Sports', url: 'https://sports.yahoo.com/nfl/articles/see-full-list-nfl-week-203017902.html' }],
    verifiedOn: '2026-12-30',
  },
  {
    season: 2026, week: 17, away: 'KC', home: 'LAC', kickoffUtc: '2027-01-03T01:00Z',
    network: 'Peacock',
    playByPlay: 'Jason Benetti', analysts: ['Jason Garrett'], sideline: ['Caroline Pineda'],
    sources: [{ label: 'Your 2026 NFL Week 17 announcing schedule', url: 'https://awfulannouncing.com/nfl/week-17-schedule-2026-tv-announcers.html' }, { label: 'See the full list of NFL Week 17 announcer assignments - Yahoo Sports', url: 'https://sports.yahoo.com/nfl/articles/see-full-list-nfl-week-203017902.html' }],
    verifiedOn: '2026-12-30',
  },
  {
    season: 2026, week: 17, away: 'NO', home: 'ATL', kickoffUtc: '2027-01-03T18:00Z',
    network: 'FOX',
    playByPlay: 'Chris Myers', analysts: ['Mark Schlereth'], sideline: ['Jen Hale'],
    sources: [{ label: 'Your 2026 NFL Week 17 announcing schedule', url: 'https://awfulannouncing.com/nfl/week-17-schedule-2026-tv-announcers.html' }, { label: 'See the full list of NFL Week 17 announcer assignments - Yahoo Sports', url: 'https://sports.yahoo.com/nfl/articles/see-full-list-nfl-week-203017902.html' }],
    verifiedOn: '2026-12-30',
  },
  {
    season: 2026, week: 17, away: 'IND', home: 'CLE', kickoffUtc: '2027-01-03T18:00Z',
    network: 'FOX',
    playByPlay: 'Kevin Kugler', analysts: ['Daryl Johnston'], sideline: ['Allison Williams'],
    sources: [{ label: 'Your 2026 NFL Week 17 announcing schedule', url: 'https://awfulannouncing.com/nfl/week-17-schedule-2026-tv-announcers.html' }, { label: 'See the full list of NFL Week 17 announcer assignments - Yahoo Sports', url: 'https://sports.yahoo.com/nfl/articles/see-full-list-nfl-week-203017902.html' }],
    verifiedOn: '2026-12-30',
  },
  {
    season: 2026, week: 17, away: 'NYG', home: 'DAL', kickoffUtc: '2027-01-03T18:00Z',
    network: 'FOX',
    playByPlay: 'Joe Davis', analysts: ['Greg Olsen'], sideline: ['Pam Oliver'],
    sources: [{ label: 'Your 2026 NFL Week 17 announcing schedule', url: 'https://awfulannouncing.com/nfl/week-17-schedule-2026-tv-announcers.html' }, { label: 'See the full list of NFL Week 17 announcer assignments - Yahoo Sports', url: 'https://sports.yahoo.com/nfl/articles/see-full-list-nfl-week-203017902.html' }],
    verifiedOn: '2026-12-30',
  },
  {
    season: 2026, week: 17, away: 'PIT', home: 'TEN', kickoffUtc: '2027-01-03T18:00Z',
    network: 'CBS',
    playByPlay: 'Ian Eagle', analysts: ['Ross Tucker'], sideline: ['Evan Washburn'],
    sources: [{ label: 'Your 2026 NFL Week 17 announcing schedule', url: 'https://awfulannouncing.com/nfl/week-17-schedule-2026-tv-announcers.html' }, { label: 'See the full list of NFL Week 17 announcer assignments - Yahoo Sports', url: 'https://sports.yahoo.com/nfl/articles/see-full-list-nfl-week-203017902.html' }],
    verifiedOn: '2026-12-30',
  },
  {
    season: 2026, week: 17, away: 'BUF', home: 'MIA', kickoffUtc: '2027-01-03T18:00Z',
    network: 'CBS',
    playByPlay: 'Andrew Catalon', analysts: ['Logan Ryan'], sideline: ['AJ Ross'],
    sources: [{ label: 'Your 2026 NFL Week 17 announcing schedule', url: 'https://awfulannouncing.com/nfl/week-17-schedule-2026-tv-announcers.html' }, { label: 'See the full list of NFL Week 17 announcer assignments - Yahoo Sports', url: 'https://sports.yahoo.com/nfl/articles/see-full-list-nfl-week-203017902.html' }],
    verifiedOn: '2026-12-30',
  },
  {
    season: 2026, week: 17, away: 'MIN', home: 'NYJ', kickoffUtc: '2027-01-03T18:00Z',
    network: 'CBS',
    playByPlay: 'Kevin Harlan', analysts: ['Trent Green'], sideline: ['Melanie Collins'],
    sources: [{ label: 'Your 2026 NFL Week 17 announcing schedule', url: 'https://awfulannouncing.com/nfl/week-17-schedule-2026-tv-announcers.html' }, { label: 'See the full list of NFL Week 17 announcer assignments - Yahoo Sports', url: 'https://sports.yahoo.com/nfl/articles/see-full-list-nfl-week-203017902.html' }],
    verifiedOn: '2026-12-30',
  },
  {
    season: 2026, week: 17, away: 'LAR', home: 'TB', kickoffUtc: '2027-01-03T18:00Z',
    network: 'FOX',
    playByPlay: 'Kenny Albert', analysts: ['Jonathan Vilma'], sideline: ['Megan Olivi'],
    sources: [{ label: 'Your 2026 NFL Week 17 announcing schedule', url: 'https://awfulannouncing.com/nfl/week-17-schedule-2026-tv-announcers.html' }, { label: 'See the full list of NFL Week 17 announcer assignments - Yahoo Sports', url: 'https://sports.yahoo.com/nfl/articles/see-full-list-nfl-week-203017902.html' }],
    verifiedOn: '2026-12-30',
  },
  {
    season: 2026, week: 17, away: 'LV', home: 'ARI', kickoffUtc: '2027-01-03T21:05Z',
    network: 'CBS',
    playByPlay: 'Spero Dedes', analysts: ['Adam Archuleta'], sideline: ['Aditi Kinkhabwala'],
    sources: [{ label: 'Your 2026 NFL Week 17 announcing schedule', url: 'https://awfulannouncing.com/nfl/week-17-schedule-2026-tv-announcers.html' }, { label: 'See the full list of NFL Week 17 announcer assignments - Yahoo Sports', url: 'https://sports.yahoo.com/nfl/articles/see-full-list-nfl-week-203017902.html' }],
    verifiedOn: '2026-12-30',
  },
  {
    season: 2026, week: 17, away: 'DET', home: 'CHI', kickoffUtc: '2027-01-03T21:25Z',
    network: 'FOX',
    playByPlay: 'Kevin Burkhardt', analysts: ['Tom Brady'], sideline: ['Erin Andrews', 'Tom Rinaldi'],
    sources: [{ label: 'Your 2026 NFL Week 17 announcing schedule', url: 'https://awfulannouncing.com/nfl/week-17-schedule-2026-tv-announcers.html' }, { label: 'See the full list of NFL Week 17 announcer assignments - Yahoo Sports', url: 'https://sports.yahoo.com/nfl/articles/see-full-list-nfl-week-203017902.html' }],
    verifiedOn: '2026-12-30',
  },
  {
    season: 2026, week: 17, away: 'DEN', home: 'NE', kickoffUtc: '2027-01-04T01:20Z',
    network: 'NBC',
    playByPlay: 'Mike Tirico', analysts: ['Cris Collinsworth'], sideline: ['Melissa Stark'],
    sources: [{ label: 'Your 2026 NFL Week 17 announcing schedule', url: 'https://awfulannouncing.com/nfl/week-17-schedule-2026-tv-announcers.html' }, { label: 'See the full list of NFL Week 17 announcer assignments - Yahoo Sports', url: 'https://sports.yahoo.com/nfl/articles/see-full-list-nfl-week-203017902.html' }],
    verifiedOn: '2026-12-30',
  },
  {
    season: 2026, week: 17, away: 'HOU', home: 'GB', kickoffUtc: '2027-01-05T01:15Z',
    network: 'ESPN',
    playByPlay: 'Joe Buck', analysts: ['Troy Aikman'], sideline: ['Lisa Salters', 'Laura Rutledge'],
    sources: [{ label: 'Your 2026 NFL Week 17 announcing schedule', url: 'https://awfulannouncing.com/nfl/week-17-schedule-2026-tv-announcers.html' }, { label: 'See the full list of NFL Week 17 announcer assignments - Yahoo Sports', url: 'https://sports.yahoo.com/nfl/articles/see-full-list-nfl-week-203017902.html' }],
    verifiedOn: '2026-12-30',
  },
  // Auto-ingested by scripts/update-announcers.mjs
  {
    season: 2026, week: 17, away: 'SEA', home: 'CAR', kickoffUtc: '2027-01-03T18:00Z',
    network: 'CBS',
    playByPlay: 'Jim Nantz', analysts: ['J.J. Watt'], sideline: ['Tracy Wolfson'],
    sources: [{ label: 'Your 2026 NFL Week 17 announcing schedule', url: 'https://awfulannouncing.com/nfl/week-17-schedule-2026-tv-announcers.html' }, { label: 'NFL Week 17 announcers revealed - Yahoo Sports', url: 'https://sports.yahoo.com/nfl/articles/nfl-week-17-announcers-revealed-220030237.html' }],
    verifiedOn: '2026-12-30',
  },
  {
    season: 2026, week: 17, away: 'PHI', home: 'SF', kickoffUtc: '2027-01-03T21:25Z',
    network: 'FOX',
    playByPlay: 'Adam Amin', analysts: ['Drew Brees'], sideline: ['Kristina Pink'],
    sources: [{ label: 'Your 2026 NFL Week 17 announcing schedule', url: 'https://awfulannouncing.com/nfl/week-17-schedule-2026-tv-announcers.html' }, { label: 'NFL Week 17 announcers revealed - Yahoo Sports', url: 'https://sports.yahoo.com/nfl/articles/nfl-week-17-announcers-revealed-220030237.html' }],
    verifiedOn: '2026-12-30',
  },
]

/** ESPN abbreviations vary from the UI's sanitised ones (the Patriots display as `FNE`). */
export function normalizeTeamAbbr(abbr: string | undefined | null): string {
  const a = String(abbr || '').trim().toUpperCase()
  if (a === 'FNE') return 'NE'
  if (a === 'WAS') return 'WSH'
  return a
}

function matchupKey(a: string, b: string): string {
  return [normalizeTeamAbbr(a), normalizeTeamAbbr(b)].sort().join('|')
}

function entrySeasonType(g: VerifiedGameCrew): number {
  return g.seasonType ?? 2
}

/**
 * Strict lookup: matches by season + seasonType + week + both teams.
 * If season/week are missing from the caller (e.g. lightweight event object or partial feed),
 * resolves by scheduled kickoff date.
 * Returns undefined (=> "Crew not yet published") rather than guessing.
 */
export function findVerifiedCrew(
  season: number | undefined,
  week: number | undefined,
  teamA: string,
  teamB: string,
  kickoffDate?: string | null,
  seasonType?: number | undefined
): VerifiedGameCrew | undefined {
  const key = matchupKey(teamA, teamB)
  if (key === '|') return undefined

  if (typeof season === 'number' && typeof week === 'number') {
    const targetSeasonType = seasonType ?? 2
    return ANNOUNCER_REGISTRY.find(
      (g) =>
        g.season === season &&
        entrySeasonType(g) === targetSeasonType &&
        g.week === week &&
        matchupKey(g.away, g.home) === key
    )
  }

  // If kickoff date is provided (e.g. from event.date: '2026-10-04T20:25:00Z'), match by date
  if (kickoffDate) {
    const targetDate = String(kickoffDate).slice(0, 10)
    const match = ANNOUNCER_REGISTRY.find(
      (g) => g.kickoffUtc.slice(0, 10) === targetDate && matchupKey(g.away, g.home) === key
    )
    if (match) return match
  }

  return undefined
}

/**
 * Returns unique source links already recorded for a given season, week, and seasonType.
 * Used by the UI to link to the week's broadcast source when an individual game crew is not yet published.
 */
export function findWeekAnnouncerSources(
  season: number | undefined,
  week: number | undefined,
  seasonType?: number | undefined
): AnnouncerSource[] {
  if (typeof season !== 'number' || typeof week !== 'number') return []
  const targetSeasonType = seasonType ?? 2
  const byUrl = new Map<string, AnnouncerSource>()
  for (const g of ANNOUNCER_REGISTRY) {
    if (g.season !== season || entrySeasonType(g) !== targetSeasonType || g.week !== week) continue
    for (const src of g.sources) {
      if (src.url && !byUrl.has(src.url)) byUrl.set(src.url, src)
    }
  }
  return [...byUrl.values()]
}
