// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { IDBFactory, IDBKeyRange } from 'fake-indexeddb';
import { createIdleVerseDatabase } from '../src/services/storage/database.js';
import { createStorageRepositories } from '../src/services/storage/repositories.js';
import { createPreferenceStore, THEME_STORAGE_KEY, MOTION_STORAGE_KEY, SIDEBAR_STORAGE_KEY } from '../src/services/storage/preferences.js';
import { DASHBOARD_KEY, normalizeDashboard } from '../src/data/dashboardPreferences.js';

function memoryStorage(initial = {}) {
  const values = new Map(Object.entries(initial));
  return { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) };
}

describe('Centralized application preferences', () => {
  it('reads existing raw localStorage formats without writing defaults', () => {
    const storage = memoryStorage({ [THEME_STORAGE_KEY]: 'ocean', [MOTION_STORAGE_KEY]: 'off', [DASHBOARD_KEY]: JSON.stringify({ density: 'compact', pins: ['arcade'] }) });
    const store = createPreferenceStore({ getStorage: () => storage });
    expect(store.read(THEME_STORAGE_KEY)).toBe('ocean');
    expect(store.read(MOTION_STORAGE_KEY)).toBe(false);
    expect(store.read(DASHBOARD_KEY)).toMatchObject({ density: 'compact', pins: ['arcade'] });
    expect(store.read(SIDEBAR_STORAGE_KEY)).toBe(false);
    expect(storage.getItem(SIDEBAR_STORAGE_KEY)).toBeNull();
  });
  it('normalizes malformed and missing preferences', () => {
    const storage = memoryStorage({ [THEME_STORAGE_KEY]: 'bad', [MOTION_STORAGE_KEY]: 'bad', [DASHBOARD_KEY]: '{broken', [SIDEBAR_STORAGE_KEY]: 'bad' });
    const store = createPreferenceStore({ getStorage: () => storage });
    expect(store.read(THEME_STORAGE_KEY)).toBe('midnight');
    expect(store.read(MOTION_STORAGE_KEY)).toBe(true);
    expect(store.read(SIDEBAR_STORAGE_KEY)).toBe(false);
    expect(store.read(DASHBOARD_KEY)).toEqual(normalizeDashboard(null));
    expect(() => store.read('unrelated')).toThrow(TypeError);
  });
  it('writes compatible local values synchronously and mirrors to the actual repository', async () => {
    const database = createIdleVerseDatabase({ indexedDB: new IDBFactory(), IDBKeyRange });
    try {
      const { settings } = createStorageRepositories({ database });
      const storage = memoryStorage();
      const store = createPreferenceStore({ getStorage: () => storage, getSettings: async () => settings });
      const results = [store.write(THEME_STORAGE_KEY, 'aurora'), store.write(MOTION_STORAGE_KEY, false), store.write(SIDEBAR_STORAGE_KEY, true), store.write(DASHBOARD_KEY, { density: 'compact', pins: ['arcade'] })];
      expect(storage.getItem(THEME_STORAGE_KEY)).toBe('aurora');
      expect(storage.getItem(MOTION_STORAGE_KEY)).toBe('off');
      expect(storage.getItem(SIDEBAR_STORAGE_KEY)).toBe('collapsed');
      expect(JSON.parse(storage.getItem(DASHBOARD_KEY))).toMatchObject({ density: 'compact', pins: ['arcade'] });
      expect(results.every(result => result.durable)).toBe(true);
      expect(await Promise.all(results.map(result => result.mirrored))).toEqual([true, true, true, true]);
      expect((await settings.get(THEME_STORAGE_KEY)).value).toBe('aurora');
      expect((await settings.get(MOTION_STORAGE_KEY)).value).toBe(false);
      expect((await settings.get(SIDEBAR_STORAGE_KEY)).value).toBe(true);
      expect((await settings.get(DASHBOARD_KEY)).value).toEqual(store.read(DASHBOARD_KEY));
    } finally { database.close(); }
  });
  it('keeps writes in order and continues after a rejected mirror', async () => {
    const storage = memoryStorage();
    const observed = [];
    const store = createPreferenceStore({ getStorage: () => storage, getSettings: async () => ({ set: async (_key, value) => { observed.push(value); if (value === 'aurora') throw new Error('failed'); } }) });
    const first = store.write(THEME_STORAGE_KEY, 'aurora');
    const second = store.write(THEME_STORAGE_KEY, 'ocean');
    expect(await Promise.all([first.mirrored, second.mirrored])).toEqual([false, true]);
    expect(observed).toEqual(['aurora', 'ocean']);
    expect(store.read(THEME_STORAGE_KEY)).toBe('ocean');
  });
  it('keeps local changes available if IndexedDB is blocked', async () => {
    const storage = memoryStorage();
    const store = createPreferenceStore({ getStorage: () => storage, getSettings: async () => { throw new Error('blocked'); } });
    const result = store.write(THEME_STORAGE_KEY, 'golden');
    expect(result.durable).toBe(true);
    expect(await result.mirrored).toBe(false);
    expect(store.read(THEME_STORAGE_KEY)).toBe('golden');
  });
  it('reports session-only changes when localStorage fails without mirroring defaults', async () => {
    let calls = 0;
    const store = createPreferenceStore({ getStorage: () => { throw new Error('blocked'); }, getSettings: async () => { calls++; return null; } });
    expect(store.read(THEME_STORAGE_KEY)).toBe('midnight');
    const result = store.write(THEME_STORAGE_KEY, 'crimson');
    expect(result).toMatchObject({ value: 'crimson', durable: false });
    expect(await result.mirrored).toBe(false);
    expect(calls).toBe(0);
  });
  it('leaves unrelated data untouched and snapshots normalized layout changes', async () => {
    const storage = memoryStorage({ 'idleverse:other': 'keep' });
    const records = [];
    const store = createPreferenceStore({ getStorage: () => storage, getSettings: async () => ({ set: async (_key, value) => records.push(value) }) });
    const input = { pins: ['arcade','arcade','bad'], hidden: ['worlds','quick'] };
    const result = store.write(DASHBOARD_KEY, input);
    input.pins.push('puzzles');
    expect(await result.mirrored).toBe(true);
    expect(records[0]).toMatchObject({ pins: ['arcade'], hidden: ['quick'] });
    expect(storage.getItem('idleverse:other')).toBe('keep');
  });
});
