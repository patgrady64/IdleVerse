import { describe, expect, it } from 'vitest';
import { activityCatalog } from '../src/data/activityCatalog.js';
import { activityWeights, chooseActivity } from '../src/engines/recommendation/chooseActivity.js';
import { chooseWebsite, websitePool, websiteWeights } from '../src/engines/recommendation/chooseWebsite.js';

const a = { id: 'alpha', category: 'Discover', worldId: 'rabbit-hole', launch: { kind: 'external', url: 'https://www.alpha.com/' } };
const b = { ...a, id: 'beta', launch: { kind: 'external', url: 'https://beta.com/' } };
const sameHost = { ...a, id: 'alpha-other', launch: { kind: 'external', url: 'https://alpha.com/other' } };
const pool = [a, b];
const native = activityCatalog.find(item => item.launch.kind === 'internal');
const referenceCatalog = [...pool, sameHost, native];
const args = { catalog: pool, referenceCatalog, mode: 'smart' };

describe('Website Smart roulette scoring', () => {
  it('preserves shared base weights for fresh websites and doubles liked weight', () => {
    expect(websiteWeights(pool)).toEqual([4, 4]);
    expect(websiteWeights(pool, { likedIds: [a.id] })).toEqual([8, 4]);
  });
  it('penalizes repeated suggestions beyond ordinary recency', () => {
    const recent = [a.id, b.id, a.id, b.id, a.id];
    const base = activityWeights(pool, { recent, referenceCatalog });
    const weights = websiteWeights(pool, { recent, referenceCatalog });
    expect(weights[0] / base[0]).toBeLessThan(weights[1] / base[1]);
    expect(weights.every(weight => weight > 0)).toBe(true);
  });
  it('reduces recent launches with a graduated cooldown that expires after five website launches', () => {
    expect(websiteWeights(pool, { launched: [a.id], referenceCatalog })[0]).toBeCloseTo(1.6);
    expect(websiteWeights(pool, { launched: [b.id, a.id], referenceCatalog })[0]).toBeCloseTo(2.08);
    expect(websiteWeights(pool, { launched: [...Array(5).fill(b.id), a.id], referenceCatalog })[0]).toBe(4);
  });
  it('ignores internal launch entries in the website cooldown window', () => {
    expect(websiteWeights(pool, { launched: [...Array(5).fill(native.id), a.id], referenceCatalog })[0]).toBeCloseTo(1.6);
  });
  it('reduces repeated hostnames even if the recent page is outside the current pool', () => {
    const weights = websiteWeights(pool, { recent: [sameHost.id], referenceCatalog });
    expect(weights[0]).toBeLessThan(weights[1]);
    expect(weights[0]).toBeGreaterThan(0);
  });
  it('uses the refined scores only in website Smart mode', () => {
    const options = { ...args, launched: [a.id], random: () => .4 };
    expect(chooseWebsite(options)).toBe(b);
    expect(chooseWebsite({ ...options, mode: 'random' })).toBe(a);
    expect(chooseActivity(options)).toBe(a);
  });
  it('honors exclusions and immediate-repeat prevention regardless of history and mode', () => {
    for (const mode of ['smart', 'random']) {
      expect(chooseWebsite({ ...args, mode, blockedIds: [a.id], previousId: b.id, likedIds: [a.id], random: () => 0 })).toBe(b);
      expect(chooseWebsite({ ...args, mode, previousId: a.id, random: () => 0 })).toBe(b);
    }
  });
  it('never picks internal activities or calls randomness for an empty eligible pool', () => {
    expect(chooseWebsite({ catalog: [native, a], random: () => 0 })).toBe(a);
    expect(chooseWebsite({ catalog: [native, a], blockedIds: [a.id], random: () => { throw Error('Unexpected draw'); } })).toBeNull();
  });
  it('retains positive weights and never returns a blocked or immediate repeat in repeated seeded draws', () => {
    const catalog = activityCatalog.filter(activity => activity.launch.kind === 'external');
    let recent = [], seed = 17;
    const random = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 2 ** 32; };
    const blockedIds = [catalog[0].id];
    for (let i = 0; i < 200; i++) {
      const result = chooseWebsite({ catalog, recent, launched: recent, previousId: recent[0], blockedIds, mode: 'smart', random });
      expect(result.id).not.toBe(blockedIds[0]);
      expect(result.id).not.toBe(recent[0]);
      recent = [result.id, ...recent].slice(0, 50);
    }
    expect(websiteWeights(catalog, { recent, launched: recent }).every(w => Number.isFinite(w) && w > 0)).toBe(true);
  });
});

