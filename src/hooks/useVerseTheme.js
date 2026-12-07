import { useEffect, useState } from 'react';
import { DEFAULT_THEME, isTheme } from '../data/themes.js';

export const THEME_STORAGE_KEY = 'idleverse:preferences:theme:v1';
function readTheme() {
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    return isTheme(stored) ? stored : DEFAULT_THEME;
  } catch {
    return DEFAULT_THEME;
  }
}
export default function useVerseTheme() {
  const [theme, setTheme] = useState(readTheme);
  useEffect(() => {
    try { window.localStorage.setItem(THEME_STORAGE_KEY, theme); }
    catch { /* In-memory preferences remain available. */ }
  }, [theme]);
  function chooseTheme(id) {
    if (isTheme(id)) setTheme(id);
  }
  return [theme, chooseTheme];
}
