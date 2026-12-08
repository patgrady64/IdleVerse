import { it } from 'vitest';
import assert from 'node:assert/strict';
import { activityCatalog } from '../src/data/activityCatalog.js';
import { chooseWebsite, websitePool, websiteWeights } from '../src/engines/recommendation/chooseWebsite.js';

const sites = activityCatalog.filter(item => item.launch.kind === 'external');
const settings = ['off', 'balanced', 'strong'].flatMap(recency => [false, true].flatMap(favorLikes =>
  [false, true].map(diversify => ({ recency, favorLikes, diversify }))));
const modes = ['smart', 'random'];
function seeded(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 2 ** 32;
  };
}
function drawCounts(options, draws) {
  const counts = new Map();
  for (let i = 0; i < draws; i++) {
    const result = chooseWebsite({ ...options, random: () => (i + .5) / draws });
    counts.set(result.id, (counts.get(result.id) ?? 0) + 1);
  }
  return counts;
}

it('maintains strict eligibility across categories, modes, all settings and changing history', () => {
  const categories = ['all', ...new Set(sites.map(site => site.category))];
  for (const category of categories) for (const mode of modes) for (const websitePreferences of settings) {
    const blockedIds = sites.filter((_, i) => i % 4 === 0).map(site => site.id);
    const pool = websitePool(activityCatalog, blockedIds, category).pool;
    const allowed = new Set(pool.map(site => site.id));
    const random = seeded(20261208);
    let recent = [], launched = [];
    for (let i = 0; i < 40; i++) {
      const result = chooseWebsite({ catalog: pool, blockedIds, mode, websitePreferences, recent, launched,
        previousId: recent[0], likedIds: sites.slice(0, 12).map(site => site.id), random });
      if (!pool.length) { assert.equal(result, null); continue; }
      assert.ok(allowed.has(result.id));
      if (pool.length > 1) assert.notEqual(result.id, recent[0]);
      recent = [result.id, ...recent].slice(0, 50);
      if (i % 3 === 0) launched = [result.id, ...launched].slice(0, 50);
    }
  }
});

it('never consumes randomness for an empty pool, including when every site is blocked', () => {
  for (const mode of modes) for (const websitePreferences of settings) {
    const random = () => { throw Error('Empty pool must not draw'); };
    assert.equal(chooseWebsite({ catalog: [], mode, websitePreferences, random }), null);
    assert.equal(chooseWebsite({ catalog: activityCatalog, blockedIds: sites.map(site => site.id), mode, websitePreferences, random }), null);
  }
});

it('handles both random endpoints for single and two-site pools without relaxing exclusions', () => {
  const [a, b] = sites;
  for (const mode of modes) for (const websitePreferences of settings) for (const value of [0, 1 - Number.EPSILON]) {
    const options = { catalog: [a, b], mode, websitePreferences, random: () => value };
    assert.equal(chooseWebsite({ ...options, blockedIds: [a.id], previousId: b.id }), b);
    assert.equal(chooseWebsite({ ...options, previousId: a.id }), b);
    assert.equal(chooseWebsite({ ...options, previousId: b.id }), a);
  }
});

it('rejects invalid random sources in both modes rather than silently biasing selection', () => {
  for (const mode of modes) for (const value of [-1, 1, NaN, Infinity, -Infinity]) {
    assert.throws(() => chooseWebsite({ catalog: sites, mode, random: () => value }), RangeError);
  }
});

it('gives equal Random intervals to eligible alternatives despite conflicting preferences', () => {
  const catalog = sites.slice(0, 5);
  const counts = drawCounts({ catalog, mode: 'random', previousId: catalog[0].id, blockedIds: [catalog[1].id],
    recent: [catalog[2].id], likedIds: [catalog[3].id], websitePreferences: { recency: 'strong', favorLikes: true, diversify: true } }, 1200);
  assert.deepEqual([...counts.entries()], catalog.slice(2).map(site => [site.id, 400]));
});

it('allocates exactly twice the Smart selection interval to liked sites when all other weights match', () => {
  const catalog = sites.slice(0, 2);
  const options = { catalog, mode: 'smart', useFavorites: false, likedIds: [catalog[0].id],
    websitePreferences: { recency: 'off', favorLikes: true, diversify: false } };
  assert.deepEqual([...drawCounts(options, 1200).values()], [800, 400]);
  assert.deepEqual([...drawCounts({ ...options, websitePreferences: { ...options.websitePreferences, favorLikes: false } }, 1200).values()], [600, 600]);
});

it('produces the same sequence for the same seed without mutating input history or preferences', () => {
  const recent = Object.freeze(sites.slice(0, 12).map(site => site.id));
  const launched = Object.freeze(recent.slice(0, 5));
  const blockedIds = Object.freeze([sites[0].id]);
  const catalog = Object.freeze([...sites]);
  const websitePreferences = Object.freeze({ recency: 'strong', favorLikes: true, diversify: true });
  function sequence() {
    const random = seeded(99);
    let previousId = null;
    return Array.from({ length: 100 }, () => {
      const result = chooseWebsite({ catalog, recent, launched, blockedIds, websitePreferences, previousId, random, mode: 'smart' });
      previousId = result.id;
      return result.id;
    });
  }
  assert.deepEqual(sequence(), sequence());
});

it('keeps every Smart weight finite and positive even with maximal repeated history', () => {
  for (const websitePreferences of settings) {
    const history = Array(50).fill(sites[0].id);
    const weights = websiteWeights(sites, { recent: history, launched: history, likedIds: [sites[0].id], websitePreferences });
    assert.equal(weights.length, sites.length);
    assert.ok(weights.every(weight => Number.isFinite(weight) && weight > 0));
  }
});
