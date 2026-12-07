# Phase 07 — Website roulette and recommendations

## IV-07-01 | Implement global visit history

Objective: Use canonical website IDs shared across categories and modes.
Implementation: Follow the design document and keep all application code JavaScript/JSX. Add or update tests and documentation relevant to this task.
Acceptance: Demonstrate the described behavior, including relevant error/empty states; lint and applicable tests pass.
Dependency: Phase 06 checkpoint.

## IV-07-02 | Implement scoring

Objective: Combine interest, recency and novelty with tunable weights.
Implementation: Follow the design document and keep all application code JavaScript/JSX. Add or update tests and documentation relevant to this task.
Acceptance: Demonstrate the described behavior, including relevant error/empty states; lint and applicable tests pass.
Dependency: IV-07-01.

## IV-07-03 | Add recency toggle

Objective: Make off mode uniform over eligible items and retain optional no-repeat behavior.
Implementation: Follow the design document and keep all application code JavaScript/JSX. Add or update tests and documentation relevant to this task.
Acceptance: Demonstrate the described behavior, including relevant error/empty states; lint and applicable tests pass.
Dependency: IV-07-02.

## IV-07-04 | Handle tiny pools

Objective: Return helpful empty state and handle one-item pools without loops.
Implementation: Follow the design document and keep all application code JavaScript/JSX. Add or update tests and documentation relevant to this task.
Acceptance: Demonstrate the described behavior, including relevant error/empty states; lint and applicable tests pass.
Dependency: IV-07-03.

## IV-07-05 | Test reproducible draws

Objective: Inject RNG and clock; test eligibility, recency and history behavior.
Implementation: Follow the design document and keep all application code JavaScript/JSX. Add or update tests and documentation relevant to this task.
Acceptance: Demonstrate the described behavior, including relevant error/empty states; lint and applicable tests pass.
Dependency: IV-07-04.

## IV-07-CP | Phase 07 completion checkpoint

Objective: Validate the phase as a working increment.
Acceptance: Demonstrate implement global visit history; implement scoring; add recency toggle; handle tiny pools; test reproducible draws. Verify relevant automated tests, lint, build, and manual smoke checks. Record defects and known limitations; fix blockers before advancing. Commit the tested changes and tag or record the commit.
Dependency: All five cards in this phase.
