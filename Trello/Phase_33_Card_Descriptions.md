# Phase 33 — PGDevHouse integration

## IV-33-01 | Create integration branch

Objective: Back up host; compare dependency versions and existing routes.
Implementation: Follow the design document and keep all application code JavaScript/JSX. Add or update tests and documentation relevant to this task.
Acceptance: Demonstrate the described behavior, including relevant error/empty states; lint and applicable tests pass.
Dependency: Phase 32 checkpoint.

## IV-33-02 | Mount feature routes

Objective: Add /idleverse/* under existing createBrowserRouter; avoid nested router provider.
Implementation: Follow the design document and keep all application code JavaScript/JSX. Add or update tests and documentation relevant to this task.
Acceptance: Demonstrate the described behavior, including relevant error/empty states; lint and applicable tests pass.
Dependency: IV-33-01.

## IV-33-03 | Scope styles and assets

Objective: Use IdleVerse root namespace, imported URLs and prefixed storage; prevent host CSS bleed.
Implementation: Follow the design document and keep all application code JavaScript/JSX. Add or update tests and documentation relevant to this task.
Acceptance: Demonstrate the described behavior, including relevant error/empty states; lint and applicable tests pass.
Dependency: IV-33-02.

## IV-33-04 | Integrate navigation and auth optionally

Objective: Add portfolio entry; preserve admin and independent guest behavior.
Implementation: Follow the design document and keep all application code JavaScript/JSX. Add or update tests and documentation relevant to this task.
Acceptance: Demonstrate the described behavior, including relevant error/empty states; lint and applicable tests pass.
Dependency: IV-33-03.

## IV-33-05 | Run host regression tests

Objective: Verify /, /admin, deep links, assets, storage migration and service worker scope.
Implementation: Follow the design document and keep all application code JavaScript/JSX. Add or update tests and documentation relevant to this task.
Acceptance: Demonstrate the described behavior, including relevant error/empty states; lint and applicable tests pass.
Dependency: IV-33-04.

## IV-33-CP | Phase 33 completion checkpoint

Objective: Validate the phase as a working increment.
Acceptance: Demonstrate create integration branch; mount feature routes; scope styles and assets; integrate navigation and auth optionally; run host regression tests. Verify relevant automated tests, lint, build, and manual smoke checks. Record defects and known limitations; fix blockers before advancing. Commit the tested changes and tag or record the commit.
Dependency: All five cards in this phase.
