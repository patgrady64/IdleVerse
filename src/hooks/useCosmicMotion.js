import { useEffect, useState } from 'react';

export const MOTION_STORAGE_KEY = 'idleverse:preferences:motion:v1';

function readMotionPreference() {
  try {
    return window.localStorage.getItem(MOTION_STORAGE_KEY) !== 'off';
  } catch {
    return true;
  }
}

// The CSS reduced-motion media query always takes precedence over this preference.
export default function useCosmicMotion() {
  const [enabled, setEnabled] = useState(readMotionPreference);
  useEffect(() => {
    try {
      window.localStorage.setItem(MOTION_STORAGE_KEY, enabled ? 'on' : 'off');
    } catch {
      // Storage may be disabled. The current session remains functional.
    }
  }, [enabled]);
  return [enabled, setEnabled];
}
