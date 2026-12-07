# Phase 15 — Coloring engine

## IV-15-01 | Define trusted SVG format

Objective: Require stable region IDs, closed shapes and safe path data.
Implementation: Follow the design document and keep all application code JavaScript/JSX. Add or update tests and documentation relevant to this task.
Acceptance: Demonstrate the described behavior, including relevant error/empty states; lint and applicable tests pass.
Dependency: Phase 14 checkpoint.

## IV-15-02 | Implement tap-to-fill

Objective: Apply palette colors by region and support keyboard selection.
Implementation: Follow the design document and keep all application code JavaScript/JSX. Add or update tests and documentation relevant to this task.
Acceptance: Demonstrate the described behavior, including relevant error/empty states; lint and applicable tests pass.
Dependency: IV-15-01.

## IV-15-03 | Build editing tools

Objective: Add undo/redo, eyedropper, custom palettes, zoom and pan.
Implementation: Follow the design document and keep all application code JavaScript/JSX. Add or update tests and documentation relevant to this task.
Acceptance: Demonstrate the described behavior, including relevant error/empty states; lint and applicable tests pass.
Dependency: IV-15-02.

## IV-15-04 | Implement local artwork saves

Objective: Persist region fills and template version; handle migrations.
Implementation: Follow the design document and keep all application code JavaScript/JSX. Add or update tests and documentation relevant to this task.
Acceptance: Demonstrate the described behavior, including relevant error/empty states; lint and applicable tests pass.
Dependency: IV-15-03.

## IV-15-05 | Implement export

Objective: Render trusted SVG to PNG and test transparent/background options.
Implementation: Follow the design document and keep all application code JavaScript/JSX. Add or update tests and documentation relevant to this task.
Acceptance: Demonstrate the described behavior, including relevant error/empty states; lint and applicable tests pass.
Dependency: IV-15-04.

## IV-15-CP | Phase 15 completion checkpoint

Objective: Validate the phase as a working increment.
Acceptance: Demonstrate define trusted svg format; implement tap-to-fill; build editing tools; implement local artwork saves; implement export. Verify relevant automated tests, lint, build, and manual smoke checks. Record defects and known limitations; fix blockers before advancing. Commit the tested changes and tag or record the commit.
Dependency: All five cards in this phase.
