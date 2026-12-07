import { useRef, useState } from 'react';
import { preferenceStore } from '../services/storage/preferences.js';

// Writes happen in the event, not in a React state updater or mount effect.
// This preserves the immediate local-save behavior, including under StrictMode.
export default function useStoredPreference(key) {
  const [value, setValue] = useState(() => preferenceStore.read(key));
  const [durable, setDurable] = useState(true);
  const current = useRef(value);
  function update(next) {
    const result = preferenceStore.write(key, typeof next === 'function' ? next(current.current) : next);
    current.current = result.value;
    setValue(result.value);
    setDurable(result.durable);
  }
  return { value, update, durable };
}
