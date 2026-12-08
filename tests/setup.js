import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, beforeEach, vi } from 'vitest';

// Never let a developer's real .env.local initiate Firebase or external links in tests.
beforeEach(() => {
  vi.stubEnv('VITE_FIREBASE_API_KEY', '');
  vi.stubEnv('VITE_BUY_ME_A_COFFEE_URL', '');
});
afterEach(() => { cleanup(); vi.unstubAllEnvs(); });
