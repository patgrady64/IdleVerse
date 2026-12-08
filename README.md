# IdleVerse
A universe of possibilities. A PGDevHouse creation.

## Current status — Phase 07.CP — Website roulette completion checkpoint

**Last updated:** 2026-12-08 14:37:51 UTC

- Owner confirmed the Phase 07.05 tests pass (359 expected tests across 41 files).
- Checkpoint adds three cross-feature regression tests and corrects stale Phase 06B footer labels. Expected total: 362 tests across 41 files.
- See [Phase 07 checkpoint](docs/phase-07-checkpoint.md) for acceptance checks, limitations and commit/tag instructions. No scoring or storage changes.
- Next: Phase 08 website favorites and collections, then Phase 24 The Mystery Room.

### Earlier development status (historical notes)

- Phase 00: Owner confirmed the scaffold, Git setup and five integration tests. Final CI status was not independently verified.
- Phase 01, Step 1: Original cosmic branding, matching favicon, responsive dashboard preview and ten world cards supplied.
- Category filters, real world navigation and the random-world button are functional in the supplied source. The first resumable activity (creative scratchpad) now has local draft persistence; full game and puzzle engines are still planned.
- Phase 01, Step 2: The owner confirmed the new dashboard renders. Subtle motion, a persistent motion preference, reusable controls and a future loading component are now supplied.
- Step 2a: Owner confirmed the dashboard and other motion effects look good, but stars were hard to see. Increased star visibility and clarified layer ordering. Owner confirmed the brighter stars now work.
- Step 3: Shared design tokens, buttons and world cards supplied; local check results were not explicitly reported.
- Step 4: Adds accessible help, confirmation dialog, tooltip, information panels and a dismissible notification.
- Step 4a: Owner confirmed the recovery patch works and all 23 tests pass.
- Step 5: Six selectable themes, persistent appearance settings, and synchronized motion controls.
- Phase 01 checkpoint: Owner confirmed Step 5 works, all 29 tests pass, and all nine appearance checklist items are complete. Full formal accessibility audit and CI execution were not independently verified.
- Phase 02, Step 1: Added a route manifest for the overview and ten worlds, plus six tests. No navigation behavior or dashboard visual changes yet.
- Phase 02, Step 1 confirmed working by the owner (35 passing tests).
- Phase 02, Step 2: React Router supplies actual URLs, world pages, active sidebar links, browser history, keyboard focus and a basic unknown-route fallback. Owner confirmed working and 41 passing tests.
- Phase 02, Step 3: Universal search, keyboard shortcuts and compact sidebar. Owner confirmed the ten manual checks and 48 passing tests.
- Phase 02, Step 4: Owner confirmed the custom 404 and recovery patch works, all 54 tests pass and all eight manual checks are complete.
- Phase 02, Step 5: Owner confirmed all 59 tests pass and all nine manual checks are complete.
- Phase 02 checkpoint: Owner verified world navigation, direct links, search, error recovery, appearance and lazy loading; CI execution not independently verified.
- Phase 03, Step 1: Dashboard quick access, favorite world buttons and real recent-world history supplied for local verification. The hero and ten activity tiles already exist; the full universal activity selector is planned for Phase 05.
- Phase 03, Step 1: Owner confirmed all 66 tests pass and all ten manual checks are complete.
- Phase 03, Step 2: Daily world rotation and personalized world recommendations supplied for local verification.
- Phase 03, Step 2: Owner confirmed all 73 tests pass and all nine discovery checks work.
- Phase 03, Step 3: Continue shelf, versioned activity-session storage and working creative scratchpad supplied for verification.
- Phase 03, Steps 3–4: Owner confirmed save/resume and dashboard customization work, with passing tests. All ten customization checklist items were checked.
- Phase 03, Step 5: Optional local activity statistics supplied for verification.
- Phase 03 checkpoint: Owner reported 15/15 test files and 95/95 passing tests; all ten statistics checklist items were checked. Lint, build and CI were not separately reported.
- Phase 04, Step 1: Versioned Dexie schema and isolated database tests supplied for local verification. Existing browser storage remains intact.
- Phase 04.05: Owner reported 139/139 passing tests across 22 files. Nine of ten manual backup checks were marked complete; verification of restored sample contents remains unconfirmed. Lint, build and CI were not separately reported.
- Phase 05.01a: Owner confirmed all 151 tests pass after the dashboard smoke-test correction.
- Phase 05.02: Owner confirmed tests pass and all eleven manual checks were marked complete (163 expected tests across 25 files).
- Phase 05.03: Smart and Random roulette, bounded recommendation history and optional favorite-world weighting supplied for verification.

## Getting started
React and JavaScript/JSX, Vite. No TypeScript. Optional Firebase authentication and opt-in cloud sync; guest mode remains available.

Use Node.js 22.13+ (22.x LTS) or 24 LTS. From this directory:

```sh
npm install
npm run dev
```

Open the local URL Vite prints. Stop it with Ctrl+C. For optional checks:

```sh
npm run lint
npm run build
```

The initial npm install creates package-lock.json; keep it in version control. No dependencies or lockfile are bundled because installation could not be performed in the packaging environment. Phase 00 adds Git, the test harness and development checks. The `.gitkeep` files are placeholders so the future folder layout can be tracked in Git. No full activity engines are implemented yet. The dashboard preview is covered by smoke and interaction tests.

## Automated testing (Phase 00, Step 3)

For an existing starter installation, run once after extracting the Step 3 patch:

```sh
npm install -D vitest@4.1.12 jsdom@29.0.2 @testing-library/react @testing-library/dom @testing-library/jest-dom@6.9.1
npm pkg set 'scripts.test=vitest run' 'scripts.test:watch=vitest'
```

The install and script commands update your existing package.json and package-lock.json (the script command changes package.json only); keep both files tracked. Fresh clones of the committed project can use `npm ci` instead.

```sh
npm test              # run all tests once
npm run test:watch    # rerun on changes; Ctrl+C to stop
npm run lint
npm run build
```

`vitest.config.js` reuses the Vite React configuration and enables jsdom for component tests. `tests/setup.js` adds DOM assertions and cleans up rendered components. `tests/IdleVerseApp.test.jsx` checks the accessible heading, tagline and foundation status. Phase 01, Step 1 expected nine tests: two dashboard smoke tests, three integration-boundary tests and four preview interaction tests. All five tests passed on the owner’s Mac after Step 4. Step 2 adds four tests (13 expected total); the new runtime checks are pending local verification. This is not full browser or feature coverage. Jest DOM 6.9.1 is pinned to avoid the reported peer conflict between Jest DOM 8 and Vitest 4.

## Development checks (Phase 00, Step 5)

Extract the patch into the existing project root, including the hidden `.github` directory. Add the combined check script without replacing your existing package.json or changing dependency versions:

```sh
npm pkg set 'scripts.check=npm run lint && npm test && npm run build'
npm run check
```

The check stops if any command fails. Commit package.json, package-lock.json (if changed), the workflow and this README after local verification. Keep the lockfile tracked; CI uses `npm ci` to reproduce the installed dependency versions. Do not use force or legacy peer dependency overrides.

`.github/workflows/ci.yml` runs on pushes and pull requests targeting main, and can be launched manually from the Actions tab. It uses a GitHub-hosted Ubuntu runner, Node.js 24, npm cache and read-only repository permissions. It installs locked dependencies and executes `npm run check`. No deployment, secrets or external backend are needed. The workflow is limited to ten minutes per run. GitHub-hosted CI usage may count toward the account's included minutes; inspect usage settings if necessary.

After pushing, open the repository's Actions tab and inspect the IdleVerse CI run. A green check confirms lint, tests and production build succeeded on the runner. The workflow file and archive have been structurally checked, but the application checks and GitHub-hosted execution have not been run in the packaging environment. The Phase 00 checkpoint precedes the Phase 01 visual foundation.

## Future integration
The reusable entry is `src/app/IdleVerseApp.jsx`. Only `src/main.jsx` creates a React root and imports the standalone body style. The default root uses a main landmark; `<IdleVerseApp embedded />` uses a named section for a host with its own main. React generates unique heading IDs. Step 4 required no new dependencies or visual changes; Phase 01 now introduces the dashboard. See `docs/integration.md` for routing, CSS, storage and asset conventions. Keep this project separate from the existing PGDevHouse repository until integration phase 33.

To apply Step 4, extract the changed-files ZIP into the existing project root, replacing matching files. Run `npm test`, `npm run lint`, and `npm run build`; open the dev server and verify the app still renders. Commit after local verification.

## Version control
The root `.gitignore` excludes installed dependencies, generated builds, coverage, logs and local environment files. Keep `package-lock.json` tracked. On macOS, use `ls -la` or Command+Shift+Period in Finder to view hidden files.

For a new local repository:

```sh
git init
git branch -M main
git add .
git status --short
git commit -m "Initial IdleVerse project scaffold"
```

Review staged files before committing. Create an empty GitHub repository, configure its `origin` remote and push `main` when ready. Never commit secrets or access tokens.

## Development workflow
Every project update must include an updated `README.md` with the update date, time and explicit time zone (UTC), changes, setup or migration instructions where applicable, testing status and the next development step. Use ISO-style `YYYY-MM-DD HH:MM:SS UTC` timestamps for new releases and update the current status timestamp. Historical dates are taken from the original ZIP member metadata; the ZIP format does not establish a time zone, so historical times are not asserted. Keep IdleVerse independent from PGDevHouse until the planned integration phase.

## Change history

Historical release dates below are the calendar dates recorded in the original patch archives (54 distinct releases, excluding the duplicate 06B.07 recovery archive). These are archive dates, not verified installation or Git commit dates. Historical time zones and exact installation times are unknown. New releases record UTC timestamps.
- **2026-12-07** — Phase 00, Step 1: Initial React/Vite scaffold, placeholder feature directories and integration notes.
- **2026-12-07** — Phase 00, Step 2: Added or restored root Git ignore rules and documented repository setup. No application code changes.
- **2026-12-07** — Phase 00, Step 3: Added Vitest configuration, React Testing Library setup and two launch-screen smoke tests; documented npm scripts and local verification. No UI changes.

- **2026-12-07 (associated Step 3 release; separate fix date unverified)** — Step 3 compatibility fix: Pinned Vitest 4.1.12 and Jest DOM 6.9.1; original smoke tests passed locally.
- **2026-12-07** — Phase 00, Step 4: Added embedded root option, unique accessible heading IDs, three integration smoke tests and documented the host contract. No new dependencies or intended visual changes.

- **2026-12-07** — Phase 00, Step 5: Added GitHub Actions continuous integration and documented the combined npm check script; no new dependencies or UI changes.

- **2026-12-07** — Phase 01, Step 1: Original logo, favicon and SVG space artwork; scoped responsive dashboard CSS; world metadata, local preview interactions and four new tests. No new dependencies.

## Phase 01 visual foundation

**Update date:** 2026-12-07 (original patch archive date).

Apply the changed-files ZIP to the existing project root, replacing matching files. Keep your current package.json, package-lock.json and installed dependencies. No install step is needed for this patch. Run `npm run check` (nine expected tests) and `npm run dev`. Check the desktop and narrow/mobile layouts, filters, random preview button and navigation. See `docs/design-system.md` for the design contract.

The original artwork is local SVG. The site remains standalone and keeps its embedded root contract. The Bored Button currently previews worlds, not real activities; game/puzzle/coloring engines, routing and persistence are future steps. Browser runtime and automated checks must be verified locally if the packaging environment cannot install dependencies.

## Phase 01, Step 2 — Cosmic motion

**Update date:** 2026-12-07 (original patch archive date).

Apply this changed-files patch over the working Step 1 dashboard. No new dependencies, no package.json or lockfile changes. Use `npm run dev` and `npm run check`. Expect 13 tests across two test files.

- 24 deterministic decorative stars, three drifting particles, slow hero artwork drift and a subtle nebula pulse. CSS-only animations; no JavaScript frame loop or remote assets.
- Enhanced hover effects and a short entrance transition for world previews. No actual routed page transitions yet.
- The topbar Motion button toggles decorative animation and stores the preference in localStorage (`idleverse:preferences:motion:v1`). System reduced-motion settings always override enabled animations; unavailable storage falls back to in-memory state.
- `VerseButton` preserves native button semantics. `VerseLoading` provides an accessible status and CSS orbit indicator for future real asynchronous activity loads; it is not displayed as an artificial delay.
- Manual checks: toggle Motion Off and On, refresh to confirm the setting, open and close previews, filter worlds, try the Bored Button, resize the window, and verify macOS Reduce Motion disables animations even when the preference is On.
- Packaging verification: JavaScript/JSX syntax, CSS parsing and archive integrity; runtime tests/build still require local dependencies. Existing PGDevHouse files are untouched.

Next: extend the design token and reusable UI system without changing the approved dashboard aesthetic.

## Phase 01, Step 2a — Starfield visibility fix

**Update date:** 2026-12-07 (original patch archive date).

- Replaced 24 tiny stars with 32 larger stars (2–4 px), including eight brighter cross-shaped highlights. Shortened independent twinkle cycles to approximately 2.4–4.8 seconds with stronger opacity and scale variation.
- Moved decorative effects above the planet artwork and below text and interactive controls; narrowed the fade mask. Mobile effects remain slightly muted.
- Existing motion preference and reduced-motion support are unchanged. Motion Off or system Reduce Motion leaves a static starfield.
- Extract the changed-files patch over Step 2. No dependencies or package changes. Run `npm run dev` and `npm run check` (13 tests expected). Check the right side of the hero for several seconds with Motion On, then toggle Off to verify the stars remain static.
- Updated the existing star count test to check both total and bright stars. React runtime tests/build still require the local project.

