import { normalizeWebsiteCollections, validWebsiteCollections } from './websiteCollections.js';

export const ACTIVITY_RECOMMENDATION_KEY = 'idleverse:activity-recommendation:v1';
export const RECOMMENDATION_LIMIT = 50;
export const WEBSITE_FAVORITE_LIMIT = 500;
const validId = id => typeof id === 'string' && id.length <= 256 && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id);

const uniqueIds = ids => Array.isArray(ids) && ids.every(validId) && new Set(ids).size === ids.length;

export const DEFAULT_WEBSITE_PREFERENCES = Object.freeze({ recency: 'balanced', favorLikes: true, diversify: true });
export function normalizeWebsitePreferences(value) {
  return {
    recency: ['off', 'balanced', 'strong'].includes(value?.recency) ? value.recency : DEFAULT_WEBSITE_PREFERENCES.recency,
    favorLikes: typeof value?.favorLikes === 'boolean' ? value.favorLikes : DEFAULT_WEBSITE_PREFERENCES.favorLikes,
    diversify: typeof value?.diversify === 'boolean' ? value.diversify : DEFAULT_WEBSITE_PREFERENCES.diversify,
  };
}
function validWebsitePreferences(value) {
  return !!value && typeof value === 'object' && !Array.isArray(value)
    && Object.keys(value).length === 3 && ['off', 'balanced', 'strong'].includes(value.recency)
    && typeof value.favorLikes === 'boolean' && typeof value.diversify === 'boolean';
}
function validBaseRecommendation(value) {
  return !!value && typeof value === 'object' && ['smart', 'random'].includes(value.mode)
    && typeof value.useFavorites === 'boolean' && Array.isArray(value.recent)
    && value.recent.length <= RECOMMENDATION_LIMIT && value.recent.every(validId)
    && (!Object.hasOwn(value, 'blockedIds') || uniqueIds(value.blockedIds))
    && (!Object.hasOwn(value, 'likedIds') || (uniqueIds(value.likedIds)
      && value.likedIds.every(id => !(value.blockedIds ?? []).includes(id))))
    && (!Object.hasOwn(value, 'launched') || (Array.isArray(value.launched)
      && value.launched.length <= RECOMMENDATION_LIMIT && value.launched.every(validId)));
}
const validWebsiteFavorites = ids => uniqueIds(ids) && ids.length <= WEBSITE_FAVORITE_LIMIT;
export function isActivityRecommendation(value) {
  return validBaseRecommendation(value) && (!Object.hasOwn(value, 'websitePreferences') || validWebsitePreferences(value.websitePreferences))
    && (!Object.hasOwn(value, 'websiteFavoriteIds') || validWebsiteFavorites(value.websiteFavoriteIds))
    && (!Object.hasOwn(value, 'websiteCollections') || validWebsiteCollections(value.websiteCollections));
}
export function normalizeActivityRecommendation(value) {
  if (!validBaseRecommendation(value)) return { mode: 'smart', useFavorites: true, recent: [], blockedIds: [], likedIds: [], launched: [] };
  const result = { mode: value.mode, useFavorites: value.useFavorites, recent: [...value.recent], blockedIds: [...(value.blockedIds ?? [])], likedIds: [...(value.likedIds ?? [])], launched: [...(value.launched ?? [])] };
  const websitePreferences = normalizeWebsitePreferences(value.websitePreferences);
  // Keep old/default records canonical; malformed optional settings cannot erase blocks.
  if (Object.keys(DEFAULT_WEBSITE_PREFERENCES).some(key => websitePreferences[key] !== DEFAULT_WEBSITE_PREFERENCES[key])) result.websitePreferences = websitePreferences;
  if (validWebsiteFavorites(value.websiteFavoriteIds) && value.websiteFavoriteIds.length) result.websiteFavoriteIds = [...value.websiteFavoriteIds];
  const collections = normalizeWebsiteCollections(value.websiteCollections);
  if (collections.length) result.websiteCollections = collections;
  return result;
}
export function loadActivityRecommendation(storage) {
  try { return normalizeActivityRecommendation(JSON.parse((storage ?? globalThis.localStorage).getItem(ACTIVITY_RECOMMENDATION_KEY))); }
  catch { return normalizeActivityRecommendation(null); }
}
export function saveActivityRecommendation(value, storage) {
  try { (storage ?? globalThis.localStorage).setItem(ACTIVITY_RECOMMENDATION_KEY, JSON.stringify(normalizeActivityRecommendation(value))); return true; }
  catch { return false; }
}
export function rememberRecommendation(state, id) {
  if (!validId(id) || state.recent[0] === id) return state;
  return { ...state, recent: [id, ...state.recent].slice(0, RECOMMENDATION_LIMIT) };
}

// Exclusions are independent of the bounded recommendation history. Never expire them.
export function excludeBlockedActivities(catalog, blockedIds = []) {
  const blocked = new Set(blockedIds);
  return catalog.filter(activity => !blocked.has(activity.id));
}
export function blockActivity(state, id) {
  const blockedIds = state.blockedIds ?? [];
  if (!validId(id) || blockedIds.includes(id)) return state;
  return { ...state, blockedIds: [...blockedIds, id], likedIds: (state.likedIds ?? []).filter(item => item !== id) };
}
export function unblockActivity(state, id) {
  const blockedIds = state.blockedIds ?? [];
  if (!blockedIds.includes(id)) return state;
  return { ...state, blockedIds: blockedIds.filter(item => item !== id) };
}

// Likes influence Smart mode only and never override an exclusion.
export function toggleActivityLike(state, id) {
  if (!validId(id) || (state.blockedIds ?? []).includes(id)) return state;
  const likedIds = state.likedIds ?? [];
  return { ...state, likedIds: likedIds.includes(id) ? likedIds.filter(item => item !== id) : [...likedIds, id] };
}

// A launch means an explicit click, not proof that an external site loaded or an activity was completed.
export function rememberActivityLaunch(state, id) {
  if (!validId(id) || (state.blockedIds ?? []).includes(id)) return state;
  return { ...state, launched: [id, ...(state.launched ?? [])].slice(0, RECOMMENDATION_LIMIT) };
}

// Saved catalog destinations are independent of likes, exclusions and roulette weights.
export function toggleWebsiteFavorite(state, id, catalog) {
  if (!validId(id) || !catalog.some(site => site.id === id && typeof site.canonicalUrl === 'string')) return state;
  const ids = validWebsiteFavorites(state.websiteFavoriteIds) ? state.websiteFavoriteIds : [];
  if (!ids.includes(id) && ids.length >= WEBSITE_FAVORITE_LIMIT) return state;
  const next = { ...state };
  const favorites = ids.includes(id) ? ids.filter(item => item !== id) : [...ids, id];
  if (favorites.length) next.websiteFavoriteIds = favorites;
  else delete next.websiteFavoriteIds;
  return next;
}

export function clearActivityHistory(state, kind) {
  if (kind === 'suggestions') return { ...state, recent: [] };
  if (kind === 'launches') return { ...state, launched: [] };
  return state;
}
