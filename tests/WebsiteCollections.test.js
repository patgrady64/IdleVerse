import { it, expect } from 'vitest';
import { createWebsiteCollection, renameWebsiteCollection, deleteWebsiteCollection, addWebsiteToCollection, removeWebsiteFromCollection, validWebsiteCollections, COLLECTION_LIMIT, COLLECTION_SITE_LIMIT } from '../src/data/websiteCollections.js';
import { normalizeActivityRecommendation, isActivityRecommendation, saveActivityRecommendation, loadActivityRecommendation, blockActivity, toggleWebsiteFavorite, toggleActivityLike, clearActivityHistory, ACTIVITY_RECOMMENDATION_KEY } from '../src/data/activityRecommendation.js';
import { websiteCatalog } from '../src/data/websites/websiteCatalog.js';
import { checkLocal } from '../src/services/storage/backup.js';
import { normalizeProfile } from '../src/services/cloud/profileSync.js';
const initial = () => normalizeActivityRecommendation(null);
const create = state => createWebsiteCollection(state, 'collection-one', ' Brain games ');
const add = state => addWebsiteToCollection(state, 'collection-one', 'jigsaw-planet', websiteCatalog);
it('creates and renames a collection without mutating the original', () => {
  const before = Object.freeze(initial());
  const created = create(before);
  expect(created.websiteCollections).toEqual([{id:'collection-one',name:'Brain games',siteIds:[]}]);
  expect(before.websiteCollections).toBeUndefined();
  expect(renameWebsiteCollection(created,'collection-one',' Puzzles ').websiteCollections[0].name).toBe('Puzzles');
  expect(created.websiteCollections[0].name).toBe('Brain games');
});
it('rejects duplicate identities and names, invalid names and excess collections', () => {
  const state = create(initial());
  for (const [id,name] of [['collection-one','Other'],['two','brain GAMES'],['two','   '],['two','x'.repeat(61)],['two','bad\nname']]) expect(createWebsiteCollection(state,id,name)).toBe(state);
  const full = {...initial(),websiteCollections:Array.from({length:COLLECTION_LIMIT},(_,i)=>({id:`collection-${i}`,name:`Collection ${i}`,siteIds:[]}))};
  expect(createWebsiteCollection(full,'new','New')).toBe(full);
  expect(renameWebsiteCollection(createWebsiteCollection(state,'two','Other'),'two','BRAIN GAMES').websiteCollections[1].name).toBe('Other');
});
it('supports membership in multiple collections and prevents duplicates and unknown new websites', () => {
  const one = add(create(initial()));
  expect(add(one)).toBe(one);
  expect(addWebsiteToCollection(one,'collection-one','unknown-site',websiteCatalog)).toBe(one);
  const two = addWebsiteToCollection(createWebsiteCollection(one,'two','More'),'two','jigsaw-planet',websiteCatalog);
  expect(two.websiteCollections.map(c=>c.siteIds)).toEqual([['jigsaw-planet'],['jigsaw-planet']]);
  expect(removeWebsiteFromCollection(two,'collection-one','jigsaw-planet').websiteCollections.map(c=>c.siteIds)).toEqual([[],['jigsaw-planet']]);
});
it('preserves favorites and blocks independently from collection edits and history clearing', () => {
  const state = blockActivity(add(create(toggleWebsiteFavorite(toggleActivityLike(initial(),'jigsaw-planet'),'jigsaw-planet',websiteCatalog))),'jigsaw-planet');
  const cleared = clearActivityHistory(state,'suggestions');
  expect(cleared.websiteCollections[0].siteIds).toEqual(['jigsaw-planet']);
  const deleted = deleteWebsiteCollection(cleared,'collection-one');
  expect(deleted.websiteCollections).toBeUndefined();
  expect(deleted.websiteFavoriteIds).toEqual(['jigsaw-planet']);
  expect(deleted.blockedIds).toEqual(['jigsaw-planet']);
});
it('rejects malformed backup data but preserves existing local blocks when optional collections are malformed', () => {
  const state = blockActivity(initial(),'jigsaw-planet');
  for (const invalid of [null,[{id:'one',name:'One',siteIds:['jigsaw-planet','jigsaw-planet']}],[{id:'one',name:'One',siteIds:['BAD']}],[{id:'one',name:'One',siteIds:Array.from({length:COLLECTION_SITE_LIMIT+1},(_,i)=>`site-${i}`)}]]) {
    const value = {...state,websiteCollections:invalid};
    expect(validWebsiteCollections(invalid)).toBe(false);
    expect(isActivityRecommendation(value)).toBe(false);
    expect(normalizeActivityRecommendation(value)).toEqual(state);
    expect(()=>checkLocal(ACTIVITY_RECOMMENDATION_KEY,JSON.stringify(value))).toThrow();
  }
});
it('round-trips scoped storage, backup and cloud, preserving unknown existing catalog IDs', () => {
  const map = new Map(); const storage = {getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)};
  const state = add(create(initial()));
  state.websiteCollections[0].siteIds.push('retired-site');
  expect(saveActivityRecommendation(state,storage)).toBe(true);
  expect(loadActivityRecommendation(storage)).toEqual(state);
  const raw = map.get(ACTIVITY_RECOMMENDATION_KEY);
  expect(()=>checkLocal(ACTIVITY_RECOMMENDATION_KEY,raw)).not.toThrow();
  expect(JSON.parse(normalizeProfile({version:1,local:{[ACTIVITY_RECOMMENDATION_KEY]:raw}}).local[ACTIVITY_RECOMMENDATION_KEY])).toEqual(state);
});
