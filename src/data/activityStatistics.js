import { worlds } from './worlds.js';

export const STATISTICS_KEY = 'idleverse:dashboard:statistics:v1';
const ids = new Set(worlds.map(world => world.id));
const maxDays = 90;
const count = value => Number.isSafeInteger(value) && value >= 0 ? value : 0;
const add = (a, b) => Math.min(Number.MAX_SAFE_INTEGER, a + b);
const record = value => ({ visits: count(value?.visits), milliseconds: count(value?.milliseconds) });

export function localDay(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export function normalizeStatistics(value) {
  const byWorld = {};
  for (const id of ids) {
    const entry = record(value?.byWorld?.[id]);
    if (entry.visits || entry.milliseconds) byWorld[id] = entry;
  }
  const days = {};
  const entries = Object.entries(value?.days ?? {}).filter(([day]) => /^\d{4}-\d{2}-\d{2}$/.test(day)).sort(([a], [b]) => b.localeCompare(a)).slice(0, maxDays);
  for (const [day, entry] of entries) days[day] = record(entry);
  return { enabled: value?.enabled === true, byWorld, days };
}

export function readStatistics(storage) {
  try { return normalizeStatistics(JSON.parse(storage.getItem(STATISTICS_KEY))); }
  catch { return normalizeStatistics(null); }
}

export function addActivity(state, id, { visits = 0, milliseconds = 0, date = new Date() } = {}) {
  if (!state.enabled || !ids.has(id)) return state;
  visits = count(visits);
  milliseconds = count(milliseconds);
  if (!visits && !milliseconds) return state;
  const day = localDay(date);
  const increment = entry => ({ visits: add(count(entry?.visits), visits), milliseconds: add(count(entry?.milliseconds), milliseconds) });
  const days = { ...state.days, [day]: increment(state.days[day]) };
  const retained = Object.keys(days).sort().slice(-maxDays);
  return { ...state, byWorld: { ...state.byWorld, [id]: increment(state.byWorld[id]) }, days: Object.fromEntries(retained.map(key => [key, days[key]])) };
}

export function clearStatistics(state) {
  return { enabled: state.enabled, byWorld: {}, days: {} };
}

export function summarizeStatistics(state, date = new Date()) {
  const ranked = worlds.map(world => ({ ...world, ...record(state.byWorld[world.id]) })).filter(world => world.visits || world.milliseconds).sort((a, b) => b.visits - a.visits || b.milliseconds - a.milliseconds);
  const total = ranked.reduce((result, world) => ({ visits: add(result.visits, world.visits), milliseconds: add(result.milliseconds, world.milliseconds) }), record(null));
  const week = Array.from({ length: 7 }, (_, index) => {
    const day = new Date(date.getFullYear(), date.getMonth(), date.getDate() - 6 + index, 12);
    const key = localDay(day);
    return { key, label: day.toLocaleDateString(undefined, { weekday: 'short' }), ...record(state.days[key]) };
  });
  return { ...total, ranked, week };
}

export function formatDuration(milliseconds) {
  const seconds = Math.floor(milliseconds / 1000);
  if (seconds < 60) return `${seconds}s`;
  const minutes = Math.floor(seconds / 60);
  return minutes < 60 ? `${minutes}m` : `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
}
