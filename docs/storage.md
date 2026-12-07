# Local data storage

## Phase 04.01 — Database schema v1

IdleVerse uses a dedicated browser-origin IndexedDB database named `idleverse:local`, configured through Dexie 4. Database creation is lazy; merely importing the factory does not open the database. `getIdleVerseDatabase()` provides the future repository layer with a shared instance. Tests use isolated in-memory IndexedDB factories and cannot write to the user's browser.

| Store | Primary key | Indexed fields / purpose |
| --- | --- | --- |
| settings | key | updatedAt; named preference values |
| activities | id | worldId, type, updatedAt; activity metadata |
| favorites | id | kind, targetId, createdAt, unique (kind, targetId); worlds, games, sites |
| sessions | id | activityId, status, updatedAt, (activityId, status); resumable activity state |
| saves | id | activityId, updatedAt, (activityId, updatedAt); versioned game/puzzle payloads |
| art | id | activityId, updatedAt; saved artwork and binary data |
| xpLedger | id | activityId, createdAt; experience award events |

Dexie schema strings declare keys and indexes, not complete row validation. The repositories will enforce record types, versions and rules (including XP award idempotency) later. IndexedDB indexes accept only valid IndexedDB key types; timestamps should be numeric, IDs and statuses strings. Binary assets and structured payloads are stored as unindexed fields.

## Compatibility and migration

Existing localStorage keys for themes, motion, world activity, dashboard layout, drafts and optional statistics remain untouched. There is no migration or dual writing in this step. The existing UI continues using those keys, and the production app does not open this new database yet. Phase 04.02 will add repositories; subsequent steps will migrate data only after validating it and confirming successful durable writes. Do not remove old data or reset the database as a recovery shortcut.

For schema upgrades retain the original `.version(1).stores(SCHEMA_V1)` declaration, add a new `.version(2).stores(...)` declaration and use `.upgrade(...)` as needed. Update the latest version constant, and keep the v1 declaration pinned to 1 when adding the next version. Test migration using seeded old records before deploying. Transaction failures must not be reported as saved. Browser storage is origin-specific, quota-limited and may be cleared; it is not encrypted backup or cross-device synchronization. Continue using `http://localhost:5180/` to retain existing data.

## Tests

`npm install dexie@4` and `npm install -D fake-indexeddb@6` install the runtime wrapper and test-only in-memory IndexedDB implementation. The database suite uses Vitest's Node environment (Node 22 or 24) to use native structured cloning rather than depending on jsdom's IndexedDB or structuredClone support. Run `npm run check`. Seven new tests verify lazy creation, table keys, persistence, compound queries, uniqueness, structured/binary payloads and atomic rollback. The existing 95 tests must remain passing. Real-browser persistence, unavailable-storage handling, migration and backup are subsequent tasks.
