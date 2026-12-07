# Phase 10 — Native arcade engine

## IV-10-01 | Define game adapter

Objective: Specify start, pause, resume, reset, save, score and dispose methods.
Implementation: Follow the design document and keep all application code JavaScript/JSX. Add or update tests and documentation relevant to this task.
Acceptance: Demonstrate the described behavior, including relevant error/empty states; lint and applicable tests pass.
Dependency: Phase 09 checkpoint.

## IV-10-02 | Build shared game shell

Objective: Add controls, instructions, accessibility and exit confirmation.
Implementation: Follow the design document and keep all application code JavaScript/JSX. Add or update tests and documentation relevant to this task.
Acceptance: Demonstrate the described behavior, including relevant error/empty states; lint and applicable tests pass.
Dependency: IV-10-01.

## IV-10-03 | Implement input adapter

Objective: Normalize keyboard, pointer and touch controls.
Implementation: Follow the design document and keep all application code JavaScript/JSX. Add or update tests and documentation relevant to this task.
Acceptance: Demonstrate the described behavior, including relevant error/empty states; lint and applicable tests pass.
Dependency: IV-10-02.

## IV-10-04 | Build score storage

Objective: Version per-game records and separate local from verified scores.
Implementation: Follow the design document and keep all application code JavaScript/JSX. Add or update tests and documentation relevant to this task.
Acceptance: Demonstrate the described behavior, including relevant error/empty states; lint and applicable tests pass.
Dependency: IV-10-03.

## IV-10-05 | Test lifecycle

Objective: Ensure timers, audio and canvas loops stop when leaving.
Implementation: Follow the design document and keep all application code JavaScript/JSX. Add or update tests and documentation relevant to this task.
Acceptance: Demonstrate the described behavior, including relevant error/empty states; lint and applicable tests pass.
Dependency: IV-10-04.

## IV-10-CP | Phase 10 completion checkpoint

Objective: Validate the phase as a working increment.
Acceptance: Demonstrate define game adapter; build shared game shell; implement input adapter; build score storage; test lifecycle. Verify relevant automated tests, lint, build, and manual smoke checks. Record defects and known limitations; fix blockers before advancing. Commit the tested changes and tag or record the commit.
Dependency: All five cards in this phase.
