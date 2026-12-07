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

## Phase 04.02 — Repository API

Application features should use the async repositories rather than direct Dexie table operations. `getStorageRepositories()` returns a shared lazy repository instance; `createStorageRepositories({ database, clock })` supports isolated tests. `clock` defaults to `Date.now`. Creating the repositories does not open the database.

| Repository | Methods |
| --- | --- |
| settings | `get(key)`, `set(key, value)`, `remove(key)` |
| activities | `get(id)`, `put({ id, worldId, type, metadata })`, `listByWorld(worldId)` |
| favorites | `add(kind, targetId)`, `remove(kind, targetId)`, `list(kind)` |
| sessions | `get(id)`, `put({ id, activityId, status, version, payload })`, `listInProgress(activityId)`, `remove(id)` |
| saves | `get(id)`, `put({ id, activityId, version, payload })`, `listByActivity(activityId)`, `remove(id)` |
| art | `get(id)`, `put({ id, activityId, version, payload })`, `listByActivity(activityId)`, `remove(id)` |
| xpLedger | `award({ id, activityId, xp })`, `listByActivity(activityId)` |

```js
import { getStorageRepositories } from './services/storage/repositories.js';

const storage = getStorageRepositories();
await storage.settings.set('example.motion', true);
const preference = await storage.settings.get('example.motion');
const motion = preference?.value ?? false;

await storage.saves.put({
  id: 'jigsaw:example:slot-1',
  activityId: 'jigsaw:example',
  version: 1,
  payload: { placedPieces: [1, 4, 8], elapsedSeconds: 42 },
});

// Use a stable completion event ID, not a new random ID per retry.
const result = await storage.xpLedger.award({
  id: 'jigsaw:example:completion-1', activityId: 'jigsaw:example', xp: 25,
});
// result.created is false on an identical retry.
```

- The examples are developer examples, not calls made by the production UI. Existing localStorage remains authoritative until a later migration.
- `get` returns the complete record or `null`; `put`/`set` returns the written record after the standalone operation succeeds. Lists return arrays. Removes are safe when an ID is absent. Saves and artwork sort descending by numeric `updatedAt`, breaking ties by ID. A new put with an existing ID replaces that record; updates are last-write-wins.
- IDs are trimmed nonempty strings (maximum 256 characters for caller-supplied identifiers). Timestamps are nonnegative safe integers generated by the repository. Session statuses are `in-progress`, `completed` and `abandoned`. Payload versions are positive safe integers defaulting to 1. `payload` and setting `value` must be supplied and be structured-cloneable; null, zero and false are allowed. Metadata is optional. Activity-specific payload semantics and relationships are not enforced by these generic repositories; the caller must validate them. Binary payloads can use typed arrays or other IndexedDB-supported structured-clone data.
- Favorite additions use an atomic transaction and the existing unique compound index; the same kind/target returns the existing favorite. XP awards use an atomic check-and-add transaction; identical event ID, activity and XP return `{ record, created: false }`, while conflicting ID reuse rejects. A fresh award returns `{ record, created: true }`. XP and session completion are not yet committed together; the future progression engine needs an explicit cross-store transaction or retry protocol.
- Methods propagate validation, quota, unavailable-storage and cloning failures; callers must await writes and handle rejection before presenting success. No silent localStorage fallback is provided yet. When using these methods inside an outer transaction, await the outer transaction before reporting durable success. Browser-local storage can still be cleared or evicted; it is not a backup.
- Run `npm run check`; ten new tests in `tests/StorageRepositories.test.js` use the same isolated fake IndexedDB approach as the schema suite.

## Phase 04.03 — Application preference bridge

`preferences.js` is the shared synchronous read/write API for the appearance and layout hooks. It validates only four allowlisted keys:

| Legacy localStorage / IndexedDB settings key | Local format | IndexedDB value |
| --- | --- | --- |
| `idleverse:preferences:theme:v1` | theme ID | theme ID string |
| `idleverse:preferences:motion:v1` | `on` / `off` | boolean |
| `idleverse:dashboard:layout:v1` | normalized JSON | normalized layout object |
| `idleverse:preferences:sidebar:v1` | `collapsed` / `expanded` | boolean |

The local copy remains authoritative in this transitional release. `preferenceStore.read(key)` is synchronous and normalizes missing/malformed data. `write(key, value)` returns `{ value, durable, mirrored }`; `durable` means the synchronous local write succeeded, and `mirrored` is a promise resolving to a boolean for the independent IndexedDB write. UI changes apply immediately. IndexedDB is opened lazily only for explicit preference changes after a successful local write. No default is written on mount, no existing record is read from IndexedDB, and no local key is removed. Queues serialize writes per key within the shared adapter; they do not coordinate separate tabs. Abrupt tab termination may interrupt a pending mirror. Do not treat this mirror as a complete backup or migration. A failed local write stays session-only until recovery is implemented. `createPreferenceStore({ getStorage, getSettings })` accepts isolated storage providers for testing. Favorites, activity data, drafts and statistics are not migrated here.
