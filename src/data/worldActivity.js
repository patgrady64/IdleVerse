import { worlds } from './worlds.js';

export const WORLD_ACTIVITY_KEY = 'idleverse:dashboard:world-activity:v1';
export const RECENT_LIMIT = 6;
const knownIds = new Set(worlds.map(world => world.id));

function cleanIds(value, limit) {
  return Array.isArray(value)
    ? [...new Set(value.filter(id => knownIds.has(id)))].slice(0, limit)
    : [];
}

export function normalizeWorldActivity(value) {
  return {
    favorites: cleanIds(value?.favorites, worlds.length),
    recent: cleanIds(value?.recent, RECENT_LIMIT),
  };
}

export function readWorldActivity(storage) {
  try { return normalizeWorldActivity(JSON.parse(storage.getItem(WORLD_ACTIVITY_KEY))); }
  catch { return normalizeWorldActivity(null); }
}

export function recordWorldVisit(state, id) {
  if (!knownIds.has(id) || state.recent[0] === id) return state;
  return { ...state, recent: [id, ...state.recent.filter(item => item !== id)].slice(0, RECENT_LIMIT) };
}

export function toggleFavoriteWorld(state, id) {
  if (!knownIds.has(id)) return state;
  return { ...state, favorites: state.favorites.includes(id)
    ? state.favorites.filter(item => item !== id)
    : [...state.favorites, id] };
}
