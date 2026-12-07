# IdleVerse
A universe of possibilities. A PGDevHouse creation.

## Current status — Phase 00, Step 5

- Step 1: Standalone scaffold runs locally (confirmed by the project owner).
- Step 2: Git and GitHub setup completed by the project owner; dependencies excluded from tracking.
- Step 3: Vitest and React Testing Library smoke tests passed locally (confirmed by the project owner).
- Step 4: Reusable standalone/embedded root and all five tests passed locally (confirmed by the project owner).
- Step 5: Combined development check and GitHub Actions workflow supplied; local and CI checks pending verification.
- Next: Phase 00 completion checkpoint.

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

The initial npm install creates package-lock.json; keep it in version control. No dependencies or lockfile are bundled because installation could not be performed in the packaging environment. Phase 00 adds Git, the test harness and development checks. The `.gitkeep` files are placeholders so the future folder layout can be tracked in Git. No activity features are implemented yet. The launch screen is covered by smoke tests.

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

`vitest.config.js` reuses the Vite React configuration and enables jsdom for component tests. `tests/setup.js` adds DOM assertions and cleans up rendered components. `tests/IdleVerseApp.test.jsx` checks the accessible heading, tagline and foundation status. Five tests are now expected: two launch-screen tests and three integration-boundary tests. All five tests passed on the owner’s Mac after Step 4. This is not full browser or feature coverage. Jest DOM 6.9.1 is pinned to avoid the reported peer conflict between Jest DOM 8 and Vitest 4.

## Development checks (Phase 00, Step 5)

Extract the patch into the existing project root, including the hidden `.github` directory. Add the combined check script without replacing your existing package.json or changing dependency versions:

```sh
npm pkg set 'scripts.check=npm run lint && npm test && npm run build'
npm run check
```

The check stops if any command fails. Commit package.json, package-lock.json (if changed), the workflow and this README after local verification. Keep the lockfile tracked; CI uses `npm ci` to reproduce the installed dependency versions. Do not use force or legacy peer dependency overrides.

`.github/workflows/ci.yml` runs on pushes and pull requests targeting main, and can be launched manually from the Actions tab. It uses a GitHub-hosted Ubuntu runner, Node.js 24, npm cache and read-only repository permissions. It installs locked dependencies and executes `npm run check`. No deployment, secrets or external backend are needed. The workflow is limited to ten minutes per run. GitHub-hosted CI usage may count toward the account's included minutes; inspect usage settings if necessary.

After pushing, open the repository's Actions tab and inspect the IdleVerse CI run. A green check confirms lint, tests and production build succeeded on the runner. The workflow file and archive have been structurally checked, but the application checks and GitHub-hosted execution have not been run in the packaging environment. The next task is the Phase 00 checkpoint after verification.

## Future integration
The reusable entry is `src/app/IdleVerseApp.jsx`. Only `src/main.jsx` creates a React root and imports the standalone body style. The default root uses a main landmark; `<IdleVerseApp embedded />` uses a named section for a host with its own main. React generates unique heading IDs. No new dependencies or visual changes are required for Step 4. See `docs/integration.md` for routing, CSS, storage and asset conventions. Keep this project separate from the existing PGDevHouse repository until integration phase 33.

To apply Step 4, extract the changed-files ZIP into the existing project root, replacing matching files. Run `npm test`, `npm run lint`, and `npm run build`; open the dev server and verify the launch screen remains unchanged. Commit after local verification.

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
