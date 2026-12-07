export const ACTIVITY_RECOMMENDATION_KEY = 'idleverse:activity-recommendation:v1';
export const RECOMMENDATION_LIMIT = 50;
const validId = id => typeof id === 'string' && id.length <= 256 && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id);

export function isActivityRecommendation(value) {
  return !!value && typeof value === 'object' && ['smart', 'random'].includes(value.mode)
    && typeof value.useFavorites === 'boolean' && Array.isArray(value.recent)
    && value.recent.length <= RECOMMENDATION_LIMIT && value.recent.every(validId)
    && (!Object.hasOwn(value, 'blockedIds') || (Array.isArray(value.blockedIds)
      && value.blockedIds.every(validId) && new Set(value.blockedIds).size === value.blockedIds.length));
}
export function normalizeActivityRecommendation(value) {
  if (!isActivityRecommendation(value)) return { mode: 'smart', useFavorites: true, recent: [], blockedIds: [] };
  return { mode: value.mode, useFavorites: value.useFavorites, recent: [...value.recent], blockedIds: [...(value.blockedIds ?? [])] };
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
  return { ...state, blockedIds: [...blockedIds, id] };
}
export function unblockActivity(state, id) {
  const blockedIds = state.blockedIds ?? [];
  if (!blockedIds.includes(id)) return state;
  return { ...state, blockedIds: blockedIds.filter(item => item !== id) };
}
