import { categories } from './worlds.js';
import { energyLevels } from './activityCatalog.js';

export const ACTIVITY_FILTERS_KEY = 'idleverse:activity-filters:v1';
export const activityCategories = Object.freeze(categories.filter(category => category !== 'All worlds'));
export const timeOptions = Object.freeze([5, 15, 30, 60, null]);
export const energyOptions = Object.freeze(['any', ...energyLevels]);
export const destinationOptions = Object.freeze(['any', 'internal', 'external']);
export const defaultActivityFilters = Object.freeze({ maxMinutes: null, maxEnergy: 'any', categories: activityCategories, destination: 'any' });

export function isActivityFilters(value) {
  return !!value && typeof value === 'object' && !Array.isArray(value)
    && timeOptions.includes(value.maxMinutes) && energyOptions.includes(value.maxEnergy)
    && destinationOptions.includes(value.destination) && Array.isArray(value.categories)
    && value.categories.every(category => activityCategories.includes(category))
    && new Set(value.categories).size === value.categories.length;
}
export function normalizeActivityFilters(value) {
  if (!isActivityFilters(value)) return { ...defaultActivityFilters, categories: [...activityCategories] };
  return { maxMinutes: value.maxMinutes, maxEnergy: value.maxEnergy, categories: activityCategories.filter(category => value.categories.includes(category)), destination: value.destination };
}
export function filterActivities(catalog, filters = defaultActivityFilters) {
  const options = normalizeActivityFilters(filters);
  return catalog.filter(activity => options.categories.includes(activity.category)
    && (options.maxMinutes === null || activity.minMinutes <= options.maxMinutes)
    && (options.maxEnergy === 'any' || energyLevels.indexOf(activity.energy) <= energyLevels.indexOf(options.maxEnergy))
    && (options.destination === 'any' || options.destination === activity.launch.kind));
}
export function loadActivityFilters(storage) {
  try {
    const target = storage ?? globalThis.localStorage;
    return normalizeActivityFilters(JSON.parse(target.getItem(ACTIVITY_FILTERS_KEY)));
  } catch { return normalizeActivityFilters(null); }
}
export function saveActivityFilters(value, storage) {
  try {
    const target = storage ?? globalThis.localStorage;
    target.setItem(ACTIVITY_FILTERS_KEY, JSON.stringify(normalizeActivityFilters(value)));
    return true;
  } catch { return false; }
}
