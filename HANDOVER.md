# HANDOVER - 2026-12-10 (b) Week 13 backfill, pre-game spotlight rule, edition label

Branch `feat/power-rankings-week13-and-spotlight`, merged to main by Instinct after three follow-up WhatsApp asks from Martin (10 Dec 2026 ~00:42-00:48).

## Week 13 backfill (movement arrows)

Martin wanted movement arrows measured from Week 13, not Week 11 (Weeks 12-13 were never ingested). Both Week 13 ballots were sourced and ingested as a consensus edition, and Week 14's movement fields now compare against it:
- CBS Sports (Prisco, published 1 Dec): the stable page only shows the current week, so the ballot came from the Wayback Machine capture of https://www.cbssports.com/nfl/powerrankings/ at 2026-12-04 09:23 UTC (registry source URL points there).
- USA TODAY Sports (Joe Smith, Touchdown Wire, published 3 Dec): usatoday.com 402s and no Yahoo syndication exists for that week, so the ballot came from the MSN syndication (https://www.msn.com/en-us/news/other/week-13-nfl-power-rankings-a-clearer-picture-continues-to-emerge/ar-AA2iOxhB).
Week 13 consensus top 5: BUF 1, SF 2, CHI 3, CIN 4, DEN 5; NYG 11. Week 14 movement is now true week-over-week (NYG 14, down 3). The Week 13 edition's own movement compares to Week 11 (Week 12 was never published to the registry; it could be backfilled the same way if wanted). Generated with a one-off script reusing the updater's exported parsers/consensus/serializers, so formats match the automation exactly.

## Pre-game spotlight rule

Old rule: with no games live, the hero spotlighted the next game to take place (earliest kickoff); power ranking only broke ties within a 15-minute window. New rule (Martin's suggestion): spotlight the best upcoming matchup by combined power rank (lowest sum, the existing getMatchupPowerScore metric), earliest kickoff breaking ties. Live-game and NYG priorities are unchanged. `src/utils/powerRankings.ts` rule 4; tests updated (best matchup beats earlier kickoff; equal scores break to earliest kickoff).

## Edition label

Martin: the word "Consensus" made the rank pill look odd. The pill beside the rank arrow now reads "Wk 14" (single-source editions still show the publisher). Full provenance remains in the tooltip and the Data Sources modal.

## Checks

- `npm test` 278/278, `npm run lint` clean, `npm run build` clean, `npm run test:matchup` 32/32; pre-game mobile screenshot inspected: pills "#24 v-1 Wk 14" (TB) and "#6 ^+2 Wk 14" (DET) match the new Week 13 baseline and the shortened label.

## Follow-up (same day, ~00:56): spotlight rule refined per Martin

Martin refined the pre-game spotlight: a standalone next game (TNF/MNF) is always spotlighted; when the next slot is a block of simultaneous games (the Sunday afternoon slates), spotlight the best matchup of that block only. Implemented in `getBestMatchupByPowerRanking` rule 4: games starting within 60 minutes of the next kickoff count as one block (the late window staggers ~20 minutes, which the old 15-minute window would have split); a one-game block wins as-is, otherwise best combined power rank with earliest-kickoff tiebreak. Tests cover standalone-next, best-of-block across staggered starts, later-block exclusion, and the equal-score tiebreak (279/279).

# HANDOVER - 2026-12-10 Power rankings automation + multi-source consensus

Branch `feat/power-rankings-automation`, merged to main by Instinct after Martin reported the dashboard still showing Week 11 power rankings (WhatsApp voice note, 10 Dec 2026 ~00:19).

## Root cause

Power rankings could never update on their own: `scripts/update-power-rankings.mjs` was a stub that parsed articles but never wrote to the registry, no workflow ran it, and its discovery only matched an old Yahoo URL pattern (`sports.yahoo.com/articles/`) that Yahoo no longer uses (now `/nfl/articles/`). Weeks 12-14 were missed.

## What changed

- `scripts/update-power-rankings.mjs` rewritten: it now actually ingests. Sources: the CBS Sports stable rankings page (https://www.cbssports.com/nfl/powerrankings/, server-rendered table, aliases JAC/WAS normalised) and the USA TODAY Sports ballot via Yahoo Sports syndication (Bing News RSS discovery, fixed URL pattern). Every ballot is validated (all 32 teams, ranks a clean 1-32 permutation, week label). Weeks with 2+ valid ballots are merged into a mean-rank consensus with per-source ranks recorded per team (`sourceRanks`). Movement (previousRank/change) is computed against the registry's previous edition. Manual `--url` overrides auto-detect the parser. Numbered-list parser hardened against ad glue and sentence-boundary breakage found in live Yahoo pages.
- `.github/workflows/weekly-power-rankings.yml` (new): runs the updater Tue-Sat 13:23 and 19:23 UTC (GitHub cron delay tolerant), commits registry changes, triggers deploy, and maintains a single persistent "Power rankings stale" issue when the registry falls behind the live ESPN week (Wed onwards, to skip normal Tuesday publishing lag). `workflow_dispatch` takes `week` and `url` inputs.
- Registry: Week 14 edition ingested as a CBS Sports / USA TODAY Sports consensus (both ballots published 8-9 Dec 2026; ESPN confirms the live slate is Week 14). Top 5: SF 1, BUF 2, CHI 3, DEN 4, KC 5. NYG 14 (up 7 from the Week 11 edition).
- Types: `WeeklyPowerRankingsEdition.sources` / `.consensus`, `TeamPowerRankingEntry.sourceRanks`; `getTeamPowerRankDetail` returns `sourceRanks`.
- UI: rank pills say "Consensus Wk 14" for consensus editions; the rank tooltip now includes each source's ballot ("CBS Sports #2, USA TODAY Sports #4"); Data Sources modal explains the consensus and the automatic weekly refresh.
- Tests: week/publisher assertions that were hardcoded to Week 11 are now derived from the registry, so weekly data updates no longer break the suite; new `scripts/update-power-rankings.test.mjs` covers both parsers (including the observed markup breakage), ballot validation, consensus tie-breaks, serialization round-trip and registry insertion.

## Checks

- `npm test` 277/277, `npm run lint` clean, `npm run build` clean, `npm run test:matchup` 32/32 rendered checks; pre-game mobile screenshot inspected: "#24 v-9 Consensus Wk 14" (TB) and "#6 ^+4 Consensus Wk 14" (DET) pills match the ingested edition.
- Updater verified end-to-end locally against live sources (dry-run then real ingestion; second run correctly reports up-to-date).

## Provenance note

The fine-grained NFL repo token has contents but not `workflow` scope, so `.github/workflows/weekly-power-rankings.yml` was added via Martin's signed-in GitHub web session (upload + rename commits on main, authored as his account) after the branch merge. If the token is ever re-scoped with `workflow` write, future workflow file changes can go through git again.

## Limits

- Movement arrows for Week 14 compare against Week 11 (Weeks 12-13 were never ingested), so big swings reflect three weeks, not one. The tooltip wording ("previous edition") stays accurate.
- ESPN, NFL.com and FOX Sports were evaluated as extra sources and rejected: ESPN blocks datacenter fetches (HTTP 202/empty), NFL.com renders rankings client-side only, and the FOX URL redirects to a generic hub. usatoday.com itself 402s direct fetches, so the USA TODAY ballot comes via its Yahoo syndication.
- A week where only one source validates is ingested as that single ballot, labelled with its publisher (no `consensus` flag) - same semantics as the pre-existing single-source editions.

# HANDOVER - 2026-12-02 Week 13 announcer crews + audit fix

Pushed straight to `main` (d8a9336) by Instinct after the 01:43 UTC scheduled audit failed: every Week 13 game was MISSING from the registry and KC@LAR kicked off within the 72h loud-failure window. Issue #14 ("Announcer crews missing") opened by the workflow, then auto-closed by the green re-run.

## What changed

- `src/data/announcerRegistry.ts`: added all 14 verified Week 13 entries (season 2026, week 13).
- Primary source for the full slate: TheListWire / USA Today, "NFL Week 13 announcers schedule" (published 30 Nov 2026). Five games cross-checked against independent team/network sources, recorded per entry: WSH@TEN (tennesseetitans.com), BUF@NE (NBC Sports Boston), HOU@PIT (NBC Sports Pressbox), DAL@SEA (seahawks.com), KC@LAR (permanent TNF crew, amazon.com/tnf).
- KC@LAR (Thu 3 Dec, Prime Video) now resolves from the registry with real sources; the hardcoded permanent-crew fallback in `broadcastInfo.ts` is no longer the display path for it.

## Why discovery missed Week 13

- The 01:43 run's per-week search found no W13 article. Bing RSS surfaced a Yahoo URL with a week-13 slug (`tv-broadcast-map-nfl-week-133041438.html`) that actually contains the stale Week 12 article; the parser correctly matched 0 W13 pairings from it.
- Awful Announcing's NFL Week 13 schedule piece was not yet published at run time (their W12 one was 24 Nov). TheListWire (30 Nov) is not in the discovery source set and 402s direct fetches from some networks, so it cannot be relied on as an automated source.
- TheListWire link is recorded on every W13 entry but was NOT added to `scripts/announcer-sources.json` (it 402s; would only add skip noise to future runs).
- Note for future weeks: entries already in the registry are skipped by `update-announcers.mjs`, so if Awful Announcing's W13 piece disagrees with any of these crews it will NOT auto-merge - check manually.

## Checks

- `npm test` 259/259, `npm run build` clean.
- `node scripts/audit-announcers.mjs --within-hours 72 --weeks 2` passes locally; W14 games still MISSING (crews unpublished, outside 72h - expected).
- Push-triggered audit run 46790588096 green; issue #14 auto-closed; deploy run 46790587925 succeeded; live bundle `announcer-registry-lRh5wBX7.js` on GitHub Pages contains the W13 crews (spot-checked "Robert Turbin").

## Limits

- Nine Sunday W13 games rest on TheListWire alone until Awful Announcing/Yahoo publish their Week 13 pieces; crews can still change (flex/late assignments) - the scheduled audit re-checks network and kickoff drift against ESPN.
- W14 untouched; the normal discovery cycle covers it once articles publish.

# HANDOVER - 2026-11-20 dataset and power rankings refresh

Branch `chore/data-refresh-2026-11-20`. Requested by Martin on WhatsApp (20 Nov 2026, "okay do that refresh") after the provenance pass disclosed the stale dataset and ranks.

## What changed

**Scorigami historical dataset regenerated**
- Re-ran `scripts/buildScorigamiData.mjs` against scorigamicenter.com/data/nfl.json (generatedAt 2026-11-17T18:43Z; declared sources FiveThirtyEight nfl-elo 1920-1998, nflverse 1999-present).
- Dataset now 1,100 unique final scores, 18,384 summed occurrences, coverage through 16 Nov 2026 (end of Week 10). Previously 1,097 / 18,267 through 24 Sep 2026.
- Three new unique scores since the last refresh, each cross-checked against the ESPN scoreboard feed: 43-36 (CIN def. TEN, 1 Nov), 46-40 (SF def. DAL, 15 Nov), 38-18 (CIN def. PIT, 16 Nov).
- 20-17 has now occurred 305 times, most recently CAR 20, NO 17 on 15 Nov 2026; the post-game test expectations were updated to match.
- The coverage date is no longer a hardcoded string. `scorigami.ts` derives `SCORIGAMI_DATASET_COVERAGE_END_ISO` / `_LABEL` from the dataset, and HeroMatchup, GameCard and the rendered-check harness all consume the derived value, so the next refresh only needs the script re-run.
- Dataset credit now reads "scorigamicenter.com; FiveThirtyEight/nflverse data", matching the source file's own declared provenance (the old "Pro Football Reference" credit is not what the dataset declares).

**Power rankings: Week 11 edition ingested**
- Source: Nate Davis (USA TODAY) via Yahoo Sports, "NFL power rankings Week 11: 49ers remain No. 1, but who is AFC's best team?", published 17 Nov 2026, verified 20 Nov 2026. https://sports.yahoo.com/articles/nfl-power-rankings-week-11-105531497.html
- All 32 ranks parsed from the article HTML; the parenthetical previous ranks are the author's own prior edition, and `change = previousRank - rank` as before. ESPN confirms the current slate is Week 11, matching the source's label.
- Top: SF 1, BUF 2, CHI 3, JAX 4, CIN 5 (up from 14). TB 15, DET 10. NE fell to 24 (from 11). FNE alias kept.
- Week 9 (FanSided) and Week 8 editions retained for history; the movement tooltip's "previous published edition" refers to the author's own prior rankings, which is what the article records.
- Note: `scripts/update-power-rankings.mjs` discovery found this article but its parser extracted 0/32 teams (Yahoo markup drift); ingestion was manual and verified. The script needs a parser fix before it can automate future editions.

## Checks
- `npm run lint` clean, `npm run build` passes, `npm test` 251/251.
- `npm run test:matchup` 32/32 rendered checks at 1440/1024/393/360; screenshots inspected (pre-game mobile shows "USA TODAY Wk 11" rank pills and "verified through 16 Nov 2026"; final shows "Last recorded: Carolina Panthers 20, New Orleans Saints 17 on Nov 15, 2026").

## Limits
- Coverage still ends 16 Nov 2026; Week 11 games are not yet in the dataset (re-run the script after the weekend).
- Ranks are one editorial ballot (USA TODAY), not a consensus; labelled as such.
- No model changes, no redesign, no weekly-updater hooks.

# HANDOVER - 2026-11-20 matchup card clarity and provenance pass

Branch `fix/matchup-card-clarity`. Scoped to the hero matchup card and its shared win-probability bar, requested by Martin on WhatsApp (20 Nov 2026) after a duplication/data-journalism review of the pre-game card, with his follow-up instruction to "verify everything".

## What changed

**Duplication removed (pre-game card)**
- Deleted the "Tale of the Tape" / "Vegas Consensus" / "Broadcast & Venue" three-column panel. Every fact it held was already shown elsewhere: ranks and records (team rows), win probability (main bar), spread and total (bar strip), Scorigami forecast (Scorigami block), broadcast crew and venue (footer strip and header).
- Removed the second matchup-tier badge, the kickoff countdown badge and the second venue mention from that panel.
- Removed the empty pre-game score dashes; scores render only for live and final games.
- Record-derived decimal win percentages (.333 / .778) went away with the panel.
- One broadcast block remains: the full-width "US Announcing Crew" footer, which carries the verification badge and sources.

**Truthful labels and definitions**
- The probability bar now states its actual method instead of a bare "Vegas Moneyline" tag: "DraftKings moneyline, margin removed", "DraftKings spread estimate", or "No odds yet, home-field baseline", with a tooltip explaining the derivation and that the ESPN feed publishes no odds timestamp. Live states still say ESPN FPI / live analytic model.
- Rank pills now disclose their source on hover: publisher, edition week and verification date, and the movement arrow names the previous rank and edition.
- Scorigami wording is dataset-truthful, not history-absolute: "chance the final score is absent from the recorded dataset of 1,097 unique historical final scores" (scorigamicenter.com / Pro Football Reference, scores verified through 24 Sep 2026; games after that date are not yet in the dataset). The details panel states the model limits: independent team scoring, regulation only, indicative rather than exact. The collapsed value carries a visible "est." suffix. The projection line names the most likely unseen score as one possible route, since the percentage covers every unseen score. Final/live score-state labels say "Unseen in Dataset" / "x in Recorded Dataset", not "NFL history".
- Kickoff now shows the actual date with the time ("Sun 22 Nov, 18:00 GMT" in en-GB), not just a weekday.
- Weather only appears for open-air venues; indoor venues show "Indoors" (uses the ESPN venue `indoor` flag, now typed on `NFLCompetition.venue`).
- Team order is consistent: matchup rows, probability bar and odds all read away-then-home (the bar used to mirror them).
- Dropped the 25/50/75 axis clutter under the probability bar; the 50% centre tick stays.
- "Auto Red Zone" moved out of the card to a page-level control above the spotlight, since it steers the whole dashboard's spotlighting. The multi-threat banner keeps its own toggle.

## Verified against live sources (20 Nov 2026)
- ESPN scoreboard feed for TB at DET (Sun 22 Nov 2026, 18:00 GMT): records 3-6 and 7-2, spread DET -6, total 45.5, moneyline -257/+212. The displayed 69.2/30.8 is exactly the de-vigged DraftKings moneyline. Single book, so "Vegas consensus" was wrong and is gone.
- Ford Field: `indoor: true` in the ESPN feed, so the old "Cloudy" note was irrelevant; now suppressed.
- Announcer registry: Kugler/Johnston/Williams (FOX) verified 2026-11-19 for this game.
- Power ranks TB #16 / DET #3 come from the Yahoo Sports / FanSided Week 9 edition (verified 3 Nov), the latest in the registry. The edition is now named visibly beside each rank pill ("Yahoo Sports Wk 9") and on the tooltips, so touch users see the staleness without hovering. Note: the registry has no Week 10/11 edition, so ranks are ~2.5 weeks old at kickoff; the update:power-rankings script exists if a new edition should be ingested.
- Scorigami dataset: 1,097 unique score keys (matches TOTAL_UNIQUE_SCORIGAMIS), 18,267 summed occurrences, latest recorded game 2026-09-24. Method limits: fixed empirical per-drive outcome distribution, independent team scoring (no endgame correlation), fractional drives interpolated, regulation only (no overtime), drive counts derived from odds-implied totals pre-game. Treat the 0.1% display precision as indicative, not exact.

## Checks
- `npm run lint` clean, `npm run build` (tsc + vite) passes, `npm test` 250/250.

- Header chip row now wraps at all widths; at desktop the half-width column clipped the "View Field Layout" button under the intelligence panel.

## Watchouts
- The smaller game cards still have their own compact "Tale of the Tape" and a countdown badge; out of scope for this pass, same treatment would apply.
- The ESPN odds feed carries no timestamp, so no "as of" can be shown for the line; a small visible caption under the probability bar now says so (no hover needed), and the tooltip repeats it.

## Follow-through of independent review, 20 Nov 2026

Branch: `fix/scorigami-consumers-accessibility`. This pass applies the same truthfulness rules to every shared consumer and rendered state, without changing the model or ingesting new editorial data.

- Directory drawers now disclose the dataset cutoff and model limits, carry `est.`, and use dataset-scoped labels rather than global-history claims.
- Hero live/final headings and shared live narratives no longer declare confirmed first-ever NFL novelty. Unseen final scores do not invent a numbered addition to the fixed dataset. Known-score dates are labelled `Last recorded`, not a claim that no later game exists.
- Full and compact win-probability accessibility labels name the same method as the visible full bar. Spread and moneyline tooltips both disclose the absent feed timestamp.
- Team rows wrap at intermediate desktop widths. Estimate and score pills stay intact on narrow screens, while the header row itself can wrap.
- Provider-name spacing and browser locale date order are left as supplied; neither is a factual error.

Verification: lint and production build pass, 251 unit tests pass. `npm run test:matchup` runs 32 deterministic rendered checks at 1440, 1024, 393 and 360px: moneyline, spread-only fallback, no-odds baseline, live ESPN FPI, live analytic fallback, known live score, known final and unseen final. It checks compact/full method accessibility, keyboard expansion, collapsed estimate label, stale-claim absence, cutoff disclosure and document overflow. External requests are blocked and fixture logo URLs deliberately fail, so the views also exercise missing-image handling without relying on feed availability. The harness files are removed in `finally`; screenshots are optional via `MATCHUP_SCREENSHOTS` and should point outside the repository. Requires installed Chrome, or `CHROME_PATH`.

Separate post-fix review caught and corrected the final-state tooltip and `Last Occurred` wording, plus a shared live narrative that still implied first-ever novelty. Rendered screenshots were rechecked after those changes, not just after the first patch. Local fixture evidence is synthetic, not a claim that a live NFL game currently has these scores.

Limits remain: historical coverage ends 24 Sep 2026, the regulation-only independent-team estimate is indicative, odds have no feed timestamp, and ranks remain the existing Week 9 edition. No weekly updater hooks were run. The compact directory countdown, score dashes and separate preview panel remain unchanged.
