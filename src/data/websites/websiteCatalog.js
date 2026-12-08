import { activityCatalog } from '../activityCatalog.js';

const text = (value, field) => {
  if (typeof value !== 'string' || !value.trim()) throw new TypeError(`Invalid ${field}`);
  return value.trim();
};

// Keep meaningful paths, query parameters and fragments. No tracking removal or URL guessing.
export function canonicalWebsiteUrl(value) {
  const raw = text(value, 'website URL');
  if (!/^https:\/\//i.test(raw) || /[\s\\]/.test(raw) || [...raw].some(char => char.charCodeAt(0) < 32 || char.charCodeAt(0) === 127)) throw new TypeError('Expected a clean HTTPS URL');
  const url = new URL(raw);
  if (url.protocol !== 'https:' || url.username || url.password) throw new TypeError('Unsafe website URL');
  return url.href;
}

function reviewDate(value) {
  if (value === null) return null;
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) throw new TypeError('Invalid review date');
  const date = new Date(`${value}T00:00:00Z`);
  if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== value) throw new TypeError('Invalid review date');
  return value;
}

// Website metadata extends the shared activity records, rather than minting new IDs.
export function createWebsiteCatalog(entries) {
  if (!Array.isArray(entries)) throw new TypeError('Expected website entries');
  const ids = new Set(), urls = new Set();
  return Object.freeze(entries.map(entry => {
    const activity = entry?.activity;
    if (activity?.launch?.kind !== 'external' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(activity.id ?? '') || !Array.isArray(activity.tags) || !activity.tags.length) throw new TypeError('Expected external activity metadata');
    const canonicalUrl = canonicalWebsiteUrl(activity.launch.url);
    if (ids.has(activity.id) || urls.has(canonicalUrl)) throw new TypeError('Duplicate website ID or URL');
    ids.add(activity.id); urls.add(canonicalUrl);
    if (entry.rating !== null && (typeof entry.rating !== 'number' || !Number.isFinite(entry.rating) || entry.rating < 1 || entry.rating > 5)) throw new TypeError('Invalid editorial rating');
    if (!['unknown', 'present', 'none-observed'].includes(entry.ads) || !['unknown', 'none-observed', 'restrictions-observed'].includes(entry.restrictions)) throw new TypeError('Invalid review metadata');
    return Object.freeze({ id: activity.id, title: text(activity.title, 'title'), description: text(activity.description, 'description'), category: text(activity.category, 'category'), worldId: text(activity.worldId, 'world'), tags: Object.freeze([...new Set(activity.tags.map(tag => text(tag, 'tag').toLowerCase()))]), canonicalUrl, source: canonicalWebsiteUrl(entry.source), rating: entry.rating, license: text(entry.license, 'license'), embedding: 'link-only', reviewedOn: reviewDate(entry.reviewedOn), ads: entry.ads, restrictions: entry.restrictions, minMinutes: activity.minMinutes, energy: activity.energy });
  }));
}

// Page-level destination review only; advertising, access and licensing remain unassessed.
// Explicit snapshot: future catalog additions are not automatically labeled reviewed.
const checkedOnDecember7 = new Set([
  'useless-web', 'bored-button', 'neal-fun', 'crazygames', 'jigsaw-planet',
  'silk-art', 'chess-puzzles', 'stellarium', 'music-lab', 'sandspiel',
  'pointer-pointer', 'eel-slap', 'koalas-to-the-max', 'window-swap', 'radio-garden',
  'mapcrunch', 'true-size', 'quick-draw', 'autodraw', 'photopea',
  'piskel', 'incredibox-demo', 'typatone', 'game-2048', 'sudoku-com',
  'nonograms-org', 'slitherlink', 'hitori', 'hashi', 'tents-puzzle',
  'minesweeper-web', 'line-rider', 'falling-falling', 'desmos', 'phet',
  'evolution-of-trust', 'loopy', 'inaturalist-explore', 'zooniverse', 'atlas-obscura',
  'earthcam', 'earth-nullschool', 'flightradar24', 'space-jam-1996', 'project-gutenberg',
  'jetpunk', 'human-benchmark', 'soft-murmur', 'mynoise', 'rainy-mood',
]);
export const websiteCatalog = createWebsiteCatalog(activityCatalog.filter(activity => activity.launch.kind === 'external').map(activity => ({
  activity, source: activity.launch.url, rating: null, license: 'Not assessed', reviewedOn: checkedOnDecember7.has(activity.id) ? '2026-12-07' : null, ads: 'unknown', restrictions: 'unknown',
})));

export function filterWebsites(catalog, { query = '', category = 'all', tag = 'all', sort = 'title', blockedIds = [], showBlocked = false } = {}) {
  const blocked = new Set(blockedIds);
  const words = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  return catalog.filter(site => {
    const haystack = [site.title, site.description, site.category, site.canonicalUrl, ...site.tags].join(' ').toLowerCase();
    return (showBlocked || !blocked.has(site.id)) && (category === 'all' || site.category === category) && (tag === 'all' || site.tags.includes(tag)) && words.every(word => haystack.includes(word));
  }).sort((a, b) => (sort === 'time' ? a.minMinutes - b.minMinutes : 0) || a.title.localeCompare(b.title) || a.id.localeCompare(b.id));
}