Next: Typography, design tokens and reusable UI components.


## Phase 01, Step 3 — Shared design system

**Update date:** 2026-12-07 (original patch archive date).

- Preserves the approved dashboard, original art, world filters, and Step 2a starfield. No new dependencies or package changes.
- Extracted scoped color, typography, spacing, focus and radius tokens into `src/styles/tokens.css`; the dashboard now consumes these without changing the existing sizes or palette. Uses the existing local/system font stack, no remote font downloads.
- Expanded `VerseButton` with opt-in primary, secondary and ghost styles, native disabled state and arbitrary accessibility attributes. Bare is the default, preserving the existing hero and motion controls. Shared variants are available for future activities.
- Extracted `VerseWorldCard` and `VerseSectionHeading` and wired them into the dashboard. No new game functionality or routes in this step.
- Install by extracting the changed-files archive into the existing project root. Run `npm run check` (18 tests expected across three files), then `npm run dev`. Verify world cards, filters, random preview, close control, motion toggle and mobile menu; use Tab and Enter to check keyboard navigation. Review the dashboard at narrow and desktop widths.
- Packaging checks: JS/JSX parsing and archive integrity; full runtime checks require the installed local dependencies. Existing PGDevHouse files are unchanged.

Next: accessible dialogs, notifications and tooltips, followed by theme customization.

## Phase 01, Step 4 — Dialogs, notifications and tooltips

**Update date:** 2026-12-07 (original patch archive date).

- Added `VerseDialog`, `VerseTooltip`, `VerseToast`, and `VerseInfoPanel` as reusable React/JavaScript components. Native modal dialogs use `showModal()` for browser-managed modality, focus containment and Escape; cleanup restores previous focus. The DOM-only fallback is for tests, not a full legacy-browser modal. Tooltips can be opened with hover or keyboard focus and dismissed with Escape. Toasts use a mounted polite live region and remain visible until dismissed.
- The new **Help** button in the top bar opens a practical dashboard guide. Its **Reset view…** action opens a confirmation. Confirming restores All worlds and closes the current preview; it does not reset the saved motion preference or delete data. Cancel leaves the view unchanged. A dismissible notification confirms a successful reset.
- Scoped overlay CSS preserves the approved dashboard, art, starfield and motion preferences. No new dependencies, routes, package changes or PGDevHouse changes.
- Extract this changed-files archive over Step 3 in the project root. Run `npm run check` (23 expected tests in four files), then `npm run dev`. Hover and Tab to Help, open the dialog, verify Escape and focus restoration; select Play and a world preview, cancel a reset, then confirm it. Check the toast and dismiss it. Test a narrow window and Motion Off.
- Packaging checks: source syntax and archive integrity; full React tests/build and real browser focus behavior still need local verification.

Next: theme customization and settings.

## Phase 01, Step 4a — Help visibility recovery

**Update date:** 2026-12-07 (original patch archive date).

- Cumulative Step 3 and Step 4 patch for an already working Step 2a dashboard. Restores the shared components, overlay styles and Help control; preserves the starfield and motion settings.
- Added visible `Design preview · 01.04` build marker to identify the updated dashboard.
- Extract into the existing project root, run `grep -n iv-help-button src/app/IdleVerseApp.jsx`, then `npm run dev -- --host localhost --port 5180 --strictPort --force`. Open http://localhost:5180/. A new port uses a separate browser storage origin; return to the usual localhost port once verified.
- Run `npm run check` (23 expected tests if previous steps installed). No dependency changes. Archive verified; local runtime checks remain required.
- Next: theme customization, after Help is verified.


## Phase 01, Step 5 — Theme selection and settings

**Update date:** 2026-12-07 (original patch archive date).

- Added Midnight Cosmic (the original default), Aurora, Crimson Nebula, Deep Ocean, Golden Eclipse and Starlight. Alternate themes change shared surfaces, buttons, accent colors and the hero artwork tint; Starlight retains a dark cosmic banner for readable artwork and star contrast. World identities remain color-coded.
- New Settings button beside Help, with live theme previews, native radio selection, keyboard focus indicators, a Restore default theme control and synchronized cosmic motion setting. Theme selection saves immediately to localStorage (`idleverse:preferences:theme:v1`); invalid values fall back to Midnight Cosmic and blocked storage does not prevent session use. Restoring the default does not change motion, filters or world previews. Existing Help and reset behavior are preserved.
- Install over the verified Step 4a recovery patch. From the project root, stop the dev server, run `unzip -o ~/Pat/Downloads/Code/IdleVerse_Phase_01_Step_05_Patch.zip -d .`, then `npm run dev -- --host localhost --port 5180 --strictPort --force`. Open http://localhost:5180/ and confirm the topbar version is 01.05. Using the same port preserves browser-origin preferences; port 5173 has separate storage. No new dependencies or package changes.
- Run `npm run check` (29 expected tests in five files). Six added tests cover default, all selections, persistence, invalid stored values, restoring default without altering motion/filter, and dialog focus restoration. Manual checks: try every theme, scroll through the cards and open a preview and Help, refresh, restore default, toggle motion in settings and verify the topbar updates, and resize to mobile. Check Tab, radio arrow keys and Escape. Packaging checks do not replace runtime or contrast/accessibility testing.
- Existing PGDevHouse site remains unchanged. No games, audio controls or account/cloud settings added in this step.
- Next: Phase 01 completion checkpoint before the application shell and navigation phase.


## Phase 01 completion and Phase 02, Step 1 — Route manifest

**Update date:** 2026-12-07 (original patch archive date).

- Phase 01 complete based on owner confirmation of the 29 passing tests and nine appearance checks. No formal browser accessibility audit or independent CI verification was performed.
- `src/app/routeManifest.js` derives ten world routes from `src/data/worlds.js`, adds the overview index, and provides ID/path lookups. All paths are relative to the application mount; unknown paths return null. Route entries and arrays are frozen. Activity routes remain planned until the router and feature modules are implemented.
- No existing UI source, dependencies, lockfile, saved preferences or PGDevHouse files changed. The dashboard still displays 01.05 because the visual application is unchanged.
- Extract `IdleVerse_Phase_02_Step_01_Patch.zip` into the project root. Run `npm run check` (35 expected tests across six files). Run the dev server on the verified localhost:5180 origin if needed.
- The route registry was exercised directly with Node.js; the Vitest suite, lint and build need to run locally.
- Next: Phase 02, Step 2 — standalone router and mount-relative navigation.


## Phase 02, Step 2 — Functional page navigation

**Update date:** 2026-12-07 (original patch archive date).

- Adds `react-router-dom` v7 as a runtime dependency. The patch intentionally does not replace package.json or package-lock.json because they contain local testing scripts and resolved dependencies. After extraction, run `npm install react-router-dom@7` to update both; commit both files. No TypeScript is introduced.
- Standalone `App.jsx` owns `BrowserRouter`. `IdleVerseApp` consumes the existing router and accepts `basePath` (default `/`) and `embedded` so PGDevHouse can later host the feature at `/idleverse/*` with `basePath="/idleverse"`, without creating a nested router. Route lookup and links share `routeNavigation.js` and the route manifest. Direct URLs and browser history are supported; production hosts must serve the SPA HTML for feature routes.
- The overview retains its approved design, category filters and cosmic artwork. Sidebar and world cards are semantic links. The Bored Button navigates to a random world from the current filter. A dedicated, color-coded page now exists for each of the ten worlds; planned activities are informational, not playable yet. Back to overview, browser history, breadcrumbs, active navigation and a simple unknown-page fallback are included. Route changes focus the destination heading. Appearance settings and motion remain shared and use the same storage keys. Reset view returns to overview without deleting settings.
- Stop Vite and extract `IdleVerse_Phase_02_Step_02_Patch.zip` in the project root: `unzip -o ~/Pat/Downloads/Code/IdleVerse_Phase_02_Step_02_Patch.zip -d .`. Run `npm install react-router-dom@7`, `npm run check` (41 expected tests across seven files), and `npm run dev -- --host localhost --port 5180 --strictPort --force`. Check the version marker 02.02.
- Manual verification: click every sidebar world, return to Overview and click a card, check URL and browser Back/Forward, reload `/puzzles`, try a category-filtered Bored Button, toggle themes and motion on a world page, reset the view from Help, resize to a narrow screen, and visit an unknown URL. Full error page and lazy loading are later steps.
- Six new tests cover URL mapping, direct routes, history, host-prefix isolation, unknown pages and heading focus. Existing dashboard tests have been adapted to real routes; theme, overlay and motion behavior remains covered. Node route checks and syntax validation performed during packaging; registry access unavailable, so npm installation, lint, Vitest and Vite production build must be verified locally. PGDevHouse remains unchanged.
- Next: Phase 02, Step 3 — Responsive shell and search.

## Phase 02, Step 3 — Universal search and compact navigation

**Update date:** 2026-12-07 (original patch archive date).

- Added the Search control to the top bar and a searchable, accessible modal. Command+K (macOS) and Control+K (Windows/Linux) open or close it. Search matches world names, categories, descriptions and activity keywords (e.g. Sudoku, coloring, digital forensics); matching a planned activity leads to its world page rather than a non-existent game. Empty search shows all eleven destinations. Arrow Down moves into results, Arrow Up returns to the input from the first result, Enter opens the first result from the input or activates the focused result button, and Escape closes the native modal.
- Desktop Collapse/Expand control gives the existing sidebar a compact icon-only mode while preserving accessible link names and hover titles. Mobile keeps the existing hamburger menu. The compact mode is session-only for now; persisted preferences can be added in the settings phase. Search shares existing themes and modal motion behavior. Embedded mode handles the shortcut only when focus is inside IdleVerse, to avoid taking over the host site's shortcut. No external content is fetched.
- Install over verified Step 02.02: stop Vite, run `unzip -o ~/Pat/Downloads/Code/IdleVerse_Phase_02_Step_03_Patch.zip -d .` from the project root, then `npm run dev -- --host localhost --port 5180 --strictPort --force`. Open http://localhost:5180/ and look for version 02.03. No dependency changes; package.json and lockfile remain untouched.
- Run `npm run check` (48 expected tests in eight files). Seven new tests cover index matching, filtering and empty state, keyboard navigation, shortcuts and focus restoration, modal isolation, compact navigation, and embedded path/focus handling. Manual checks: search from the overview and from a world, type Sudoku and press Enter, try Cmd+K and Escape, collapse and expand the sidebar, resize to mobile, verify the mobile menu, and switch themes. Existing world pages, artwork, settings, motion, and Help are preserved.
- Packaging validation: JavaScript/JSX and CSS parsing, direct Node search assertions, and ZIP integrity. React runtime tests and production build require local dependencies and must be verified on the Mac. No PGDevHouse changes.
- Next: Phase 02, Step 4 — Custom error and recovery pages.


## Phase 02, Step 4 — Lost in Space and page recovery

**Update date:** 2026-12-07 (original patch archive date).

- Unknown paths display a themed, accessible Lost in space (404) page with original inline cosmic artwork, a Back to overview link, Find a world search and three suggested destinations. Typo matching uses bounded edit distance against the mount-relative world paths; unrelated paths receive curated defaults. Suggestions use only valid routes, preserve the `/idleverse` host prefix and never display the raw URL.
- A keyed React error boundary protects the page content (overview and world pages), leaving sidebar, settings, Help and search outside the boundary. A render or lifecycle failure displays Signal interrupted; Try again remounts the failed subtree, and switching routes resets the boundary. The recovery page receives keyboard focus and a successful retry focuses the recovered page heading if present. Retry does not guarantee recovery or preserve unsaved component state. Event-handler errors, asynchronous promise errors and failures in the shared shell are not caught by this boundary; future activity engines need their own handling. No automatic retries, storage deletion, crash reporting or test-only crash buttons in production.
- The 404 is a client-side recovery view, not an HTTP status response. The production host must still support SPA route fallback. All new styling is scoped to IdleVerse and uses existing theme tokens. No new dependencies or changes to PGDevHouse.
- Install over verified Step 02.03: stop Vite, extract `unzip -o ~/Pat/Downloads/Code/IdleVerse_Phase_02_Step_04_Patch.zip -d .` from the project root, then `npm run dev -- --host localhost --port 5180 --strictPort --force`. Open http://localhost:5180/ and verify version 02.04.
- Manual checks: visit `/unknown`, `/puzles` and `/colring`; verify suggested worlds, overview link, Find a world dialog, Back/Forward, keyboard navigation and the existing settings/theme controls. Test a narrow viewport and the Starlight theme. The crash/retry behavior is exercised by automated test fixtures rather than intentionally crashing the live dashboard.
- Run `npm run check` (54 expected tests; six added tests in Recovery.test.jsx, including intentional render exceptions which may be logged by React during successful tests). Check the test summary and production build. The full runtime suite requires local npm dependencies. Packaging checks cover syntax and direct Node suggestion assertions, not React execution.
- Next: Phase 02, Step 5 — Lazy loading and loading animations.


## Phase 02, Step 5 — On-demand world loading

**Update date:** 2026-12-07 (original patch archive date).

