import { describe, expect, it } from 'vitest';
import { activityCatalog } from '../src/data/activityCatalog.js';
import { websiteCatalog, filterWebsites } from '../src/data/websites/websiteCatalog.js';
import { auditWebsiteCatalog } from '../src/data/websites/catalogQuality.js';

const first = websiteCatalog[0];
const external = activityCatalog.filter(activity => activity.launch.kind === 'external');
const codes = report => report.issues.map(issue => issue.code);

describe('Offline catalog quality', () => {
  it('checks all 50 websites against shared activities without inventing detailed review results', () => {
    expect(auditWebsiteCatalog(websiteCatalog, activityCatalog)).toEqual({ total: 50, pageChecked: 50, pending: 0, adsUnknown: 50, restrictionsUnknown: 50, licenseUnassessed: 50, unrated: 50, latestReview: '2026-12-07', issues: [] });
  });
  it('identifies missing and unexpected website records', () => {
    expect(codes(auditWebsiteCatalog([], [external[0]]))).toEqual(['missing-site']);
    expect(codes(auditWebsiteCatalog([first], []))).toEqual(['unexpected-site']);
  });
  it('identifies duplicate IDs and tracking-only duplicate URLs', () => {
    const duplicate = { ...first, canonicalUrl: `${first.canonicalUrl}?utm_source=test` };
    expect(codes(auditWebsiteCatalog([first, duplicate], [external[0]]))).toEqual(['duplicate-id', 'duplicate-url', 'activity-mismatch']);
  });
  it('identifies mismatched metadata, invalid URL syntax and embedding policy violations', () => {
    const bad = { ...first, canonicalUrl: 'javascript:alert(1)', embedding: 'iframe' };
    expect(codes(auditWebsiteCatalog([bad], [external[0]]))).toEqual(['invalid-url', 'activity-mismatch', 'embedding-policy']);
    expect(codes(auditWebsiteCatalog([{ ...first, minMinutes: 99 }], [external[0]]))).toEqual(['activity-mismatch']);
  });
  it('counts pending page checks and rejects malformed review dates', () => {
    const pending = auditWebsiteCatalog([{ ...first, reviewedOn: null }], [external[0]]);
    expect(pending).toMatchObject({ pending: 1, pageChecked: 0, latestReview: null, issues: [] });
    const invalid = auditWebsiteCatalog([{ ...first, reviewedOn: '2026-02-30' }], [external[0]]);
    expect(invalid).toMatchObject({ pending: 1, pageChecked: 0 });
    expect(codes(invalid)).toEqual(['invalid-review-date']);
  });
  it('combines review filtering with search and permanent exclusions', () => {
    const sites = [first, { ...websiteCatalog[1], reviewedOn: null }];
    expect(filterWebsites(sites, { review: 'checked' })).toEqual([first]);
    expect(filterWebsites(sites, { review: 'pending', query: sites[1].title })).toEqual([sites[1]]);
    expect(filterWebsites(sites, { review: 'pending', blockedIds: [sites[1].id] })).toEqual([]);
  });
});
