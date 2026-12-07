import { worlds } from '../data/worlds.js';

// Paths are relative to the mounting route, never to the web server root.
export const overviewRoute = Object.freeze({
  id: 'overview', path: '', name: 'Overview', icon: 'home', kind: 'overview',
});

export const worldRoutes = Object.freeze(worlds.map(world => Object.freeze({
  ...world,
  path: world.id,
  kind: 'world',
  status: 'planned',
})));

export const routeManifest = Object.freeze([overviewRoute, ...worldRoutes]);

export function getRouteById(id) {
  return routeManifest.find(route => route.id === id) ?? null;
}

// Accept only relative paths. The router will supply the mount-relative path.
export function getRouteByPath(path) {
  if (typeof path !== 'string') return null;
  const relativePath = path.replace(/\/+$/, '');
  if (path.startsWith('/')) return null;
  return routeManifest.find(route => route.path === relativePath) ?? null;
}
