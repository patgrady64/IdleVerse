import { getIdleVerseDatabase } from './database.js';

function identifier(value, label) {
  if (typeof value !== 'string' || !value.trim() || value.length > 256 || value !== value.trim()) {
    throw new TypeError(`${label} must be a nonempty, trimmed string of at most 256 characters`);
  }
  return value;
}

function positiveInteger(value, label) {
  if (!Number.isSafeInteger(value) || value < 1) throw new TypeError(`${label} must be a positive safe integer`);
  return value;
}

function requiredValue(value, label) {
  if (value === undefined) throw new TypeError(`${label} is required`);
  return value;
}

function timestamp(clock) {
  const now = clock();
  if (!Number.isSafeInteger(now) || now < 0) throw new TypeError('Invalid storage timestamp');
  return now;
}

// Each method is asynchronous, rejects on failure, and resolves only after the
// database operation commits. No UI state, localStorage, or implicit fallback.
export function createStorageRepositories({ database = getIdleVerseDatabase(), clock = Date.now } = {}) {
  const now = () => timestamp(clock);
  const get = table => async id => (await table.get(identifier(id, 'id'))) ?? null;
  const remove = table => async id => { await table.delete(identifier(id, 'id')); };
  const recent = table => async activityId => table.where('activityId').equals(identifier(activityId, 'activityId')).toArray().then(rows => rows.sort((a, b) => b.updatedAt - a.updatedAt || a.id.localeCompare(b.id)));
  const put = async (table, record) => {
    await table.put(record);
    return record;
  };

  return {
    settings: {
      get: async key => (await database.settings.get(identifier(key, 'key'))) ?? null,
      set: async (key, value) => put(database.settings, { key: identifier(key, 'key'), value: requiredValue(value, 'value'), updatedAt: now() }),
      setIfMissing: async (key, value) => {
        const id = identifier(key, 'key');
        requiredValue(value, 'value');
        return database.transaction('rw', database.settings, async () => {
          const existing = await database.settings.get(id);
          if (existing) return { record: existing, created: false };
          const record = { key: id, value, updatedAt: now() };
          await database.settings.add(record);
          return { record, created: true };
        });
      },
      remove: async key => { await database.settings.delete(identifier(key, 'key')); },
    },
    activities: {
      get: get(database.activities),
      put: async ({ id, worldId, type, metadata = {} }) => put(database.activities, {
        id: identifier(id, 'id'), worldId: identifier(worldId, 'worldId'), type: identifier(type, 'type'), metadata, updatedAt: now(),
      }),
      listByWorld: async worldId => database.activities.where('worldId').equals(identifier(worldId, 'worldId')).toArray(),
    },
    favorites: {
      add: async (kind, targetId) => {
        const pair = [identifier(kind, 'kind'), identifier(targetId, 'targetId')];
        return database.transaction('rw', database.favorites, async () => {
          const existing = await database.favorites.where('[kind+targetId]').equals(pair).first();
          if (existing) return existing;
          const record = { id: JSON.stringify(pair), kind, targetId, createdAt: now() };
          await database.favorites.add(record);
          return record;
        });
      },
      remove: async (kind, targetId) => database.favorites.where('[kind+targetId]').equals([identifier(kind, 'kind'), identifier(targetId, 'targetId')]).delete(),
      list: async kind => database.favorites.where('kind').equals(identifier(kind, 'kind')).toArray(),
    },
    sessions: {
      get: get(database.sessions),
      put: async ({ id, activityId, status = 'in-progress', version = 1, payload }) => {
        if (!['in-progress', 'completed', 'abandoned'].includes(status)) throw new TypeError('Invalid session status');
        return put(database.sessions, { id: identifier(id, 'id'), activityId: identifier(activityId, 'activityId'), status, version: positiveInteger(version, 'version'), payload: requiredValue(payload, 'payload'), updatedAt: now() });
      },
      listInProgress: async activityId => database.sessions.where('[activityId+status]').equals([identifier(activityId, 'activityId'), 'in-progress']).toArray(),
      remove: remove(database.sessions),
    },
    saves: {
      get: get(database.saves),
      put: async ({ id, activityId, version = 1, payload }) => put(database.saves, { id: identifier(id, 'id'), activityId: identifier(activityId, 'activityId'), version: positiveInteger(version, 'version'), payload: requiredValue(payload, 'payload'), updatedAt: now() }),
      listByActivity: recent(database.saves),
      remove: remove(database.saves),
    },
    art: {
      get: get(database.art),
      put: async ({ id, activityId, version = 1, payload }) => put(database.art, { id: identifier(id, 'id'), activityId: identifier(activityId, 'activityId'), version: positiveInteger(version, 'version'), payload: requiredValue(payload, 'payload'), updatedAt: now() }),
      listByActivity: recent(database.art),
      remove: remove(database.art),
    },
    xpLedger: {
      award: async ({ id, activityId, xp }) => {
        const record = { id: identifier(id, 'id'), activityId: identifier(activityId, 'activityId'), xp: positiveInteger(xp, 'xp'), createdAt: now() };
        return database.transaction('rw', database.xpLedger, async () => {
          const existing = await database.xpLedger.get(record.id);
          if (existing) {
            if (existing.activityId !== record.activityId || existing.xp !== record.xp) throw new Error('XP award ID already belongs to a different award');
            return { record: existing, created: false };
          }
          await database.xpLedger.add(record);
          return { record, created: true };
        });
      },
      listByActivity: async activityId => database.xpLedger.where('activityId').equals(identifier(activityId, 'activityId')).toArray(),
    },
  };
}

let sharedRepositories;
export function getStorageRepositories() {
  if (!sharedRepositories) sharedRepositories = createStorageRepositories();
  return sharedRepositories;
}
