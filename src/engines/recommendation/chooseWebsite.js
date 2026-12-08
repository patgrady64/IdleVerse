import { normalizeWebsitePreferences } from '../../data/activityRecommendation.js';
import { activityCatalog } from '../../data/activityCatalog.js';
import { activityWeights, chooseActivity } from './chooseActivity.js';

const host = activity => activity?.launch?.kind === 'external'
  ? new URL(activity.launch.url).hostname.replace(/^www\./u, '') : null;

// Extend the shared Smart weights without changing the universal activity engine.
// All penalties are soft: every eligible alternative retains a positive chance.
export function websiteWeights(catalog, { recent = [], launched = [], referenceCatalog = activityCatalog, websitePreferences, ...preferences } = {}) {
  const byId = new Map([...referenceCatalog, ...catalog].map(activity => [activity.id, activity]));
  const recentHosts = recent.map(id => host(byId.get(id))).filter(Boolean).slice(0, 3);
  const websiteLaunches = launched.filter(id => host(byId.get(id))).slice(0, 5);
  const settings = normalizeWebsitePreferences(websitePreferences);
  const strength = { off: 0, balanced: 1, strong: 2 }[settings.recency];
  const diversity = settings.diversify ? 1 : 0;
  const base = activityWeights(catalog, { ...preferences, recent, referenceCatalog,
    likedIds: settings.favorLikes ? preferences.likedIds : [], recencyStrength: strength, diversityStrength: diversity });
  return catalog.map((activity, index) => {
    const repeats = Math.max(0, recent.slice(0, 12).filter(id => id === activity.id).length - 1);
    const frequency = 1 / (1 + 0.5 * repeats);
    const launchRank = websiteLaunches.indexOf(activity.id);
    const launchCooldown = launchRank === -1 ? 1 : 0.4 + launchRank * 0.12;
    const hostname = host(activity);
    const hostBalance = hostname ? 1 / (1 + 0.35 * recentHosts.filter(value => value === hostname).length) : 1;
    return base[index] * frequency ** strength * launchCooldown ** strength * hostBalance ** diversity;
  });
}

export function chooseWebsite({ catalog = activityCatalog, launched = [], websitePreferences, ...options } = {}) {
  return chooseActivity({
    ...options,
    catalog: catalog.filter(activity => activity.launch.kind === 'external'),
    weightActivities: (pool, preferences) => websiteWeights(pool, { ...preferences, launched, websitePreferences }),
  });
}
