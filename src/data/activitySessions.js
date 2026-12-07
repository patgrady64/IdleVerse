// Versioned, local activity saves. Add an explicit validator for each new activity type.
export const ACTIVITY_SESSIONS_KEY = 'idleverse:activities:sessions:v1';
export const SCRATCHPAD_ID = 'workshop-scratchpad';
export const SCRATCHPAD_LIMIT = 20000;
export const activityRegistry = Object.freeze({
  [SCRATCHPAD_ID]: Object.freeze({ worldId: 'workshop', title: 'Creative scratchpad', type: 'writing-draft' }),
});

function normalizeRecord(record) {
  if (!record || !Object.hasOwn(activityRegistry, record.id)) return null;
  const definition = activityRegistry[record.id];
  if (record.type !== definition.type || record.version !== 1) return null;
  if (!Number.isSafeInteger(record.updatedAt) || record.updatedAt < 0 || record.updatedAt > 8640000000000000) return null;
  if (definition.type === 'writing-draft') {
    const text = record.payload?.text;
    if (typeof text !== 'string' || text.length === 0 || text.length > SCRATCHPAD_LIMIT) return null;
    return { id: record.id, type: definition.type, version: 1, updatedAt: record.updatedAt, payload: { text } };
  }
  return null;
}

export function normalizeActivitySessions(value) {
  if (value?.version !== 1 || !Array.isArray(value.records)) return { version: 1, records: [] };
  const unique = new Map();
  for (const raw of value.records) {
    const record = normalizeRecord(raw);
    if (record && (!unique.has(record.id) || unique.get(record.id).updatedAt <= record.updatedAt)) unique.set(record.id, record);
  }
  return { version: 1, records: [...unique.values()].sort((a, b) => b.updatedAt - a.updatedAt) };
}

export function readActivitySessions(storage) {
  try {
    const raw = storage.getItem(ACTIVITY_SESSIONS_KEY);
    // Malformed or unsupported data is ignored, but not overwritten merely by opening the app.
    let value = null;
    try { value = JSON.parse(raw); } catch { /* invalid JSON */ }
    return { sessions: normalizeActivitySessions(value), durable: true };
  } catch { return { sessions: normalizeActivitySessions(null), durable: false }; }
}

export function writeActivitySessions(storage, sessions) {
  try { storage.setItem(ACTIVITY_SESSIONS_KEY, JSON.stringify(sessions)); return true; }
  catch { return false; }
}

export function saveScratchpad(sessions, text, updatedAt = Date.now()) {
  if (typeof text !== 'string' || text.length > SCRATCHPAD_LIMIT) return sessions;
  const remaining = sessions.records.filter(record => record.id !== SCRATCHPAD_ID);
  if (text === '') return { version: 1, records: remaining };
  const record = normalizeRecord({ id: SCRATCHPAD_ID, type: 'writing-draft', version: 1, updatedAt, payload: { text } });
  if (!record) return sessions;
  return normalizeActivitySessions({ version: 1, records: [...remaining, record] });
}
