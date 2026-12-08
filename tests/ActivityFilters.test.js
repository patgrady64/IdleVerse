import { describe, expect, it } from 'vitest';
import { activityCatalog } from '../src/data/activityCatalog.js';
import { ACTIVITY_FILTERS_KEY, defaultActivityFilters, filterActivities, isActivityFilters, loadActivityFilters, normalizeActivityFilters, saveActivityFilters } from '../src/data/activityFilters.js';
import { chooseActivity } from '../src/engines/recommendation/chooseActivity.js';

const starterCatalog = activityCatalog.slice(0, 11);
const filters = overrides => ({ ...defaultActivityFilters, ...overrides });
const ids = pool => pool.map(item => item.id);
function memoryStorage() {
  const values = new Map();
  return { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) };
}
describe('Activity filters', () => {
  it('defaults to all available activities', () => {
    expect(filterActivities(activityCatalog)).toEqual(activityCatalog);
    expect(normalizeActivityFilters(null)).toEqual(defaultActivityFilters);
  });
  it('uses inclusive time and energy ceilings', () => {
    const pool = filterActivities(starterCatalog, filters({ maxMinutes: 5, maxEnergy: 'low' }));
    expect(ids(pool)).toEqual(['workshop-scratchpad','useless-web','bored-button','neal-fun','silk-art','sandspiel']);
    expect(filterActivities(activityCatalog, filters({ maxEnergy: 'medium' })).some(item => item.energy === 'high')).toBe(false);
  });
  it('combines categories with OR and other filters with AND', () => {
    expect(ids(filterActivities(starterCatalog, filters({ categories: ['Create','Relax'], destination: 'external', maxEnergy: 'low' })))).toEqual(['silk-art','sandspiel']);
  });
  it('restricts destinations and never substitutes nonmatching activities', () => {
    expect(ids(filterActivities(activityCatalog, filters({ destination: 'internal' })))).toEqual(['workshop-scratchpad']);
    const pool = filterActivities(activityCatalog, filters({ destination: 'internal', categories: ['Play'] }));
    expect(chooseActivity({ catalog: pool })).toBeNull();
  });
  it('honors deliberately empty categories', () => {
    const empty = filters({ categories: [] });
    expect(isActivityFilters(empty)).toBe(true);
    expect(filterActivities(activityCatalog, empty)).toEqual([]);
  });
  it('rejects malformed settings and canonicalizes valid category order', () => {
    for (const value of [null, {}, filters({ maxMinutes: -5 }), filters({ maxEnergy: 'extreme' }), filters({ destination: 'bad' }), filters({ categories: ['Play','Play'] })]) {
      expect(isActivityFilters(value)).toBe(false);
      expect(normalizeActivityFilters(value)).toEqual(defaultActivityFilters);
    }
    expect(normalizeActivityFilters(filters({ categories: ['Relax','Create'] })).categories).toEqual(['Create','Relax']);
  });
  it('round-trips stored preferences and recovers from invalid data', () => {
    const storage = memoryStorage();
    const wanted = filters({ maxMinutes: 15, maxEnergy: 'medium', categories: [], destination: 'external' });
    expect(saveActivityFilters(wanted, storage)).toBe(true);
    expect(loadActivityFilters(storage)).toEqual(wanted);
    storage.setItem(ACTIVITY_FILTERS_KEY, 'bad json');
    expect(loadActivityFilters(storage)).toEqual(defaultActivityFilters);
  });
  it('handles storage failures without throwing', () => {
    const blocked = { getItem() { throw new Error('blocked'); }, setItem() { throw new Error('blocked'); } };
    expect(loadActivityFilters(blocked)).toEqual(defaultActivityFilters);
    expect(saveActivityFilters(defaultActivityFilters, blocked)).toBe(false);
  });
});


it('filters the entire expanded catalog and excludes a newly added destination in both modes', () => {
  const pool = filterActivities(activityCatalog, filters({ maxMinutes: 5, maxEnergy: 'low', destination: 'external' }));
  expect(pool).toHaveLength(23);
  expect(pool.some(a => a.id === 'pointer-pointer')).toBe(true);
  expect(pool.every(a => a.launch.kind === 'external' && a.energy === 'low' && a.minMinutes <= 5)).toBe(true);
  for (const mode of ['smart', 'random']) {
    const onlyNew = pool.filter(a => a.id === 'pointer-pointer');
    expect(chooseActivity({ catalog: onlyNew, mode, random: () => 0 })?.id).toBe('pointer-pointer');
    expect(chooseActivity({ catalog: onlyNew, mode, blockedIds: ['pointer-pointer'], random: () => 0 })).toBeNull();
  }
});
