import { useStorageScope } from '../services/storage/StorageScope.jsx';
import { useRef, useState } from 'react';
import { normalizeActivitySessions, readActivitySessions, saveScratchpad, writeActivitySessions } from '../data/activitySessions.js';

function load(storage) {
  try { return readActivitySessions(storage); }
  catch { return { sessions: normalizeActivitySessions(null), durable: false }; }
}

export default function useActivitySessions() {
  const { storage } = useStorageScope();
  const [state, setState] = useState(() => load(storage));
  const current = useRef(state.sessions);
  function updateScratchpad(text) {
    const next = saveScratchpad(current.current, text);
    current.current = next;
    let durable = false;
    // Save synchronously in the input event so immediate navigation cannot drop the last edit.
    try { durable = writeActivitySessions(storage, next); } catch { /* blocked storage */ }
    setState({ sessions: next, durable });
  }
  return { ...state, updateScratchpad };
}
