# Phase 00 — Project initialization and Git

## IV-00-01 | Initialize Vite React JS scaffold

Objective: Create standalone npm project, ESLint scripts and lockfile.
Implementation: Follow the design document and keep all application code JavaScript/JSX. Add or update tests and documentation relevant to this task.
Acceptance: Demonstrate the described behavior, including relevant error/empty states; lint and applicable tests pass.
Dependency: None.

## IV-00-02 | Create independent repository

Objective: Add README, ignore rules, initial commit and branch strategy; never copy host .env.
Implementation: Follow the design document and keep all application code JavaScript/JSX. Add or update tests and documentation relevant to this task.
Acceptance: Demonstrate the described behavior, including relevant error/empty states; lint and applicable tests pass.
Dependency: IV-00-01.

## IV-00-03 | Establish test harness

Objective: Configure Vitest and React Testing Library with a smoke test.
Implementation: Follow the design document and keep all application code JavaScript/JSX. Add or update tests and documentation relevant to this task.
Acceptance: Demonstrate the described behavior, including relevant error/empty states; lint and applicable tests pass.
Dependency: IV-00-02.

## IV-00-04 | Define integration boundary

Objective: Separate standalone root from reusable IdleVerseApp and document host contract.
Implementation: Follow the design document and keep all application code JavaScript/JSX. Add or update tests and documentation relevant to this task.
Acceptance: Demonstrate the described behavior, including relevant error/empty states; lint and applicable tests pass.
Dependency: IV-00-03.

## IV-00-05 | Set up development checks

Objective: Run lint, tests and production build in CI.
Implementation: Follow the design document and keep all application code JavaScript/JSX. Add or update tests and documentation relevant to this task.
Acceptance: Demonstrate the described behavior, including relevant error/empty states; lint and applicable tests pass.
Dependency: IV-00-04.

## IV-00-CP | Phase 00 completion checkpoint

Objective: Validate the phase as a working increment.
Acceptance: Demonstrate initialize vite react js scaffold; create independent repository; establish test harness; define integration boundary; set up development checks. Verify relevant automated tests, lint, build, and manual smoke checks. Record defects and known limitations; fix blockers before advancing. Commit the tested changes and tag or record the commit.
Dependency: All five cards in this phase.
