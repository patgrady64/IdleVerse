import { isTheme } from '../data/themes.js';
import { THEME_STORAGE_KEY } from '../services/storage/preferences.js';
import useStoredPreference from './useStoredPreference.js';

export { THEME_STORAGE_KEY };
export default function useVerseTheme() {
  const { value, update } = useStoredPreference(THEME_STORAGE_KEY);
  return [value, id => { if (isTheme(id)) update(id); }];
}
