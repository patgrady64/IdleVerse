import { describe, expect, it, vi } from 'vitest';
import { CLOUD_SECTIONS, createCloudStateService, decodeCloudRecord, encodeCloudPayload, getIdleVerseCloudState } from '../src/services/cloud/cloudState.js';

const stamp = { toMillis: () => 123 };
const record = (revision = 1) => ({ schemaVersion: 1, revision, updatedAt: stamp, payload: '{"theme":"midnight"}' });
const snap = value => ({ exists: () => value !== null, data: () => value });
function fixture(value = null) {
  const auth = { currentUser: { uid: 'alice', emailVerified: true }, authStateReady: vi.fn().mockResolvedValue() };
  const db = {};
  const transaction = { get: vi.fn().mockResolvedValue(snap(value)), set: vi.fn() };
  const sdk = { doc: vi.fn((_, ...path) => path.join('/')), getDocFromServer: vi.fn().mockResolvedValue(snap(value)),
    runTransaction: vi.fn((_, callback) => callback(transaction)), serverTimestamp: vi.fn(() => stamp) };
  return { auth, sdk, transaction, service: createCloudStateService(auth, db, sdk) };
}
describe('Cloud state foundation', () => {
  it('accepts only supported JSON objects and round-trips nested arrays', () => {
    expect(CLOUD_SECTIONS).toHaveLength(9);
    const value = { nested: [[1, true, null, 'hello']] };
    expect(decodeCloudRecord({ ...record(), payload: encodeCloudPayload(value) }).value).toEqual(value);
  });
  it('rejects unsafe or unsupported data including cycles and nonfinite numbers', () => {
    const cyclic = {}; cyclic.self = cyclic;
    for (const value of [[], { x: undefined }, { x: NaN }, { x: new Date() }, cyclic, JSON.parse('{"__proto__":{}}')]) {
      expect(() => encodeCloudPayload(value)).toThrow();
    }
  });
  it('enforces the UTF-8 size limit', () => {
    expect(() => encodeCloudPayload({ text: 'é'.repeat(100001) })).toThrow(/bytes/);
  });
  it('rejects malformed and unsupported records', () => {
    for (const value of [{ ...record(), schemaVersion: 2 }, { ...record(), payload: '{' }, { ...record(), revision: 0 }]) {
      expect(() => decodeCloudRecord(value)).toThrow();
    }
  });
  it('rejects missing config without initializing Firebase', async () => {
    await expect(getIdleVerseCloudState(null)).rejects.toMatchObject({ code: 'cloud/not-configured' });
  });
  it('returns missing records as null and reads from the server', async () => {
    const { service, sdk } = fixture();
    expect(await service.read('alice', 'preferences')).toBeNull();
    expect(sdk.getDocFromServer).toHaveBeenCalledWith('users/alice/state/preferences');
  });
  it('reads existing records with revision and timestamp', async () => {
    expect(await fixture(record(3)).service.read('alice', 'preferences')).toEqual({ revision: 3, updatedAt: 123, value: { theme: 'midnight' } });
  });
  it('rejects guests, other accounts, unverified accounts and unknown sections before a request', async () => {
    const { auth, service, sdk } = fixture();
    await expect(service.read('bob', 'preferences')).rejects.toMatchObject({ code: 'cloud/account-changed' });
    await expect(service.read('alice', 'unknown')).rejects.toMatchObject({ code: 'cloud/invalid-data' });
    auth.currentUser.emailVerified = false;
    await expect(service.read('alice', 'preferences')).rejects.toMatchObject({ code: 'cloud/unverified' });
    auth.currentUser = null;
    await expect(service.read('alice', 'preferences')).rejects.toMatchObject({ code: 'cloud/account-changed' });
    expect(sdk.getDocFromServer).not.toHaveBeenCalled();
  });
  it('creates revision one with a server timestamp', async () => {
    const { service, transaction } = fixture();
    expect(await service.save('alice', 'preferences', { theme: 'ocean' }, 0)).toBe(1);
    expect(transaction.set).toHaveBeenCalledWith('users/alice/state/preferences', { schemaVersion: 1, revision: 1, updatedAt: stamp, payload: '{"theme":"ocean"}' });
  });
  it('increments an existing revision only when it matches', async () => {
    const { service, transaction } = fixture(record(3));
    expect(await service.save('alice', 'preferences', {}, 3)).toBe(4);
    await expect(service.save('alice', 'preferences', {}, 2)).rejects.toMatchObject({ code: 'cloud/conflict' });
    expect(transaction.set).toHaveBeenCalledTimes(1);
  });
  it('requires an explicit expected revision and rejects invalid input before writes', async () => {
    const { service, sdk } = fixture();
    await expect(service.save('alice', 'preferences', {})).rejects.toMatchObject({ code: 'cloud/invalid-data' });
    await expect(service.save('alice', 'preferences', { bad: undefined }, 0)).rejects.toMatchObject({ code: 'cloud/invalid-data' });
    expect(sdk.runTransaction).not.toHaveBeenCalled();
  });
  it('discards stale results and aborts writes when account changes mid-request', async () => {
    const { auth, service, sdk, transaction } = fixture();
    sdk.getDocFromServer.mockImplementationOnce(async () => { auth.currentUser = null; return snap(record()); });
    await expect(service.read('alice', 'preferences')).rejects.toMatchObject({ code: 'cloud/account-changed' });
    auth.currentUser = { uid: 'alice', emailVerified: true };
    transaction.get.mockImplementationOnce(async () => { auth.currentUser = { uid: 'bob', emailVerified: true }; return snap(null); });
    await expect(service.save('alice', 'preferences', {}, 0)).rejects.toMatchObject({ code: 'cloud/account-changed' });
    expect(transaction.set).not.toHaveBeenCalled();
  });
});


describe('Cloud record security regression checks', () => {
  it('rejects unexpected fields and oversized raw payloads before normalization', () => {
    expect(() => decodeCloudRecord({ ...record(), extra: true })).toThrow(/Unsupported/);
    expect(() => decodeCloudRecord({ ...record(), payload: ' '.repeat(200001) + '{}' })).toThrow(/bytes/);
  });
  it('does not return a successful write result to a switched identity', async () => {
    const { auth, service, sdk, transaction } = fixture();
    sdk.runTransaction.mockImplementationOnce(async (_, callback) => {
      const result = await callback(transaction);
      auth.currentUser = { uid: 'bob', emailVerified: true };
      return result;
    });
    await expect(service.save('alice', 'preferences', {}, 0)).rejects.toMatchObject({ code: 'cloud/account-changed' });
    expect(transaction.set).toHaveBeenCalledWith('users/alice/state/preferences', expect.anything());
  });
});
