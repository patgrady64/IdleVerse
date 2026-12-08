import { describe, expect, it } from 'vitest';
import { activityCatalog } from '../src/data/activityCatalog.js';
import { activityWeights, chooseActivity } from '../src/engines/recommendation/chooseActivity.js';
import { ACTIVITY_RECOMMENDATION_KEY, RECOMMENDATION_LIMIT, loadActivityRecommendation, saveActivityRecommendation, rememberRecommendation, normalizeActivityRecommendation, isActivityRecommendation, blockActivity, unblockActivity, toggleActivityLike, rememberActivityLaunch, clearActivityHistory } from '../src/data/activityRecommendation.js';

const [native, website] = activityCatalog;
const pool = [native, website];
const options = { catalog: pool, mode: 'smart' };

describe('Weighted activity recommendations', () => {
  it('prefers unseen and older suggestions over recent ones', () => {
    const [a,b,c] = activityWeights(activityCatalog.slice(0,3), { recent: [native.id, 'unrelated', website.id] });
    expect(c).toBeGreaterThan(b);
    expect(b).toBeGreaterThan(a);
  });
  it('boosts favorite worlds and related categories, with an opt-out', () => {
    const [a,b] = activityWeights(pool, { favoriteWorlds: ['workshop'] });
    expect(a).toBeGreaterThan(b);
    expect(activityWeights(pool, { favoriteWorlds: ['coloring'] })[0]).toBeGreaterThan(b);
    expect(activityWeights(pool, { favoriteWorlds: ['workshop'], useFavorites: false })).toEqual([4,4]);
  });
  it('balances categories using recent suggestions', () => {
    const [a,b] = activityWeights(pool, { recent: ['neal-fun','bored-button'] });
    expect(a).toBeGreaterThan(b);
  });
  it('uses weighted probability rather than always picking the top result', () => {
    const args = { ...options, recent: [native.id] };
    expect(chooseActivity({ ...args, random: () => 0 })).toBe(native);
    expect(chooseActivity({ ...args, random: () => 0.4 })).toBe(website);
    expect(chooseActivity({ ...args, random: () => 0.99999 })).toBe(website);
  });
  it('random mode ignores history and favorite weights', () => {
    expect(chooseActivity({ ...options, mode: 'random', recent: [native.id], favoriteWorlds: ['rabbit-hole'], random: () => 0.4 })).toBe(native);
    expect(chooseActivity({ ...options, mode: 'random', random: () => 0.5 })).toBe(website);
  });
  it('never repeats immediately if alternatives exist and respects the eligible pool', () => {
    expect(chooseActivity({ ...options, previousId: native.id, random: () => 0 })).toBe(website);
    expect(chooseActivity({ ...options, catalog: [native], previousId: native.id, random: () => 0 })).toBe(native);
    expect(chooseActivity({ ...options, catalog: [] })).toBeNull();
  });
  it('keeps at most 50 suggestions and ignores adjacent duplicates', () => {
    let state = normalizeActivityRecommendation(null);
    for (let i=0;i<60;i++) state = rememberRecommendation(state, `activity-${i}`);
    expect(state.recent).toHaveLength(RECOMMENDATION_LIMIT);
    expect(state.recent[0]).toBe('activity-59');
    expect(rememberRecommendation(state, 'activity-59')).toBe(state);
    expect(rememberRecommendation(state, null)).toBe(state);
  });
  it('persists settings and validates corrupt or blocked storage', () => {
    const values = new Map();
    const storage = { getItem: key => values.get(key) ?? null, setItem: (key,value) => values.set(key,value) };
    const state = { mode: 'random', useFavorites: false, recent: [native.id] };
    expect(saveActivityRecommendation(state, storage)).toBe(true);
    expect(loadActivityRecommendation(storage)).toEqual({ ...state, blockedIds: [], likedIds: [], launched: [] });
    storage.setItem(ACTIVITY_RECOMMENDATION_KEY, '{bad');
    expect(loadActivityRecommendation(storage)).toEqual(normalizeActivityRecommendation(null));
    expect(isActivityRecommendation({ ...state, recent: ['invalid id'] })).toBe(false);
    expect(isActivityRecommendation({ ...state, recent: Array(51).fill(native.id) })).toBe(false);
    const blocked = { getItem() { throw Error('blocked'); }, setItem() { throw Error('blocked'); } };
    expect(loadActivityRecommendation(blocked)).toEqual(normalizeActivityRecommendation(null));
    expect(saveActivityRecommendation(state, blocked)).toBe(false);
  });
});


