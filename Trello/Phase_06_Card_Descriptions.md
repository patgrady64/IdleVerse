# Phase 06 — Website directory

## IV-06-01 | Define website catalog schema

Objective: Include canonical URL, source, tags, rating, license/embedding status and reviewed date.
Implementation: Follow the design document and keep all application code JavaScript/JSX. Add or update tests and documentation relevant to this task.
Acceptance: Demonstrate the described behavior, including relevant error/empty states; lint and applicable tests pass.
Dependency: Phase 05 checkpoint.

## IV-06-02 | Create starter catalog

Objective: Manually review at least 50 diverse websites and label any ads or restrictions.
Implementation: Follow the design document and keep all application code JavaScript/JSX. Add or update tests and documentation relevant to this task.
Acceptance: Demonstrate the described behavior, including relevant error/empty states; lint and applicable tests pass.
Dependency: IV-06-01.

## IV-06-03 | Build searchable directory

Objective: Add categories, tag filters, sort and result cards.
Implementation: Follow the design document and keep all application code JavaScript/JSX. Add or update tests and documentation relevant to this task.
Acceptance: Demonstrate the described behavior, including relevant error/empty states; lint and applicable tests pass.
Dependency: IV-06-02.

## IV-06-04 | Validate URL safety

Objective: Allow HTTP(S) only, canonicalize carefully and reject executable schemes.
Implementation: Follow the design document and keep all application code JavaScript/JSX. Add or update tests and documentation relevant to this task.
Acceptance: Demonstrate the described behavior, including relevant error/empty states; lint and applicable tests pass.
Dependency: IV-06-03.

## IV-06-05 | Create catalog QA workflow

Objective: Deduplicate records and document manual review and dead-link handling.
Implementation: Follow the design document and keep all application code JavaScript/JSX. Add or update tests and documentation relevant to this task.
Acceptance: Demonstrate the described behavior, including relevant error/empty states; lint and applicable tests pass.
Dependency: IV-06-04.

## IV-06-CP | Phase 06 completion checkpoint

Objective: Validate the phase as a working increment.
Acceptance: Demonstrate define website catalog schema; create starter catalog; build searchable directory; validate url safety; create catalog qa workflow. Verify relevant automated tests, lint, build, and manual smoke checks. Record defects and known limitations; fix blockers before advancing. Commit the tested changes and tag or record the commit.
Dependency: All five cards in this phase.
