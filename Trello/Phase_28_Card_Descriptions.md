# Phase 28 — Optional accounts and cloud sync

## IV-28-01 | Design auth boundary

Objective: Use optional Supabase Auth and local-only guest mode.
Implementation: Follow the design document and keep all application code JavaScript/JSX. Add or update tests and documentation relevant to this task.
Acceptance: Demonstrate the described behavior, including relevant error/empty states; lint and applicable tests pass.
Dependency: Phase 27 checkpoint.

## IV-28-02 | Define cloud schema and RLS

Objective: Restrict rows to owners and validate storage policies.
Implementation: Follow the design document and keep all application code JavaScript/JSX. Add or update tests and documentation relevant to this task.
Acceptance: Demonstrate the described behavior, including relevant error/empty states; lint and applicable tests pass.
Dependency: IV-28-01.

## IV-28-03 | Implement sync queue

Objective: Track local revisions, retries and conflict resolution with visible errors.
Implementation: Follow the design document and keep all application code JavaScript/JSX. Add or update tests and documentation relevant to this task.
Acceptance: Demonstrate the described behavior, including relevant error/empty states; lint and applicable tests pass.
Dependency: IV-28-02.

## IV-28-04 | Implement account data controls

Objective: Support export, deletion, sign-out and local data retention choice.
Implementation: Follow the design document and keep all application code JavaScript/JSX. Add or update tests and documentation relevant to this task.
Acceptance: Demonstrate the described behavior, including relevant error/empty states; lint and applicable tests pass.
Dependency: IV-28-03.

## IV-28-05 | Test two-user isolation

Objective: Verify cross-account reads/writes fail and offline progress survives.
Implementation: Follow the design document and keep all application code JavaScript/JSX. Add or update tests and documentation relevant to this task.
Acceptance: Demonstrate the described behavior, including relevant error/empty states; lint and applicable tests pass.
Dependency: IV-28-04.

## IV-28-CP | Phase 28 completion checkpoint

Objective: Validate the phase as a working increment.
Acceptance: Demonstrate design auth boundary; define cloud schema and rls; implement sync queue; implement account data controls; test two-user isolation. Verify relevant automated tests, lint, build, and manual smoke checks. Record defects and known limitations; fix blockers before advancing. Commit the tested changes and tag or record the commit.
Dependency: All five cards in this phase.
