import { describe, expect, it } from 'vitest';
import { activityCatalog, createActivityCatalog, getActivityById, energyLevels } from '../src/data/activityCatalog.js';
import { chooseActivity } from '../src/engines/recommendation/chooseActivity.js';
import { getRouteHref } from '../src/app/routeNavigation.js';

const native = activityCatalog[0];
const website = activityCatalog[1];

describe('Activity discovery catalog', () => {
  it('contains eleven distinct available activities, not placeholder world pages', () => {
    expect(activityCatalog).toHaveLength(11);
    expect(new Set(activityCatalog.map(item => item.id)).size).toBe(11);
    expect(activityCatalog.filter(item => item.launch.kind === 'internal').map(item => item.id)).toEqual(['workshop-scratchpad']);
    expect(activityCatalog.every(item => energyLevels.includes(item.energy) && item.minMinutes > 0)).toBe(true);
  });
  it('normalizes tags and derives category from world metadata', () => {
    const [entry] = createActivityCatalog([{ ...native, category: 'invalid', tags: [' Writing ', 'writing', 'OFFLINE'] }]);
    expect(entry.tags).toEqual(['writing', 'offline']);
    expect(entry.category).toBe('Create');
    expect(Object.isFrozen(entry) && Object.isFrozen(entry.tags) && Object.isFrozen(entry.launch)).toBe(true);
  });
  it('looks up IDs and resolves internal destinations under the host mount', () => {
    expect(getActivityById(native.id)).toBe(native);
    expect(getActivityById('missing')).toBeNull();
    expect(getRouteHref(native.launch.worldId, '/idleverse')).toBe('/idleverse/workshop');
  });
  it('rejects duplicates, unknown worlds, bad time estimates and invalid energy', () => {
    expect(() => createActivityCatalog([native, native])).toThrow();
    for (const patch of [{ worldId: 'unknown' }, { minMinutes: 0 }, { minMinutes: 2.5 }, { energy: 'unknown' }, { tags: [] }, { id: 'invalid ID' }]) {
      expect(() => createActivityCatalog([{ ...native, ...patch }])).toThrow();
    }
  });
  it('rejects unsafe URLs and mismatched internal routes', () => {
    for (const url of ['javascript:alert(1)', 'http://example.com', 'https://name:pass@example.com', '/relative']) {
      expect(() => createActivityCatalog([{ ...website, launch: { kind: 'external', url } }])).toThrow();
    }
    expect(() => createActivityCatalog([{ ...native, launch: { kind: 'internal', worldId: 'arcade' } }])).toThrow();
    expect(activityCatalog.filter(item => item.launch.kind === 'external').every(item => new URL(item.launch.url).protocol === 'https:')).toBe(true);
  });
});

describe('Starter activity selection', () => {
  it('selects first and last activities at random range boundaries', () => {
    expect(chooseActivity({ random: () => 0 })).toBe(activityCatalog[0]);
    expect(chooseActivity({ random: () => 0.99999 })).toBe(activityCatalog.at(-1));
  });
  it('avoids immediately repeating a previous activity when alternatives exist', () => {
    expect(chooseActivity({ catalog: [native, website], previousId: native.id, random: () => 0 })).toBe(website);
    expect(chooseActivity({ catalog: [native], previousId: native.id, random: () => 0 })).toBe(native);
  });
  it('returns null for empty catalogs and rejects invalid randomness', () => {
    expect(chooseActivity({ catalog: [] })).toBeNull();
    for (const value of [1, -1, NaN, Infinity]) expect(() => chooseActivity({ random: () => value })).toThrow(RangeError);
  });
});
