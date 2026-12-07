import { MOTION_STORAGE_KEY } from '../services/storage/preferences.js';
import useStoredPreference from './useStoredPreference.js';

export { MOTION_STORAGE_KEY };
// The CSS reduced-motion media query always takes precedence.
export default function useCosmicMotion() {
  const { value, update } = useStoredPreference(MOTION_STORAGE_KEY);
  return [value, update];
}
