import { DASHBOARD_KEY } from '../data/dashboardPreferences.js';
import useStoredPreference from './useStoredPreference.js';

export default function useDashboardPreferences() {
  const { value, update, durable } = useStoredPreference(DASHBOARD_KEY);
  return { preferences: value, durable, update };
}
