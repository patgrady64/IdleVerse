import { activityCatalog } from '../../data/activityCatalog.js';
import { excludeBlockedActivities } from '../../data/activityRecommendation.js';
import { worlds } from '../../data/worlds.js';

// Recency is measured in suggestions, not elapsed time or activity completion.
export function activityWeights(catalog, { recent = [], favoriteWorlds = [], useFavorites = true, likedIds = [], referenceCatalog = activityCatalog, recencyStrength = 1, diversityStrength = 1 } = {}) {
  const categories = new Map([...referenceCatalog, ...catalog].map(item => [item.id, item.category]));
  const favoriteCategories = new Set(worlds.filter(world => favoriteWorlds.includes(world.id)).map(world => world.category));
  const recentCategories = recent.slice(0, 5).map(id => categories.get(id));
  return catalog.map(activity => {
    const rank = recent.indexOf(activity.id);
    const novelty = rank === -1 ? 4 : rank < 3 ? 0.25 * (rank + 1) : Math.min(3, 1 + (rank - 3) / 4);
    const balance = 1 / (1 + 0.25 * recentCategories.filter(category => category === activity.category).length);
    const affinity = !useFavorites ? 1 : favoriteWorlds.includes(activity.worldId) ? 1.5 : favoriteCategories.has(activity.category) ? 1.25 : 1;
    return novelty ** recencyStrength * balance ** diversityStrength * affinity * (likedIds.includes(activity.id) ? 2 : 1);
  });
}

// Random mode ignores ranking but still prevents an immediate repeat.
export function chooseActivity({ catalog = activityCatalog, previousId = null, random = Math.random, mode = 'random', recent = [], favoriteWorlds = [], useFavorites = true, likedIds = [], referenceCatalog = activityCatalog, blockedIds = [], weightActivities = activityWeights } = {}) {
  const allowed = excludeBlockedActivities(catalog, blockedIds);
  if (!allowed.length) return null;
  const alternatives = allowed.filter(activity => activity.id !== previousId);
  const pool = alternatives.length ? alternatives : allowed;
  const value = random();
  if (!Number.isFinite(value) || value < 0 || value >= 1) throw new RangeError('Random source must return a number in [0, 1)');
  if (mode !== 'smart') return pool[Math.floor(value * pool.length)];
  const weights = weightActivities(pool, { recent, favoriteWorlds, useFavorites, likedIds, referenceCatalog });
  let remaining = value * weights.reduce((sum, weight) => sum + weight, 0);
  for (let index = 0; index < pool.length; index++) {
    remaining -= weights[index];
    if (remaining < 0) return pool[index];
  }
  return pool.at(-1);
}
