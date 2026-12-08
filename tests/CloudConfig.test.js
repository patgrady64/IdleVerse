import { describe, expect, it, vi } from 'vitest';
import { readFirebaseConfig, readSupportUrl } from '../src/services/cloud/publicConfig.js';
import { getIdleVerseFirebaseApp } from '../src/services/cloud/firebaseClient.js';

const env = {
  VITE_FIREBASE_API_KEY: 'test-public-key',
  VITE_FIREBASE_AUTH_DOMAIN: 'test-idleverse.firebaseapp.com',
  VITE_FIREBASE_PROJECT_ID: 'test-idleverse',
  VITE_FIREBASE_APP_ID: '1:123:web:abc',
};
const sdk = vi.hoisted(() => ({ getApps: vi.fn(), initializeApp: vi.fn() }));
vi.mock('firebase/app', () => sdk);

describe('optional cloud configuration', () => {
  it('leaves guest mode available when configuration is empty or incomplete', () => {
    expect(readFirebaseConfig({})).toBeNull();
    expect(readFirebaseConfig({ ...env, VITE_FIREBASE_APP_ID: '' })).toBeNull();
  });
  it('reads only public configuration values and trims whitespace', () => {
    expect(readFirebaseConfig({ ...env, VITE_FIREBASE_API_KEY: ' test-public-key ', PRIVATE_KEY: 'ignored' })).toEqual({ apiKey: 'test-public-key', authDomain: 'test-idleverse.firebaseapp.com', projectId: 'test-idleverse', appId: '1:123:web:abc' });
  });
  it('rejects malformed host and project values', () => {
    expect(readFirebaseConfig({ ...env, VITE_FIREBASE_AUTH_DOMAIN: 'https://test-idleverse.firebaseapp.com' })).toBeNull();
    expect(readFirebaseConfig({ ...env, VITE_FIREBASE_PROJECT_ID: '../bad' })).toBeNull();
  });
  it('rejects initialization without configuration', async () => {
    await expect(getIdleVerseFirebaseApp(null)).rejects.toThrow('incomplete');
  });
  it('creates a named Firebase app without reusing the host default', async () => {
    const config = readFirebaseConfig(env);
    const app = { name: 'idleverse', options: config };
    sdk.getApps.mockReturnValue([{ name: '[DEFAULT]', options: {} }]);
    sdk.initializeApp.mockReturnValue(app);
    expect(await getIdleVerseFirebaseApp(config)).toBe(app);
    expect(sdk.initializeApp).toHaveBeenCalledWith(config, 'idleverse');
    sdk.getApps.mockReturnValue([app]);
    expect(await getIdleVerseFirebaseApp(config)).toBe(app);
    await expect(getIdleVerseFirebaseApp({ ...config, projectId: 'another-project' })).rejects.toThrow('changed');
  });
});

describe('optional creator support link', () => {
  it('accepts an explicitly configured HTTPS creator page', () => {
    expect(readSupportUrl({ VITE_BUY_ME_A_COFFEE_URL: ' https://buymeacoffee.com/example_creator ' })).toBe('https://buymeacoffee.com/example_creator');
  });
  it('rejects absent, spoofed, insecure and non-creator-shaped URLs', () => {
    expect(readSupportUrl({})).toBeNull();
    for (const url of ['http://buymeacoffee.com/example', 'https://buymeacoffee.com.evil.example/example', 'https://buymeacoffee.com@evil.example/example', 'https://buymeacoffee.com/', 'https://buymeacoffee.com/example?redirect=elsewhere', 'javascript:alert(1)']) {
      expect(readSupportUrl({ VITE_BUY_ME_A_COFFEE_URL: url })).toBeNull();
    }
  });
});
