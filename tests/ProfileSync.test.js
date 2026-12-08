import { describe, it, expect, vi } from 'vitest';
import { applyProfile, mergeGuestProfile, normalizeProfile, planSync, profileText, readProfile, readSyncMeta, writeSyncMeta, SYNC_KEY } from '../src/services/cloud/profileSync.js';
import { THEME_STORAGE_KEY, MOTION_STORAGE_KEY } from '../src/services/storage/preferences.js';
import { ACTIVITY_RECOMMENDATION_KEY } from '../src/data/activityRecommendation.js';
function storage(initial = {}) {
  const data = new Map(Object.entries(initial));
  return { getItem: key => data.get(key) ?? null, setItem: (key, value) => data.set(key, value), removeItem: key => data.delete(key) };
}
const profile = local => normalizeProfile({ version: 1, local });
const baseline = (value, revision = 1) => ({ revision, text: profileText(value) });
const remote = (value, revision = 1) => ({ revision, value });
const empty = profile({});
const ocean = profile({ [THEME_STORAGE_KEY]: 'ocean' });
const off = profile({ [MOTION_STORAGE_KEY]: 'off' });
function fixture() {
  const target = storage();
  const settings = { put: vi.fn(async () => {}) };
  const db = { settings, transaction: vi.fn(async (_, __, task) => task()) };
  return { storage: target, db, scope: { storage: target, preferences: { flush: vi.fn(async () => {}) }, database: async () => db } };
}
describe('Account profile sync planning and restore', () => {
  it('canonicalizes missing defaults and ignores non-profile keys in storage', () => {
    expect(readProfile(storage({ 'other-app': 'secret' }))).toEqual(empty);
    expect(Object.keys(empty.local)).toHaveLength(9);
    expect(ocean).not.toEqual(empty);
  });
  it('rejects invalid formats, unknown keys and reserved nested data', () => {
    expect(() => normalizeProfile({ version: 2, local: {} })).toThrow();
    expect(() => profile({ 'other-app': 'secret' })).toThrow();
    expect(() => profile({ [THEME_STORAGE_KEY]: 'fake-theme' })).toThrow();
    expect(() => profile({ [ACTIVITY_RECOMMENDATION_KEY]: '{"__proto__":{}}' })).toThrow();
  });
  it('creates a first cloud snapshot only when there is no cloud baseline', () => {
    expect(planSync(ocean, null, null)).toBe('upload');
    expect(planSync(ocean, null, baseline(empty))).toBe('conflict');
  });
  it('treats identical local and cloud progress as already synchronized', () => {
    expect(planSync(ocean, remote(ocean, 4), null)).toBe('equal');
  });
  it('uploads local changes only against an unchanged cloud baseline', () => {
    expect(planSync(ocean, remote(empty), baseline(empty))).toBe('upload');
    expect(planSync(ocean, remote(empty, 2), baseline(empty))).toBe('conflict');
  });
  it('requires explicit review of remote-only changes and simultaneous edits', () => {
    expect(planSync(empty, remote(ocean, 2), baseline(empty))).toBe('download');
    expect(planSync(off, remote(ocean, 2), baseline(empty))).toBe('conflict');
    expect(planSync(empty, remote(ocean), null)).toBe('conflict');
  });
  it('keeps opt-in metadata local and rejects malformed metadata', () => {
    const s = storage();
    expect(readSyncMeta(s).enabled).toBe(false);
    writeSyncMeta(s, { enabled: true, baseline: baseline(ocean) });
    expect(readSyncMeta(s)).toEqual({ enabled: true, baseline: baseline(ocean) });
    s.setItem(SYNC_KEY, '{"enabled":true,"baseline":{"revision":-1}}');
    expect(readSyncMeta(s).enabled).toBe(false);
  });
  it('copies guest defaults without overwriting non-default account fields', () => {
    const merged = mergeGuestProfile(ocean, off);
    expect(merged.local[THEME_STORAGE_KEY]).toBe('ocean');
    expect(merged.local[MOTION_STORAGE_KEY]).toBe('off');
    expect(ocean.local[MOTION_STORAGE_KEY]).toBe('on');
  });
  it('restores the selected profile and mirrors only four preferences', async () => {
    const { scope, storage: s, db } = fixture();
    s.setItem('unrelated', 'safe');
    await applyProfile(scope, ocean, profileText(empty));
    expect(readProfile(s)).toEqual(ocean);
    expect(db.settings.put).toHaveBeenCalledTimes(4);
    expect(s.getItem('unrelated')).toBe('safe');
  });
  it('rejects changed local data or an inactive identity before applying', async () => {
    const { scope, storage: s, db } = fixture();
    s.setItem(MOTION_STORAGE_KEY, 'off');
    await expect(applyProfile(scope, ocean, profileText(empty))).rejects.toThrow(/changed/);
    await expect(applyProfile(scope, ocean, profileText(off), () => false)).rejects.toThrow(/changed/);
    expect(db.settings.put).not.toHaveBeenCalled();
    expect(readProfile(s)).toEqual(off);
  });
  it('rolls back local values if the database transaction fails to commit', async () => {
    const { scope, storage: s, db } = fixture();
    db.transaction.mockImplementationOnce(async (_, __, task) => { await task(); throw new Error('commit failed'); });
    await expect(applyProfile(scope, ocean, profileText(empty))).rejects.toThrow('commit failed');
    expect(readProfile(s)).toEqual(empty);
    expect(s.getItem(THEME_STORAGE_KEY)).toBeNull();
  });
});

it('preserves custom website preferences in a canonical cloud snapshot', () => {
  const data = { mode: 'smart', useFavorites: true, recent: [], blockedIds: ['silk-art'], likedIds: [], launched: [], websitePreferences: { recency: 'strong', favorLikes: false, diversify: true } };
  const snapshot = profile({ [ACTIVITY_RECOMMENDATION_KEY]: JSON.stringify(data) });
  expect(JSON.parse(snapshot.local[ACTIVITY_RECOMMENDATION_KEY])).toEqual(data);
  expect(profileText(snapshot)).toBe(profileText(JSON.parse(profileText(snapshot))));
  expect(() => profile({ [ACTIVITY_RECOMMENDATION_KEY]: JSON.stringify({ ...data, websitePreferences: { recency: 'invalid' } }) })).toThrow();
});
