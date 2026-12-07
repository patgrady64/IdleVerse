// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { IDBFactory, IDBKeyRange } from 'fake-indexeddb';
import { createIdleVerseDatabase } from '../src/services/storage/database.js';
import { createStorageRepositories } from '../src/services/storage/repositories.js';

let database;
let repositories;
let clock;
let indexedDB;
beforeEach(() => {
  indexedDB = new IDBFactory();
  database = createIdleVerseDatabase({ indexedDB, IDBKeyRange });
  clock = 100;
  repositories = createStorageRepositories({ database, clock: () => clock });
});
afterEach(() => database.close());

describe('central storage repositories', () => {
  it('does not open the database until a method is called', () => {
    expect(database.isOpen()).toBe(false);
  });
  it('creates, replaces, reads and removes settings including falsy values', async () => {
    expect(await repositories.settings.get('motion')).toBeNull();
    await repositories.settings.set('motion', false);
    expect(await repositories.settings.get('motion')).toEqual({ key: 'motion', value: false, updatedAt: 100 });
    clock = 200;
    await repositories.settings.set('motion', true);
    expect(await repositories.settings.get('motion')).toEqual({ key: 'motion', value: true, updatedAt: 200 });
    await repositories.settings.remove('motion');
    expect(await repositories.settings.get('motion')).toBeNull();
  });
  it('stores activity metadata and filters by world', async () => {
    await repositories.activities.put({ id: 'snake', worldId: 'arcade', type: 'game', metadata: { title: 'Snake' } });
    await repositories.activities.put({ id: 'maze', worldId: 'puzzles', type: 'puzzle' });
    expect(await repositories.activities.get('snake')).toMatchObject({ metadata: { title: 'Snake' }, updatedAt: 100 });
    expect((await repositories.activities.listByWorld('arcade')).map(row => row.id)).toEqual(['snake']);
  });
  it('deduplicates concurrent favorite additions and preserves separate kinds', async () => {
    const [first, second] = await Promise.all([repositories.favorites.add('world', 'arcade'), repositories.favorites.add('world', 'arcade')]);
    expect(first).toEqual(second);
    await repositories.favorites.add('game', 'arcade');
    expect(await database.favorites.count()).toBe(2);
    expect(await repositories.favorites.list('world')).toEqual([first]);
    await repositories.favorites.remove('world', 'arcade');
    expect(await repositories.favorites.list('world')).toEqual([]);
    expect(await database.favorites.count()).toBe(1);
  });
  it('queries resumable sessions and respects completion and removal', async () => {
    const draft = { id: 'one', activityId: 'writing', payload: { text: 'Hello' } };
    await repositories.sessions.put(draft);
    expect(await repositories.sessions.listInProgress('writing')).toHaveLength(1);
    await repositories.sessions.put({ ...draft, status: 'completed' });
    expect(await repositories.sessions.listInProgress('writing')).toEqual([]);
    expect(await repositories.sessions.get('one')).toMatchObject({ status: 'completed', version: 1 });
    await repositories.sessions.remove('one');
    expect(await repositories.sessions.get('one')).toBeNull();
  });
  it('orders versioned saves by most recent update and filters other activities', async () => {
    await repositories.saves.put({ id: 'a', activityId: 'puzzle', version: 2, payload: { pieces: [1] } });
    clock = 200;
    await repositories.saves.put({ id: 'b', activityId: 'puzzle', payload: { pieces: [2] } });
    await repositories.saves.put({ id: 'c', activityId: 'game', payload: {} });
    expect((await repositories.saves.listByActivity('puzzle')).map(row => row.id)).toEqual(['b', 'a']);
    expect(await repositories.saves.get('a')).toMatchObject({ version: 2, payload: { pieces: [1] } });
    await repositories.saves.remove('a');
    expect(await repositories.saves.get('a')).toBeNull();
  });
  it('round-trips binary artwork and retains records on reopening', async () => {
    const bytes = new Uint8Array([1, 2, 255]);
    await repositories.art.put({ id: 'art-1', activityId: 'mandala', payload: { bytes } });
    database.close();
    database = createIdleVerseDatabase({ indexedDB, IDBKeyRange });
    repositories = createStorageRepositories({ database });
    expect((await repositories.art.get('art-1')).payload.bytes).toEqual(bytes);
    expect(await repositories.art.listByActivity('mandala')).toHaveLength(1);
    await repositories.art.remove('art-1');
    expect(await repositories.art.get('art-1')).toBeNull();
  });
  it('records each XP award ID only once and rejects conflicting reuse', async () => {
    const input = { id: 'award-1', activityId: 'maze', xp: 25 };
    const results = await Promise.all([repositories.xpLedger.award(input), repositories.xpLedger.award(input)]);
    expect(results.filter(result => result.created)).toHaveLength(1);
    await expect(repositories.xpLedger.award({ ...input, xp: 50 })).rejects.toThrow('different award');
    expect(await repositories.xpLedger.listByActivity('maze')).toEqual([{ ...input, createdAt: 100 }]);
  });
  it('rejects malformed inputs without writing rows', async () => {
    await expect(repositories.settings.set(' ', 1)).rejects.toThrow(TypeError);
    await expect(repositories.settings.set('theme', undefined)).rejects.toThrow(TypeError);
    await expect(repositories.sessions.put({ id: 's', activityId: 'a', status: 'invalid', payload: {} })).rejects.toThrow(TypeError);
    await expect(repositories.saves.put({ id: 's', activityId: 'a', version: 0, payload: {} })).rejects.toThrow(TypeError);
    await expect(repositories.xpLedger.award({ id: 'x', activityId: 'a', xp: -1 })).rejects.toThrow(TypeError);
    expect(await database.settings.count()).toBe(0);
    expect(await database.sessions.count()).toBe(0);
    expect(await database.saves.count()).toBe(0);
    expect(await database.xpLedger.count()).toBe(0);
  });
  it('propagates failed storage writes instead of reporting success', async () => {
    await expect(repositories.settings.set('uncloneable', () => {})).rejects.toBeDefined();
    expect(await repositories.settings.get('uncloneable')).toBeNull();
    await repositories.settings.set('usable', 42);
    expect((await repositories.settings.get('usable')).value).toBe(42);
  });
});
