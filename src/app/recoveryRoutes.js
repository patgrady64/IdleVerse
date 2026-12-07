import { worldRoutes } from './routeManifest.js';

const defaults = ['rabbit-hole', 'arcade', 'puzzles'];

// Only compare bounded, mount-relative route text. Never display raw URLs.
function distance(a, b) {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) {
      next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    row = next;
  }
  return row[b.length];
}

export function getRecoverySuggestions(pathname, basePath = '/') {
  const base = basePath.replace(/^\/+|\/+$/g, '');
  const prefix = base ? `/${base}/` : '/';
  const segment = typeof pathname === 'string' && pathname.startsWith(prefix)
    ? pathname.slice(prefix.length).split('/')[0].slice(0, 80).toLowerCase()
    : '';
  const matches = segment ? worldRoutes.map(route => ({ route, score: distance(segment, route.path) }))
    .filter(({ score, route }) => score <= Math.max(1, Math.floor(route.path.length / 3)))
    .sort((a, b) => a.score - b.score).map(({ route }) => route.id) : [];
  return [...new Set([...matches, ...defaults])].slice(0, 3).map(id => worldRoutes.find(route => route.id === id));
}
