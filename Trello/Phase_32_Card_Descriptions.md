# Phase 32 — Performance and security testing

## IV-32-01 | Profile bundles and runtime

Objective: Lazy-load expensive games and set measurable performance budgets.
Implementation: Follow the design document and keep all application code JavaScript/JSX. Add or update tests and documentation relevant to this task.
Acceptance: Demonstrate the described behavior, including relevant error/empty states; lint and applicable tests pass.
Dependency: Phase 31 checkpoint.

## IV-32-02 | Test storage and workers

Objective: Stress large artwork, cancellation, quota and migration paths.
Implementation: Follow the design document and keep all application code JavaScript/JSX. Add or update tests and documentation relevant to this task.
Acceptance: Demonstrate the described behavior, including relevant error/empty states; lint and applicable tests pass.
Dependency: IV-32-01.

## IV-32-03 | Audit security

Objective: Check URL handling, SVG sanitization, CSP, dependencies and external embeds.
Implementation: Follow the design document and keep all application code JavaScript/JSX. Add or update tests and documentation relevant to this task.
Acceptance: Demonstrate the described behavior, including relevant error/empty states; lint and applicable tests pass.
Dependency: IV-32-02.

## IV-32-04 | Run end-to-end tests

Objective: Cover Bored Button, puzzles, art, saves, guest and optional accounts.
Implementation: Follow the design document and keep all application code JavaScript/JSX. Add or update tests and documentation relevant to this task.
Acceptance: Demonstrate the described behavior, including relevant error/empty states; lint and applicable tests pass.
Dependency: IV-32-03.

## IV-32-05 | Prepare release candidate

Objective: Fix critical bugs and document known limitations and rollback criteria.
Implementation: Follow the design document and keep all application code JavaScript/JSX. Add or update tests and documentation relevant to this task.
Acceptance: Demonstrate the described behavior, including relevant error/empty states; lint and applicable tests pass.
Dependency: IV-32-04.

## IV-32-CP | Phase 32 completion checkpoint

Objective: Validate the phase as a working increment.
Acceptance: Demonstrate profile bundles and runtime; test storage and workers; audit security; run end-to-end tests; prepare release candidate. Verify relevant automated tests, lint, build, and manual smoke checks. Record defects and known limitations; fix blockers before advancing. Commit the tested changes and tag or record the commit.
Dependency: All five cards in this phase.