describe('Configurable website scoring', () => {
  it('removes recency penalties when off and increases their relative strength when strong', () => {
    const context = { recent: [a.id, b.id, a.id], launched: [a.id], referenceCatalog };
    const settings = { favorLikes: false, diversify: false };
    const off = websiteWeights(pool, { ...context, websitePreferences: { ...settings, recency: 'off' } });
    const balanced = websiteWeights(pool, { ...context, websitePreferences: { ...settings, recency: 'balanced' } });
    const strong = websiteWeights(pool, { ...context, websitePreferences: { ...settings, recency: 'strong' } });
    expect(off).toEqual([1, 1]);
    expect(strong[0] / strong[1]).toBeLessThan(balanced[0] / balanced[1]);
    expect(strong.every(w => w > 0 && Number.isFinite(w))).toBe(true);
  });
  it('independently disables liked-site boosts', () => {
    expect(websiteWeights(pool, { likedIds: [a.id], websitePreferences: { favorLikes: false } })).toEqual([4, 4]);
    expect(websiteWeights(pool, { likedIds: [a.id] })).toEqual([8, 4]);
  });
  it('independently disables category and hostname variety', () => {
    const context = { recent: [sameHost.id], referenceCatalog };
    expect(websiteWeights(pool, { ...context, websitePreferences: { diversify: false } })).toEqual([4, 4]);
    const weights = websiteWeights(pool, context);
    expect(weights[0]).toBeLessThan(weights[1]);
  });
  it('keeps random mode uniform and exclusions absolute for every preference combination', () => {
    for (const recency of ['off', 'balanced', 'strong']) for (const favorLikes of [true, false]) for (const diversify of [true, false]) {
      const options = { ...args, websitePreferences: { recency, favorLikes, diversify }, recent: [a.id], likedIds: [a.id] };
      expect(chooseWebsite({ ...options, mode: 'random', random: () => .49 })).toBe(a);
      expect(chooseWebsite({ ...options, mode: 'random', random: () => .5 })).toBe(b);
      expect(chooseWebsite({ ...options, blockedIds: [a.id], previousId: b.id, random: () => 0 })).toBe(b);
      expect(chooseWebsite({ ...options, previousId: a.id, random: () => 0 })).toBe(b);
      expect(chooseActivity({ ...options, random: () => .4 })).toBe(chooseActivity({ ...args, recent: [a.id], likedIds: [a.id], random: () => .4 }));
    }
  });
});


describe('Strict website selection pools', () => {
  const other = { ...sameHost, category: 'Play' };
  const entries = [native, a, b, other];
  it('counts only unblocked external destinations in every category', () => {
    const result = websitePool(entries, [a.id], 'Discover');
    expect(result.available).toEqual([a, b, other]);
    expect(result.allowed).toEqual([b, other]);
    expect(result.pool).toEqual([b]);
    expect(result.categories).toEqual([{ name: 'Discover', count: 1 }, { name: 'Play', count: 1 }]);
    expect(result.blockedInCategory).toEqual([a]);
  });
  it('does not widen an empty category or include blocked entries', () => {
    const result = websitePool(entries, [a.id, b.id], 'Discover');
    expect(result.pool).toEqual([]);
    expect(result.allowed).toEqual([other]);
    expect(result.categories[0].count).toBe(0);
    expect(chooseWebsite({ catalog: result.pool, random: () => { throw Error('Unexpected draw'); } })).toBeNull();
  });
  it('keeps unknown exclusions and internal activities out of recovery lists', () => {
    const result = websitePool(entries, [native.id, 'unknown-site', other.id], 'Discover');
    expect(result.blockedInCategory).toEqual([]);
    expect(websitePool(entries, [native.id, 'unknown-site', other.id]).blockedInCategory).toEqual([other]);
    expect(websitePool([native], []).available).toEqual([]);
  });
  it('alternates deterministically between two eligible sites in both modes', () => {
    for (const mode of ['smart', 'random']) {
      let previousId = a.id;
      for (let index = 0; index < 20; index++) {
        const result = chooseWebsite({ catalog: entries, blockedIds: [other.id], previousId, mode, random: () => .999 });
        expect(result.id).toBe(index % 2 === 0 ? b.id : a.id);
        previousId = result.id;
      }
    }
  });
});
