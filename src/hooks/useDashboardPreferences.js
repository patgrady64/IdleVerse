import { useState } from 'react';
import { DASHBOARD_KEY, normalizeDashboard, readDashboard } from '../data/dashboardPreferences.js';

function load() {
  try { return readDashboard(window.localStorage); }
  catch { return normalizeDashboard(null); }
}

export default function useDashboardPreferences() {
  const [preferences, setPreferences] = useState(load);
  const [durable, setDurable] = useState(true);
  function update(value) {
    const next = normalizeDashboard(value);
    setPreferences(next);
    try {
      window.localStorage.setItem(DASHBOARD_KEY, JSON.stringify(next));
      setDurable(true);
    } catch { setDurable(false); }
  }
  return { preferences, durable, update };
}