- The route registry remains eager and lightweight for navigation/search. Ten world-specific feature entry points (`src/features/<world>/World.jsx`) are now imported through `React.lazy` with explicit dynamic import paths (`src/app/lazyWorlds.js`). Vite can split them into independent async chunks and a shared layout chunk. The dashboard and recovery views remain eager, and the world metadata is still available for navigation. Individual activities are placeholders until later phases. No new dependencies or backend changes.
- `VersePageSuspense` wraps the lazy world content inside the existing page error boundary, keeping the sidebar, search, Help and appearance settings mounted. It displays an accessible status and themed placeholder during real loading; there are no artificial timers. Reuses the existing cosmic spinner and its reduced-motion handling. Loaded modules are reused during the browser session. Lazy world headings receive focus on mount without taking it from an open modal. A chunk failure reaches the existing recovery view. React.lazy caches a rejected loader, so retry may not resolve a failed download; refresh the page if it persists. No automatic reloads or saved-data deletion.
- Install over verified Step 02.04: stop Vite, run `unzip -o ~/Pat/Downloads/Code/IdleVerse_Phase_02_Step_05_Patch.zip -d .` in the project root and restart using `npm run dev -- --host localhost --port 5180 --strictPort --force`. Version marker 02.05. No package.json or lockfile changes.
- Run `npm run check` (59 expected tests, including five new tests). The existing direct-world navigation test now waits for the async page. New tests check registry coverage, a controlled pending import, shell availability, navigating all worlds with a shared theme, and embedded URLs. Inspect the Vite build output for separately generated JavaScript chunks; exact names and sizes depend on the installed Vite version. To observe the fallback, open Brave DevTools > Network, select a slower throttling profile and disable cache while DevTools is open, then reload a world URL. Fast/cached loads may finish before the indicator becomes visible; this is intentional. Restore No throttling afterward. Verify navigation, search, settings, themes, back/forward, direct links and the 404 page. No production chunk-size benchmark yet.
- Packaging verification: JavaScript/JSX syntax and CSS parsing, explicit import target checks and archive integrity. React runtime tests, actual Vite chunk output and production build require local npm dependencies. PGDevHouse remains unchanged.
- Next: Phase 02 completion checkpoint, then Phase 03 — homepage and dashboard.


## Phase 02 checkpoint / Phase 03, Step 1 — Dashboard quick access

**Update date:** 2026-12-07 (original patch archive date).

- Phase 02 complete based on owner-reported passing tests and all nine manual navigation checks. The checkpoint does not claim independently verified CI or production performance measurements.
- The original cosmic hero, filters, ten activity cards, search, themes, Help, error recovery and lazy pages remain intact. Added a Quick access section with favorite worlds and the six most recently visited unique world destinations, ordered newest first. Star buttons are separate accessible buttons, not nested inside the navigation links. Clicking a star never navigates. Favorite shortcuts and recent links use the existing base-path-aware route helper. Unknown routes and the overview are not recorded.
- Local preferences are saved in browser localStorage under `idleverse:dashboard:world-activity:v1`. This stores world IDs only, not activity completion or time spent. Invalid saved data is filtered, unavailable storage falls back to the current session, and Clear history clears only recent destinations. No cross-device sync, account, server, cross-tab synchronization or actual activity resume yet. The port and hostname must stay the same to retain local data.
- Install over verified Step 02.05: from the project root stop Vite, run `unzip -o ~/Pat/Downloads/Code/IdleVerse_Phase_03_Step_01_Patch.zip -d .`, then `npm run dev -- --host localhost --port 5180 --strictPort --force`. Open http://localhost:5180/; version marker 03.01. No new packages and no package.json or lockfile replacement.
- Run `npm run check` (66 expected tests; seven new tests covering normalization, recency, toggling, empty states, navigation, embedded URLs, persistence and history clearing). Verify favorites, refresh persistence, recent order, clear history, category filters and theme switching manually.
- Packaging validation: direct Node assertions, JS/JSX syntax and archive integrity; local React runtime and production build still need verification. PGDevHouse remains unchanged.
- Next: Featured discovery and continue/resume foundations. Full saved activity progress waits for implemented activity engines.


## Phase 03, Step 2 — Featured discoveries

**Update date:** 2026-12-07 (original patch archive date).

- Added Discover something new below the existing ten-world grid so the hero, Quick access and world navigation keep their placement. Daily Discovery rotates through all ten worlds based on the local calendar day, recalculated when the overview renders. Three distinct recommended worlds use favorite categories and recent history, excluding the daily world and favorited destinations where enough alternatives exist. No randomness, fake statistics, server calls or new tracking. Recent history only contains up to six worlds; "Not in your recent worlds" does not mean never visited. Daily rotation is independent of the active category filter and does not change the Bored Button. World previews are labeled as such because activity engines are not implemented yet.
- Recommendations update when favorites or recent history change. Uses the existing local storage schema and base-path-aware route helper. The shelf uses scoped theme tokens and adapts to smaller containers. The actual website directory and external browser games are deferred to their planned phases; no fabricated links or playable activities are included. A daily pick changes at the next overview render after local midnight, not via a background timer.
- Install from the IdleVerse root after stopping Vite: `unzip -o ~/Pat/Downloads/Code/IdleVerse_Phase_03_Step_02_Patch.zip -d .` then `npm run dev -- --host localhost --port 5180 --strictPort --force`. Version 03.02. No new dependencies or changes to package.json, lockfile or PGDevHouse.
- Run `npm run check` (73 expected tests; seven new tests cover date rotation, ranking, malformed data, fallback, embedded URLs and real navigation/history). Manually verify the new shelf, daily consistency after refresh, recommendations changing after favoriting a world, navigation, and a light and dark theme. The existing favorites, recent history, settings and world pages are preserved.
- Packaging checks: direct Node assertions, JS/JSX syntax and ZIP integrity. Full React runtime and build still require the local npm environment. Next: continue/resume foundations and additional dashboard shortcuts.


## Phase 03, Step 3 — Continue where you left off

**Update date:** 2026-12-07 (original patch archive date).

- Adds a Continue where you left off shelf after Quick access. It shows only actual unfinished activity records, not world visits or simulated progress. The Workshop now contains a functioning creative scratchpad (one draft, maximum 20,000 UTF-16 code units). Type a story idea or scene; edits save synchronously as you type, and the homepage Resume link returns to the editor. Emptying the text removes the resume entry. The creative scratchpad is an early vertical slice of the future Workshop; the remaining activities are still planned.
- A dedicated, versioned localStorage key `idleverse:activities:sessions:v1` holds validated records with stable IDs, type, version, last update timestamp and activity payload. The activity registry currently supports only the writing-draft type; each future puzzle/game/art engine needs an explicit validator and integration. Unknown or invalid records are ignored. The app does not overwrite unsupported or corrupt data just by opening it. No server, account, new dependency or package.json/lockfile replacement. Favorites and recent visits remain independent. Resume links use the host-aware route helper.
- Storage errors keep the current draft in memory and display a warning to copy it before closing or refreshing. This is browser-origin-specific, unencrypted local storage, not a backup or cross-device sync. Multiple tabs are not synchronized; last write wins, so edit the draft in one tab at a time. The 20,000-character limit keeps synchronous writes small. Clearing browser data removes drafts.
- Install over verified Step 03.02: stop Vite; from the project root run `unzip -o ~/Pat/Downloads/Code/IdleVerse_Phase_03_Step_03_Patch.zip -d .` and `npm run dev -- --host localhost --port 5180 --strictPort --force`. Version 03.03.
- Run `npm run check` (81 expected tests, eight added). Check the empty shelf, write a draft, return to overview, resume, refresh and confirm exact text persists. Erase the draft to verify that the shelf returns to the empty state. Test theme switching and existing navigation. Automated tests also cover malformed data, limits, blocked storage and the embedded route prefix.
- Packaging checks: direct Node data assertions, JavaScript/JSX syntax, CSS parsing, archive integrity and relative import targets. Full React runtime and production build need local verification. No PGDevHouse changes. Next: Dashboard customization and shortcuts.

## Phase 03, Step 4 — Dashboard customization and shortcuts

**Update date:** 2026-12-07 (original patch archive date).

- Added a Customize dashboard button directly below the original cosmic hero. The default layout retains the four existing sections in their original order, comfortable cards and no pinned shortcuts. Move sections up/down, hide or restore Quick access, Continue where you left off and Discover something new, or select compact spacing. The welcome banner and world grid always remain available. Compact mode changes dashboard spacing and cards, not activity pages or the current theme.
- Pin up to four world destinations in a separate shortcut row beneath the banner. Pins are independent from favorites and respect the standalone or host route prefix. Changes take effect immediately. Restore default layout resets only dashboard ordering, visibility, card density and pins. It does not remove favorites, visits, drafts, themes or motion preferences. Help > Reset view still only resets navigation/filter state.
- Versioned browser-local storage key `idleverse:dashboard:layout:v1`; normalization removes unknown/duplicate entries, restores missing section IDs and enforces the pin limit. Storage write failures keep preferences usable in the current session and show a warning in the customization dialog. No account, backend, synchronization or new dependency. Use the same hostname and port to retain preferences. Clearing browser data removes them.
- Install over verified Step 03.03: stop Vite, run `unzip -o ~/Pat/Downloads/Code/IdleVerse_Phase_03_Step_04_Patch.zip -d .` from the project root, then `npm run dev -- --host localhost --port 5180 --strictPort --force`. Open http://localhost:5180/; version marker 03.04. No package.json or lockfile replacement. PGDevHouse is unchanged.
- Run `npm run check` (88 expected tests, seven new tests). Manually open Customize dashboard, move a section, hide and restore an optional shelf, switch density, pin a world, open the shortcut, refresh to verify persistence, restore default layout and verify favorites and drafts are still present. Test a light theme and a small browser window as well.
- Packaging validation: direct Node data assertions, JS/JSX syntax, CSS parsing and archive integrity. React runtime tests and the Vite build require the local npm environment. Next: Dashboard activity statistics, using real activity data rather than simulated metrics.

## Phase 03, Step 5 — Local activity statistics

**Update date:** 2026-12-07 (original patch archive date).

- Adds an optional, reorderable Activity statistics dashboard shelf, using actual world visits, approximate visible world time, distinct worlds explored, seven local calendar days of visit counts and the five most visited worlds. No fabricated historical metrics. Statistics tracking is off by default and begins only when enabled from the shelf or Settings. Pausing retains previously recorded data; hiding the shelf does not pause tracking. Favorites, recent history and draft persistence are independent.
- Dedicated browser-local key `idleverse:dashboard:statistics:v1`, with validated records, lifetime world totals and at most 90 daily aggregates. No account, server, network calls or new dependencies. Clear statistics requires confirmation, preserves tracking preference and leaves other data alone. Changes remain session-only if writes fail.
- A visit is entry to a valid world route while tracking is enabled (including reloads); enabling tracking inside a world starts a visit. Visible time is an estimate, not actual interaction or completed play: only world pages count, the timer checkpoints every five seconds, pauses when hidden, flushes on route departure/pagehide, caps delayed ticks at ten seconds, and attributes elapsed time to the local date of the checkpoint. A crash may lose the last interval. Multiple tabs are not synchronized; use one tab for accurate local totals. No retroactive counts from recent history.
- The new shelf is appended to existing layout preferences and can be hidden or reordered without disturbing prior choices. Settings still exposes tracking and clearing when the shelf is hidden. All existing appearance and navigation controls remain. PGDevHouse is unchanged.
- Install over verified Step 03.04: stop Vite; run `unzip -o ~/Pat/Downloads/Code/IdleVerse_Phase_03_Step_05_Patch.zip -d .` from the project root; `npm run dev -- --host localhost --port 5180 --strictPort --force`. Version 03.05. No package.json or lockfile replacement.
- Run `npm run check` (95 expected tests, seven added and prior dashboard-order assertions updated). Enable tracking, visit worlds, remain on a visible world for at least five seconds, return to Overview, verify counts, refresh, pause tracking, visit again, confirm clear and verify favorites and drafts remain. Test hiding/reordering the shelf and changing tracking from Settings.
- Packaging checks: direct Node data assertions, JS/JSX syntax, CSS parsing, import targets and ZIP integrity. Full React runtime and build need local verification. Next: Phase 03 checkpoint and Phase 04 local data storage.


## Phase 04, Step 1 — Versioned IndexedDB schema

**Update date:** 2026-12-07 (original patch archive date).

- Phase 03 checkpoint recorded: 95 tests across 15 files passed on the owner’s Mac, and the ten manual statistics checks are complete. Lint, build and CI were not separately reported.
- Adds `src/services/storage/schema.js` and `database.js`, defining the dedicated `idleverse:local` Dexie database and seven stores: settings, activities, favorites, sessions, saves, art and xpLedger. Initial schema v1 is fixed for future migrations. The factory configures the database lazily; production UI does not open it yet. See `docs/storage.md` for keys, indexes, limitations and upgrade rules.
- Existing localStorage data remains in place. No migrations, duplicate writes, destructive resets or UI changes. The displayed dashboard version remains 03.05 intentionally. PGDevHouse is unchanged.
- Install over verified Step 03.05: stop Vite; from the IdleVerse root run `unzip -o ~/Pat/Downloads/Code/IdleVerse_Phase_04_Step_01_Patch.zip -d .`, `npm install dexie@4`, and `npm install -D fake-indexeddb@6`. These update your existing package.json and lockfile; neither file is overwritten by the patch.
- Run `npm run check` (102 expected tests across 16 files, seven new). The new test file uses a Node environment with isolated in-memory IndexedDB, testing lazy creation, keys, reopening, compound indexes, unique favorites, structured/binary data and transaction rollback.
- Restart with `npm run dev -- --host localhost --port 5180 --strictPort --force`. Verify the dashboard, favorites, draft, theme and statistics remain intact. No visual change expected.
- Packaging checks: JavaScript syntax, schema assertions, archive integrity. npm registry DNS was unavailable in the packaging environment; real Dexie tests, lint and build must run locally. Next: Async repositories and safe storage access.

