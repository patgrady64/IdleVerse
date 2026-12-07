import { worlds } from '../../data/worlds.js';
import { normalizeWorldActivity } from '../../data/worldActivity.js';

// A local calendar day converted to a UTC ordinal avoids daylight-saving shifts.
export function getDiscoveryDay(date = new Date()) {
  return Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000);
}

export function getWorldDiscovery(activity, day = getDiscoveryDay()) {
  const { favorites, recent } = normalizeWorldActivity(activity);
  const index = ((day % worlds.length) + worlds.length) % worlds.length;
  const featured = worlds[index];
  const interests = new Set(worlds.filter(world => favorites.includes(world.id)).map(world => world.category));
  const candidates = worlds.filter(world => world.id !== featured.id && !favorites.includes(world.id));
  const ordered = (candidates.length >= 3 ? candidates : worlds.filter(world => world.id !== featured.id))
    .map(world => {
      const recentIndex = recent.indexOf(world.id);
      const matchesInterest = interests.has(world.category);
      const score = (matchesInterest ? 4 : 0) + (recentIndex === -1 ? 3 : recentIndex / recent.length);
      const reason = matchesInterest ? 'Matches a favorite category' : recentIndex === -1 ? 'Not in your recent worlds' : 'Revisit a world';
      const rotation = (worlds.indexOf(world) - index + worlds.length) % worlds.length;
      return { world, reason, score, rotation };
    })
    .sort((a, b) => b.score - a.score || a.rotation - b.rotation);
  return { featured, recommendations: ordered.slice(0, 3).map(({ world, reason }) => ({ world, reason })) };
}
