import { useStorageScope } from '../services/storage/StorageScope.jsx';
import { useCallback, useEffect, useRef, useState } from 'react';
import { STATISTICS_KEY, addActivity, clearStatistics, normalizeStatistics, readStatistics } from '../data/activityStatistics.js';

function load(storage) {
  try { return { statistics: readStatistics(storage), durable: true }; }
  catch { return { statistics: normalizeStatistics(null), durable: false }; }
}

export default function useActivityStatistics(worldId) {
  const { storage } = useStorageScope();
  const [state, setState] = useState(() => load(storage));
  const current = useRef(state.statistics);
  const lastWorld = useRef(null);
  const clearedAt = useRef(0);
  const commit = useCallback(transform => {
    const next = transform(current.current);
    if (next === current.current) return;
    current.current = next;
    let durable = false;
    try { storage.setItem(STATISTICS_KEY, JSON.stringify(next)); durable = true; }
    catch { /* Statistics remain available for this session. */ }
    setState({ statistics: next, durable });
  }, [storage]);
  const enabled = state.statistics.enabled;

  useEffect(() => {
    if (!enabled || !worldId) { lastWorld.current = null; return; }
    if (lastWorld.current !== worldId) {
      lastWorld.current = worldId;
      commit(previous => addActivity(previous, worldId, { visits: 1 }));
    }
    let started = document.visibilityState === 'visible' ? Date.now() : null;
    function checkpoint() {
      const now = Date.now();
      if (started !== null) {
        // Cap a delayed tick so suspended computers do not accrue hours of time.
        const elapsed = Math.min(10000, Math.max(0, now - Math.max(started, clearedAt.current)));
        if (elapsed) commit(previous => addActivity(previous, worldId, { milliseconds: elapsed, date: new Date(now) }));
      }
      started = document.visibilityState === 'visible' ? now : null;
    }
    const timer = window.setInterval(checkpoint, 5000);
    document.addEventListener('visibilitychange', checkpoint);
    function suspend() { checkpoint(); started = null; }
    window.addEventListener('pagehide', suspend);
    window.addEventListener('pageshow', checkpoint);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', checkpoint);
      window.removeEventListener('pagehide', suspend);
      window.removeEventListener('pageshow', checkpoint);
      checkpoint();
    };
  }, [worldId, enabled, commit]);

  return { ...state, setEnabled: enabled => commit(previous => ({ ...previous, enabled: enabled === true })), clear: () => { clearedAt.current = Date.now(); commit(clearStatistics); } };
}
