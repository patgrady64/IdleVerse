import { useStorageScope } from '../services/storage/StorageScope.jsx';
import { useEffect, useState } from 'react';
import { normalizeWorldActivity, readWorldActivity, recordWorldVisit, toggleFavoriteWorld, WORLD_ACTIVITY_KEY } from '../data/worldActivity.js';

function load(storage) {
  try { return readWorldActivity(storage); }
  catch { return normalizeWorldActivity(null); }
}

export default function useWorldActivity(worldId) {
  const { storage } = useStorageScope();
  const [activity, setActivity] = useState(() => load(storage));
  useEffect(() => {
    if (worldId) setActivity(previous => recordWorldVisit(previous, worldId));
  }, [worldId]);
  useEffect(() => {
    try { storage.setItem(WORLD_ACTIVITY_KEY, JSON.stringify(activity)); }
    catch { /* The current session still works if storage is unavailable. */ }
  }, [activity, storage]);
  return {
    ...activity,
    toggleFavorite: id => setActivity(previous => toggleFavoriteWorld(previous, id)),
    clearRecent: () => setActivity(previous => ({ ...previous, recent: [] })),
  };
}
