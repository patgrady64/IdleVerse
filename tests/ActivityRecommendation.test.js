import { describe, expect, it } from 'vitest';
import { activityCatalog } from '../src/data/activityCatalog.js';
import { activityWeights, chooseActivity } from '../src/engines/recommendation/chooseActivity.js';
import { ACTIVITY_RECOMMENDATION_KEY, RECOMMENDATION_LIMIT, loadActivityRecommendation, saveActivityRecommendation, rememberRecommendation, normalizeActivityRecommendation, isActivityRecommendation } from '../src/data/activityRecommendation.js';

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
    expect(loadActivityRecommendation(storage)).toEqual(state);
    storage.setItem(ACTIVITY_RECOMMENDATION_KEY, '{bad');
    expect(loadActivityRecommendation(storage)).toEqual(normalizeActivityRecommendation(null));
    expect(isActivityRecommendation({ ...state, recent: ['invalid id'] })).toBe(false);
    expect(isActivityRecommendation({ ...state, recent: Array(51).fill(native.id) })).toBe(false);
    const blocked = { getItem() { throw Error('blocked'); }, setItem() { throw Error('blocked'); } };
    expect(loadActivityRecommendation(blocked)).toEqual(normalizeActivityRecommendation(null));
    expect(saveActivityRecommendation(state, blocked)).toBe(false);
  });
});
