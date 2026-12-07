# Phase 27 — Statistics and personalization

## IV-27-01 | Define activity events

Objective: Record internal active duration separately from external launches.
Implementation: Follow the design document and keep all application code JavaScript/JSX. Add or update tests and documentation relevant to this task.
Acceptance: Demonstrate the described behavior, including relevant error/empty states; lint and applicable tests pass.
Dependency: Phase 26 checkpoint.

## IV-27-02 | Build dashboard charts

Objective: Show activity mix, recent sessions and trends with accessible summaries.
Implementation: Follow the design document and keep all application code JavaScript/JSX. Add or update tests and documentation relevant to this task.
Acceptance: Demonstrate the described behavior, including relevant error/empty states; lint and applicable tests pass.
Dependency: IV-27-01.

## IV-27-03 | Improve preferences

Objective: Tune weights from explicit feedback and expose reset controls.
Implementation: Follow the design document and keep all application code JavaScript/JSX. Add or update tests and documentation relevant to this task.
Acceptance: Demonstrate the described behavior, including relevant error/empty states; lint and applicable tests pass.
Dependency: IV-27-02.

## IV-27-04 | Implement privacy controls

Objective: Allow history deletion and export; avoid third-party telemetry by default.
Implementation: Follow the design document and keep all application code JavaScript/JSX. Add or update tests and documentation relevant to this task.
Acceptance: Demonstrate the described behavior, including relevant error/empty states; lint and applicable tests pass.
Dependency: IV-27-03.

## IV-27-05 | Test aggregation

Objective: Handle timezone, duplicate events and zero-data cases.
Implementation: Follow the design document and keep all application code JavaScript/JSX. Add or update tests and documentation relevant to this task.
Acceptance: Demonstrate the described behavior, including relevant error/empty states; lint and applicable tests pass.
Dependency: IV-27-04.

## IV-27-CP | Phase 27 completion checkpoint

Objective: Validate the phase as a working increment.
Acceptance: Demonstrate define activity events; build dashboard charts; improve preferences; implement privacy controls; test aggregation. Verify relevant automated tests, lint, build, and manual smoke checks. Record defects and known limitations; fix blockers before advancing. Commit the tested changes and tag or record the commit.
Dependency: All five cards in this phase.
