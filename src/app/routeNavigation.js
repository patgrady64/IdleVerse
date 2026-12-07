import { getRouteById, getRouteByPath } from './routeManifest.js';

// A host passes its mount path in router coordinates, not a full URL.
function normalizeBase(basePath) {
  const clean = basePath.replace(/^\/+|\/+$/g, '');
  return clean ? `/${clean}` : '';
}

export function getRouteHref(id, basePath = '/') {
  const route = getRouteById(id);
  if (!route) return null;
  const base = normalizeBase(basePath);
  return route.path ? `${base}/${route.path}` : base || '/';
}

export function getRouteForLocation(pathname, basePath = '/') {
  const base = normalizeBase(basePath);
  if (pathname === base || pathname === `${base}/`) return getRouteById('overview');
  if (!pathname.startsWith(`${base}/`)) return null;
  return getRouteByPath(pathname.slice(base.length + 1));
}
