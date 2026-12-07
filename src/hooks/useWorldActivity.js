import { useEffect, useState } from 'react';
import { normalizeWorldActivity, readWorldActivity, recordWorldVisit, toggleFavoriteWorld, WORLD_ACTIVITY_KEY } from '../data/worldActivity.js';

function load() {
  try { return readWorldActivity(window.localStorage); }
  catch { return normalizeWorldActivity(null); }
}

export default function useWorldActivity(worldId) {
  const [activity, setActivity] = useState(load);
  useEffect(() => {
    if (worldId) setActivity(previous => recordWorldVisit(previous, worldId));
  }, [worldId]);
  useEffect(() => {
    try { window.localStorage.setItem(WORLD_ACTIVITY_KEY, JSON.stringify(activity)); }
    catch { /* The current session still works if storage is unavailable. */ }
  }, [activity]);
  return {
    ...activity,
    toggleFavorite: id => setActivity(previous => toggleFavoriteWorld(previous, id)),
    clearRecent: () => setActivity(previous => ({ ...previous, recent: [] })),
  };
}
