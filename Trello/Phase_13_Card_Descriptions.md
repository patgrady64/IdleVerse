# Phase 13 — Sudoku engine

## IV-13-01 | Build solver

Objective: Implement deterministic backtracking and solution counting capped at two.
Implementation: Follow the design document and keep all application code JavaScript/JSX. Add or update tests and documentation relevant to this task.
Acceptance: Demonstrate the described behavior, including relevant error/empty states; lint and applicable tests pass.
Dependency: Phase 12 checkpoint.

## IV-13-02 | Build generator

Objective: Remove clues while enforcing uniqueness; estimate difficulty separately.
Implementation: Follow the design document and keep all application code JavaScript/JSX. Add or update tests and documentation relevant to this task.
Acceptance: Demonstrate the described behavior, including relevant error/empty states; lint and applicable tests pass.
Dependency: IV-13-01.

## IV-13-03 | Build board UI

Objective: Support notes, keyboard, touch, hints, undo and errors policy.
Implementation: Follow the design document and keep all application code JavaScript/JSX. Add or update tests and documentation relevant to this task.
Acceptance: Demonstrate the described behavior, including relevant error/empty states; lint and applicable tests pass.
Dependency: IV-13-02.

## IV-13-04 | Move generation off main thread

Objective: Use worker with cancellation, bounded retries and fallback boards.
Implementation: Follow the design document and keep all application code JavaScript/JSX. Add or update tests and documentation relevant to this task.
Acceptance: Demonstrate the described behavior, including relevant error/empty states; lint and applicable tests pass.
Dependency: IV-13-03.

## IV-13-05 | Add correctness tests

Objective: Verify legal solutions, uniqueness, persistence and difficulty labels.
Implementation: Follow the design document and keep all application code JavaScript/JSX. Add or update tests and documentation relevant to this task.
Acceptance: Demonstrate the described behavior, including relevant error/empty states; lint and applicable tests pass.
Dependency: IV-13-04.

## IV-13-CP | Phase 13 completion checkpoint

Objective: Validate the phase as a working increment.
Acceptance: Demonstrate build solver; build generator; build board ui; move generation off main thread; add correctness tests. Verify relevant automated tests, lint, build, and manual smoke checks. Record defects and known limitations; fix blockers before advancing. Commit the tested changes and tag or record the commit.
Dependency: All five cards in this phase.
