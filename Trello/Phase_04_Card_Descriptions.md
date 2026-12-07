# Phase 04 — Local storage and settings

## IV-04-01 | Define versioned Dexie schema

Objective: Create settings, activities, favorites, sessions, saves, art and XP ledger tables.
Implementation: Follow the design document and keep all application code JavaScript/JSX. Add or update tests and documentation relevant to this task.
Acceptance: Demonstrate the described behavior, including relevant error/empty states; lint and applicable tests pass.
Dependency: Phase 03 checkpoint.

## IV-04-02 | Build repositories

Objective: Hide IndexedDB behind async service interfaces.
Implementation: Follow the design document and keep all application code JavaScript/JSX. Add or update tests and documentation relevant to this task.
Acceptance: Demonstrate the described behavior, including relevant error/empty states; lint and applicable tests pass.
Dependency: IV-04-01.

## IV-04-03 | Persist settings

Objective: Store preferences, filters and theme without account.
Implementation: Follow the design document and keep all application code JavaScript/JSX. Add or update tests and documentation relevant to this task.
Acceptance: Demonstrate the described behavior, including relevant error/empty states; lint and applicable tests pass.
Dependency: IV-04-02.

## IV-04-04 | Add migration and fallback

Objective: Test upgrade, unavailable storage and quota errors.
Implementation: Follow the design document and keep all application code JavaScript/JSX. Add or update tests and documentation relevant to this task.
Acceptance: Demonstrate the described behavior, including relevant error/empty states; lint and applicable tests pass.
Dependency: IV-04-03.

## IV-04-05 | Implement backup and reset

Objective: Export/import validated versioned JSON; confirm destructive resets.
Implementation: Follow the design document and keep all application code JavaScript/JSX. Add or update tests and documentation relevant to this task.
Acceptance: Demonstrate the described behavior, including relevant error/empty states; lint and applicable tests pass.
Dependency: IV-04-04.

## IV-04-CP | Phase 04 completion checkpoint

Objective: Validate the phase as a working increment.
Acceptance: Demonstrate define versioned dexie schema; build repositories; persist settings; add migration and fallback; implement backup and reset. Verify relevant automated tests, lint, build, and manual smoke checks. Record defects and known limitations; fix blockers before advancing. Commit the tested changes and tag or record the commit.
Dependency: All five cards in this phase.
