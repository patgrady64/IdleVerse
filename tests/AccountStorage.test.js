// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { IDBFactory, IDBKeyRange } from 'fake-indexeddb';
import { accountStorageId, accountDatabaseName, createScopedStorage } from '../src/services/storage/accountScope.js';
import { createIdleVerseDatabase } from '../src/services/storage/database.js';
import { createStorageRepositories } from '../src/services/storage/repositories.js';
import { createBackupService, parseBackup, LOCAL_KEYS } from '../src/services/storage/backup.js';
import { createPreferenceStore, THEME_STORAGE_KEY as THEME } from '../src/services/storage/preferences.js';
import { DATABASE_NAME } from '../src/services/storage/schema.js';

function fixture() {
  const values = new Map();
  const raw = { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, String(value)), removeItem: key => values.delete(key) };
  const aId = accountStorageId('test-project', 'user-a');
  const bId = accountStorageId('test-project', 'user-b');
  return { raw, values, aId, bId, guest: createScopedStorage(null, () => raw), a: createScopedStorage(aId, () => raw), b: createScopedStorage(bId, () => raw) };
}

describe('Account storage namespaces', () => {
  it('preserves every legacy guest key and isolates all nine logical keys', () => {
    const { raw, guest, a, b } = fixture();
    for (const key of LOCAL_KEYS) {
      raw.setItem(key, 'guest');
      expect(a.getItem(key)).toBeNull();
      a.setItem(key, 'first'); b.setItem(key, 'second');
      expect(guest.getItem(key)).toBe('guest');
      expect(a.getItem(key)).toBe('first');
      expect(b.getItem(key)).toBe('second');
      a.removeItem(key);
      expect(b.getItem(key)).toBe('second');
      expect(raw.getItem(key)).toBe('guest');
    }
  });
  it('separates project IDs and encodes namespace delimiters', () => {
    expect(accountStorageId('p1', 'user')).not.toBe(accountStorageId('p2', 'user'));
    expect(accountStorageId('a:b', 'c')).not.toBe(accountStorageId('a', 'b:c'));
    expect(() => accountStorageId('', 'user')).toThrow();
    expect(() => accountStorageId('project', '')).toThrow();
  });
  it('rejects unrelated and already-scoped physical keys', () => {
    const { a, raw } = fixture();
    raw.setItem('other-site', 'untouched');
    expect(() => a.removeItem('other-site')).toThrow();
    expect(() => a.getItem('idleverse:account:some-other-user:key')).toThrow();
    expect(raw.getItem('other-site')).toBe('untouched');
  });
  it('assigns separate database names without renaming the guest database', () => {
    const { aId, bId } = fixture();
    expect(accountDatabaseName(DATABASE_NAME)).toBe(DATABASE_NAME);
    expect(new Set([DATABASE_NAME, accountDatabaseName(DATABASE_NAME, aId), accountDatabaseName(DATABASE_NAME, bId)]).size).toBe(3);
  });
  it('keeps delayed preference mirrors tied to their original identity', async () => {
    const { a, b } = fixture();
    const recordsA = new Map(), recordsB = new Map();
    let release;
    const delayed = new Promise(resolve => { release = resolve; });
    const storeA = createPreferenceStore({ getStorage: () => a, getSettings: async () => { await delayed; return { set: async (key, value) => recordsA.set(key, value) }; } });
    const storeB = createPreferenceStore({ getStorage: () => b, getSettings: async () => ({ set: async (key, value) => recordsB.set(key, value) }) });
    const pending = storeA.write(THEME, 'ocean');
    await storeB.write(THEME, 'aurora').mirrored;
    release();
    expect(await pending.mirrored).toBe(true);
    expect(recordsA.get(THEME)).toBe('ocean'); expect(recordsB.get(THEME)).toBe('aurora');
    expect(a.getItem(THEME)).toBe('ocean'); expect(b.getItem(THEME)).toBe('aurora');
  });
  it('exports and resets only the selected account in both storage engines', async () => {
    const { guest, a, b, aId, bId } = fixture();
    const indexedDB = new IDBFactory();
    const entries = [[null, guest, 'ocean'], [aId, a, 'aurora'], [bId, b, 'crimson']].map(([id, storage, theme]) => ({ storage, theme, database: createIdleVerseDatabase({ name: accountDatabaseName(DATABASE_NAME, id), indexedDB, IDBKeyRange }) }));
    try {
      for (const entry of entries) {
        entry.storage.setItem(THEME, entry.theme);
        entry.repo = createStorageRepositories({ database: entry.database });
        await entry.repo.settings.set(THEME, entry.theme);
        entry.service = createBackupService(entry);
      }
      const [, first, second] = entries;
      const text = await first.service.exportBackup();
      expect(parseBackup(text).local).toEqual({ [THEME]: 'aurora' });
      expect(parseBackup(text).tables.settings[0].value).toBe('aurora');
      await first.service.reset();
      expect(a.getItem(THEME)).toBeNull(); expect(await first.repo.settings.get(THEME)).toBeNull();
      expect(guest.getItem(THEME)).toBe('ocean'); expect(b.getItem(THEME)).toBe('crimson');
      expect((await second.repo.settings.get(THEME)).value).toBe('crimson');
      await first.service.restore(text);
      expect(a.getItem(THEME)).toBe('aurora');
      expect((await first.repo.settings.get(THEME)).value).toBe('aurora');
    } finally { for (const entry of entries) entry.database.close(); }
  });
});
