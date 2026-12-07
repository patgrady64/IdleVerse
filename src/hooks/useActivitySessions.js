import { useRef, useState } from 'react';
import { normalizeActivitySessions, readActivitySessions, saveScratchpad, writeActivitySessions } from '../data/activitySessions.js';

function load() {
  try { return readActivitySessions(window.localStorage); }
  catch { return { sessions: normalizeActivitySessions(null), durable: false }; }
}

export default function useActivitySessions() {
  const [state, setState] = useState(load);
  const current = useRef(state.sessions);
  function updateScratchpad(text) {
    const next = saveScratchpad(current.current, text);
    current.current = next;
    let durable = false;
    // Save synchronously in the input event so immediate navigation cannot drop the last edit.
    try { durable = writeActivitySessions(window.localStorage, next); } catch { /* blocked storage */ }
    setState({ sessions: next, durable });
  }
  return { ...state, updateScratchpad };
}
