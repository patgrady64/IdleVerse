import { createContext, useContext } from 'react';
import { createScopedStorage } from './accountScope.js';
import { createPreferenceStore, preferenceStore } from './preferences.js';

const guest = Object.freeze({ storage: createScopedStorage(), preferences: preferenceStore, async database() {
  const { getIdleVerseDatabase } = await import('./database.js');
  return getIdleVerseDatabase();
} });
const scopes = new Map();
// Each scope captures its own storage and database. An old asynchronous write
// can finish after sign-out, but cannot target the newly selected identity.
export function getAccountScope(id) {
  if (id === null) return guest;
  if (!scopes.has(id)) {
    const storage = createScopedStorage(id);
    const database = async () => {
      const { getIdleVerseDatabase } = await import('./database.js');
      return getIdleVerseDatabase(id);
    };
    const preferences = createPreferenceStore({ getStorage: () => storage, getSettings: async () => {
      if (!globalThis.indexedDB) return null;
      const { createStorageRepositories } = await import('./repositories.js');
      return createStorageRepositories({ database: await database() }).settings;
    } });
    scopes.set(id, Object.freeze({ storage, preferences, database }));
  }
  return scopes.get(id);
}
// While Firebase restores a session, do not display or modify saved guest or
// account records. Temporary exploration is discarded on identity resolution.
export function createPendingScope() {
  const values = new Map();
  const storage = createScopedStorage(null, () => ({
    getItem: key => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, String(value)),
    removeItem: key => values.delete(key),
  }));
  return Object.freeze({ storage, preferences: createPreferenceStore({ getStorage: () => storage }),
    async database() { throw new Error('Wait for account initialization before managing saved data.'); } });
}
export const StorageScope = createContext(guest);
export function useStorageScope() { return useContext(StorageScope); }
