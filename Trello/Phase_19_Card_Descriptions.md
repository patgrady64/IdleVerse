# Phase 19 — RPG progression and character classes

## IV-19-01 | Define XP curve

Objective: Choose bounded rewards and transparent level thresholds.
Implementation: Follow the design document and keep all application code JavaScript/JSX. Add or update tests and documentation relevant to this task.
Acceptance: Demonstrate the described behavior, including relevant error/empty states; lint and applicable tests pass.
Dependency: Phase 18 checkpoint.

## IV-19-02 | Implement event ledger

Objective: Award XP once per eligible completion with idempotent event IDs.
Implementation: Follow the design document and keep all application code JavaScript/JSX. Add or update tests and documentation relevant to this task.
Acceptance: Demonstrate the described behavior, including relevant error/empty states; lint and applicable tests pass.
Dependency: IV-19-01.

## IV-19-03 | Build class rules

Objective: Derive optional titles from activity history; label stats as game mechanics.
Implementation: Follow the design document and keep all application code JavaScript/JSX. Add or update tests and documentation relevant to this task.
Acceptance: Demonstrate the described behavior, including relevant error/empty states; lint and applicable tests pass.
Dependency: IV-19-02.

## IV-19-04 | Build profile and inventory

Objective: Show levels, gold, earned cosmetics and spending rules.
Implementation: Follow the design document and keep all application code JavaScript/JSX. Add or update tests and documentation relevant to this task.
Acceptance: Demonstrate the described behavior, including relevant error/empty states; lint and applicable tests pass.
Dependency: IV-19-03.

## IV-19-05 | Add progression controls

Objective: Allow opt-out, reset and disable streaks without affecting activity access.
Implementation: Follow the design document and keep all application code JavaScript/JSX. Add or update tests and documentation relevant to this task.
Acceptance: Demonstrate the described behavior, including relevant error/empty states; lint and applicable tests pass.
Dependency: IV-19-04.

## IV-19-CP | Phase 19 completion checkpoint

Objective: Validate the phase as a working increment.
Acceptance: Demonstrate define xp curve; implement event ledger; build class rules; build profile and inventory; add progression controls. Verify relevant automated tests, lint, build, and manual smoke checks. Record defects and known limitations; fix blockers before advancing. Commit the tested changes and tag or record the commit.
Dependency: All five cards in this phase.
