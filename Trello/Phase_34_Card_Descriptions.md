# Phase 34 — Production deployment

## IV-34-01 | Prepare hosting configuration

Objective: Configure SPA fallback, HTTPS, cache headers and environment variables.
Implementation: Follow the design document and keep all application code JavaScript/JSX. Add or update tests and documentation relevant to this task.
Acceptance: Demonstrate the described behavior, including relevant error/empty states; lint and applicable tests pass.
Dependency: Phase 33 checkpoint.

## IV-34-02 | Deploy staging

Objective: Run production build and smoke tests using target path.
Implementation: Follow the design document and keep all application code JavaScript/JSX. Add or update tests and documentation relevant to this task.
Acceptance: Demonstrate the described behavior, including relevant error/empty states; lint and applicable tests pass.
Dependency: IV-34-01.

## IV-34-03 | Publish release

Objective: Deploy verified build with version tag, release notes and rollback artifact.
Implementation: Follow the design document and keep all application code JavaScript/JSX. Add or update tests and documentation relevant to this task.
Acceptance: Demonstrate the described behavior, including relevant error/empty states; lint and applicable tests pass.
Dependency: IV-34-02.

## IV-34-04 | Establish maintenance process

Objective: Review links, rights, dependency advisories and backup/restore regularly.
Implementation: Follow the design document and keep all application code JavaScript/JSX. Add or update tests and documentation relevant to this task.
Acceptance: Demonstrate the described behavior, including relevant error/empty states; lint and applicable tests pass.
Dependency: IV-34-03.

## IV-34-05 | Validate production

Objective: Confirm core flows, mobile, offline and host routes; record acceptance results.
Implementation: Follow the design document and keep all application code JavaScript/JSX. Add or update tests and documentation relevant to this task.
Acceptance: Demonstrate the described behavior, including relevant error/empty states; lint and applicable tests pass.
Dependency: IV-34-04.

## IV-34-CP | Phase 34 completion checkpoint

Objective: Validate the phase as a working increment.
Acceptance: Demonstrate prepare hosting configuration; deploy staging; publish release; establish maintenance process; validate production. Verify relevant automated tests, lint, build, and manual smoke checks. Record defects and known limitations; fix blockers before advancing. Commit the tested changes and tag or record the commit.
Dependency: All five cards in this phase.
