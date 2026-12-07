# Phase 30 — PWA and offline functionality

## IV-30-01 | Add manifest and icons

Objective: Configure standalone install metadata and relative asset paths.
Implementation: Follow the design document and keep all application code JavaScript/JSX. Add or update tests and documentation relevant to this task.
Acceptance: Demonstrate the described behavior, including relevant error/empty states; lint and applicable tests pass.
Dependency: Phase 29 checkpoint.

## IV-30-02 | Implement service worker

Objective: Cache app shell and selected local content; exclude sensitive responses.
Implementation: Follow the design document and keep all application code JavaScript/JSX. Add or update tests and documentation relevant to this task.
Acceptance: Demonstrate the described behavior, including relevant error/empty states; lint and applicable tests pass.
Dependency: IV-30-01.

## IV-30-03 | Build offline status

Objective: Make external destinations unavailable gracefully and show saved content.
Implementation: Follow the design document and keep all application code JavaScript/JSX. Add or update tests and documentation relevant to this task.
Acceptance: Demonstrate the described behavior, including relevant error/empty states; lint and applicable tests pass.
Dependency: IV-30-02.

## IV-30-04 | Implement update flow

Objective: Notify before reload and preserve active activity state.
Implementation: Follow the design document and keep all application code JavaScript/JSX. Add or update tests and documentation relevant to this task.
Acceptance: Demonstrate the described behavior, including relevant error/empty states; lint and applicable tests pass.
Dependency: IV-30-03.

## IV-30-05 | Test install and cache scope

Objective: Verify standalone and future /idleverse scope, deep links and offline reload.
Implementation: Follow the design document and keep all application code JavaScript/JSX. Add or update tests and documentation relevant to this task.
Acceptance: Demonstrate the described behavior, including relevant error/empty states; lint and applicable tests pass.
Dependency: IV-30-04.

## IV-30-CP | Phase 30 completion checkpoint

Objective: Validate the phase as a working increment.
Acceptance: Demonstrate add manifest and icons; implement service worker; build offline status; implement update flow; test install and cache scope. Verify relevant automated tests, lint, build, and manual smoke checks. Record defects and known limitations; fix blockers before advancing. Commit the tested changes and tag or record the commit.
Dependency: All five cards in this phase.