## Phase 04, Step 2 — Centralized asynchronous storage repositories

**Update date:** 2026-12-07 (original patch archive date).

- Phase 04.01 verified on the owner's Mac: 16 test files and 102 tests passed. Lint, build and CI were not separately reported.
- Added `src/services/storage/repositories.js` with an injectable factory and lazy shared accessor. Seven repository interfaces cover preferences, activity metadata, favorites, sessions, game/puzzle saves, artwork and XP events. Reads return records (or null for missing keys); writes reject on failure. No database schema changes or new dependencies.
- Validates identifiers, timestamps, session statuses, positive payload versions, required values and positive integer XP. Favorite additions are transactional and idempotent by kind and target. XP awards are transactional and idempotent by event ID; conflicting reuse is rejected. Saves and artwork are sorted newest first. Payloads use IndexedDB structured cloning; each activity engine must validate its own payload structure before writing. See `docs/storage.md` for the API and examples.
- The application UI is unchanged and continues to use its existing localStorage data. No migration, dual writes, database reset or PGDevHouse changes. The dashboard version intentionally remains 03.05. Repository failures propagate to callers; UI-level fallback and migration will be implemented in subsequent steps.
- Install over verified Step 04.01: stop Vite and run `unzip -o ~/Pat/Downloads/Code/IdleVerse_Phase_04_Step_02_Patch.zip -d .` from the IdleVerse root. Run `npm run check` (112 expected tests across 17 files). Restart with `npm run dev -- --host localhost --port 5180 --strictPort --force` and check that the dashboard and your existing data are unchanged. No package.json or lockfile changes.
- Ten new automated tests cover lazy setup, settings CRUD, activity queries, concurrent favorite deduplication, resumable sessions, sorted saves, binary artwork and reopening, XP idempotency, invalid inputs and rejected writes. Syntax and ZIP checks were performed during packaging; the full Dexie runtime suite and build require local verification.
- Next: Phase 04, Step 3 — Persistent application preferences, with compatibility for existing browser data.

## Phase 04, Step 3 — Persistent application preferences

**Update date:** 2026-12-07 (original patch archive date).

- Phase 04.02 verified on the owner's Mac: 17 test files and 112 tests passed. Lint, build and CI were not separately reported.
- Centralized theme, cosmic motion, dashboard layout and compact sidebar preferences in `src/services/storage/preferences.js` and `src/hooks/useStoredPreference.js`. The sidebar now remembers its collapsed/expanded state across browser refreshes. Existing raw theme/motion strings and JSON dashboard layout are preserved; mobile menu state stays temporary. The visible dashboard version is 04.03.
- Explicit changes save synchronously to the existing origin-local storage keys and are then mirrored asynchronously into the IndexedDB settings repository under the same keys, with normalized typed values. Each key's mirrors are serialized in this application instance; failures do not invalidate a successful local write. Initial reads do not write defaults or overwrite an existing database record. If localStorage cannot be written, changes remain in memory and are not mirrored in this step. IndexedDB reads, migration of unchanged data, reconciliation and recovery are deferred to 04.04. Favorites, recent worlds, scratchpad and activity statistics continue using their existing paths. No deletion, new dependencies, schema change, package replacement or PGDevHouse changes.
- Install over verified 04.02: stop Vite and run `unzip -o ~/Pat/Downloads/Code/IdleVerse_Phase_04_Step_03_Patch.zip -d .` from the IdleVerse root. Start with `npm run dev -- --host localhost --port 5180 --strictPort --force`. Use the same origin to retain data. Change a theme, toggle motion, customize the dashboard and collapse the sidebar; refresh and verify all four choices survive. Expand the sidebar again as desired. Confirm favorites, history, scratchpad and statistics are unchanged.
- Run `npm run check` (120 expected tests across 19 files: seven new preference tests and one sidebar persistence test). Tests cover old formats, invalid values, real repository mirrors, ordered writes, blocked database/localStorage, unrelated data and sidebar remount. Packaging validates JS/JSX syntax, runs standalone preference logic assertions with in-memory dependencies and checks ZIP integrity. Full React/Dexie runtime checks and Vite production build require the local npm environment.
- Next: Phase 04.04 — safe migration and storage fallback. Then backup, restore and reset controls.

## Phase 04, Step 4 — Safe preference migration and recovery

**Update date:** 2026-12-07 (original patch archive date).

- Phase 04.03 verified on the owner's Mac: 19 test files and 120 tests passed; all ten manual checks were marked complete. Lint, build and CI were not separately reported.
- On mount, the four allowlisted appearance/layout preferences (theme, motion, dashboard layout and sidebar) now seed missing IndexedDB settings records from valid existing localStorage values. Migration is non-destructive and idempotent; no default rows are created for missing/invalid values. The new transactional `settings.setIfMissing` method protects existing database values, including concurrent seed attempts. No database schema change.
- Valid local values remain authoritative if stores disagree. When a local value is missing, malformed or unreadable, a valid IndexedDB value can restore the UI and is copied back to localStorage if possible. Explicit user changes during startup take precedence over pending recovery. Writes still update the UI immediately and attempt both stores; if localStorage is blocked, IndexedDB can provide fallback persistence. If an old valid local value remains readable but cannot be overwritten, it still wins on reload; that edge case is not presented as a durable preference change by the hook. If both stores fail, the change is session-only. Storage is origin-specific, and separate tabs are not synchronized.
- Favorites, recent worlds, scratchpad and statistics retain their original storage paths; no deletion, transfer or migration of these records yet. The next backup/restore step will include legacy application data rather than assuming all data is already in IndexedDB. Clearing only localStorage can restore mirrored preferences; a future explicit reset must clear both stores. This is not an external backup. PGDevHouse is unchanged.
- Install over verified 04.03: stop Vite; run `unzip -o ~/Pat/Downloads/Code/IdleVerse_Phase_04_Step_04_Patch.zip -d .` from the project root; restart with `npm run dev -- --host localhost --port 5180 --strictPort --force`. Version marker 04.04. No dependency or package/lockfile changes. Verify theme, sidebar, layout, motion, favorites, history, scratchpad and statistics remain intact. Change a preference and refresh. Do not clear browser storage to test migration.
- Run `npm run check` (128 expected tests across 20 files, eight new migration tests and one existing blocked-storage assertion revised). Tests cover seeded legacy values, preserving conflicts, recovery, invalid data, blocked storage, pending-read races, database failure and atomic migration. Packaging checks include standalone preference assertions, JavaScript/JSX syntax and ZIP integrity; full React/Dexie tests and production build require the local npm environment.
- Next: Phase 04.05 — Backup, restore and reset controls with explicit confirmation and validation.

## Phase 04, Step 5 — Backup, restore and reset

**Update date:** 2026-12-07 (original patch archive date).

- Phase 04.04 verified on the owner's Mac: 20 test files and 128 tests passed. Lint, build and CI were not separately reported.
- Open **Settings → Manage data**. Export downloads a versioned JSON file containing the seven known legacy localStorage keys and all seven IndexedDB tables. The format supports JSON values, Blob and ArrayBuffer; unsupported structured-clone types cause an explicit export error. Maximum encoded backup size: 20 MiB. Files are not encrypted; store them privately.
- Import validates the format, schema, known storage keys, required database fields and duplicate IDs before offering confirmation. Restore replaces (does not merge) the saved data. Reset clears the known keys and database rows only. Both operations reload the page after success. Unrelated origin storage is not targeted. Preferences are flushed before storage operations and the UI returns to Overview before opening data management, stopping world-time tracking.
- Database replacement runs in a single transaction. LocalStorage changes are rolled back on failure when possible; the two storage APIs do not provide a shared atomic transaction. Close other IdleVerse tabs before backup, restore or reset. Storage permissions or browser interruption can prevent recovery. No cloud sync, migration of future schema versions or arbitrary structured-clone types in this format.
- Inspect storage reports the count and serialized size of known localStorage entries and the number of IndexedDB rows, not total physical browser disk usage. Empty default state may recreate a local key at next startup.
- Install over verified 04.04: stop Vite, run `unzip -o ~/Pat/Downloads/Code/IdleVerse_Phase_04_Step_05_Patch.zip -d .` from the project root. No new dependencies. Restart with `npm run dev -- --host localhost --port 5180 --strictPort --force`. Dashboard version 04.05. Create disposable sample data (a favorite, a short scratchpad draft, a theme), export, reset, then restore and verify the samples return. Cancel a reset to check that it does nothing.
- Run `npm run check` (139 expected tests across 22 files: eight backup storage and three data-management UI tests). Packaging checks include JS/JSX parsing, standalone backup validation assertions and ZIP integrity. Full React/Dexie runtime checks and Vite build need local verification.
- Next: Phase 04 storage checkpoint, then Phase 05 Universal Bored Button.


## Phase 05, Step 1 — Activity registry and starter preview

**Update date:** 2026-12-07 (original patch archive date).

- Phase 04 automated checkpoint: 22 test files, 139 tests passed on the owner's Mac. The first nine backup checklist items were marked complete. The final check (restored theme, favorites and scratchpad contents) has not been confirmed; verify if desired using disposable data. Lint, build and CI were not independently reported.
- `src/data/activityCatalog.js` defines eleven available activities: the native creative scratchpad and ten external destinations. The catalog has stable IDs, owning world, derived category, suggested minimum session time, energy, tags and explicit internal/external launch targets. Metadata is validated and immutable. Existing activity session validators are unchanged. Suggested durations and energy are editorial estimates, not external site requirements.
- `src/engines/recommendation/chooseActivity.js` supplies uniform selection with injected randomness for tests, empty-catalog handling and immediate repeat prevention. `Try an activity` is a new optional button on the overview banner, opening a preview dialog with a reroll and explicit launch link. Existing “I’m bored” random-world navigation remains intact until the full selector is ready. No feedback/history is stored yet, and rerolling does not count as activity completion. Internal launch respects the host base path. External links open only on explicit click, in a new tab with `noopener noreferrer`; no embedding, site scraping or automatic redirects. External content and availability can change. The two external roulette sites choose their own destinations; IdleVerse does not curate those downstream pages.
- Install over 04.05: stop Vite; `unzip -o ~/Pat/Downloads/Code/IdleVerse_Phase_05_Step_01_Patch.zip -d .` from the project root; restart `npm run dev -- --host localhost --port 5180 --strictPort --force`. Version 05.01. No new dependencies or package/lockfile changes. No changes to PGDevHouse, local data or schema.
- Run `npm run check` (151 expected tests across 24 files: eight catalog/selection tests and four dialog tests). Manually open Try an activity, reroll, launch an external destination, confirm IdleVerse remains open, try the native scratchpad, close the dialog and check the original Bored Button.
- Packaging checks: direct Node catalog assertions and ZIP integrity; React runtime, lint and production build need local verification. Next: Phase 05.02 time, energy, category and accessibility-aware filtering, followed by weighted selection and feedback.


## Phase 05, Step 1a — Dashboard smoke-test correction

**Update date:** 2026-12-07 (original patch archive date).

- Local result for 05.01: lint completed; 150 of 151 tests passed across 24 test files, with one outdated dashboard assertion failing. All nine manual activity-preview checks were marked complete. The Recovery tests intentionally log render failures and passed. The build was skipped because the test command failed.
- Updated `tests/IdleVerseApp.test.jsx` to assert both current discovery buttons rather than the retired Project foundation ready label. The tagline and ten-world assertions remain unchanged. No production code, dependencies or browser data changed.
- Apply with `unzip -o ~/Pat/Downloads/Code/IdleVerse_Phase_05_Step_01a_Test_Fix.zip -d .` from the project root. Run `npm run check` (151 tests across 24 files expected). The development server can remain running.
- Verified the new button queries match the current application and the already-passing ActivityTrial test. Full runtime checks remain to be verified locally. Next: Phase 05.02, activity filters.


## Phase 05, Step 2 — Persistent activity filters

**Update date:** 2026-12-07 (original patch archive date).

- Phase 05.01a verified by the owner: all 151 tests passed. Lint/build/CI were not independently reported.
- Try an activity now has inclusive time ceilings (5, 15, 30, 60 minutes or unlimited), energy ceilings (low, medium, high or any), multi-select categories and destination filters (anywhere, inside IdleVerse or external websites). Categories combine with OR; other constraints combine with AND. All categories start selected. An empty category selection is valid and returns zero matches. Time and energy metadata are estimates for getting started, not guarantees of completion time.
- The preview and matching count update immediately. A still-eligible preview remains selected; otherwise the engine selects a matching activity. Try another never immediately repeats when at least two eligible activities exist. One match disables reroll; zero matches hides the launch link. Reset filters restores the unrestricted defaults. Surprise me explicitly resets all filters and selects a random available activity. The original random-world I'm bored button remains unchanged for now.
- Filter preferences are stored in `idleverse:activity-filters:v1` in localStorage, validated on load, and included in the existing backup/export/restore/reset allowlist. Older backups remain accepted and restoring one without the key resets these preferences. This key is not mirrored into IndexedDB yet. If saving fails, a message explains that filters apply only while the dialog is open. No data migration or schema version change, no external calls, and no new dependencies. The eleven existing activity destinations are unchanged.
- Install over verified 05.01a: from the project root, `unzip -o ~/Pat/Downloads/Code/IdleVerse_Phase_05_Step_02_Patch.zip -d .`; restart `npm run dev -- --host localhost --port 5180 --strictPort --force`. Version 05.02. Check time and energy limits, internal-only selection, empty categories, reset and surprise mode, and preference persistence after refresh. Run `npm run check` (163 expected tests across 25 files: eight new filter logic tests, three added dialog tests and one backup test).
- Packaging verification: 14 direct Node assertions passed; 93 JS/JSX files parsed without syntax errors. Full Vitest/React/Dexie runtime, lint and production build require local verification. Next: Phase 05.03 weighted activity selection and recency-based ranking. No PGDevHouse modifications.


