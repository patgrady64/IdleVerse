// Collections contain catalog IDs, never arbitrary URLs. Membership is independent of feedback.
export const COLLECTION_LIMIT = 20;
export const COLLECTION_SITE_LIMIT = 100;
export const COLLECTION_NAME_LIMIT = 60;
const validId = id => typeof id === 'string' && id.length <= 256 && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id);
const validName = name => typeof name === 'string' && name.length > 0 && name.length <= COLLECTION_NAME_LIMIT && name === name.trim() && ![...name].some(char => { const code = char.codePointAt(0); return code < 32 || (code >= 127 && code <= 159); });
const nameKey = name => name.normalize('NFKC').toLowerCase();
const unique = values => new Set(values).size === values.length;
export function validWebsiteCollections(value) {
  return Array.isArray(value) && value.length <= COLLECTION_LIMIT && value.every(item => item && Object.getPrototypeOf(item) === Object.prototype && Object.keys(item).length === 3 && validId(item.id) && validName(item.name) && Array.isArray(item.siteIds) && item.siteIds.length <= COLLECTION_SITE_LIMIT && item.siteIds.every(validId) && unique(item.siteIds)) && unique(value.map(item => item.id)) && unique(value.map(item => nameKey(item.name))) && JSON.stringify(value).length <= 40000;
}
export function normalizeWebsiteCollections(value) {
  return validWebsiteCollections(value) ? value.map(item => ({id: item.id, name: item.name, siteIds: [...item.siteIds]})) : [];
}
function replace(state, collections) {
  if (!validWebsiteCollections(collections)) return state;
  const next = {...state};
  if (collections.length) next.websiteCollections = collections;
  else delete next.websiteCollections;
  return next;
}
export function createWebsiteCollection(state, id, name) {
  const items = state.websiteCollections ?? [];
  if (typeof name !== 'string' || !validId(id) || items.length >= COLLECTION_LIMIT) return state;
  return replace(state, [...items, {id, name: name.trim(), siteIds: []}]);
}
export function renameWebsiteCollection(state, id, name) {
  const items = state.websiteCollections ?? [];
  if (typeof name !== 'string' || !items.some(item => item.id === id && item.name !== name.trim())) return state;
  return replace(state, items.map(item => item.id === id ? {...item, name: name.trim()} : item));
}
export function deleteWebsiteCollection(state, id) {
  const items = state.websiteCollections ?? [];
  return items.some(item => item.id === id) ? replace(state, items.filter(item => item.id !== id)) : state;
}
export function addWebsiteToCollection(state, collectionId, siteId, catalog) {
  const items = state.websiteCollections ?? [];
  const target = items.find(item => item.id === collectionId);
  if (!target || !validId(siteId) || target.siteIds.includes(siteId) || target.siteIds.length >= COLLECTION_SITE_LIMIT || !catalog.some(site => site.id === siteId && typeof site.canonicalUrl === 'string')) return state;
  return replace(state, items.map(item => item.id === collectionId ? {...item, siteIds: [...item.siteIds, siteId]} : item));
}
export function removeWebsiteFromCollection(state, collectionId, siteId) {
  const items = state.websiteCollections ?? [];
  if (!items.some(item => item.id === collectionId && item.siteIds.includes(siteId))) return state;
  return replace(state, items.map(item => item.id === collectionId ? {...item, siteIds: item.siteIds.filter(id => id !== siteId)} : item));
}
