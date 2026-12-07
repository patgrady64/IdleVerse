// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { IDBFactory, IDBKeyRange } from 'fake-indexeddb';
import { createIdleVerseDatabase } from '../src/services/storage/database.js';
import { createStorageRepositories } from '../src/services/storage/repositories.js';
import { createBackupService, parseBackup } from '../src/services/storage/backup.js';
import { THEME_STORAGE_KEY as THEME } from '../src/services/storage/preferences.js';
import { WORLD_ACTIVITY_KEY as WORLDS } from '../src/data/worldActivity.js';

import { ACTIVITY_FILTERS_KEY, defaultActivityFilters } from '../src/data/activityFilters.js';

import { ACTIVITY_RECOMMENDATION_KEY } from '../src/data/activityRecommendation.js';

async function fixture(run) {
  const database = createIdleVerseDatabase({ indexedDB: new IDBFactory(), IDBKeyRange });
  const values = new Map([[THEME, 'ocean'], ['pgdevhouse:example', 'keep']]);
  const storage = { getItem: key => values.get(key) ?? null, setItem: (key,value) => values.set(key,value), removeItem: key => values.delete(key) };
  const repo = createStorageRepositories({ database });
  const service = createBackupService({ database, storage });
  try { await run({ database, storage, repo, service }); } finally { database.close(); }
}
describe('IdleVerse backup and reset', () => {
  it('exports only known local keys and all seven database tables', async () => fixture(async ({ service, repo }) => {
    await repo.settings.set(THEME, 'ocean');
    const result = parseBackup(await service.exportBackup());
    expect(result.local).toEqual({ [THEME]: 'ocean' });
    expect(Object.keys(result.tables)).toHaveLength(7);
    expect(result.tables.settings[0].value).toBe('ocean');
  }));
  it('restores a snapshot and removes records created after export', async () => fixture(async ({ service, repo, storage }) => {
    await repo.saves.put({ id: 'save1', activityId: 'puzzle1', payload: { moves: 2 } });
    const text = await service.exportBackup();
    storage.setItem(THEME,'golden'); storage.setItem(WORLDS, '{"favorites":[]}');
    await repo.saves.put({ id: 'save2', activityId: 'puzzle1', payload: { moves: 4 } });
    await service.restore(text);
    expect(storage.getItem(THEME)).toBe('ocean');
    expect(storage.getItem(WORLDS)).toBeNull();
    expect(await repo.saves.get('save2')).toBeNull();
    expect((await repo.saves.get('save1')).payload.moves).toBe(2);
  }));
  it('round-trips binary payloads', async () => fixture(async ({ service, repo }) => {
    await repo.art.put({ id:'art1', activityId:'painting', payload: { blob: new Blob(['art'], {type:'image/png'}), buffer: new Uint8Array([2,4,6]).buffer } });
    const text = await service.exportBackup();
    await service.reset(); await service.restore(text);
    const { payload } = await repo.art.get('art1');
    expect(await payload.blob.text()).toBe('art');
    expect(payload.blob.type).toBe('image/png');
    expect([...new Uint8Array(payload.buffer)]).toEqual([2,4,6]);
  }));
  it('resets both stores but leaves unrelated storage unchanged', async () => fixture(async ({ service, repo, storage }) => {
    await repo.settings.set(THEME,'ocean');
    await service.reset();
    expect(storage.getItem(THEME)).toBeNull();
    expect(storage.getItem('pgdevhouse:example')).toBe('keep');
    expect(await repo.settings.get(THEME)).toBeNull();
  }));
  it('rejects malformed and foreign backup data before writes', async () => fixture(async ({ service, storage }) => {
    const data = JSON.parse(await service.exportBackup());
    data.local['unrelated'] = 'bad';
    await expect(service.restore(JSON.stringify(data))).rejects.toThrow('unknown local storage key');
    await expect(service.restore('{broken')).rejects.toThrow();
    expect(storage.getItem(THEME)).toBe('ocean');
  }));
  it('rejects duplicate database rows and incompatible versions', async () => fixture(async ({ service, repo }) => {
    await repo.settings.set(THEME,'ocean');
    const data = JSON.parse(await service.exportBackup());
    data.tables.settings.push(data.tables.settings[0]);
    expect(() => parseBackup(JSON.stringify(data))).toThrow('Duplicate');
    data.version = 2;
    expect(() => parseBackup(JSON.stringify(data))).toThrow('not a supported');
  }));
  it('rolls back database writes if localStorage replacement fails', async () => fixture(async ({ service, repo, database, storage }) => {
    const text = await service.exportBackup();
    await repo.settings.set(THEME,'golden'); storage.setItem(THEME,'golden');
    let fail = true;
    const broken = { ...storage, setItem: (key,value) => { if (fail) { fail = false; throw new Error('blocked'); } storage.setItem(key,value); } };
    const failing = createBackupService({ database, storage: broken });
    await expect(failing.restore(text)).rejects.toThrow('blocked');
    expect((await repo.settings.get(THEME)).value).toBe('golden');
    expect(storage.getItem(THEME)).toBe('golden');
  }));
  it('backs up, resets and restores activity filters and rejects invalid filter backups', async () => fixture(async ({ service, storage }) => {
    const raw = JSON.stringify({ ...defaultActivityFilters, categories: [], destination: 'internal' });
    storage.setItem(ACTIVITY_FILTERS_KEY, raw);
    const text = await service.exportBackup();
    expect(parseBackup(text).local[ACTIVITY_FILTERS_KEY]).toBe(raw);
    await service.reset();
    expect(storage.getItem(ACTIVITY_FILTERS_KEY)).toBeNull();
    await service.restore(text);
    expect(storage.getItem(ACTIVITY_FILTERS_KEY)).toBe(raw);
    const invalid = JSON.parse(text);
    invalid.local[ACTIVITY_FILTERS_KEY] = '{}';
    expect(() => parseBackup(JSON.stringify(invalid))).toThrow('Invalid activity filters');
  }));
  it('exports, resets and restores recommendation settings and rejects invalid history', async () => fixture(async ({ service, storage }) => {
    const raw = JSON.stringify({ mode: 'random', useFavorites: false, recent: ['useless-web'] });
    storage.setItem(ACTIVITY_RECOMMENDATION_KEY, raw);
    const text = await service.exportBackup();
    expect(parseBackup(text).local[ACTIVITY_RECOMMENDATION_KEY]).toBe(raw);
    await service.reset();
    expect(storage.getItem(ACTIVITY_RECOMMENDATION_KEY)).toBeNull();
    await service.restore(text);
    expect(storage.getItem(ACTIVITY_RECOMMENDATION_KEY)).toBe(raw);
    const invalid = JSON.parse(text);
    invalid.local[ACTIVITY_RECOMMENDATION_KEY] = JSON.stringify({ mode: 'smart', useFavorites: true, recent: [5] });
    expect(() => parseBackup(JSON.stringify(invalid))).toThrow('Invalid activity recommendation');
  }));
  it('backs up permanent exclusions, supports older backups and rejects malformed exclusions', async () => fixture(async ({ service, storage }) => {
    const state = { mode: 'smart', useFavorites: true, recent: [], blockedIds: ['useless-web', 'sandspiel'] };
    const raw = JSON.stringify(state);
    storage.setItem(ACTIVITY_RECOMMENDATION_KEY, raw);
    const text = await service.exportBackup();
    await service.reset();
    expect(storage.getItem(ACTIVITY_RECOMMENDATION_KEY)).toBeNull();
    await service.restore(text);
    expect(storage.getItem(ACTIVITY_RECOMMENDATION_KEY)).toBe(raw);
    const old = JSON.parse(text);
    old.local[ACTIVITY_RECOMMENDATION_KEY] = JSON.stringify({ mode: 'smart', useFavorites: true, recent: [] });
    expect(() => parseBackup(JSON.stringify(old))).not.toThrow();
    old.local[ACTIVITY_RECOMMENDATION_KEY] = JSON.stringify({ ...state, blockedIds: [false] });
    expect(() => parseBackup(JSON.stringify(old))).toThrow('Invalid activity recommendation');
  }));
  it('round-trips likes and launch history with exclusions and validates the new fields', async () => fixture(async ({ service, storage }) => {
    const state = { mode: 'smart', useFavorites: true, recent: ['useless-web'], launched: ['silk-art'], likedIds: ['silk-art'], blockedIds: ['useless-web'] };
    const raw = JSON.stringify(state);
    storage.setItem(ACTIVITY_RECOMMENDATION_KEY, raw);
    const text = await service.exportBackup();
    await service.reset();
    await service.restore(text);
    expect(storage.getItem(ACTIVITY_RECOMMENDATION_KEY)).toBe(raw);
    const bad = JSON.parse(text);
    bad.local[ACTIVITY_RECOMMENDATION_KEY] = JSON.stringify({ ...state, likedIds: ['useless-web'] });
    expect(() => parseBackup(JSON.stringify(bad))).toThrow('Invalid activity recommendation');
  }));
  it('reports actual record counts and waits for pending writes', async () => fixture(async ({ database, repo, storage }) => {
    let flushed = false;
    const service = createBackupService({ database, storage, flush: async () => { await repo.settings.set(THEME,'ocean'); flushed = true; } });
    const info = await service.information();
    expect(flushed).toBe(true);
    expect(info).toMatchObject({ localKeys:1, databaseRecords:1 });
    expect(info.localBytes).toBeGreaterThan(0);
  }));
});
