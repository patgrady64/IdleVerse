# IdleVerse visual foundation — Phase 01

Original cosmic identity: midnight navy, violet, teal and starlight. The SVG logo, favicon and hero planet are original vector artwork authored for IdleVerse; no remote art or font request is required. Icons are small reusable SVG components.

- Root tokens and all feature selectors are scoped to `.iv-root`; hero artwork is a Vite-managed relative asset, not a root-relative public URL.
- Dashboard layout uses container queries for desktop/tablet/mobile, with a collapsible navigation menu on smaller containers. Buttons have visible keyboard focus and honor reduced-motion preferences.
- `worlds.js` is the shared metadata catalog for ten planned activity areas. The category controls and preview panel are real React state. The Bored Button chooses a world from the current filter; it is not the final activity recommendation engine.
- No external game is loaded or embedded. No activity progress is stored. No game engine is implemented. No accounts or cloud services are necessary.
- This is a visual foundation / prototype, not a final routed dashboard. Replace preview interactions with feature navigation as those features are implemented. Phase 01 continues with formal UI tokens and theme accessibility verification.

## Step 2 — Motion and reusable primitives

`motion.css` adds narrowly scoped styles; use the `iv-` keyframe namespace and avoid global resets. `CosmicAtmosphere` contains decorative stable-position stars and particles, with no pointer events or accessibility semantics. Animation uses opacity and transform rather than a JavaScript frame loop. `useCosmicMotion` saves a single namespaced preference, and system reduced-motion overrides it in CSS. `VerseButton` wraps a native button; `VerseLoading` is a status component intended for actual loading operations. Do not introduce artificial delays. Full route transitions and broader theme controls remain future work.
