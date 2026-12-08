import { encodeCloudPayload } from './cloudState.js';
import { LOCAL_KEYS, checkLocal } from '../storage/backup.js';
import { THEME_STORAGE_KEY, MOTION_STORAGE_KEY, SIDEBAR_STORAGE_KEY } from '../storage/preferences.js';
import { DASHBOARD_KEY, normalizeDashboard } from '../../data/dashboardPreferences.js';
import { WORLD_ACTIVITY_KEY, normalizeWorldActivity } from '../../data/worldActivity.js';
import { ACTIVITY_SESSIONS_KEY, normalizeActivitySessions } from '../../data/activitySessions.js';
import { STATISTICS_KEY, normalizeStatistics } from '../../data/activityStatistics.js';
import { ACTIVITY_FILTERS_KEY, normalizeActivityFilters } from '../../data/activityFilters.js';
import { ACTIVITY_RECOMMENDATION_KEY, normalizeActivityRecommendation } from '../../data/activityRecommendation.js';
import { DEFAULT_THEME } from '../../data/themes.js';

export const SYNC_KEY = 'idleverse:cloud-sync:v1';
export const PROFILE_SECTION = 'localProfile';
const preferenceKeys = [THEME_STORAGE_KEY, MOTION_STORAGE_KEY, SIDEBAR_STORAGE_KEY, DASHBOARD_KEY];
const normalizers = {
  [DASHBOARD_KEY]: normalizeDashboard, [WORLD_ACTIVITY_KEY]: normalizeWorldActivity,
  [ACTIVITY_SESSIONS_KEY]: normalizeActivitySessions, [STATISTICS_KEY]: normalizeStatistics,
  [ACTIVITY_FILTERS_KEY]: normalizeActivityFilters, [ACTIVITY_RECOMMENDATION_KEY]: normalizeActivityRecommendation,
};
const defaultRaw = key => key === THEME_STORAGE_KEY ? DEFAULT_THEME : key === MOTION_STORAGE_KEY ? 'on' : key === SIDEBAR_STORAGE_KEY ? 'expanded' : JSON.stringify(normalizers[key](null));
// Canonical defaults prevent harmless startup writes from producing false conflicts.
export function normalizeProfile(value) {
  if (!value || value.version !== 1 || !value.local || Object.getPrototypeOf(value.local) !== Object.prototype || Object.keys(value).some(key => !['version','local'].includes(key))) throw new Error('Unsupported cloud profile.');
  for (const [key, raw] of Object.entries(value.local)) {
    if (!LOCAL_KEYS.includes(key)) throw new Error('Unknown profile data.');
    checkLocal(key, raw);
    if (normalizers[key]) encodeCloudPayload(JSON.parse(raw));
  }
  const local = Object.fromEntries(LOCAL_KEYS.map(key => {
    const raw = value.local[key] ?? defaultRaw(key);
    return [key, normalizers[key] ? JSON.stringify(normalizers[key](JSON.parse(raw))) : raw];
  }));
  const profile = { version: 1, local };
  encodeCloudPayload(profile);
  return profile;
}
export function readProfile(storage) {
  return normalizeProfile({ version: 1, local: Object.fromEntries(LOCAL_KEYS.map(key => [key, storage.getItem(key)]).filter(([,raw]) => raw !== null)) });
}
export const profileText = value => JSON.stringify(normalizeProfile(value));
export function readSyncMeta(storage) {
  try {
    const value = JSON.parse(storage.getItem(SYNC_KEY));
    if (value && typeof value.enabled === 'boolean') {
      const baseline = value.baseline;
      if (baseline === null) return { enabled: value.enabled, baseline: null };
      if (Number.isSafeInteger(baseline?.revision) && baseline.revision >= 1 && typeof baseline.text === 'string') {
        return { enabled: value.enabled, baseline: { revision: baseline.revision, text: profileText(JSON.parse(baseline.text)) } };
      }
    }
  } catch { /* invalid metadata never enables sync */ }
  return { enabled: false, baseline: null };
}
export function writeSyncMeta(storage, meta) { storage.setItem(SYNC_KEY, JSON.stringify(meta)); }
export function planSync(local, remote, baseline) {
  const text = profileText(local);
  if (!remote) return baseline ? 'conflict' : 'upload';
  const remoteText = profileText(remote.value);
  if (text === remoteText) return 'equal';
  if (baseline && remote.revision === baseline.revision && remoteText === baseline.text) return 'upload';
  if (baseline && text === baseline.text) return 'download';
  return 'conflict';
}
export function mergeGuestProfile(account, guest) {
  const local = { ...normalizeProfile(account).local };
  const source = normalizeProfile(guest).local;
  // Copy only fields still at their default. Never silently merge two histories or drafts.
  for (const key of LOCAL_KEYS) if (local[key] === defaultRaw(key)) local[key] = source[key];
  return normalizeProfile({ version: 1, local });
}
// Only called from Overview, behind a modal. Mirror preference records in the
// same transaction; otherwise stale DB recovery could revive removed values.
export async function applyProfile(scope, value, expected, active = () => true) {
  const next = normalizeProfile(value);
  await scope.preferences.flush();
  const database = await scope.database();
  const storage = scope.storage;
  const previous = Object.fromEntries(LOCAL_KEYS.map(key => [key, storage.getItem(key)]));
  if (!active() || profileText(readProfile(storage)) !== expected) throw new Error('Local data changed. Review again before restoring.');
  let touched = false;
  try {
    await database.transaction('rw', database.settings, async () => {
      for (const key of preferenceKeys) {
        const raw = next.local[key];
        const value = key === MOTION_STORAGE_KEY ? raw === 'on' : key === SIDEBAR_STORAGE_KEY ? raw === 'collapsed' : key === DASHBOARD_KEY ? JSON.parse(raw) : raw;
        await database.settings.put({ key, value, updatedAt: Date.now() });
      }
      if (!active() || profileText(readProfile(storage)) !== expected) throw new Error('Local data changed. Review again before restoring.');
      touched = true;
      for (const key of LOCAL_KEYS) storage.setItem(key, next.local[key]);
    });
  } catch (error) {
    if (touched) for (const key of LOCAL_KEYS) {
      if (previous[key] === null) storage.removeItem(key); else storage.setItem(key, previous[key]);
    }
    throw error;
  }
}
