import { DEFAULT_THEME, isTheme } from '../../data/themes.js';
import { DASHBOARD_KEY, normalizeDashboard } from '../../data/dashboardPreferences.js';

export const THEME_STORAGE_KEY = 'idleverse:preferences:theme:v1';
export const MOTION_STORAGE_KEY = 'idleverse:preferences:motion:v1';
export const SIDEBAR_STORAGE_KEY = 'idleverse:preferences:sidebar:v1';

const booleanCodec = (defaultValue, yes, no) => ({
  normalize: value => typeof value === 'boolean' ? value : defaultValue,
  decode: raw => raw === yes ? true : raw === no ? false : defaultValue,
  encode: value => value ? yes : no,
});
const codecs = Object.freeze({
  [THEME_STORAGE_KEY]: {
    normalize: value => isTheme(value) ? value : DEFAULT_THEME,
    decode: raw => isTheme(raw) ? raw : DEFAULT_THEME,
    encode: value => value,
  },
  [MOTION_STORAGE_KEY]: booleanCodec(true, 'on', 'off'),
  [SIDEBAR_STORAGE_KEY]: booleanCodec(false, 'collapsed', 'expanded'),
  [DASHBOARD_KEY]: {
    normalize: normalizeDashboard,
    decode: raw => normalizeDashboard(JSON.parse(raw)),
    encode: value => JSON.stringify(value),
  },
});
function codecFor(key) {
  if (!Object.hasOwn(codecs, key)) throw new TypeError('Unknown IdleVerse preference key');
  return codecs[key];
}

// Local storage remains authoritative until the migration/recovery step.
// Only explicit changes are mirrored; mounting the UI never writes defaults.
export function createPreferenceStore({ getStorage, getSettings = async () => null }) {
  const pending = new Map();
  return {
    read(key) {
      const codec = codecFor(key);
      try { return codec.decode(getStorage().getItem(key)); }
      catch { return codec.normalize(undefined); }
    },
    write(key, input) {
      const codec = codecFor(key);
      const value = codec.normalize(input);
      const encoded = codec.encode(value);
      try { getStorage().setItem(key, encoded); }
      catch { return { value, durable: false, mirrored: Promise.resolve(false) }; }

      // Snapshot the value and serialize writes for the same key, so a slower
      // older write cannot overwrite a more recent explicit choice.
      const snapshot = codec.decode(encoded);
      const mirrored = (pending.get(key) ?? Promise.resolve()).then(async () => {
        try {
          const settings = await getSettings();
          if (!settings) return false;
          await settings.set(key, snapshot);
          return true;
        } catch { return false; }
      });
      pending.set(key, mirrored);
      void mirrored.then(() => { if (pending.get(key) === mirrored) pending.delete(key); });
      return { value, durable: true, mirrored };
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
