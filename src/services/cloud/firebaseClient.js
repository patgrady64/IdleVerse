import { readFirebaseConfig } from './publicConfig.js';

const APP_NAME = 'idleverse';

// Lazy, explicitly requested initialization. Guest browsing does not load Firebase.
// A named app prevents accidentally using a different host application's default app.
export async function getIdleVerseFirebaseApp(config = readFirebaseConfig()) {
  if (!config) throw new Error('IdleVerse Firebase configuration is incomplete.');
  const { getApps, initializeApp } = await import('firebase/app');
  const existing = getApps().find(app => app.name === APP_NAME);
  if (existing) {
    if (Object.keys(config).some(key => existing.options[key] !== config[key])) {
      throw new Error('IdleVerse Firebase configuration changed. Reload the application.');
    }
    return existing;
  }
  return initializeApp(config, APP_NAME);
}
