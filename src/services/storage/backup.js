import { SCHEMA_V1, DATABASE_VERSION } from './schema.js';
import { THEME_STORAGE_KEY, MOTION_STORAGE_KEY, SIDEBAR_STORAGE_KEY } from './preferences.js';
import { DASHBOARD_KEY } from '../../data/dashboardPreferences.js';
import { WORLD_ACTIVITY_KEY } from '../../data/worldActivity.js';
import { ACTIVITY_SESSIONS_KEY } from '../../data/activitySessions.js';
import { STATISTICS_KEY } from '../../data/activityStatistics.js';
import { ACTIVITY_FILTERS_KEY, isActivityFilters } from '../../data/activityFilters.js';
import { ACTIVITY_RECOMMENDATION_KEY, isActivityRecommendation } from '../../data/activityRecommendation.js';
import { isTheme } from '../../data/themes.js';

export const BACKUP_LIMIT = 20 * 1024 * 1024;
export const LOCAL_KEYS = Object.freeze([THEME_STORAGE_KEY, MOTION_STORAGE_KEY, SIDEBAR_STORAGE_KEY, DASHBOARD_KEY, WORLD_ACTIVITY_KEY, ACTIVITY_SESSIONS_KEY, STATISTICS_KEY, ACTIVITY_FILTERS_KEY, ACTIVITY_RECOMMENDATION_KEY]);
const TABLES = Object.keys(SCHEMA_V1);
const FORMAT = 'IdleVerse backup';
const plain = value => value !== null && typeof value === 'object' && Object.getPrototypeOf(value) === Object.prototype;
const validId = value => typeof value === 'string' && value.length > 0 && value.length <= 256 && value.trim() === value;
const timestamp = value => Number.isSafeInteger(value) && value >= 0;
const positive = value => Number.isSafeInteger(value) && value > 0;
const tag = '$idleverseBinary';
function invalid(message) { throw new Error(message); }
function toBase64(buffer) {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let offset = 0; offset < bytes.length; offset += 8192) binary += String.fromCharCode(...bytes.subarray(offset, offset + 8192));
  return btoa(binary);
}
// The version-one interchange format supports JSON, Blob and ArrayBuffer.
// Unsupported structured-clone types fail explicitly rather than losing data.
async function encode(value, depth = 0) {
  if (depth > 60) invalid('Backup contains nested or circular data that is not supported.');
  if (value === null || typeof value === 'string' || typeof value === 'boolean' || (typeof value === 'number' && Number.isFinite(value))) return value;
  if (value instanceof Blob) {
    if (value.size > BACKUP_LIMIT) invalid('An artwork file exceeds the backup size limit.');
    return { [tag]: 'blob', type: value.type, data: toBase64(await value.arrayBuffer()) };
  }
  if (value instanceof ArrayBuffer) {
    if (value.byteLength > BACKUP_LIMIT) invalid('A binary file exceeds the backup size limit.');
    return { [tag]: 'buffer', data: toBase64(value) };
  }
  if (Array.isArray(value)) return Promise.all(value.map(item => encode(item, depth + 1)));
  if (plain(value) && !Object.hasOwn(value, tag)) return Object.fromEntries(await Promise.all(Object.entries(value).map(async ([key, item]) => [key, await encode(item, depth + 1)])));
  invalid('A saved value uses an unsupported backup data type.');
}
function decode(value, depth = 0) {
  if (depth > 60) invalid('Backup nesting exceeds the supported limit.');
  if (value === null || typeof value === 'string' || typeof value === 'boolean' || (typeof value === 'number' && Number.isFinite(value))) return value;
  if (Array.isArray(value)) return value.map(item => decode(item, depth + 1));
  if (!plain(value)) invalid('Invalid backup value.');
  if (Object.hasOwn(value, tag)) {
    if (!['blob', 'buffer'].includes(value[tag]) || typeof value.data !== 'string' || (value[tag] === 'blob' && typeof value.type !== 'string')) invalid('Invalid binary backup record.');
    const bytes = Uint8Array.from(atob(value.data), character => character.charCodeAt(0));
    return value[tag] === 'blob' ? new Blob([bytes], { type: value.type }) : bytes.buffer;
  }
  return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, decode(item, depth + 1)]));
}
export function checkLocal(key, raw) {
  if (typeof raw !== 'string') invalid('Invalid local preference value.');
  if (key === THEME_STORAGE_KEY) { if (!isTheme(raw)) invalid('Invalid saved theme.'); return; }
  if (key === MOTION_STORAGE_KEY) { if (!['on','off'].includes(raw)) invalid('Invalid motion preference.'); return; }
  if (key === SIDEBAR_STORAGE_KEY) { if (!['collapsed','expanded'].includes(raw)) invalid('Invalid sidebar preference.'); return; }
  const parsed = JSON.parse(raw);
  if (!plain(parsed)) invalid('Invalid local data record.');
  if (key === ACTIVITY_FILTERS_KEY && !isActivityFilters(parsed)) invalid('Invalid activity filters.');
  if (key === ACTIVITY_RECOMMENDATION_KEY && !isActivityRecommendation(parsed)) invalid('Invalid activity recommendation settings.');
  if (key === ACTIVITY_SESSIONS_KEY && (parsed.version !== 1 || !Array.isArray(parsed.records))) invalid('Unsupported activity session format.');
}
function checkRow(table, row) {
  if (!plain(row) || !validId(row[table === 'settings' ? 'key' : 'id'])) invalid(`Invalid ${table} record.`);
  const required = field => Object.hasOwn(row, field);
  if (!timestamp(row[['favorites','xpLedger'].includes(table) ? 'createdAt' : 'updatedAt'])) invalid(`Invalid ${table} timestamp.`);
  if (table === 'settings' && !required('value')) invalid('Missing setting value.');
  if (table === 'activities' && (!validId(row.worldId) || !validId(row.type))) invalid('Invalid activity record.');
  if (table === 'favorites' && (!validId(row.kind) || !validId(row.targetId))) invalid('Invalid favorite record.');
  if (['sessions','saves','art','xpLedger'].includes(table) && !validId(row.activityId)) invalid('Invalid activity identifier.');
  if (['sessions','saves','art'].includes(table) && (!positive(row.version) || !required('payload'))) invalid('Invalid saved activity.');
  if (table === 'sessions' && !['in-progress','completed','abandoned'].includes(row.status)) invalid('Invalid session status.');
  if (table === 'xpLedger' && !positive(row.xp)) invalid('Invalid XP record.');
}
export function parseBackup(text) {
  if (typeof text !== 'string' || new Blob([text]).size > BACKUP_LIMIT) invalid('Backup exceeds the 20 MiB limit.');
  const value = JSON.parse(text);
  if (!plain(value) || value.format !== FORMAT || value.version !== 1 || value.schema !== DATABASE_VERSION || !plain(value.local) || !plain(value.tables)) invalid('This is not a supported IdleVerse backup.');
  for (const [key, raw] of Object.entries(value.local)) {
    if (!LOCAL_KEYS.includes(key)) invalid('Backup contains an unknown local storage key.');
    checkLocal(key, raw);
  }
  if (Object.keys(value.tables).length !== TABLES.length || !TABLES.every(name => Object.hasOwn(value.tables, name) && Array.isArray(value.tables[name]))) invalid('Backup database tables do not match this version.');
  const tables = {};
  for (const name of TABLES) {
    const ids = new Set();
    const pairs = new Set();
    tables[name] = value.tables[name].map(encoded => {
      const row = decode(encoded);
      checkRow(name, row);
      const id = row[name === 'settings' ? 'key' : 'id'];
      if (ids.has(id)) invalid(`Duplicate ${name} record.`);
      ids.add(id);
      if (name === 'favorites') {
        const pair = JSON.stringify([row.kind, row.targetId]);
        if (pairs.has(pair)) invalid('Duplicate favorite.');
        pairs.add(pair);
      }
      return row;
    });
  }
  return { local: value.local, tables };
}
function readLocal(storage) {
  return Object.fromEntries(LOCAL_KEYS.map(key => [key, storage.getItem(key)]).filter(([,value]) => value !== null));
}
function replaceLocal(storage, values) {
  for (const key of LOCAL_KEYS) {
    if (Object.hasOwn(values,key)) storage.setItem(key, values[key]);
    else storage.removeItem(key);
  }
}
export function createBackupService({ database, storage, flush = async () => {} }) {
  const dbTables = TABLES.map(name => database.table(name));
  async function snapshot() {
    await flush();
    const local = readLocal(storage);
    const records = await database.transaction('r', dbTables, async () => Object.fromEntries(await Promise.all(dbTables.map(async table => [table.name, await table.toArray()]))));
    return { local, records };
  }
  async function replace({ local, tables }) {
    await flush();
    const previous = readLocal(storage);
    let localTouched = false;
    try {
      await database.transaction('rw', dbTables, async () => {
        for (const table of dbTables) {
          await table.clear();
          if (tables[table.name].length) await table.bulkAdd(tables[table.name]);
        }
        localTouched = true;
        replaceLocal(storage, local);
      });
    } catch (error) {
      if (localTouched) {
        try { replaceLocal(storage, previous); }
        catch { throw new Error('Storage operation failed and local rollback was blocked. Check your browser storage and restore a backup.'); }
      }
      throw error;
    }
  }
  return {
    async exportBackup() {
      const { local, records } = await snapshot();
      const tables = await encode(records);
      const text = JSON.stringify({ format: FORMAT, version: 1, schema: DATABASE_VERSION, exportedAt: new Date().toISOString(), local, tables }, null, 2);
      parseBackup(text); // do not offer a file this application cannot restore
      return text;
    },
    async restore(text) { const backup = parseBackup(text); await replace(backup); },
    async reset() { await replace({ local: {}, tables: Object.fromEntries(TABLES.map(name => [name, []])) }); },
    async information() {
      const { local, records } = await snapshot();
      return { localKeys: Object.keys(local).length, localBytes: new Blob([JSON.stringify(local)]).size, databaseRecords: Object.values(records).reduce((total, rows) => total + rows.length, 0) };
    },
  };
}