## Phase 05, Step 3 — Weighted activity selection

**Update date:** 2026-12-07 (original patch archive date).

- Smart roulette is the default in Try an activity. Only eligible activities enter the selection pool. Each unseen activity has a base weight of 4; the three most recent ranks have weights of 0.25, 0.5 and 0.75; older ranks gradually recover up to 3. Category balance divides weight by 1 + 0.25 times the number of matching categories in the last five suggestions. With favorite weighting enabled, a favorite world multiplies weight by 1.5, a related category by 1.25, otherwise 1. All eligible alternatives remain possible; this is weighted randomness, not deterministic sorting. Recency refers to suggestion order, not elapsed wall-clock time.
- Random roulette ignores the weights and gives eligible alternatives equal probability. Both modes exclude the last suggestion if another eligible item exists, even across reopening. A sole eligible activity remains available. Mode and favorite preference changes apply to the next selection; Surprise me clears filters and selects uniformly once without changing the saved mode. Changing filters retains a still-eligible preview.
- `idleverse:activity-recommendation:v1` stores mode, favorite preference and up to 50 most recent suggestion IDs locally. Adjacent duplicate IDs are not added. This is suggestion history, not external browsing or completion history. Random mode also retains suggestions so Smart mode can use them later. No tracking is sent to a server. Backup/export/restore/reset allowlist and validation include this key. Older backups without it are accepted. Simultaneous tabs can overwrite one another's history; no cross-tab sync or IndexedDB mirror yet. Feedback and dedicated history controls are planned for 05.05.
- Install over 05.02: `unzip -o ~/Pat/Downloads/Code/IdleVerse_Phase_05_Step_03_Patch.zip -d .` from the project root. Restart `npm run dev -- --host localhost --port 5180 --strictPort --force`. Version 05.03. No dependency changes. Test Smart/Random modes, favorite toggle, filter restrictions, Surprise me and persistence. The original random-world button stays intact.
- Run `npm run check` (174 expected tests across 26 files: eight new recommendation unit tests, two added dialog tests and one added backup test). Direct Node algorithm and persistence assertions passed; eight changed JS/JSX files parsed. Full React/Dexie runtime tests, lint and production build still require verification on the owner's Mac. Next: 05.04 activity launch and roulette interface. No PGDevHouse modifications.


## Phase 05, Step 4 — Cosmic reveal and permanent activity exclusions

**Update date:** 2026-12-07 (original patch archive date).

- Phase 05.03: owner confirmed tests passed (174 expected) and marked all eleven manual checks complete. Lint/build not separately reported.
- Each roulette result now has a themed cosmic orbit and a short CSS reveal. Selection is immediate, with no artificial timer or extra suggestions generated for animation. Both the system reduced-motion preference and the IdleVerse motion toggle are respected. Existing external launch links and host-relative internal routes remain unchanged.
- The result card includes a thumbs-down icon and **Not interested · Never suggest again**. Clicking it adds the stable activity ID to a persistent exclusion list and immediately chooses another matching, unblocked activity if available. The selection engine removes blocked IDs before weighting, uniform selection, or immediate-repeat fallback. Smart, Random, Surprise me, filter changes, and reopening all honor the list. Reset filters does not clear exclusions. Matching counts exclude blocked activities. If every activity is blocked, show an explicit empty state instead of picking one anyway.
- Expand **Blocked activities (N)** in the selector to restore individual IDs. Restore makes the activity eligible again, not necessarily the next selection; if no result exists, select a matching unblocked activity. No automatic expiry or 50-item history cap on the exclusion list. The existing recommendation key now supports optional `blockedIds`, validated as unique stable IDs; older valid records and backups without the field are accepted. New records include the field. Backup and reset already include this key. Exclusions are local to the browser profile; older backups, reset, clearing site data or unavailable storage can remove them. Existing concurrent-tab limitations remain; use one tab for reliable updates. Only IdleVerse's registered activity IDs are excluded, not destinations independently selected by a third-party website. The original random-world navigation button is separate and unchanged.
- Install over 05.03: stop Vite, run `unzip -o ~/Pat/Downloads/Code/IdleVerse_Phase_05_Step_04_Patch.zip -d .` from the project root, then restart `npm run dev -- --host localhost --port 5180 --strictPort --force`. Version marker 05.04. No dependencies or package/lockfile changes. Test thumbs down, Smart/Random, Surprise me, refresh, restore, blocking all eligible items, and motion off. Run `npm run check` (183 expected tests across 26 files: four new engine/data tests, four new UI tests and one backup test). Full Vitest/React/Dexie runtime, lint and build need local verification.
- Next: 05.05 recommendation history and feedback refinements. No PGDevHouse changes.

### Phase 05 · Step 05 — Activity feedback and history

**Update date:** 2026-12-07 (original patch archive date).

- Thumbs-up toggles a persistent activity like. Smart roulette doubles the weight for a liked activity; Random and Surprise me ignore likes. Time, energy, category and destination filters and permanent exclusions still take precedence.
- Blocking an activity removes its like. Restoring an exclusion does not automatically restore an earlier like. The Liked activities manager allows removing likes without having to encounter an activity again.
- Activity history has separate newest-first suggestion and explicit launch-click lists (up to 50 entries each). Suggestions are not launches; launches do not indicate successful loading or completion. History links are deliberate launches, not roulette selections, so they bypass filters but never offer a blocked destination. Missing catalog entries are labeled unavailable. Ordinary link activation is tracked; browser context-menu openings are not tracked.
- Clearing either history leaves the other history, likes, exclusions, filters and selection mode intact. Clearing suggestions resets the Smart recency memory; the current result remains visible until another selection.
- The existing recommendation storage key now accepts optional `likedIds` and `launched` arrays. Older records and backups remain valid, with empty arrays by default. Backup and reset cover both new fields through the existing key. No new dependencies; browser-local, single-tab behavior remains the same.
- Version marker: 05.05. Added five recommendation logic tests, four UI tests and one backup test (expected 193 tests across 26 files). Run `npm run check` locally; verify likes, history links, blocking, persistence and independent clearing manually.

## Phase 05 completion / Phase 06.01 — Website catalog foundation

**Update date:** 2026-12-07 (original patch archive date).

- Owner confirmed 193/193 tests across 26 files and completed all 13 manual activity-feedback checks. Phase 05 functionality is accepted; the original random-world button remains separate.
- Phase 06.01 introduces `src/data/websites/websiteCatalog.js`: stable shared activity ID, title/description, canonical HTTPS URL, official destination source URL, category/world, tags, suggested time/energy, optional editorial rating and reviewed date, license assessment, advertising/restriction observations, and link-only embedding policy. Duplicate IDs or canonical URLs are rejected; meaningful paths, query strings and fragments are retained. Inherited destinations are deliberately marked review pending (null date/rating, unknown ads/restrictions, license not assessed); no new live audit is claimed.
- Early directory preview in The Rabbit Hole provides all ten existing external destinations (no internal scratchpad), case-insensitive multi-word search, category and tag filters, alphabetical or suggested-duration sorting, matching count and empty state. All links open in protected new tabs without embedding. No new destinations or external network requests are introduced by this patch. The larger 50-site manually reviewed catalog is Phase 06.02.
- Directory likes, permanent blocks, restores and explicit launch clicks share `idleverse:activity-recommendation:v1` and the same activity IDs as Universal Bored Button. Blocked websites are hidden by default; Show blocked websites exposes restore controls without launching blocked entries. Directory browsing does not add suggestion history. The directory filters are temporary and reset when leaving the world. Single-tab persistence limitations and backup/reset coverage remain unchanged.
- Install over 05.05: `unzip -o ~/Pat/Downloads/Code/IdleVerse_Phase_06_Step_01_Patch.zip -d .`; restart Vite on localhost:5180. Version 06.01. No dependency changes. Test search, category/tag filters, sorting, empty results, links, likes, block/restore and shared roulette exclusions; run `npm run check` (201 expected tests across 28 files, eight new tests). No PGDevHouse changes.

### Phase 06 · Step 02 — Expanded website catalog and revised development order

**Update date:** 2026-12-08 (original patch archive date).

- Owner confirmed Step 06.01 tests passed and completed all 15 manual checks. The catalog now contains 50 distinct HTTPS website destinations (40 new) plus the internal creative scratchpad, for 51 activities in the Universal Bored Button. Existing IDs, URLs, saved feedback, and history remain unchanged. New content spans interactive oddities, map exploration, creative tools, puzzles, simulations, quizzes, science and ambient audio.
- `src/data/websites/expandedDestinations.js` holds the new editorial metadata. The catalog uses one activity identity per destination; directory and roulette share it, including permanent blocks and likes. Duration and energy are estimates. Link-only destinations open in protected new tabs, not iframes. External sites may contain advertising, optional paid features, account restrictions or browser-specific requirements.
- All 50 official destination pages were checked using web retrieval on 2026-12-07. This establishes page-level reachability/identity, not a hands-on interactive test or an advertising, account, privacy or license audit. Some returned JavaScript loading shells. Advertising/restriction fields remain unknown; ratings remain null and licenses not assessed. Review dates apply to an explicit list of IDs; future additions are unreviewed until checked. Inaccessible or parked destinations encountered during research were omitted.
- **Roadmap change requested by owner:** finish The Rabbit Hole (Phase 06 directory, Phase 07 website roulette, Phase 08 website favorites/collections), then build The Mystery Room next, moving original Phase 24 ahead of Phase 09. Retain original phase/card IDs to avoid breaking Trello references; resume the remaining phases afterward. Mystery Room priorities: fictional case files, suspects and interviews, evidence board, timelines, investigative actions and evidence-based final accusations; author and validate starter cases with resolved solutions. No Mystery Room engine is implemented in this patch.
- Version 06.02. No dependencies or package files changed. Install `IdleVerse_Phase_06_Step_02_Patch.zip` over 06.01 and run `npm run check`. Existing count assertions updated, four regression tests added (expected 205 tests across 28 files). Test website searches, new activity roulette and permanent exclusion sharing. No PGDevHouse changes.

### Phase 06 · Step 03 — Advanced searchable directory

**Update date:** 2026-12-08 (original patch archive date).

- Owner confirmed all Step 06.02 tests passed (205 expected) and completed all ten manual checks. The Mystery Room remains the next world after the Rabbit Hole phases 06–08, retaining Phase 24 card IDs.
- Directory search normalizes punctuation, case and diacritics, and matches every search token across title, description, category, tags and canonical URL. Optional relevance sorting favors title matches over tag/description matches; existing A–Z and shortest-duration sorts remain available, alongside Z–A and newest recorded launch first.
- New filters: maximum suggested starting duration, maximum energy requirement, liked sites, recently launched sites and sites absent from recent launch history. All filters combine with category, tag, text and blocked-site visibility. History means the last 50 explicit launch clicks, not lifetime visits, completion or successful page loads. Existing exclusions are not changed by browsing or resetting filters.
- Grid/list controls switch layout without changing search results. Responsive list uses a single column on narrow containers; controls and feedback remain accessible in both layouts. Directory view and search/filter values are temporary and reset when the directory remounts. Reset filters restores defaults, including hiding blocked websites, but keeps the current grid/list choice. No new storage key or dependencies. All 50 websites and 51 universal activities retain stable identities.
- Install over 06.02: `unzip -o ~/Pat/Downloads/Code/IdleVerse_Phase_06_Step_03_Patch.zip -d .`; restart Vite on localhost:5180. Version 06.03. Run `npm run check` (213 expected tests across 28 files: four new catalog tests and four new directory UI tests). Seventeen standalone Node assertions passed; 100 JS/JSX and 18 CSS files parsed successfully. Full runtime tests, lint and production build require local verification. Next: URL safety and canonicalization (06.04). No PGDevHouse changes.

### Phase 06 · Step 04 — Shared URL safety and duplicate detection

**Update date:** 2026-12-08 (original patch archive date).

