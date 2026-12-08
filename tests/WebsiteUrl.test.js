import { describe, expect, it } from 'vitest';
import { canonicalWebsiteUrl, websiteIdentity } from '../src/data/websites/websiteUrl.js';
import { activityCatalog, createActivityCatalog } from '../src/data/activityCatalog.js';
import { createWebsiteCatalog, websiteCatalog } from '../src/data/websites/websiteCatalog.js';

const activity = activityCatalog[1];
const external = (id, url) => ({ ...activity, id, launch: { kind: 'external', url } });
const entry = (id, url) => ({ activity: external(id, url), source: url, rating: null, license: 'Not assessed', reviewedOn: null, ads: 'unknown', restrictions: 'unknown' });

describe('Shared external URL policy', () => {
  it('normalizes HTTPS host case, default port and root paths', () => {
    expect(canonicalWebsiteUrl(' HTTPS://EXAMPLE.com:443 ')).toBe('https://example.com/');
    expect(canonicalWebsiteUrl('https://example.com/a/../game')).toBe('https://example.com/game');
    expect(canonicalWebsiteUrl('https://bücher.de/')).toBe('https://xn--bcher-kva.de/');
  });
  it('rejects non-HTTPS and ambiguous authorities', () => {
    for (const url of ['http://example.com/', 'javascript:alert(1)', 'data:text/plain,test', '//example.com/', 'https:///example.com', 'https://@example.com/', 'https://user:pw@example.com/', 'https://%65xample.com/', 'https://example.com:8443/', 'https://example.com\\game']) expect(() => canonicalWebsiteUrl(url)).toThrow();
  });
  it('rejects control characters and malformed or dangerous escape sequences', () => {
    for (const url of ['\nhttps://example.com/', 'https://exa\tmple.com/', 'https://example.com/a b', 'https://example.com/%', 'https://example.com/%zz', 'https://example.com/%0a', 'https://example.com/%00', 'https://example.com/%5C']) expect(() => canonicalWebsiteUrl(url)).toThrow();
    expect(canonicalWebsiteUrl('https://example.com/a%20b?q=hello%20world')).toBe('https://example.com/a%20b?q=hello%20world');
  });
  it('rejects literal IPs, local names and reserved hostname suffixes', () => {
    for (const host of ['localhost','sub.localhost','machine','server.local','server.internal','host.test','127.0.0.1','2130706433','0x7f000001','8.8.8.8','[::1]','example.com.','bad_host.com','-bad.com']) expect(() => canonicalWebsiteUrl(`https://${host}/`)).toThrow();
  });
  it('ignores marketing parameters only in the duplicate key, not launch URLs', () => {
    const url = 'https://EXAMPLE.com:443/game?utm_source=mail&level=2&FBCLID=abc#play';
    expect(websiteIdentity(url)).toBe('https://example.com/game?level=2#play');
    expect(canonicalWebsiteUrl(url)).toBe('https://example.com/game?utm_source=mail&level=2&FBCLID=abc#play');
    expect(websiteIdentity('https://example.com/?%75tm_campaign=x&gclid=y&msclkid=z#')).toBe('https://example.com/');
  });
  it('preserves distinct paths, subdomains, query order and meaningful fragments', () => {
    const variants = ['https://example.com/Game','https://example.com/game','https://example.com/game/','https://www.example.com/game','https://example.com/game?a=1&b=2','https://example.com/game?b=2&a=1','https://example.com/game#a','https://example.com/game#b','https://example.com/game?mode=hard'];
    expect(new Set(variants.map(websiteIdentity)).size).toBe(variants.length);
    expect(websiteIdentity('https://example.com/game?q=a%20b')).toBe('https://example.com/game?q=a%20b');
  });
  it('rejects duplicate destinations with distinct activity IDs in both catalogs', () => {
    const a = 'https://example.com/game?level=2', b = 'https://EXAMPLE.com:443/game?utm_source=email&level=2';
    expect(() => createActivityCatalog([external('one', a), external('two', b)])).toThrow(/Duplicate external destination/);
    expect(() => createWebsiteCatalog([entry('one', a), entry('two', b)])).toThrow(/Duplicate website/);
    expect(createActivityCatalog([external('one', a), external('two', 'https://example.com/game?level=3')])).toHaveLength(2);
  });
  it('enforces the same URL restrictions for activity destinations and website sources', () => {
    expect(() => createActivityCatalog([external('one','https://127.0.0.1/')])).toThrow();
    expect(() => createWebsiteCatalog([{ ...entry('one','https://example.com/'), source: 'https://server.local/' }])).toThrow();
  });
  it('retains all existing destination IDs and exact canonical launch links', () => {
    const sites = activityCatalog.filter(item => item.launch.kind === 'external');
    expect(sites).toHaveLength(50);
    expect(websiteCatalog.map(site => [site.id, site.canonicalUrl])).toEqual(sites.map(site => [site.id, site.launch.url]));
    expect(new Set(sites.map(item => websiteIdentity(item.launch.url))).size).toBe(50);
  });
});
