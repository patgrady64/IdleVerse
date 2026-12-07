# IdleVerse integration boundary — Phase 02, Step 2

## Entry points

- `src/main.jsx`: standalone React root and standalone global body CSS. Never import from the host.
- `src/App.jsx`: standalone wrapper, owns a React Router v7 BrowserRouter and renders `<IdleVerseApp />`.
- `src/app/IdleVerseApp.jsx`: reusable React feature root. Consumes the parent router; no router or React DOM mount is created inside it.
- `embedded` defaults to `false`. Set `embedded` when the host already supplies a main landmark; this renders a named section instead. Each instance gets a unique heading ID through React `useId`.

## Future host mounting

PGDevHouse uses React 19, Vite and React Router DOM in the supplied website snapshot. Keep both projects independent until Phase 33. The example below is illustrative, not a change to the host today. Assuming IdleVerse source has been placed under `frontend/src/idleverse/` and the host owns a router and main landmark:

```jsx
import IdleVerseApp from './idleverse/app/IdleVerseApp.jsx';

// Inside the host's existing Routes:
<Route path="/idleverse/*" element={<IdleVerseApp embedded basePath="/idleverse" />} />
```

If the host route has no main landmark, omit `embedded`. The standalone entry provides the browser router. In the host, supply `basePath="/idleverse"` in the host router’s pathname coordinates (do not include any BrowserRouter basename twice). All feature links are derived from that base and the manifest. Do not create a second BrowserRouter inside the reusable feature. The host must install compatible React and React Router versions, and serve the SPA entry for nested IdleVerse URLs on direct requests.

## Isolation rules

- IdleVerse CSS selectors are scoped to `.iv-root`; standalone body CSS remains imported only by `main.jsx`. Future Tailwind/reset styles must not leak into the host; host CSS can still affect descendants, so test the merged site in Phase 33.
- Prefer bundled asset imports and resolve public assets through a configurable base when needed. Do not assume the app lives at `/`.
- Prefix future localStorage keys with `idleverse:` and use a dedicated IndexedDB database named `idleverse`. Storage is shared per origin; prefixes prevent accidental key collisions, not a security boundary.
- Keep host secrets and `.env` files out of this project. No authentication, server or sync is required for the scaffold.
- Share compatible React and router versions in the final host; do not copy `node_modules`, lockfiles or standalone HTML into the host.

## Verification

`npm test` covers standalone landmark, embedded landmark and unique headings, plus the two original launch smoke tests. `npm run lint` and `npm run build` verify the standalone source. Full PGDevHouse integration, nested routes, deployed assets and host CSS remain Phase 33 work.

## Phase 02, Step 1 — Route manifest

`src/app/routeManifest.js` defines the index route with an empty relative path and ten world paths derived from the existing catalog. `getRouteById` and `getRouteByPath` return a manifest entry or null. Path lookup accepts relative paths with optional trailing slashes; it does not parse browser URLs, query strings or host prefixes. The router will handle those. At Step 1, no browser router was installed. Step 2 adds it; all world routes now render dedicated landing pages, while the activity engines themselves remain planned.


## Phase 02, Step 2 — Route adapter

- `getRouteHref(id, basePath)` builds a URL inside the router's mount path. `getRouteForLocation(pathname, basePath)` removes the exact mount prefix and returns the manifest entry, or null. The functions deliberately accept router pathnames rather than complete URLs; React Router separates search and hash.
- Sidebar and cards use `Link`, while random selection and Help reset use `useNavigate`. Location drives the current world, so direct links and Back/Forward stay synchronized. The existing shell and settings do not remount between worlds.
- In the host use `<Route path="/idleverse/*" element={<IdleVerseApp embedded basePath="/idleverse" />} />`. No host files have been modified; verify actual server routing, CSS, and dependency compatibility in Phase 33. Tests use MemoryRouter to exercise nested prefix behavior, not a live host deployment.
