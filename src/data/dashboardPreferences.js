import { worlds } from './worlds.js';

export const DASHBOARD_KEY = 'idleverse:dashboard:layout:v1';
export const PIN_LIMIT = 4;
export const dashboardSections = [
  { id: 'quick', label: 'Quick access' },
  { id: 'continue', label: 'Continue where you left off' },
  { id: 'worlds', label: 'Explore your worlds', required: true },
  { id: 'discoveries', label: 'Discover something new' },
  { id: 'statistics', label: 'Activity statistics' },
];
const sectionIds = dashboardSections.map(section => section.id);
const worldIds = new Set(worlds.map(world => world.id));
const unique = (value, allowed) => Array.isArray(value) ? [...new Set(value.filter(id => allowed.has(id)))] : [];
const allowedSections = new Set(sectionIds);
const optionalSections = new Set(dashboardSections.filter(section => !section.required).map(section => section.id));

export function normalizeDashboard(value) {
  const order = unique(value?.order, allowedSections);
  return {
    order: [...order, ...sectionIds.filter(id => !order.includes(id))],
    hidden: unique(value?.hidden, optionalSections),
    density: value?.density === 'compact' ? 'compact' : 'comfortable',
    pins: unique(value?.pins, worldIds).slice(0, PIN_LIMIT),
  };
}

export function readDashboard(storage) {
  try { return normalizeDashboard(JSON.parse(storage.getItem(DASHBOARD_KEY))); }
  catch { return normalizeDashboard(null); }
}

export function moveDashboardSection(state, id, direction) {
  const index = state.order.indexOf(id);
  const next = index + direction;
  if (index < 0 || ![-1, 1].includes(direction) || next < 0 || next >= state.order.length) return state;
  const order = [...state.order];
  [order[index], order[next]] = [order[next], order[index]];
  return { ...state, order };
}

export function toggleDashboardSection(state, id) {
  if (!optionalSections.has(id)) return state;
  return { ...state, hidden: state.hidden.includes(id) ? state.hidden.filter(item => item !== id) : [...state.hidden, id] };
}

export function toggleDashboardPin(state, id) {
  if (!worldIds.has(id)) return state;
  if (state.pins.includes(id)) return { ...state, pins: state.pins.filter(item => item !== id) };
  if (state.pins.length >= PIN_LIMIT) return state;
  return { ...state, pins: [...state.pins, id] };
}
