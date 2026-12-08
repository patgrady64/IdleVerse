import { describe, it, expect } from 'vitest';
import { privateProfileMetrics } from '../src/data/privateProfile.js';
import { WORLD_ACTIVITY_KEY } from '../src/data/worldActivity.js';
import { STATISTICS_KEY } from '../src/data/activityStatistics.js';
import { ACTIVITY_RECOMMENDATION_KEY } from '../src/data/activityRecommendation.js';
import { createScopedStorage } from '../src/services/storage/accountScope.js';

function scopes() {
  const values = new Map();
  const backing = { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) };
  return ['a','b'].map(id => createScopedStorage(id, () => backing));
}
describe('Private profile metrics', () => {
  it('starts with real zero values and disabled tracking', () => {
    const [storage] = scopes();
    expect(privateProfileMetrics(storage)).toEqual({ favorites: 0, likes: 0, exclusions: 0, recentLaunches: 0, visits: 0, visibleTime: '0s', tracking: false });
  });
  it('reads only the supplied account storage and labels repeated launches as history entries', () => {
    const [a,b] = scopes();
    a.setItem(WORLD_ACTIVITY_KEY, JSON.stringify({ favorites: ['arcade'], recent: [] }));
    a.setItem(STATISTICS_KEY, JSON.stringify({ enabled: true, byWorld: { arcade: { visits: 3, milliseconds: 90000 } }, days: {} }));
    a.setItem(ACTIVITY_RECOMMENDATION_KEY, JSON.stringify({ mode: 'smart', useFavorites: true, recent: [], likedIds: ['neal-fun'], blockedIds: ['silk'], launched: ['neal-fun','neal-fun'] }));
    expect(privateProfileMetrics(a)).toEqual({ favorites: 1, likes: 1, exclusions: 1, recentLaunches: 2, visits: 3, visibleTime: '1m', tracking: true });
    expect(privateProfileMetrics(b).favorites).toBe(0);
    expect(privateProfileMetrics(b).likes).toBe(0);
  });
});
