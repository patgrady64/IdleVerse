import { DEFAULT_THEME, isTheme } from '../../data/themes.js';
import { DASHBOARD_KEY, normalizeDashboard } from '../../data/dashboardPreferences.js';

export const THEME_STORAGE_KEY = 'idleverse:preferences:theme:v1';
export const MOTION_STORAGE_KEY = 'idleverse:preferences:motion:v1';
export const SIDEBAR_STORAGE_KEY = 'idleverse:preferences:sidebar:v1';

const booleanCodec = (defaultValue, yes, no) => ({
  normalize: value => typeof value === 'boolean' ? value : defaultValue,
  valid: value => typeof value === 'boolean',
  validRaw: raw => raw === yes || raw === no,
  decode: raw => raw === yes ? true : raw === no ? false : defaultValue,
  encode: value => value ? yes : no,
});
const isLayout = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const codecs = Object.freeze({
  [THEME_STORAGE_KEY]: {
    normalize: value => isTheme(value) ? value : DEFAULT_THEME,
    valid: isTheme,
    validRaw: isTheme,
    decode: raw => isTheme(raw) ? raw : DEFAULT_THEME,
    encode: value => value,
  },
  [MOTION_STORAGE_KEY]: booleanCodec(true, 'on', 'off'),
  [SIDEBAR_STORAGE_KEY]: booleanCodec(false, 'collapsed', 'expanded'),
  [DASHBOARD_KEY]: {
    normalize: normalizeDashboard,
    valid: isLayout,
    validRaw: raw => raw !== null && isLayout(JSON.parse(raw)),
    decode: raw => normalizeDashboard(JSON.parse(raw)),
    encode: value => JSON.stringify(value),
  },
});
function codecFor(key) {
  if (!Object.hasOwn(codecs, key)) throw new TypeError('Unknown IdleVerse preference key');
  return codecs[key];
}

// Local valid values win, including when both stores disagree. Hydration only
// seeds missing DB rows, and recovers missing/invalid local values from valid DB rows.
export function createPreferenceStore({ getStorage, getSettings = async () => null }) {
  const pending = new Map();
  const revisions = new Map();
  function local(key, codec) {
    try {
      const raw = getStorage().getItem(key);
      return codec.validRaw(raw) ? { value: codec.decode(raw) } : null;
    } catch { return null; }
  }
  function saveLocal(key, encoded) {
    try { getStorage().setItem(key, encoded); return true; }
    catch { return false; }
  }
  function enqueue(key, task) {
    const next = (pending.get(key) ?? Promise.resolve()).then(task);
    pending.set(key, next);
    const clear = () => { if (pending.get(key) === next) pending.delete(key); };
    void next.then(clear, clear);
    return next;
  }
  return {
    async flush() {
      while (pending.size) await Promise.allSettled([...pending.values()]);
    },
    read(key) {
      const codec = codecFor(key);
      return local(key, codec)?.value ?? codec.normalize(undefined);
    },
    hydrate(key) {
      const codec = codecFor(key);
      const revision = revisions.get(key) ?? 0;
      const current = () => (revisions.get(key) ?? 0) === revision;
      return enqueue(key, async () => {
        try {
          if (!current()) return null;
          const settings = await getSettings();
          if (!settings || !current()) return null;
          const existing = local(key, codec);
          if (existing) {
            await settings.setIfMissing(key, existing.value);
            return current() ? { value: existing.value, durable: true, source: 'localStorage' } : null;
          }
          const record = await settings.get(key);
          if (!current() || !record || !codec.valid(record.value)) return null;
          // A different tab may have supplied valid local data during the read.
          const latest = local(key, codec);
          if (latest) return { value: latest.value, durable: true, source: 'localStorage' };
          const value = codec.normalize(record.value);
          saveLocal(key, codec.encode(value));
          return { value, durable: true, source: 'indexeddb' };
        } catch { return null; }
      });
    },
    write(key, input) {
      const codec = codecFor(key);
      revisions.set(key, (revisions.get(key) ?? 0) + 1);
      const value = codec.normalize(input);
      const encoded = codec.encode(value);
      const durable = saveLocal(key, encoded);
      const snapshot = codec.decode(encoded);
      const mirrored = enqueue(key, async () => {
        try {
          const settings = await getSettings();
          if (!settings) return false;
          await settings.set(key, snapshot);
          return true;
        } catch { return false; }
      });
      // A readable but older local value still wins at the next startup.
      const existing = durable ? null : local(key, codec);
      const fallbackAvailable = !existing || codec.encode(existing.value) === encoded;
      return { value, durable, mirrored, fallbackAvailable };
    },
  };
}

export const preferenceStore = createPreferenceStore({
  getStorage: () => window.localStorage,
  getSettings: async () => {
    if (!window.indexedDB) return null;
    const { getStorageRepositories } = await import('./repositories.js');
    return getStorageRepositories().settings;
  },
});
