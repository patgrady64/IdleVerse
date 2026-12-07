# Phase 09 — External game directory

## IV-09-01 | Define external game records

Objective: Track provider, URL, genre, input type and embed permission.
Implementation: Follow the design document and keep all application code JavaScript/JSX. Add or update tests and documentation relevant to this task.
Acceptance: Demonstrate the described behavior, including relevant error/empty states; lint and applicable tests pass.
Dependency: Phase 08 checkpoint.

## IV-09-02 | Curate initial games

Objective: Review 25 playable browser-game destinations and identify provider restrictions.
Implementation: Follow the design document and keep all application code JavaScript/JSX. Add or update tests and documentation relevant to this task.
Acceptance: Demonstrate the described behavior, including relevant error/empty states; lint and applicable tests pass.
Dependency: IV-09-01.

## IV-09-03 | Build game discovery UI

Objective: Provide filters, favorites and random game launch.
Implementation: Follow the design document and keep all application code JavaScript/JSX. Add or update tests and documentation relevant to this task.
Acceptance: Demonstrate the described behavior, including relevant error/empty states; lint and applicable tests pass.
Dependency: IV-09-02.

## IV-09-04 | Implement safe embed wrapper

Objective: Only use explicitly authorized origins and minimum permissions; fallback to new tab.
Implementation: Follow the design document and keep all application code JavaScript/JSX. Add or update tests and documentation relevant to this task.
Acceptance: Demonstrate the described behavior, including relevant error/empty states; lint and applicable tests pass.
Dependency: IV-09-03.

## IV-09-05 | Handle external limitations

Objective: Show clear attribution, failure states and no fabricated gameplay time.
Implementation: Follow the design document and keep all application code JavaScript/JSX. Add or update tests and documentation relevant to this task.
Acceptance: Demonstrate the described behavior, including relevant error/empty states; lint and applicable tests pass.
Dependency: IV-09-04.

## IV-09-CP | Phase 09 completion checkpoint

Objective: Validate the phase as a working increment.
Acceptance: Demonstrate define external game records; curate initial games; build game discovery ui; implement safe embed wrapper; handle external limitations. Verify relevant automated tests, lint, build, and manual smoke checks. Record defects and known limitations; fix blockers before advancing. Commit the tested changes and tag or record the commit.
Dependency: All five cards in this phase.
