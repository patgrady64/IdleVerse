# IdleVerse
A universe of possibilities. A PGDevHouse creation.

## Current status — Phase 01, Step 2 — cosmic motion (visibility fix)

- Phase 00: Owner confirmed the scaffold, Git setup and five integration tests. Final CI status was not independently verified.
- Phase 01, Step 1: Original cosmic branding, matching favicon, responsive dashboard preview and ten world cards supplied.
- The category filters, world preview, navigation preview and random-world button are functional. Activity engines, general progress persistence and real feature routes are not yet implemented.
- Phase 01, Step 2: The owner confirmed the new dashboard renders. Subtle motion, a persistent motion preference, reusable controls and a future loading component are now supplied.
- Step 2a: Owner confirmed the dashboard and other motion effects look good, but stars were hard to see. Increased star visibility and clarified layer ordering. Local visual confirmation pending.
- Next: Verify the starfield, then refine typography, design tokens and the reusable UI library.

## Getting started
React and JavaScript/JSX, Vite. No TypeScript, no backend or accounts.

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
Every project update must include an updated `README.md` describing changes, setup or migration instructions where applicable, testing status and the next development step. Keep IdleVerse independent from PGDevHouse until the planned integration phase.

## Change history
- Phase 00, Step 1: Initial React/Vite scaffold, placeholder feature directories and integration notes.
- Phase 00, Step 2: Added or restored root Git ignore rules and documented repository setup. No application code changes.
- Phase 00, Step 3: Added Vitest configuration, React Testing Library setup and two launch-screen smoke tests; documented npm scripts and local verification. No UI changes.

- Step 3 compatibility fix: Pinned Vitest 4.1.12 and Jest DOM 6.9.1; original smoke tests passed locally.
- Phase 00, Step 4: Added embedded root option, unique accessible heading IDs, three integration smoke tests and documented the host contract. No new dependencies or intended visual changes.

- Phase 00, Step 5: Added GitHub Actions continuous integration and documented the combined npm check script; no new dependencies or UI changes.

- Phase 01, Step 1: Original logo, favicon and SVG space artwork; scoped responsive dashboard CSS; world metadata, local preview interactions and four new tests. No new dependencies.

## Phase 01 visual foundation

Apply the changed-files ZIP to the existing project root, replacing matching files. Keep your current package.json, package-lock.json and installed dependencies. No install step is needed for this patch. Run `npm run check` (nine expected tests) and `npm run dev`. Check the desktop and narrow/mobile layouts, filters, random preview button and navigation. See `docs/design-system.md` for the design contract.

The original artwork is local SVG. The site remains standalone and keeps its embedded root contract. The Bored Button currently previews worlds, not real activities; game/puzzle/coloring engines, routing and persistence are future steps. Browser runtime and automated checks must be verified locally if the packaging environment cannot install dependencies.

## Phase 01, Step 2 — Cosmic motion

Apply this changed-files patch over the working Step 1 dashboard. No new dependencies, no package.json or lockfile changes. Use `npm run dev` and `npm run check`. Expect 13 tests across two test files.

- 24 deterministic decorative stars, three drifting particles, slow hero artwork drift and a subtle nebula pulse. CSS-only animations; no JavaScript frame loop or remote assets.
- Enhanced hover effects and a short entrance transition for world previews. No actual routed page transitions yet.
- The topbar Motion button toggles decorative animation and stores the preference in localStorage (`idleverse:preferences:motion:v1`). System reduced-motion settings always override enabled animations; unavailable storage falls back to in-memory state.
- `VerseButton` preserves native button semantics. `VerseLoading` provides an accessible status and CSS orbit indicator for future real asynchronous activity loads; it is not displayed as an artificial delay.
- Manual checks: toggle Motion Off and On, refresh to confirm the setting, open and close previews, filter worlds, try the Bored Button, resize the window, and verify macOS Reduce Motion disables animations even when the preference is On.
- Packaging verification: JavaScript/JSX syntax, CSS parsing and archive integrity; runtime tests/build still require local dependencies. Existing PGDevHouse files are untouched.

Next: extend the design token and reusable UI system without changing the approved dashboard aesthetic.

## Phase 01, Step 2a — Starfield visibility fix

- Replaced 24 tiny stars with 32 larger stars (2–4 px), including eight brighter cross-shaped highlights. Shortened independent twinkle cycles to approximately 2.4–4.8 seconds with stronger opacity and scale variation.
- Moved decorative effects above the planet artwork and below text and interactive controls; narrowed the fade mask. Mobile effects remain slightly muted.
- Existing motion preference and reduced-motion support are unchanged. Motion Off or system Reduce Motion leaves a static starfield.
- Extract the changed-files patch over Step 2. No dependencies or package changes. Run `npm run dev` and `npm run check` (13 tests expected). Check the right side of the hero for several seconds with Motion On, then toggle Off to verify the stars remain static.
- Updated the existing star count test to check both total and bright stars. React runtime tests/build still require the local project.

Next: Typography, design tokens and reusable UI components.


## Phase 01, Step 3 — Shared design system

- Preserves the approved dashboard, original art, world filters, and Step 2a starfield. No new dependencies or package changes.
- Extracted scoped color, typography, spacing, focus and radius tokens into `src/styles/tokens.css`; the dashboard now consumes these without changing the existing sizes or palette. Uses the existing local/system font stack, no remote font downloads.
- Expanded `VerseButton` with opt-in primary, secondary and ghost styles, native disabled state and arbitrary accessibility attributes. Bare is the default, preserving the existing hero and motion controls. Shared variants are available for future activities.
- Extracted `VerseWorldCard` and `VerseSectionHeading` and wired them into the dashboard. No new game functionality or routes in this step.
- Install by extracting the changed-files archive into the existing project root. Run `npm run check` (18 tests expected across three files), then `npm run dev`. Verify world cards, filters, random preview, close control, motion toggle and mobile menu; use Tab and Enter to check keyboard navigation. Review the dashboard at narrow and desktop widths.
- Packaging checks: JS/JSX parsing and archive integrity; full runtime checks require the installed local dependencies. Existing PGDevHouse files are unchanged.

Next: accessible dialogs, notifications and tooltips, followed by theme customization.
