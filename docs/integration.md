# IdleVerse integration boundary — Phase 00, Step 4

## Entry points

- `src/main.jsx`: standalone React root and standalone global body CSS. Never import from the host.
- `src/App.jsx`: standalone wrapper, renders `<IdleVerseApp embedded={false} />`.
- `src/app/IdleVerseApp.jsx`: reusable React feature root. No router or React DOM mount is created inside it.
- `embedded` defaults to `false`. Set `embedded` when the host already supplies a main landmark; this renders a named section instead. Each instance gets a unique heading ID through React `useId`.

## Future host mounting

PGDevHouse uses React 19, Vite and React Router DOM in the supplied website snapshot. Keep both projects independent until Phase 33. The example below is illustrative, not a change to the host today. Assuming IdleVerse source has been placed under `frontend/src/idleverse/` and the host owns a router and main landmark:

```jsx
import IdleVerseApp from './idleverse/app/IdleVerseApp.jsx';

// Inside the host's existing Routes:
<Route path="/idleverse/*" element={<IdleVerseApp embedded />} />
```

If the host route has no main landmark, omit `embedded`. When routing is implemented, the standalone entry will provide the browser router, and feature child routes/links will be relative to the mounting route. Do not create a second BrowserRouter inside the reusable feature. The current launch screen does not use routing; the route contract will be tested when navigation is implemented.

## Isolation rules

- IdleVerse CSS selectors are scoped to `.iv-root`; standalone body CSS remains imported only by `main.jsx`. Future Tailwind/reset styles must not leak into the host; host CSS can still affect descendants, so test the merged site in Phase 33.
- Prefer bundled asset imports and resolve public assets through a configurable base when needed. Do not assume the app lives at `/`.
- Prefix future localStorage keys with `idleverse:` and use a dedicated IndexedDB database named `idleverse`. Storage is shared per origin; prefixes prevent accidental key collisions, not a security boundary.
- Keep host secrets and `.env` files out of this project. No authentication, server or sync is required for the scaffold.
- Share compatible React and router versions in the final host; do not copy `node_modules`, lockfiles or standalone HTML into the host.

## Verification

`npm test` covers standalone landmark, embedded landmark and unique headings, plus the two original launch smoke tests. `npm run lint` and `npm run build` verify the standalone source. Full PGDevHouse integration, nested routes, deployed assets and host CSS remain Phase 33 work.

## Phase 02, Step 1 — Route manifest

`src/app/routeManifest.js` defines the index route with an empty relative path and ten world paths derived from the existing catalog. `getRouteById` and `getRouteByPath` return a manifest entry or null. Path lookup accepts relative paths with optional trailing slashes; it does not parse browser URLs, query strings or host prefixes. The router will handle those. No browser router is installed by this patch. The future standalone wrapper owns the router at `/`, while the host can mount the same feature under `/idleverse/*`. Do not create a nested browser router inside `IdleVerseApp`. All world routes are marked planned until implemented.
