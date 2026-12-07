import { useEffect, useRef, useState } from 'react';
import { preferenceStore } from '../services/storage/preferences.js';

// Explicit writes are immediate; asynchronous recovery cannot replace a newer choice.
export default function useStoredPreference(key) {
  const [value, setValue] = useState(() => preferenceStore.read(key));
  const [durable, setDurable] = useState(true);
  const current = useRef(value);
  const revision = useRef(0);
  const mounted = useRef(false);
  useEffect(() => {
    mounted.current = true;
    let active = true;
    const started = revision.current;
    void preferenceStore.hydrate(key).then(result => {
      if (!active || revision.current !== started || !result) return;
      if (JSON.stringify(current.current) !== JSON.stringify(result.value)) {
        current.current = result.value;
        setValue(result.value);
      }
      setDurable(result.durable);
    });
    return () => { active = false; mounted.current = false; };
  }, [key]);
  function update(next) {
    const started = ++revision.current;
    const result = preferenceStore.write(key, typeof next === 'function' ? next(current.current) : next);
    current.current = result.value;
    setValue(result.value);
    setDurable(result.durable);
    if (!result.durable && result.fallbackAvailable) void result.mirrored.then(saved => {
      if (mounted.current && revision.current === started && saved) setDurable(true);
    });
  }
  return { value, update, durable };
}
