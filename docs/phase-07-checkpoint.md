# Phase 07 — Website roulette completion checkpoint (IV-07-CP)

**Updated:** 2026-12-08 14:37:51 UTC

## Acceptance matrix

| Card | Implementation | Verification |
| --- | --- | --- |
| IV-07-01 | Shared catalog IDs, suggestion and launch history | Existing UI tests; checkpoint cross-feature tests |
| IV-07-02 | Smart recency, likes, affinity, repeat and host weighting | Deterministic scoring/distribution tests |
| IV-07-03 | Off/Balanced/Strong recency, independent like/variety switches | Preference persistence and Random uniformity tests |
| IV-07-04 | Strict categories, zero/one/two-site pools, explicit restoration | Pool tests and directory/roulette comparison |
| IV-07-05 | Injected random source, seeded sequences and boundary checks | Regression file (11 tests including checkpoint) |
| IV-07-CP | Verify full increment, document limitations, commit tested version | Pending local full check and final smoke checks |

## Manual smoke checks

Use a disposable browser profile or test account; avoid resetting real progress.

1. Browse directory, switch to roulette, confirm the same catalog and exclusion counts.
2. Draw in Smart and Random. Change category; verify no draw occurs until requested.
3. Like a website and switch back to the directory; verify persistent feedback after reload.
4. Block a website and verify neither roulette can select it. Clear suggestion and launch history only; verify the block remains. Restore it explicitly and verify other exclusions remain intact.
5. Verify zero, one and two eligible website states using category filters and disposable exclusions.
6. Customize Smart preferences, switch to Random, reload and return to Smart; check saved settings. Restore defaults without losing feedback.
7. Verify launch links open separately; suggestion and launch histories remain distinct.
8. Verify separate guest and signed-in profiles; test backup/restore and cloud sync separately if configured (use disposable data).
9. Check keyboard navigation, reduced motion, narrow viewport and theme contrast.

## Verification and release

The owner confirmed 07.05 tests pass. This checkpoint's 11 regression test bodies passed in the packaging environment via Node's runner (only runner import substituted). Expected full suite: 362 tests in 41 files. No local npm dependencies available in packaging environment, so React/Vitest, lint, build and live cloud checks must be performed locally.

```sh
npm run check
```

After successful checks:

```sh
git add README.md docs/phase-07-checkpoint.md src/app/IdleVerseApp.jsx tests/WebsiteRecommendationRegression.test.js
git commit -m "Complete Phase 07 website roulette checkpoint"
git push origin main
git tag -a phase-07-complete -m "Verified website roulette checkpoint"
git push origin phase-07-complete
```

The tag is optional; record the commit hash instead if preferred. No Git actions are performed by the patch.

## Known limitations and decisions

- The 50 external websites share stable catalog IDs. Launch history records clicks, not confirmed site visits. Link safety checks are structural; no current uptime, access, advertising or licensing review was performed for this checkpoint.
- Recency uses the order of the bounded histories rather than a clock. Smart recency Off leaves independently enabled boosts active; Random is the uniform selection mode, with unconditional exclusions and immediate-repeat prevention when alternatives exist. These are intentional implementation choices relative to the original Trello objectives.
- Selection is weighted rather than a guaranteed unseen-first cycle. Tiny pools repeat when necessary. No automatic widening or unblocking.
- Sync remains opt-in, snapshot-based and subject to the previously documented size, concurrency and compatibility limits. Firebase rules/emulator tests and account deletion are separate public-launch requirements. No deployment changes were made.
- Phase 08 favorites are explicit saved websites, distinct from the existing Like recommendation signal. Next cards: IV-08-01 favorites, IV-08-02 custom collections, IV-08-03 history views, IV-08-04 export/import, IV-08-05 feedback and blocked items, IV-08-CP. Retain Phase 24 for The Mystery Room and future Nexus roadmap.
