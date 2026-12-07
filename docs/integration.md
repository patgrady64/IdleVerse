# Integration boundary — initial contract

- `src/main.jsx`: standalone browser mount only; not imported by PGDevHouse.
- `src/App.jsx`: standalone wrapper.
- `src/app/IdleVerseApp.jsx`: reusable feature root, later mounted by the host under `/idleverse/*`.
- Feature CSS is scoped to `.iv-root`. Global standalone styles are imported only by `main.jsx`.
- When routing is introduced, the standalone entry will own its router and the reusable feature will use relative child routes. The host will supply its own router; never nest BrowserRouters.
- Prefer imported assets or a configurable public asset base; do not hardcode root-relative asset URLs in reusable components.
- Future storage names should be prefixed `idleverse:` (IndexedDB database `idleverse`). No host secrets or .env files are copied.
- Use JavaScript/JSX only. This is a starting contract, not an already-tested host integration.
