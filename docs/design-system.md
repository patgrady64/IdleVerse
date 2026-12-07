# IdleVerse visual foundation — Phase 01

Original cosmic identity: midnight navy, violet, teal and starlight. The SVG logo, favicon and hero planet are original vector artwork authored for IdleVerse; no remote art or font request is required. Icons are small reusable SVG components.

- Root tokens and all feature selectors are scoped to `.iv-root`; hero artwork is a Vite-managed relative asset, not a root-relative public URL.
- Dashboard layout uses container queries for desktop/tablet/mobile, with a collapsible navigation menu on smaller containers. Buttons have visible keyboard focus and honor reduced-motion preferences.
- `worlds.js` is the shared metadata catalog for ten planned activity areas. The category controls and preview panel are real React state. The Bored Button chooses a world from the current filter; it is not the final activity recommendation engine.
- No external game is loaded or embedded. No activity progress is stored. No game engine is implemented. No accounts or cloud services are necessary.
- This is a visual foundation / prototype, not a final routed dashboard. Replace preview interactions with feature navigation as those features are implemented. Phase 01 continues with formal UI tokens and theme accessibility verification.

## Step 2 — Motion and reusable primitives

`motion.css` adds narrowly scoped styles; use the `iv-` keyframe namespace and avoid global resets. `CosmicAtmosphere` contains decorative stable-position stars and particles, with no pointer events or accessibility semantics. Animation uses opacity and transform rather than a JavaScript frame loop. `useCosmicMotion` saves a single namespaced preference, and system reduced-motion overrides it in CSS. `VerseButton` wraps a native button; `VerseLoading` is a status component intended for actual loading operations. Do not introduce artificial delays. Full route transitions and broader theme controls remain future work.

## Step 2a — Starfield visibility

32 stable stars, eight cross highlights, stronger opacity and transform animation. The atmosphere is layered at z-index 0 over artwork at -1, with hero content at 1. Its fade is confined to the left edge of the decorative area. Maintain pointer-event transparency, scope and existing motion accessibility rules.


## Step 3 — Shared tokens and components

`tokens.css` defines root-local design variables; import it before the feature CSS. `components.css` contains opt-in button variants. All styles remain under `.iv-root`. The current typography uses the local Inter/system stack; no font download is required. Keep the existing responsive type sizes and world-specific accents. Prefer existing tokens for future controls rather than adding arbitrary colors or spacing.

`VerseButton` supports native button props, `className`, and `variant` (`bare`, `primary`, `secondary`, `ghost`). Bare retains feature-specific styling; shared variants use a 44px minimum height. Icon-only buttons require an accessible label. `VerseWorldCard` receives world metadata, number, orbitAngle and onSelect(world). `VerseSectionHeading` renders an h2, optional eyebrow and aside metadata; id is optional and must be unique when supplied. Keep decorative motion in the unchanged Step 2a stylesheet. Dialogs and notifications are implemented in Step 4.

## Step 4 — Shared overlays

Import `overlays.css` within the reusable application. `VerseDialog` mounts only when requested; supply a title, description, `onClose`, optional body, and actions. Put `data-iv-initial-focus` on the initial safe action. Native `showModal()` provides modality and Escape; closing restores prior focus. Test keyboard containment and focus restoration in a real browser, since the jsdom fallback only opens a non-modal dialog for tests. Never use a modal for routine notifications. `VerseTooltip` wraps one focusable element and associates a noninteractive description through `aria-describedby`; Escape hides the visible tooltip. `VerseToast` keeps an always-mounted polite status region and exposes a dismiss action; do not use it as the only record of an important event. `VerseInfoPanel` groups explanatory content without unnecessary ARIA landmarks. All styles are local to `.iv-root` and overlay entrance animations respect the existing motion preference.

The Help dialog and reset-view confirmation exercise these components. Reset changes only current dashboard navigation/filter state, not user preferences or saved progress.


## Appearance themes (Step 5)

`src/data/themes.js` defines theme IDs, names and swatches. `useVerseTheme.js` validates and persists the selection. `themes.css` scopes palette overrides to `.iv-root[data-iv-theme]`; Midnight retains the original dashboard styles. Shared settings use `VerseDialog` and native radio controls. Keep future feature colors derived from `--iv-bg`, `--iv-surface`, `--iv-text`, `--iv-muted`, `--iv-accent`, `--iv-focus`, `--iv-line`, and the button gradient. Starlight intentionally keeps a dark hero. Test new components under every theme, including keyboard focus, reduced motion and text contrast.

## Phase 01 checkpoint

The owner confirmed all 29 tests pass and all nine appearance checks are complete. The visual foundation is accepted; future features must preserve theme and motion support. Formal accessibility auditing and independent CI verification remain outstanding.
