# IdleVerse
A universe of possibilities. A PGDevHouse creation.

## Phase 00 — Step 1: standalone scaffold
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

The initial npm install creates package-lock.json; keep it in version control. No dependencies or lockfile are bundled because installation could not be performed in the packaging environment. The later Phase 00 steps add Git, the test harness and CI. The `.gitkeep` files are placeholders so the future folder layout can be tracked in Git. No features are implemented yet.

## Future integration
The reusable entry is `src/app/IdleVerseApp.jsx`. Only `src/main.jsx` creates a React root and imports the standalone body style. See `docs/integration.md`. Keep this project separate from the existing PGDevHouse repository until integration phase 33.

### Phase 00 — Git Configuration
- Added .gitignore.
- Excluded dependencies, build output, caches, and local configuration from version control.