- Owner verified Phase 06.03 (213 tests expected) and completed all 12 manual checks. The Mystery Room remains next after Rabbit Hole Phases 06–08.
- `src/data/websites/websiteUrl.js` centralizes external destination validation for both activity and website catalogs. Only clean HTTPS URLs on the default port with DNS-style hostnames are accepted; credentials, literal IPs, single-label/local/reserved names, malformed authority/escape syntax, controls and encoded backslashes are rejected. This is a conservative catalog policy, not DNS validation, a malware detector, a redirect check or proof of website safety.
- Duplicate identity normalizes browser URL syntax and ignores `utm_*`, `gclid`, `fbclid` and `msclkid` query keys and empty query/fragment markers. It retains path case, non-root trailing slashes, subdomains, nonempty fragments, meaningful query ordering and encoding. This heuristic is only used for duplicate detection; launch URLs are never stripped of parameters. Both catalogs reject duplicate destination identities even when IDs differ. No automatic merging, redirect resolution or arbitrary URL rewriting. All existing 50 website IDs and canonical launch URLs are unchanged.
- Links continue opening in new tabs with `noopener noreferrer`. No network requests, new dependencies, storage changes or PGDevHouse modifications. No new URL-entry UI is introduced; the policy applies to catalog authoring and future shared consumers.
- Install `IdleVerse_Phase_06_Step_04_Patch.zip` over 06.03; restart Vite on localhost:5180. Version 06.04. Run `npm run check` (222 tests expected across 29 files, nine new regression tests). Next: catalog quality assurance and Phase 06 checkpoint.

### Phase 06 · Step 05 — Catalog quality assurance and directory checkpoint

**Update date:** 2026-12-08 (original patch archive date).

- Owner confirmed all Step 06.04 tests passed (222 expected) and completed all six manual checks. The Mystery Room (original Phase 24) remains the next world after Rabbit Hole Phases 06–08.
- The directory now includes a collapsible Catalog review and quality panel with historical page-check coverage, latest recorded review date, pending checks, unknown advertising/access restrictions, unassessed licenses and unrated entries. The Page review status filter combines with existing search, category, time, energy, history and exclusion filters and resets with the other filters. Existing page-check dates remain unchanged; no fresh external requests or hands-on gameplay/advertising/license audits were performed.
- `src/data/websites/catalogQuality.js` performs an offline consistency audit comparing the website catalog with the shared external activity registry, detecting missing/unexpected/duplicate IDs, canonical destination duplicates, invalid URLs, mismatched activity metadata, non-link-only embedding and invalid review dates. The current 50-site catalog has no structural issues; all 50 have historical page checks dated 2026-12-07. All 50 have unknown advertising/access restrictions, unassessed licenses and no editorial rating. These are not safety or live availability assurances. Audit reports are informative and do not silently remove destinations or change IDs.
- Install `IdleVerse_Phase_06_Step_05_Patch.zip` over 06.04; restart Vite on localhost:5180. Version 06.05. No new dependencies, browser storage keys, external destinations or PGDevHouse modifications. Run `npm run check` (230 expected tests across 30 files: six new audit/filter tests and two directory UI tests). Test the review panel, checked/pending filters, reset, and shared feedback. Next: Phase 07 website roulette after this checkpoint passes.
- Packaging verification: 11 independent Node assertions passed; full Vitest/React/Dexie, lint and production build still require local verification.


### Phase 06 · Step 05a — Directory filter design polish

**Update date:** 2026-12-08 (original patch archive date).

- Owner confirmed Phase 06.05 tests pass (230 expected across 30 files) and completed all eight manual checks. Requested a cleaner, more professional filter interface before proceeding to website roulette.
- The Rabbit Hole now uses a compact search/category toolbar, custom-styled native selects with consistent heights and theme-aware contrast, a collapsible advanced-filter panel, active filter count and individually removable filter chips. Clearing search preserves other filters; resetting filters preserves grid/list view. Advanced filters start collapsed and remain effective when closed. Sort and segmented icon-only grid/list controls are grouped beside the result count. Keyboard labels, native selects, focus indicators, and hidden panel semantics remain intact. No change to filtering algorithms, catalog IDs, shared feedback, history or storage.
- Added three UI regression tests (expected 233 total across 30 files) and updated existing tests to open advanced controls. Four catalog assertions passed; all 104 JS/JSX and 18 CSS files parsed. A standalone HTML/CSS fixture rendered in Chromium without horizontal overflow at 320, 360, 660 and 1100px in Midnight and Starlight themes; this is a layout check, not a live React integration test. Full Vitest, lint, build and actual app appearance still need local verification.
- Install `IdleVerse_Phase_06_Step_05a_Filter_Polish.zip` over 06.05. Version 06.05a. No dependencies or package changes. Next: Phase 07 website roulette, followed by Phase 08 collections and Phase 24 The Mystery Room.

### Phase 06B · Step 01 — Optional Firebase foundation and creator support

**Update date:** 2026-12-08 (original patch archive date).

- Owner approved a new accounts/cloud phase and requested a Buy Me a Coffee donation button. Insert Phase 06B before 07 without renumbering Trello cards. Sequence: 06B.01 configuration/support; 06B.02 authentication service; 06B.03 login/registration UI; 06B.04 Firestore schema and account-scoped security rules; 06B.05 local/cloud synchronization; 06B.06 explicit guest migration and account isolation; 06B.07 profile and account management; 06B.08 security/sync tests and checkpoint. Then finish 07–08 and build The Mystery Room (24).
- Install `firebase` using `npm install firebase` in the actual project. Existing package files are not replaced by the patch. Copy `.env.example` to `.env.local` if it does not already exist. Firebase console: create a Spark project, register a Web app (no hosting or Analytics required), copy apiKey, authDomain, projectId, appId and messagingSenderId into their corresponding VITE_FIREBASE_* variables. Keep `.env.local` untracked; Vite variables are public in a browser bundle, never use Admin SDK/service-account credentials there. Set development authorized domain `localhost` in Authentication settings before testing sign-in in later steps. Enable Email/Password and Google providers when ready, use your own support email. No paid plan required for this stage.
- `publicConfig.js` validates basic completeness and syntax, not live connectivity; Settings displays the appropriate guest/configuration message. `firebaseClient.js` provides lazy named-app initialization for the next auth step and refuses an inconsistent already-initialized named app. No Firebase SDK is initialized during normal browsing, no auth UI or synchronization yet, and no local data is sent. `firestore.rules` is a deny-all starter policy, not deployed by the patch. If creating a new Firestore database now, choose production/locked mode and publish these rules in the console; do not use test mode. No hosting changes.
- Create or use your own verified creator page at https://buymeacoffee.com/ and enter its exact URL as `VITE_BUY_ME_A_COFFEE_URL` in `.env.local`. The footer displays a theme-independent warm gold coffee button on all world pages only when a valid creator-shaped HTTPS link is configured; opens an external new tab with noopener/noreferrer. No guessed recipient, embedded widget, payment tracking or processing. The format check does not verify page ownership, existence or payout readiness. Provider payout setup and fees apply. Restart Vite after editing environment variables; production build must use those same public values. Keep donation/support voluntary and separate from access to features.
- Install `IdleVerse_Phase_06B_Step_01_Patch.zip` over 06.05a; run `npm install firebase`, configure `.env.local`, restart Vite on localhost:5180. Version 06B.01. Test guest browsing, Settings > Cloud accounts and the configured support link, verifying the recipient before publishing. Run `npm run check` (242 expected tests across 32 files assuming the prior 233 tests pass; 9 new tests). No PGDevHouse changes. Full runtime and live Firebase setup require local verification. Next: authentication service.
- References: https://firebase.google.com/docs/web/setup ; https://firebase.google.com/docs/auth/faq-and-troubleshooting ; https://help.buymeacoffee.com/en/articles/10184401-how-to-set-up-your-buy-me-a-coffee-page .

### Phase 06B · Step 02 — Authentication service

**Update date:** 2026-12-08 (original patch archive date).

- Owner reports ready to continue after Firebase console setup; prior 242-test result and donation URL setup are not yet independently confirmed. Keep existing environment configuration, support link, Spark plan and deny-all Firestore rules unchanged.
- `src/services/cloud/authService.js` adds explicit lazy Firebase Auth initialization against our named IdleVerse app; email/password registration and login, Google popup login with account chooser, logout, password reset, verification email and account refresh, sign-in state subscription and cleanup. `toAccount` returns a minimal immutable profile rather than the SDK user or credential object. Passwords are never trimmed or saved by IdleVerse. Friendly error mapping omits raw SDK details; unknown password-reset addresses have the same service outcome as known ones. Firebase handles credentials and auth persistence.
- Default auth persistence is browser-session only, with an explicit `remember: true` option for local persistence. Wait for Firebase's initial auth state before attempting sign-in; sign out before changing accounts. Registration requires six characters minimum and Firebase enforces configured password policy. Verification is explicit rather than bundled into registration. The next UI will serialize requests, display errors and expose the remember-me option. No authentication operations are initiated from the dashboard in this step, and no local activity data is transmitted. Real auth, account-specific local data isolation, cloud sync and Firestore permission changes are not yet wired into the UI. Do not deploy an unlocked Firestore database.
- Install `IdleVerse_Phase_06B_Step_02_Patch.zip` over 06B.01, restart Vite on localhost:5180, version 06B.02. No new dependencies, package overrides or environment changes. Run `npm run check` (254 expected tests across 33 files assuming 242 prior tests pass; 12 new mocked service tests). Independent Node checks against the injected SDK passed, and all four changed JS/JSX files parsed. Full Vitest/lint/build and live Firebase authentication remain unverified in this environment. Next: polished login/registration interface and real sign-in tests on the configured Firebase project.
- References: https://firebase.google.com/docs/auth/web/start ; https://firebase.google.com/docs/auth/web/google-signin ; https://firebase.google.com/docs/auth/web/auth-state-persistence ; https://firebase.google.com/docs/auth/web/manage-users .


### Phase 06B · Step 02a — Filter polish recovery

**Update date:** 2026-12-08 (original patch archive date).

- Owner reported 251 passing tests after 06B.02; targeted Vitest run confirmed AuthService has all 12 tests and WebsiteDirectory has only 11 of the expected 14. The installed directory test file is consistent with the pre-polish version.
- Restore the matching polished directory component, stylesheet and 14-test suite from 06.05a, plus the icon registry from 06B.01 (includes both filter and coffee icons). No app shell, authentication service, Firebase settings, environment files, rules, package files or stored data changed.
- Install IdleVerse_Phase_06B_Step_02a_Filter_Recovery.zip over 06B.02. Restart Vite on localhost:5180, confirm Advanced filters starts collapsed, then run npm run check (254 expected tests across 33 files). Version remains 06B.02. Full runtime verification pending. Next: 06B.03 account interface.

### Phase 06B · Step 03 — Account interface

**Update date:** 2026-12-08 (original patch archive date).

- Owner confirmed the filter recovery works. Preserve all recovered Rabbit Hole files and the existing donation configuration. A top-bar account button now opens a theme-aware accessible account dialog from any world. Email registration (password confirmation), login, Google popup, remember me, password reset, verification request/check, sign-out, password visibility, friendly error feedback and guest browsing are connected to the existing auth service.
- Configured installations initialize Firebase Auth asynchronously on app mount to restore sessions; unconfigured installations never initialize it. Auth listener unsubscribes on unmount. Connection failures can be retried and do not block the rest of the application. Passwords are cleared from the form on submit and mode changes; no credentials are stored by IdleVerse. Closing the dialog does not cancel an in-flight Firebase operation. Verification email is sent only on explicit request. Remember me defaults to off.
- Important: this is identity only, not cloud progress sync or private local account storage. All users of the same browser origin currently share its existing IdleVerse activity data, and signing out does not clear it. UI discloses this limitation. Do not use on a shared browser for private progress, or advertise cloud saves yet. Firestore remains deny-all; no database creation or rule changes in this patch. No real credentials or .env.local included.
- Test setup blanks the Firebase API key and donation URL for every test to avoid live requests from a configured developer environment. Individual tests can supply explicit test config. Ten new mocked account-interface tests cover guest behavior, login/logout, registration validation, password visibility, Google, reset, errors, verification, session restoration, and retry. Expected 264 tests across 34 files (254 baseline). Static JS/JSX and CSS parsing and patch verification performed; npm registry DNS is unavailable here, so full Vitest/lint/build and live Firebase sign-in must be verified locally.
- Install `IdleVerse_Phase_06B_Step_03_Patch.zip` over 06B.02a; no package or environment changes. Restart localhost:5180; version 06B.03. Test with your own disposable account and enabled Firebase providers; password reset/verification send real emails. Next: Firestore schema and owner-scoped rules, then account isolation and cloud synchronization. The Mystery Room remains next after Rabbit Hole phases 07–08.

### Phase 06B · Step 04 — Firestore schema and security rules

**Update date:** 2026-12-08 (original patch archive date).

