// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { IDBFactory, IDBKeyRange } from 'fake-indexeddb';
import { createIdleVerseDatabase } from '../src/services/storage/database.js';
import { DATABASE_NAME, DATABASE_VERSION, SCHEMA_V1 } from '../src/services/storage/schema.js';

let database;
let indexedDB;
beforeEach(() => {
  indexedDB = new IDBFactory();
  database = createIdleVerseDatabase({ indexedDB, IDBKeyRange });
});
afterEach(() => database.close());

describe('IdleVerse IndexedDB version 1', () => {
  it('configures the named database lazily without opening it', () => {
    expect(database.name).toBe(DATABASE_NAME);
    expect(database.verno).toBe(DATABASE_VERSION);
    expect(database.isOpen()).toBe(false);
  });

  it('creates all seven tables with the planned primary keys', async () => {
    await database.open();
    expect(database.tables.map(table => table.name).sort()).toEqual(Object.keys(SCHEMA_V1).sort());
    expect(database.settings.schema.primKey.keyPath).toBe('key');
    for (const table of database.tables.filter(table => table.name !== 'settings')) {
      expect(table.schema.primKey.keyPath).toBe('id');
    }
  });

  it('persists settings after closing and reopening the database', async () => {
    const record = { key: 'theme', value: 'midnight', updatedAt: 100 };
    await database.settings.put(record);
    database.close();
    database = createIdleVerseDatabase({ indexedDB, IDBKeyRange });
    expect(await database.settings.get('theme')).toEqual(record);
  });

  it('queries activity sessions by activity and status', async () => {
    await database.sessions.bulkAdd([
      { id: 'one', activityId: 'puzzle-1', status: 'in-progress', updatedAt: 100 },
      { id: 'two', activityId: 'puzzle-1', status: 'completed', updatedAt: 200 },
      { id: 'three', activityId: 'puzzle-2', status: 'in-progress', updatedAt: 300 },
    ]);
    const results = await database.sessions.where('[activityId+status]').equals(['puzzle-1', 'in-progress']).toArray();
    expect(results.map(record => record.id)).toEqual(['one']);
  });

  it('prevents duplicate favorites for the same kind and target', async () => {
    await database.favorites.add({ id: 'a', kind: 'world', targetId: 'arcade', createdAt: 100 });
    await expect(database.favorites.add({ id: 'b', kind: 'world', targetId: 'arcade', createdAt: 200 })).rejects.toMatchObject({ name: 'ConstraintError' });
    await database.favorites.add({ id: 'c', kind: 'game', targetId: 'arcade', createdAt: 300 });
    expect(await database.favorites.count()).toBe(2);
  });

  it('round-trips structured save data and binary artwork', async () => {
    const save = { id: 'save-1', activityId: 'puzzle-1', updatedAt: 100, payload: { pieces: [1, 4, 8], elapsed: 42 } };
    const bytes = new Uint8Array([12, 34, 56]);
    await database.saves.add(save);
    await database.art.add({ id: 'art-1', activityId: 'coloring-1', updatedAt: 100, bytes });
    expect(await database.saves.get(save.id)).toEqual(save);
    expect((await database.art.get('art-1')).bytes).toEqual(bytes);
  });

  it('rolls back related records when a transaction fails', async () => {
    await expect(database.transaction('rw', database.activities, database.xpLedger, async () => {
      await database.activities.add({ id: 'activity-1', worldId: 'arcade', type: 'game', updatedAt: 100 });
      await database.xpLedger.add({ id: 'award-1', activityId: 'activity-1', createdAt: 100, xp: 25 });
      throw new Error('Intentional rollback');
    })).rejects.toThrow('Intentional rollback');
    expect(await database.activities.count()).toBe(0);
    expect(await database.xpLedger.count()).toBe(0);
  });
});
