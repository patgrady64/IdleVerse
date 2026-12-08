import { websiteIdentity, canonicalWebsiteUrl } from './websiteUrl.js';

// Offline editorial audit. A recorded page check is not a live health check,
// a gameplay test, or an assessment of safety, advertising or licensing.
export function auditWebsiteCatalog(catalog, activities) {
  const issues = [];
  const expected = new Map(activities.filter(item => item.launch.kind === 'external').map(item => [item.id, item]));
  const seen = new Set(), identities = new Set();
  const report = { total: catalog.length, pageChecked: 0, pending: 0, adsUnknown: 0, restrictionsUnknown: 0, licenseUnassessed: 0, unrated: 0, latestReview: null, issues };
  for (const site of catalog) {
    const flag = code => issues.push({ id: site.id, code });
    if (seen.has(site.id)) flag('duplicate-id');
    seen.add(site.id);
    try {
      const identity = websiteIdentity(site.canonicalUrl);
      if (identities.has(identity)) flag('duplicate-url');
      identities.add(identity);
      canonicalWebsiteUrl(site.source);
    } catch { flag('invalid-url'); }
    const activity = expected.get(site.id);
    if (!activity) flag('unexpected-site');
    else if (activity.launch.url !== site.canonicalUrl || activity.title !== site.title || activity.description !== site.description || activity.category !== site.category || activity.worldId !== site.worldId || activity.minMinutes !== site.minMinutes || activity.energy !== site.energy || JSON.stringify(activity.tags) !== JSON.stringify(site.tags)) flag('activity-mismatch');
    if (site.embedding !== 'link-only') flag('embedding-policy');
    if (site.reviewedOn === null) report.pending++;
    else {
      const date = typeof site.reviewedOn === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(site.reviewedOn) ? new Date(`${site.reviewedOn}T00:00:00Z`) : null;
      if (!date || !Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== site.reviewedOn) { flag('invalid-review-date'); report.pending++; }
      else { report.pageChecked++; if (!report.latestReview || site.reviewedOn > report.latestReview) report.latestReview = site.reviewedOn; }
    }
    if (site.ads === 'unknown') report.adsUnknown++;
    if (site.restrictions === 'unknown') report.restrictionsUnknown++;
    if (site.license === 'Not assessed') report.licenseUnassessed++;
    if (site.rating === null) report.unrated++;
  }
  for (const id of expected.keys()) if (!seen.has(id)) issues.push({ id, code: 'missing-site' });
  return report;
}
