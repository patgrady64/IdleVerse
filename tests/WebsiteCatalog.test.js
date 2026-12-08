import { describe, expect, it } from 'vitest';
import { activityCatalog } from '../src/data/activityCatalog.js';
import { canonicalWebsiteUrl, createWebsiteCatalog, filterWebsites, websiteCatalog } from '../src/data/websites/websiteCatalog.js';
const external = activityCatalog.filter(item => item.launch.kind === 'external');
const entry = { activity: external[0], source: external[0].launch.url, rating: null, license: 'Not assessed', reviewedOn: null, ads: 'unknown', restrictions: 'unknown' };

describe('Website catalog', () => {
  it('shares stable IDs and destinations with external activities and excludes internal activities', () => {
    expect(websiteCatalog).toHaveLength(50);
    expect(websiteCatalog.map(site => site.id)).toEqual(external.map(activity => activity.id));
    expect(websiteCatalog.map(site => site.canonicalUrl)).toEqual(external.map(activity => activity.launch.url));
    expect(websiteCatalog.every(site => site.embedding === 'link-only' && site.reviewedOn === '2026-12-07' && site.rating === null && site.ads === 'unknown' && site.restrictions === 'unknown')).toBe(true);
    expect(Object.isFrozen(websiteCatalog) && Object.isFrozen(websiteCatalog[0].tags)).toBe(true);
  });
  it('preserves meaningful paths, query and fragments and rejects unsafe URLs', () => {
    expect(canonicalWebsiteUrl('https://EXAMPLE.com:443/play?a=1#level')).toBe('https://example.com/play?a=1#level');
    for (const url of ['http://example.com','javascript:alert(1)','https://u:p@example.com','//example.com','https://exa\nmple.com','https://example.com\\path']) expect(() => canonicalWebsiteUrl(url)).toThrow();
  });
  it('rejects duplicate IDs and URLs, invalid dates and ratings', () => {
    expect(() => createWebsiteCatalog([entry, entry])).toThrow();
    expect(() => createWebsiteCatalog([entry, { ...entry, activity: { ...entry.activity, id: 'another-site' } }])).toThrow();
    for (const patch of [{ rating: 6 }, { rating: NaN }, { reviewedOn: '2026-02-30' }, { ads: 'maybe' }, { activity: activityCatalog[0] }]) expect(() => createWebsiteCatalog([{ ...entry, ...patch }])).toThrow();
    expect(createWebsiteCatalog([{ ...entry, reviewedOn: '2026-12-07', rating: 4 }])[0].reviewedOn).toBe('2026-12-07');
  });
  it('combines search, category, tag and exclusion filters and supports time sorting', () => {
    expect(filterWebsites(websiteCatalog, { query: '  WEIRD web ', category: 'Discover', tag: 'random' }).map(site => site.id)).toEqual(['useless-web']);
    expect(filterWebsites(websiteCatalog, { blockedIds: ['useless-web'] }).some(site => site.id === 'useless-web')).toBe(false);
    expect(filterWebsites(websiteCatalog, { blockedIds: ['useless-web'], showBlocked: true })).toHaveLength(websiteCatalog.length);
    expect(filterWebsites(websiteCatalog, { sort: 'time' })[0].id).toBe('useless-web');
    expect(filterWebsites(websiteCatalog, { query: 'no such website xyz' })).toEqual([]);
  });
});


describe('Expanded destinations', () => {
  it('keeps the original IDs and provides forty additional unique HTTPS destinations', () => {
    expect(external.slice(0, 10).map(a => a.id)).toEqual(['useless-web','bored-button','neal-fun','crazygames','jigsaw-planet','silk-art','chess-puzzles','stellarium','music-lab','sandspiel']);
    expect(external.slice(10)).toHaveLength(40);
    expect(new Set(websiteCatalog.map(site => site.canonicalUrl)).size).toBe(50);
    expect(websiteCatalog.every(site => site.source === site.canonicalUrl && site.license === 'Not assessed')).toBe(true);
  });
  it('makes new destinations searchable by title and topic and keeps exclusions effective', () => {
    expect(filterWebsites(websiteCatalog, { query: 'piskel pixel-art' }).map(site => site.id)).toEqual(['piskel']);
    expect(filterWebsites(websiteCatalog, { query: 'piskel', blockedIds: ['piskel'] })).toEqual([]);
    expect(filterWebsites(websiteCatalog, { query: 'piskel', blockedIds: ['piskel'], showBlocked: true })[0].id).toBe('piskel');
  });
});

describe('Advanced directory browsing', () => {
  it('normalizes punctuation and accents and ranks title matches first', () => {
    expect(filterWebsites(websiteCatalog, { query: 'neal fun', sort: 'relevance' })[0].id).toBe('neal-fun');
    expect(filterWebsites(websiteCatalog, { query: 'PÍSKEL pixel art' }).map(site => site.id)).toEqual(['piskel']);
  });
  it('applies time and energy caps together with other filters', () => {
    const result = filterWebsites(websiteCatalog, { maxMinutes: 5, maxEnergy: 'low', blockedIds: ['useless-web'] });
    expect(result.length).toBeGreaterThan(0);
    expect(result.every(site => site.minMinutes <= 5 && site.energy === 'low' && site.id !== 'useless-web')).toBe(true);
    expect(result.some(site => site.id === 'jigsaw-planet')).toBe(false);
  });
  it('uses shared likes and bounded launch history without overriding blocks', () => {
    const options = { likedIds: ['piskel', 'neal-fun'], launched: ['neal-fun', 'piskel', 'neal-fun'], blockedIds: ['piskel'] };
    expect(filterWebsites(websiteCatalog, { ...options, status: 'liked' }).map(site => site.id)).toEqual(['neal-fun']);
    expect(filterWebsites(websiteCatalog, { ...options, status: 'recent' }).map(site => site.id)).toEqual(['neal-fun']);
    expect(filterWebsites(websiteCatalog, { ...options, status: 'not-recent' })).toHaveLength(48);
  });
  it('sorts by newest launch click or reversed alphabetical order', () => {
    expect(filterWebsites(websiteCatalog, { sort: 'recent', launched: ['piskel', 'neal-fun', 'piskel'] }).slice(0, 2).map(site => site.id)).toEqual(['piskel', 'neal-fun']);
    expect(filterWebsites(websiteCatalog, { sort: 'title-desc' })).toEqual([...filterWebsites(websiteCatalog)].reverse());
  });
});
