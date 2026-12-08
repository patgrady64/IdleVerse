import { describe, it, expect } from 'vitest';
import { ACTIVITY_RECOMMENDATION_KEY, WEBSITE_FAVORITE_LIMIT, blockActivity, clearActivityHistory, isActivityRecommendation, loadActivityRecommendation, normalizeActivityRecommendation, saveActivityRecommendation, toggleActivityLike, toggleWebsiteFavorite, unblockActivity } from '../src/data/activityRecommendation.js';
import { websiteCatalog } from '../src/data/websites/websiteCatalog.js';
import { activityCatalog } from '../src/data/activityCatalog.js';
import { chooseWebsite } from '../src/engines/recommendation/chooseWebsite.js';
import { normalizeProfile } from '../src/services/cloud/profileSync.js';
import { checkLocal } from '../src/services/storage/backup.js';
const initial = () => normalizeActivityRecommendation(null);
const toggle = (state, id) => toggleWebsiteFavorite(state, id, websiteCatalog);
const id = 'jigsaw-planet';

describe('Website favorites persistence', () => {
  it('toggles canonical IDs independently of likes, without mutating the input', () => {
    const before = Object.freeze(initial());
    const saved = toggle(before, id);
    expect(saved.websiteFavoriteIds).toEqual([id]);
    expect(saved.likedIds).toEqual([]);
    expect(before.websiteFavoriteIds).toBeUndefined();
    expect(toggle(saved, id)).toEqual(before);
    expect(toggle(before, 'unknown-site')).toBe(before);
  });
  it('preserves favorites across blocking, restoration, liking and history clearing', () => {
    const saved = toggle(toggleActivityLike(initial(), id), id);
    const blocked = blockActivity(saved, id);
    expect(blocked.websiteFavoriteIds).toEqual([id]);
    expect(blocked.likedIds).toEqual([]);
    expect(chooseWebsite({ catalog: activityCatalog.filter(a => a.id === id), ...blocked })).toBeNull();
    expect(clearActivityHistory(unblockActivity(blocked, id), 'suggestions').websiteFavoriteIds).toEqual([id]);
  });
  it('keeps old defaults canonical and drops invalid optional favorites without erasing blocks', () => {
    const blocked = blockActivity(initial(), id);
    for (const invalid of [[id,id], ['BAD'], 'x', Array.from({length: WEBSITE_FAVORITE_LIMIT + 1}, (_, i) => `site-${i}`)]) {
      const input = { ...blocked, websiteFavoriteIds: invalid };
      expect(isActivityRecommendation(input)).toBe(false);
      expect(normalizeActivityRecommendation(input)).toEqual(blocked);
    }
    expect(normalizeActivityRecommendation({ ...blocked, websiteFavoriteIds: [] })).toEqual(blocked);
  });
  it('round-trips account storage and validates the same record for backup and cloud', () => {
    const map = new Map();
    const storage = { getItem: k => map.get(k) ?? null, setItem: (k,v) => map.set(k,v) };
    const saved = toggle(initial(), id);
    expect(saveActivityRecommendation(saved, storage)).toBe(true);
    expect(loadActivityRecommendation(storage)).toEqual(saved);
    const raw = map.get(ACTIVITY_RECOMMENDATION_KEY);
    expect(() => checkLocal(ACTIVITY_RECOMMENDATION_KEY, raw)).not.toThrow();
    expect(JSON.parse(normalizeProfile({version: 1, local: {[ACTIVITY_RECOMMENDATION_KEY]: raw}}).local[ACTIVITY_RECOMMENDATION_KEY])).toEqual(saved);
  });
  it('does not alter roulette choices even when saved sites differ', () => {
    const catalog = activityCatalog.filter(a => ['jigsaw-planet','useless-web'].includes(a.id));
    for (const mode of ['smart','random']) for (const value of [0,.25,.5,.75,.999]) {
      const state = {...initial(), mode};
      expect(chooseWebsite({catalog, ...state, random: () => value})).toBe(chooseWebsite({catalog, ...toggle(state,id), random: () => value}));
    }
  });
});
