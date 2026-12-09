# Agent Instructions & Project Rules

## File Changes & Execution (MANDATORY)
- **Always accept and apply all changes to files automatically**: Proactively apply all modifications to files directly. Never ask for permission or confirmation before making edits, updating files, or running verification steps.
- **Always keep GitHub Pages up to date**: The user only uses the live GitHub deployment. Always sync and push verified changes to `origin main` after completing any fixes, features, or updates so the deployed site is always the very latest.
- **Always clean up screenshots and temp files after testing**: Never commit or leave temporary testing screenshots, scratch files, or test outputs in the repository. Always delete them after testing and verification is complete so the GitHub deployment remains clean.

## Weekly NFL Broadcast Announcer Verification Routine (MANDATORY)
Ahead of every NFL weekend slate (specifically on Thursday or Friday mornings):
1. **Never guess or carry over crews from memory or previous weeks**:
   Sunday afternoon regional slates across CBS and FOX rotate weekly (typically 7 CBS crews and 5 FOX crews).
2. **Weekly Search & Ingestion**:
   Check published pairings for the current/upcoming week via `506sports.com`, network press releases (CBS Sports PR, FOX Sports PR), Yahoo Sports / Akron Beacon Journal, and official team announcements.
3. **Registry Update**:
   Add every verified game to `src/data/announcerRegistry.ts` under the respective season and week, including play-by-play, analysts, sideline reporters, and source URLs.
4. **Automated Audit**:
   Run `npm run audit:announcers` to check upcoming games kicking off within 72 hours against the registry. A game with no verified crew is a warning (exit 0) — the dashboard shows "Crew not yet published" and never guesses; the workflow tracks these in its single `Announcer crews missing` issue without failing. The audit exits non-zero only for hard errors: placeholder, network-mismatch or drift errors, a registry entry ESPN doesn't recognise, or ESPN being unreachable.
5. **Continuous Verification**:
   Always run `npm test` and `node scripts/sync.mjs` to keep the live GitHub Pages dashboard updated before the Thursday Night Football kickoff.
