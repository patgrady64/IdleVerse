# Phase 29 — Content management and administration

## IV-29-01 | Build catalog editor

Objective: Create validated draft/edit/publish workflow for content records.
Implementation: Follow the design document and keep all application code JavaScript/JSX. Add or update tests and documentation relevant to this task.
Acceptance: Demonstrate the described behavior, including relevant error/empty states; lint and applicable tests pass.
Dependency: Phase 28 checkpoint.

## IV-29-02 | Add import pipeline

Objective: Validate JSON packs, schema versions, size and URL restrictions.
Implementation: Follow the design document and keep all application code JavaScript/JSX. Add or update tests and documentation relevant to this task.
Acceptance: Demonstrate the described behavior, including relevant error/empty states; lint and applicable tests pass.
Dependency: IV-29-01.

## IV-29-03 | Create link-review tooling

Objective: Check links manually or via allowlisted server checks with SSRF defenses.
Implementation: Follow the design document and keep all application code JavaScript/JSX. Add or update tests and documentation relevant to this task.
Acceptance: Demonstrate the described behavior, including relevant error/empty states; lint and applicable tests pass.
Dependency: IV-29-02.

## IV-29-04 | Implement admin authorization

Objective: Enforce roles server-side and log changes without exposing secrets.
Implementation: Follow the design document and keep all application code JavaScript/JSX. Add or update tests and documentation relevant to this task.
Acceptance: Demonstrate the described behavior, including relevant error/empty states; lint and applicable tests pass.
Dependency: IV-29-03.

## IV-29-05 | Build content rollback

Objective: Keep versions and test restoration of previous catalog releases.
Implementation: Follow the design document and keep all application code JavaScript/JSX. Add or update tests and documentation relevant to this task.
Acceptance: Demonstrate the described behavior, including relevant error/empty states; lint and applicable tests pass.
Dependency: IV-29-04.

## IV-29-CP | Phase 29 completion checkpoint

Objective: Validate the phase as a working increment.
Acceptance: Demonstrate build catalog editor; add import pipeline; create link-review tooling; implement admin authorization; build content rollback. Verify relevant automated tests, lint, build, and manual smoke checks. Record defects and known limitations; fix blockers before advancing. Commit the tested changes and tag or record the commit.
Dependency: All five cards in this phase.