describe('Permanent activity exclusions', () => {
  it('never selects an excluded activity in either mode, even with favorite weights', () => {
    for (const mode of ['smart', 'random']) {
      for (const value of [0, .2, .5, .999999]) {
        expect(chooseActivity({ catalog: pool, mode, blockedIds: [native.id], previousId: website.id, favoriteWorlds: ['workshop'], random: () => value })).toBe(website);
      }
    }
  });
  it('returns null rather than falling back to blocked activities', () => {
    const random = () => { throw Error('Must not draw from an empty pool'); };
    expect(chooseActivity({ catalog: pool, blockedIds: pool.map(item => item.id), random })).toBeNull();
    expect(chooseActivity({ catalog: [native], blockedIds: [native.id], random })).toBeNull();
  });
  it('preserves exclusions beyond the history limit and permits explicit restoration', () => {
    const state = blockActivity(normalizeActivityRecommendation(null), native.id);
    expect(blockActivity(state, native.id)).toBe(state);
    expect(blockActivity(state, 'invalid id')).toBe(state);
    let next = state;
    for (let i = 0; i < 65; i++) next = rememberRecommendation(next, `activity-${i}`);
    expect(next.blockedIds).toEqual([native.id]);
    expect(next.recent).toHaveLength(RECOMMENDATION_LIMIT);
    expect(unblockActivity(next, native.id).blockedIds).toEqual([]);
    expect(unblockActivity(next, website.id)).toBe(next);
  });
  it('reads older records and persists a validated exclusion list', () => {
    const values = new Map();
    const storage = { getItem: key => values.get(key) ?? null, setItem: (key,value) => values.set(key,value) };
    const old = { mode: 'random', useFavorites: false, recent: [website.id] };
    storage.setItem(ACTIVITY_RECOMMENDATION_KEY, JSON.stringify(old));
    const state = loadActivityRecommendation(storage);
    expect(state).toEqual({ ...old, blockedIds: [], likedIds: [], launched: [] });
    const blocked = blockActivity(state, website.id);
    expect(saveActivityRecommendation(blocked, storage)).toBe(true);
    expect(loadActivityRecommendation(storage)).toEqual(blocked);
    expect(isActivityRecommendation({ ...old, blockedIds: [website.id, website.id] })).toBe(false);
    expect(isActivityRecommendation({ ...old, blockedIds: [42] })).toBe(false);
    expect(isActivityRecommendation({ ...old, blockedIds: 'useless-web' })).toBe(false);
  });
});


describe('Activity feedback and independent histories', () => {
  it('doubles only the liked activity weight in Smart mode', () => {
    const likedIds = [native.id];
    expect(activityWeights(pool, { likedIds })).toEqual([8, 4]);
    expect(chooseActivity({ ...options, likedIds, random: () => .6 })).toBe(native);
    expect(chooseActivity({ ...options, likedIds, mode: 'random', random: () => .6 })).toBe(website);
    expect(chooseActivity({ ...options, likedIds, blockedIds: likedIds, random: () => 0 })).toBe(website);
  });
  it('toggles likes and removes a like when an activity is blocked', () => {
    const initial = normalizeActivityRecommendation(null);
    const liked = toggleActivityLike(initial, native.id);
    expect(liked.likedIds).toEqual([native.id]);
    expect(toggleActivityLike(liked, native.id).likedIds).toEqual([]);
    const blocked = blockActivity(liked, native.id);
    expect(blocked.likedIds).toEqual([]);
    expect(toggleActivityLike(blocked, native.id)).toBe(blocked);
    expect(rememberActivityLaunch(blocked, native.id)).toBe(blocked);
    expect(unblockActivity(blocked, native.id).likedIds).toEqual([]);
  });
  it('records explicit launches independently, including repeated clicks and a 50-entry limit', () => {
    let state = rememberRecommendation(normalizeActivityRecommendation(null), native.id);
    for (let i = 0; i < 51; i++) state = rememberActivityLaunch(state, website.id);
    expect(state.launched).toEqual(Array(50).fill(website.id));
    expect(state.recent).toEqual([native.id]);
    expect(rememberActivityLaunch(state, null)).toBe(state);
  });
  it('clears each history without altering ratings or settings', () => {
    const state = { mode: 'random', useFavorites: false, recent: [native.id], launched: [native.id], likedIds: [native.id], blockedIds: [website.id] };
    expect(clearActivityHistory(state, 'suggestions')).toEqual({ ...state, recent: [] });
    expect(clearActivityHistory(state, 'launches')).toEqual({ ...state, launched: [] });
  });
  it('accepts old exclusions and rejects invalid new history or overlapping ratings', () => {
    const old = { mode: 'smart', useFavorites: true, recent: [], blockedIds: [website.id] };
    expect(normalizeActivityRecommendation(old)).toEqual({ ...old, likedIds: [], launched: [] });
    expect(isActivityRecommendation({ ...old, likedIds: [website.id] })).toBe(false);
    expect(isActivityRecommendation({ ...old, likedIds: [native.id, native.id] })).toBe(false);
    expect(isActivityRecommendation({ ...old, launched: [null] })).toBe(false);
    expect(isActivityRecommendation({ ...old, launched: Array(51).fill(native.id) })).toBe(false);
  });
});

describe('Optional website preferences', () => {
  it('persists custom settings without changing shared feedback or legacy record shape', () => {
    const values = new Map();
    const storage = { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) };
    const initial = { ...normalizeActivityRecommendation(null), blockedIds: [website.id], likedIds: [native.id] };
    const websitePreferences = { recency: 'strong', favorLikes: false, diversify: false };
    const next = { ...initial, websitePreferences };
    expect(isActivityRecommendation(next)).toBe(true);
    expect(saveActivityRecommendation(next, storage)).toBe(true);
    expect(loadActivityRecommendation(storage)).toEqual(next);
    expect(normalizeActivityRecommendation({ ...next, websitePreferences: { recency: 'balanced', favorLikes: true, diversify: true } })).toEqual(initial);
  });
  it('rejects malformed settings in backup validation but retains blocks when repairing local data', () => {
    const state = { ...normalizeActivityRecommendation(null), blockedIds: [website.id], websitePreferences: { recency: 'invalid', favorLikes: 'yes', diversify: null } };
    expect(isActivityRecommendation(state)).toBe(false);
    expect(normalizeActivityRecommendation(state)).toEqual({ ...normalizeActivityRecommendation(null), blockedIds: [website.id] });
  });
});