- Owner confirmed live authentication works and all existing tests pass after correcting environment configuration. Keep `.env.local`, donation settings, polished directory and dependency files unchanged.
- `src/services/cloud/cloudState.js` defines an explicit, lazy cloud repository for eight named sections at `users/{uid}/state/{section}`. No UI calls it yet; guest/account browsing does not upload progress. Records contain schemaVersion, revision, server updatedAt and a JSON payload (max 200,000 UTF-8 bytes enforced by the client). JSON data must be a plain object, contain no binary data or unsupported values, and have bounded nesting. The server checks envelope types/fields and string length, not JSON semantics; future sync adapters must validate each section's domain schema. No public leaderboard, shared records or large artwork.
- Read from server; write using a Firestore transaction and explicit expected revision (0 means create), reject conflicts rather than overwrite. Explicit intended UID and verified email required; recheck active account around async operations. A write already committed before logout cannot be canceled. No offline upload queue or automatic synchronization in this step. Auth/account local storage remains shared until isolation; implement isolation before wiring sync, not after. No delete/list permission yet; account deletion must be addressed before public release.
- Candidate `firestore.rules` permits only verified owners to get/create/update recognized private state documents, enforces exact envelope fields, schema v1, increasing revision, server timestamps and a 200,000-character payload limit; denies all other access including list/delete. Create the default **Standard edition** Firestore database in **production mode** on Spark. Choose the database region carefully (e.g. US multi-region for a US audience). Keep production rules deny-all until the emulator suite passes and cloud sync is explicitly ready. Do not publish test-mode/open rules. This ZIP does not deploy anything.
- Optional local security test: `npm install -D @firebase/rules-unit-testing firebase-tools` (requires a compatible Java runtime for the Firestore emulator), then `npx firebase emulators:exec --config firebase.emulator.json --project demo-idleverse --only firestore "node scripts/check-firestore-rules.mjs"`. Demo project ID and loopback host ensure this never targets live account data. No production rule deployment from this command. If dependency/Java setup is problematic, keep production locked and defer emulator verification until the next step. Rules emulator must pass before candidate deployment. Official docs: https://firebase.google.com/docs/firestore/quickstart ; https://firebase.google.com/docs/firestore/security/test-rules-emulator .
- Install `IdleVerse_Phase_06B_Step_04_Patch.zip`, restart Vite on localhost:5180. Version 06B.04. Twelve new mocked client tests: expected 276 tests across 35 files. No new mandatory dependencies. No package or lockfile replacements. Live cloud access, rule enforcement and full app runtime tests require verification. Next: account isolation and explicit guest migration groundwork before automatic synchronization.


### 06B.05 — Account-specific local storage

**Update date:** 2026-12-08 (original patch archive date).

- Prerequisite: 06B.04 verified (276 passing tests). Install `IdleVerse_Phase_06B_Step_05_Patch.zip` and restart Vite; version marker 06B.05. No new dependencies or environment changes. Expected 286 tests across 36 files (six new namespace/backup tests and four application identity-switch tests).
- Guest mode retains the nine existing localStorage keys and the original `idleverse:local` IndexedDB database. Signed-in accounts use namespaces derived from the encoded Firebase project ID and UID; the IndexedDB database is separately named for each account. No automatic guest copying. Any data saved before this update remains guest data, even if the user was previously signed in.
- `StorageScope` supplies a fixed storage adapter, preference store and lazy database to the mounted application. The shell is keyed by identity; changing identity discards transient filters, dialogs and activity state, but keeps the account panel open. Preference writes and cleanup callbacks capture the original scope. While Firebase resolves authentication, a temporary in-memory scope avoids modifying saved data. Data management is unavailable during this transient scope.
- Scoped consumers: theme, motion, sidebar, dashboard layout, world favorites/recent history, scratchpad, optional statistics, activity filters, recommendations, likes, blocks, launches, website directory and backup/restore/reset. New activity engines should take their storage and database from `useStorageScope()` and construct repositories with `createStorageRepositories({ database: await scope.database() })`; do not call the unscoped guest repository singleton from account-bound code.
- Backups are still portable unencrypted files. Restoring deliberately replaces the current profile's data; it does not automatically merge profiles. Reset clears only the selected guest/account storage. Close other tabs during import/reset. Identity namespacing is application-level separation, not encryption or a security boundary against someone with browser developer tools or malicious same-origin code. Multiple tabs using the same profile may still overwrite changes. Authentication is live but cloud writes remain disabled, and production Firestore rules should remain locked.
- Manual checks: set distinct guest and account themes/favorites; block a website while signed in; save a scratchpad; sign out and check the guest settings and blocks; sign back in and check account data; refresh with Remember me; optionally switch to a second test account; reset only a disposable profile and verify the other profile is unchanged. Never clear browser storage to test isolation.
- Verification performed during patch preparation: standalone namespace and preference assertions, JS/JSX parsing and ZIP integrity. Full Vitest/React/Dexie, lint, and production build remain local verification tasks. Firestore emulator checks from 06B.04 are separate and not yet verified.
- Roadmap: 06B.06 explicit guest migration and cloud synchronization (only after account isolation and rules verification); 06B.07 profile/account management; 06B.08 security/checkpoint. Then website roulette and collections, followed by The Mystery Room (Phase 24).


### 06B.05a — Like button visual polish

**Update date:** 2026-12-08 (original patch archive date).

- Owner verified 06B.05 and reported the thumbs-up selected state was too subtle. Both Rabbit Hole directory and Universal Bored Button now use `VerseLikeButton`: a persistent Like/Liked label, outlined/filled thumb, a high-contrast green selected surface in all themes (deep green with white text in Starlight), and stable accessible toggle names and aria-pressed. No new animations; keyboard focus and reduced-motion behavior are preserved. Directory cards use a full-width launch row and separate feedback row to prevent cramped controls, including list view.
- No changes to recommendation weights, shared likes/blocks, account isolation, Firebase settings, data schema or dependencies. Install `IdleVerse_Phase_06B_Step_05a_Like_Polish.zip` over 06B.05; version remains 06B.05. Run `npm run check`: expected 288 tests across 36 files (two new toggle-label/state tests). Check like/unlike in both interfaces, reload and switch themes. Full React/lint/build verification remains local. Next: 06B.06 cloud synchronization and explicit guest migration after security rule verification.

### 06B.05b — Persistent liked-button color fix

**Update date:** 2026-12-08 (original patch archive date).

- Fixed a CSS cascade conflict: the generic non-Midnight secondary-button theme rule matched the liked control with equal specificity and could replace its green background after hover ended. `VerseLikeButton` now uses the bare button variant with dedicated styles for both states. The selected background and filled icon are identical during hover, focus and rest; Starlight retains its high-contrast dark green. Color is driven by saved `aria-pressed` state, not a timeout or transient click state.
- Applies to Rabbit Hole directory and Universal Bored Button. No storage, Firebase, recommendation or dependency changes. Existing regression tests now also check mouse leave, blur and independent styling. Expected 288 tests across 36 files, unchanged from 06B.05a. Chromium standalone CSS fixture reproduced the old conflict and verified click, hover, pointer exit, blur, filled icon and unlike for both contexts in all six themes. This is a browser style fixture, not a full React runtime test. Full `npm run check` remains local verification.
- Install `IdleVerse_Phase_06B_Step_05b_Persistent_Like_Fix.zip` over 06B.05a and restart Vite if needed; version remains 06B.05. Verify the green state remains after moving the pointer away, switching views and refreshing, and clears only on unlike (or block/reset). Next: cloud synchronization and explicit guest migration after security rule verification.

### Phase 06B.06 — Opt-in cloud profile synchronization and guest copy

**Update date:** 2026-12-08 (original patch archive date).

- Install over 06B.05b. The account dialog for verified users now offers Enable cloud sync, Check cloud now, Pause sync, version review and explicit guest copy. Guest browsing, sign-in, local account isolation, persistent Like button styling and donations are unchanged. No new application dependencies or environment variables. Version 06B.06.
- `profileSync.js` normalizes the nine existing local keys into one versioned `localProfile` JSON snapshot. This is an intentional initial atomic snapshot (200,000 UTF-8 bytes max), not an entire IndexedDB backup. Themes, dashboard, sidebar, motion, world favorites/recent visits, activity sessions/scratchpad, statistics, filters and feedback/history sync. Arbitrary IndexedDB records, binary artwork, future game/mystery saves and credentials do not sync. Four preference mirrors are updated when restoring; other local database tables are untouched. Sync metadata is account scoped, excluded from backups and cleared/paused on local restore or reset.
- Explicit opt-in per browser, verified owner only. A startup or manual check reads the server; visible online ticks check for local changes every 60 seconds and skip unchanged snapshots. New data is uploaded only against an unchanged known revision or a missing first record. Offline changes remain in local storage and can upload on a later successful check. There is no background service worker or guaranteed upload on closing a tab. A clean device or any remote change requires explicit review; cloud restores require Overview and reload the page. Conflicts are whole-profile choices, not per-field merges. Check cloud now before leaving a device; close other IdleVerse tabs when restoring/copying. No real-time cross-tab sync, and concurrent same-browser tabs are not supported. The UI identifies access-denied/network failures without raw SDK details. Data that could not be persisted locally is not guaranteed to sync.
- Guest copy is an explicit confirmed operation on Overview, copies only default-valued account fields, does not merge non-default histories or drafts, and never deletes guest data. Copying may subsequently upload only if the account has opted in. Guest browsing never uploads. Pause leaves the cloud record intact; account deletion and cloud deletion are not yet available, so use disposable data for this development step. Rules prohibit list/delete and unverified/other-user access. Local data is not encrypted.
- Run `npm run check` (301 expected tests in 37 files: 11 new profile service tests, 2 additional account interface tests). Before deploying the rules, use the local emulator: install a supported Java JDK (21 recommended), `npm install -D @firebase/rules-unit-testing` (compatible with installed Firebase SDK), then `npx firebase-tools emulators:exec --config firebase.emulator.json --project demo-idleverse --only firestore "node scripts/check-firestore-rules.mjs"`. The script has 26 rule assertions; it targets only 127.0.0.1:8080 and demo-idleverse. Do not proceed if any rule assertion fails. Publish the contents of `firestore.rules` in the project's Firestore Rules tab only after the suite passes; never use open/test rules. Keep the default Standard Firestore database on Spark. No rules or production data were deployed by this patch. Test with disposable verified account, two separate browser profiles, and explicit sync opt-in in each. Run local app tests and production build before publishing. Live Firebase and emulator enforcement remain unverified by the patch author.
- Next: user profile/account management, account/cloud deletion and security checkpoint, then Rabbit Hole roulette and collections, followed by The Mystery Room (Phase 24).

### Phase 06B.07 — Private explorer profiles and account management

**Update date:** 2026-12-08 (original patch archive date).
- The signed-in Account panel now contains a theme-aware private profile, editable Firebase Auth display name, linked sign-in method labels, real browser-local statistics and direct access to the existing scoped data management dialog. No public profile, unique username reservation, remote photo loading or new Firestore records are introduced. Names are validated (2–40 Unicode code points, trimmed, normalized; control/format characters rejected), rendered as React text, and changed only on the expected signed-in UID. Password accounts can explicitly request a Firebase reset email for their own account; federated-only accounts use their provider. Existing sync controls remain visible. No dependency, env or Firestore rules changes.
- Metrics are saved local counts, not lifetime cross-device totals or proof of completed activities. Recent launch count is bounded by the 50-entry history. Tracking remains optional. Local export/reset is scoped and pauses sync before replacing local progress. No destructive cloud/account deletion is added here: current rules prohibit deletion, and deleting an Auth identity before its data would orphan records. Implement and verify a complete deletion workflow before public launch. No public usernames, profiles, messages or presence are available yet.
- Roadmap: retain Phase 24 Mystery Room immediately after phases 07–08. Future Nexus expansion (35–44): public profiles and unique usernames; friends/requests; community hub; discussion boards; private messaging; notifications; shared challenges; moderation; reputation; social testing. Build moderation, privacy, reporting, anti-spam and age-appropriate protections before public social access. These are planned only.
- Install changed-files ZIP; run `npm run check`. Verify display name edit, account switching, password reset confirmation, actual metrics, local data management, cloud controls and guest browsing. Version 06B.07. Existing environment and security rules unchanged. Full application runtime and live Auth operations require local verification.
- Expected test total: 311 in 38 files (4 new auth service, 4 new account UI, 2 new metric tests). Standalone Node profile checks passed; 126 JS/JSX and 20 CSS files parsed. Local `npm run check`, real Firebase profile edits and reset emails remain to be verified.


### Phase 06B.08 — Security and release-readiness checkpoint

**Update date:** 2026-12-08 (original patch archive date).
- Refreshing verified email status now forces a fresh Firebase ID token and rejects a changed account both after reload and after token refresh. Tokens remain inside the SDK; no token is added to account DTOs. Cloud record decoding rejects unexpected fields and over-limit raw UTF-8 payloads before JSON parsing. Rules and allowed sections are unchanged.
- Five new automated tests (3 Auth, 2 cloud state); expected 316 tests across 38 files if 06B.07 has all 311 tests. The separate local Firestore rules script now has 34 assertions, including bidirectional isolation and denied nested/public writes. Run the emulator with demo-idleverse only. No production rules are deployed by this patch. Version 06B.08; no new mandatory dependencies or environment changes.
- Install over 06B.07, run `npm run check`, then `npx firebase-tools emulators:exec --config firebase.emulator.json --project demo-idleverse --only firestore "node scripts/check-firestore-rules.mjs"` (install compatible rules testing library and Java 21 if needed). Verify real email verification, two distinct test accounts, two browser profiles for same-account sync, guest isolation, conflict review, pause and offline recovery. Do not test with irreplaceable data. Close other tabs before a restore. Publish only the tested rules; verify the production console matches the local file.
- This is a development checkpoint, not public-launch approval. Account deletion remains a release blocker: implement a verified workflow to remove cloud records, Auth identity and scoped local records, or establish a secure operator-managed deletion process with clear user-facing contact instructions before public launch. Also complete privacy/retention disclosures, hosting authorized-domain review, and abuse controls before public release. No public profiles or social access. No claim of emulator or live Firebase execution by patch author.
- Next development: Phase 07 website roulette, Phase 08 website favorites/collections, Phase 24 Mystery Room, then remaining phases and future Nexus 35–44. Account-deletion and public-launch readiness remain tracked separately.

### Phase 07.01 — Dedicated website roulette and shared visit history

