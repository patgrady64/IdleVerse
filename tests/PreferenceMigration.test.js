// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { IDBFactory, IDBKeyRange } from 'fake-indexeddb';
import { createIdleVerseDatabase } from '../src/services/storage/database.js';
import { createStorageRepositories } from '../src/services/storage/repositories.js';
import { createPreferenceStore, THEME_STORAGE_KEY as THEME, MOTION_STORAGE_KEY as MOTION, SIDEBAR_STORAGE_KEY as SIDEBAR } from '../src/services/storage/preferences.js';
import { DASHBOARD_KEY as LAYOUT } from '../src/data/dashboardPreferences.js';

function memoryStorage(initial = {}) {
  const values = new Map(Object.entries(initial));
  return { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) };
}
async function withDatabase(initial, run) {
  const database = createIdleVerseDatabase({ indexedDB: new IDBFactory(), IDBKeyRange });
  const { settings } = createStorageRepositories({ database });
  const storage = memoryStorage(initial);
  const store = createPreferenceStore({ getStorage: () => storage, getSettings: async () => settings });
  try { await run({ database, settings, storage, store }); }
  finally { database.close(); }
}

describe('Non-destructive preference migration and recovery', () => {
  it('seeds existing legacy preferences with normalized values, without deleting local data', async () => {
    await withDatabase({ [THEME]: 'ocean', [MOTION]: 'off', [LAYOUT]: '{"density":"compact"}', unrelated: 'keep' }, async ({ settings, storage, store }) => {
      await Promise.all([THEME, MOTION, LAYOUT, SIDEBAR].map(key => store.hydrate(key)));
      expect((await settings.get(THEME)).value).toBe('ocean');
      expect((await settings.get(MOTION)).value).toBe(false);
      expect((await settings.get(LAYOUT)).value.density).toBe('compact');
      expect(await settings.get(SIDEBAR)).toBeNull();
      expect(storage.getItem(LAYOUT)).toBe('{"density":"compact"}');
      expect(storage.getItem('unrelated')).toBe('keep');
    });
  });
  it('preserves existing records on repeated migration and keeps a valid local choice authoritative', async () => {
    await withDatabase({ [THEME]: 'aurora' }, async ({ settings, store }) => {
      await settings.set(THEME, 'golden');
      const before = await settings.get(THEME);
      await Promise.all([store.hydrate(THEME), store.hydrate(THEME)]);
      expect(await settings.get(THEME)).toEqual(before);
      expect(store.read(THEME)).toBe('aurora');
      expect(await store.write(THEME, 'ocean').mirrored).toBe(true);
      expect((await settings.get(THEME)).value).toBe('ocean');
    });
  });
  it('recovers missing and malformed local values from valid database records', async () => {
    await withDatabase({ [THEME]: 'bad', [LAYOUT]: '{broken' }, async ({ settings, storage, store }) => {
      await settings.set(THEME, 'crimson');
      await settings.set(MOTION, false);
      await settings.set(LAYOUT, { density: 'compact', pins: ['arcade'] });
      expect(await store.hydrate(THEME)).toMatchObject({ value: 'crimson', durable: true });
      expect(await store.hydrate(MOTION)).toMatchObject({ value: false, durable: true });
      expect((await store.hydrate(LAYOUT)).value.pins).toEqual(['arcade']);
      expect(storage.getItem(THEME)).toBe('crimson');
      expect(storage.getItem(MOTION)).toBe('off');
    });
  });
  it('does not seed defaults or recover invalid database values', async () => {
    await withDatabase({ [THEME]: 'bad', [LAYOUT]: 'null' }, async ({ settings, storage, store }) => {
      await settings.set(MOTION, 'off');
      await settings.set(LAYOUT, []);
      await Promise.all([THEME, MOTION, LAYOUT, SIDEBAR].map(key => store.hydrate(key)));
      expect(await settings.get(THEME)).toBeNull();
      expect(await settings.get(SIDEBAR)).toBeNull();
      expect(storage.getItem(THEME)).toBe('bad');
      expect(storage.getItem(MOTION)).toBeNull();
      expect(storage.getItem(LAYOUT)).toBe('null');
    });
  });
  it('uses IndexedDB as a durable fallback when localStorage is blocked', async () => {
    await withDatabase({}, async ({ settings }) => {
      const blocked = () => { throw new Error('blocked'); };
      const store = createPreferenceStore({ getStorage: blocked, getSettings: async () => settings });
      const result = store.write(SIDEBAR, true);
      expect(result.durable).toBe(false);
      expect(await result.mirrored).toBe(true);
      const reopened = createPreferenceStore({ getStorage: blocked, getSettings: async () => settings });
      expect(await reopened.hydrate(SIDEBAR)).toMatchObject({ value: true, durable: true });
    });
  });
  it('does not replace an explicit choice made while asynchronous recovery is pending', async () => {
    const storage = memoryStorage();
    let finishRead;
    let startRead;
    const started = new Promise(resolve => { startRead = resolve; });
    const delayed = new Promise(resolve => { finishRead = resolve; });
    const written = [];
    const store = createPreferenceStore({ getStorage: () => storage, getSettings: async () => ({ get: () => { startRead(); return delayed; }, set: async (_key, value) => { written.push(value); } }) });
    const recovery = store.hydrate(THEME);
    await started;
    const update = store.write(THEME, 'golden');
    finishRead({ value: 'ocean' });
    expect(await recovery).toBeNull();
    expect(await update.mirrored).toBe(true);
    expect(store.read(THEME)).toBe('golden');
    expect(written).toEqual(['golden']);
  });
  it('continues using local data when IndexedDB fails during startup and write', async () => {
    const storage = memoryStorage({ [THEME]: 'ocean' });
    const store = createPreferenceStore({ getStorage: () => storage, getSettings: async () => { throw new Error('unavailable'); } });
    expect(await store.hydrate(THEME)).toBeNull();
    expect(store.read(THEME)).toBe('ocean');
    const result = store.write(THEME, 'aurora');
    expect(result.durable).toBe(true);
    expect(await result.mirrored).toBe(false);
    expect(store.read(THEME)).toBe('aurora');
  });
  it('atomically seeds only one record during concurrent migration attempts', async () => {
    await withDatabase({}, async ({ settings }) => {
      const results = await Promise.all([settings.setIfMissing(THEME, 'ocean'), settings.setIfMissing(THEME, 'aurora')]);
      expect(results.filter(result => result.created)).toHaveLength(1);
      expect(results[0].record).toEqual(results[1].record);
      expect(await settings.get(THEME)).toEqual(results[0].record);
    });
  });
});