**Update date:** 2026-12-08 (original patch archive date).
- Start Phase 07 after the 06B.08 application test checkpoint. Firestore emulator and live account verification remain separate release requirements, along with account deletion and privacy disclosures.
- The Rabbit Hole has a compact Browse directory / Website roulette switch. The directory remains the default. Roulette uses the 50 existing canonical external activity IDs, the shared Smart/Random engine, existing account-scoped recommendation data, and the persistent green Like button. It never selects internal activities or blocked sites. Changing category clears the current result, does not record a suggestion, and does not affect the universal activity filters. The mode is shared with the Universal Bored Button. No new storage keys, rules, dependencies, or cloud schema changes are introduced.
- Suggestions are recorded only after an explicit draw (including a replacement after blocking); launches are recorded on explicit link clicks before opening a new tab, not verified visits. Both histories reuse the existing 50-entry records already included in backup and optional cloud sync. The last five website entries of each are shown in the roulette history panel. Category selection and current result are view-local; switching tools remounts their local filters, but saved feedback and history remain shared. Simultaneous tab writes remain unsupported. The existing opt-in cloud sync behavior is unchanged.
- Empty and one-item pools are handled without loops. Restore a blocked website through directory advanced filters. Existing website titles, IDs, URLs and catalog review metadata unchanged. Version 07.01.
- Install changed-files ZIP over 06B.08 and run `npm run check`. Expected 324 tests in 39 files (8 new). Full application tests, lint/build and live cloud checks require local verification. Next: Phase 07.02 scoring refinements, 07.03 recency settings, 07.04 tiny-pool behavior, 07.05 reproducible draws and checkpoint; then Phase 08 collections and Phase 24 Mystery Room.

### Phase 07.02 — Website Smart scoring refinements

**Update date:** 2026-12-08 (original patch archive date).
- Website roulette extends the existing Smart selection weights with a soft repeat-frequency penalty (last 12 shared suggestions, extra occurrences only), a five-website-launch cooldown (0.40 to 0.88 weight, then no penalty), and a hostname variety factor (last three known external suggestions; leading www. ignored for comparison). These are bounded-history heuristics, not time-based tracking or lifetime analytics. No external requests are needed. The universal activity roulette retains its previous scoring; Random mode remains uniform among eligible alternatives. Likes, favorite affinity, category filters, permanent exclusions and immediate-repeat prevention retain their existing meaning. Every eligible alternative retains a nonzero Smart weight; small pools can still repeat. No new persistence fields, schema, rules or dependencies.
- UI copy explains the updated Smart scoring. Version 07.02. Install over 07.01 and run `npm run check`; expected 333 tests across 40 files (nine new scoring tests). Verify Smart and Random modes, filtered draws and persistent feedback in Rabbit Hole. Next: configurable recency prioritization. Phase 24 Mystery Room remains after 07–08; public launch security and deletion remain separate requirements.

### Phase 07.03 — Configurable website Smart preferences

**Update date:** 2026-12-08 (original patch archive date).
- Expand Smart preferences inside Rabbit Hole website roulette to choose recency Off, Balanced (default), or Strong; separately toggle the liked-site boost and category/hostname variety. Off removes suggestion novelty, repeat frequency and launch cooldown multipliers; Strong squares these multipliers, increasing relative preference for older/unseen sites. Variety remains an independent control; the existing shared favorite-world preference still applies. Random ignores all weighting; exclusions and immediate-repeat protection remain unconditional when alternatives exist. Restoring Smart defaults never clears likes, exclusions or history. Settings changes do not automatically draw a website.
- Website-only settings are stored as an optional validated `websitePreferences` object in the existing account-scoped activity recommendation record. Defaults are omitted to preserve old record shapes and avoid unnecessary cloud conflicts. Invalid optional local settings normalize independently without erasing valid exclusions. Backups and opt-in profile sync accept validated custom settings; older application versions may drop the new optional property when saving, so update all devices before syncing. No new storage keys, Firestore rules or dependencies. Shared mode and favorite-world preference are unchanged; universal activity scoring is unchanged.
- Install changed-files ZIP over 07.02. Version 07.03. Run `npm run check`; expected 342 tests across 40 files (4 scoring, 2 persistence, 2 UI, 1 cloud profile). Verify preferences persist, are inactive in Random, and restore defaults preserves feedback. 1,200 seeded draws across all 12 combinations passed standalone Node checks; 131 JS/JSX/MJS and 21 CSS files parsed. Full application suite and live cloud sync still need local verification. Next: tiny-pool and fallback behavior, then algorithm checkpoint; Phase 08 collections and Phase 24 Mystery Room follow. Public-launch security and account deletion remain separate requirements.

### Phase 07.04 — Small selection pools and explicit recovery

**Update date:** 2026-12-08 (original patch archive date).
- Category options now show the number of eligible websites. Empty, one-site and two-site pools have specific guidance; the two-site pool alternates in either mode, and the single-site result cannot be rerolled until another eligible website is available. An empty external catalog is distinguished from a fully excluded pool. The strict pool helper computes eligible external destinations, category counts and category-scoped exclusions. Blocking the current result recomputes the pool from the new exclusions before any replacement draw. No automatic category widening, exclusion expiry, fallback to internal activities, or scoring changes.
- Use all categories is an explicit action when a small category has alternatives elsewhere; it clears the displayed result without drawing or recording history. Restore excluded websites lists the blocked external sites in the selected category (all categories lists all known blocked external sites). Restore one named site at a time, explicitly returning it to both roulette engines. Restoration preserves other exclusions, likes, history, category and current eligible result; it does not restore an old Like or draw automatically. Unknown and internal exclusions remain untouched. Account scope, backup and cloud sync use the existing recommendation record; no schema, dependency, or Firebase changes.
- Install `IdleVerse_Phase_07_Step_04_Patch.zip` over 07.03. Version 07.04. Run `npm run check`: expected 351 tests across 40 files (4 pool/algorithm tests and 5 UI tests). Verify zero/one/two-site guidance, category widening, individual restoration, unchanged history and guest/account isolation. Standalone Node verification passed 284 pool/recovery assertions and 1,400 attempted draws (including intentionally empty pools); 134 JS/JSX/MJS and 21 CSS files parsed. Full React tests, lint/build and live Firebase checks remain local. Next: 07.05 recommendation algorithm testing, then completion checkpoint, Phase 08 collections and Phase 24 Mystery Room. Public launch security and deletion remain separate requirements.


### Phase 07.05 — Recommendation algorithm regression testing

**Updated:** 2026-12-08 14:24:25 UTC

- Owner confirmed 351 tests passed for 07.04 and all nine manual checklist items were completed.
- Added eight deterministic regression tests covering strict category/exclusion eligibility across all 12 Smart preference combinations and both modes; empty pools; singleton and two-site pools; invalid random values; exact uniform Random intervals and 2:1 Like weighting; reproducible seeded sequences with frozen inputs; and finite positive weights under repeated history. No selection or persistence behavior changed.
- All eight new test bodies passed independently using Node test runner with only the runner import substituted. The full Vitest/React suite, lint and production build still require the owner’s local dependencies. Expected 359 tests across 41 files.
- Retrospectively dated all 54 previous releases using original patch archive metadata. New entries use UTC timestamps; exact historical time zones and installation times are not known.
- Install `IdleVerse_Phase_07_Step_05_Patch.zip` over 07.04; version 07.05. Run `npm run check`. No new dependencies, package changes, schema changes or Firebase changes. Next: Phase 07 completion checkpoint, then Phase 08 collections and Phase 24 Mystery Room. Public-launch security and account deletion remain separate requirements.


### Phase 07.CP — Website roulette completion checkpoint

**Updated:** 2026-12-08 14:37:51 UTC

- Owner reported the 07.05 tests pass. Added three regression tests for shared directory/roulette identity and exclusions after history clearing, isolated storage round-trip with 50-entry bounded histories, and identical category eligibility after explicit individual restoration. All 11 tests in the recommendation regression file passed via Node's test runner with only the runner import substituted; full `npm run check` still requires local verification. Expected 362 tests across 41 files.
- Dashboard marker is 07.CP; sidebar and page footer now identify Phase 07 rather than the older Phase 06B. No changes to scoring, application dependencies, Firebase rules, or persistence schemas.
- [Checkpoint documentation](docs/phase-07-checkpoint.md) records acceptance criteria, smoke checks, known limitations and optional release tag. Install `IdleVerse_Phase_07_Checkpoint.zip` over 07.05. After local checks pass, commit and push; next IV-08-01 website favorites, followed by custom collections, history, import/export, feedback and blocked items, and checkpoint. Phase 24 Mystery Room follows Phase 08.
- Random mode is the uniform alternative (except immediate-repeat protection); Smart recency Off disables recency only, retaining independently enabled weighting. Recency is history-order based, not wall-clock based. No live external destination, Firebase emulator, or formal public-release security audit is asserted here. Public launch and account deletion remain separate requirements.


### Phase 07.CP.a — Account dialog test readiness

**Updated:** 2026-12-08 14:41:56 UTC

- Owner reported the password visibility test failed in `openAccount` at the accessible dialog lookup, before its password assertions. The same failure reproduced in the isolated local test. The helper now waits for the named accessible open dialog and its visible ready-state email field and enabled sign-in button together. Account initialization replaces the scoped shell; the prior label-only wait could finish before the new native dialog was accessible. This is a targeted test synchronization fix, not a confirmed runtime defect or a change to password behavior.
- Added a regression test that holds the mocked authentication observer in the loading state, opens the dialog, resolves the guest session and checks that one accessible open sign-in dialog remains. Existing password visibility and clearing assertions are unchanged. Signed-in account helpers also await their named accessible dialog.
- Install `IdleVerse_Phase_07_Checkpoint_Account_Test_Fix.zip` over 07.CP. Dashboard marker stays 07.CP because no application source changed. Run `npx vitest run tests/AccountInterface.test.jsx -t "supports password visibility|keeps the sign-in dialog open"`, then `npm run check`. Expected 363 tests in 41 files (21 in AccountInterface). Source syntax and archive integrity checked; full runtime verification requires local dependencies. If the accessible dialog still fails to open, investigate the actual modal lifecycle instead of weakening assertions. No package, storage, Firebase or application source changes.


### Phase 08.01 — Website favorites

**Updated:** 2026-12-08 14:46:32 UTC

- Owner reported all tests passed after 07.CP.a (363 expected). Phase 07 application checkpoint verified; Firebase emulator/live testing and public launch requirements remain separate.
- Added a gold star Save/Saved toggle in the website directory and dedicated website roulette, and a Website favorites tab in The Rabbit Hole. Saved sites reuse searchable directory cards and filters. Favorites are separate from recommendation Likes and world favorites; they do not affect selection weights. Blocked saved sites remain in the library, marked blocked, with removal and explicit restore controls but no launch link. Restoring does not remove the saved status. The library lists known catalog sites only; unknown saved IDs are preserved in storage for future catalog recovery. No custom URLs or custom collections yet.
- Optional `websiteFavoriteIds` in the existing account-scoped recommendation record stores up to 500 unique validated IDs, omits an empty array, and preserves old record defaults. Invalid optional favorite data does not wipe valid blocks in local normalization; backup and cloud validation reject malformed favorites. No new keys, database migration, dependencies or rules. Existing backup and opt-in snapshot sync support the field. Update every device before synchronizing: old versions can discard new optional fields. Simultaneous-tab edits remain unsupported. No change to scoring or history.
- Added five persistence/scoring/backup tests and three UI tests. 30 standalone assertions passed, and JS/JSX/MJS and CSS syntax and ZIP integrity checked. Full Vitest, React, lint, build and live cloud verification remain local. Expected 371 tests across 43 files. Install `IdleVerse_Phase_08_Step_01_Patch.zip` over 07.CP.a. Dashboard marker 08.01. Next: custom collections (IV-08-02), then history, import/export, feedback management and checkpoint; Phase 24 Mystery Room follows.


### Phase 08.02 — Custom website collections

**Updated:** 2026-12-08 14:53:56 UTC

- Owner reported all 08.01 automated tests passed (371 expected); manual checks were intentionally postponed. Retain the Phase 08.01 manual checklist for the Phase 08 checkpoint. Do not mark manual checks complete until actually performed.
- Added a Collections tab in The Rabbit Hole with a responsive collection list, create/rename forms, explicit delete confirmation and catalog website picker. A website may belong to multiple collections; removing or deleting a collection does not modify favorites, Likes, blocks or other collections. Blocked sites remain listed without launch links. Known unblocked catalog sites open in new tabs and record launch clicks. Unknown saved IDs are shown as unavailable and can be removed. No arbitrary URLs or public sharing; adding sites is done inside the Collections tab for now.
- Account-specific optional `websiteCollections` in the existing recommendation record: up to 20 collections, 100 site IDs per collection, 60-character names, unique IDs and case-insensitive normalized names, with a 40,000-character serialized collection budget. Empty arrays are omitted. Strict backup/cloud validation and local normalization preserve unrelated valid records; the existing 200,000-byte whole-profile cloud limit still applies. Update every device before sync because older builds can discard optional fields. No new dependencies, storage keys, database migrations or Firebase rules.
- Six data/persistence tests passed independently with Node test runner and equivalent strict assertions. Three new React tests cover creation, renaming, membership, deletion confirmation, blocked links and account isolation; full Vitest/lint/build and live sync remain local. Expected 380 tests across 45 files. Install `IdleVerse_Phase_08_Step_02_Patch.zip` over 08.01. Dashboard marker 08.02. Next: IV-08-03 detailed history, import/export, feedback management and checkpoint, then Phase 24 Mystery Room.
