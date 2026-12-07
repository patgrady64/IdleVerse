import { lazy } from 'react';

// Static import paths let Vite discover each independent asynchronous chunk.
// Creating lazy components does not invoke their loaders until rendered.
const loaders = Object.freeze({
  'rabbit-hole': () => import('../features/rabbit-hole/World.jsx'),
  'arcade': () => import('../features/arcade/World.jsx'),
  'puzzles': () => import('../features/puzzles/World.jsx'),
  'coloring': () => import('../features/coloring/World.jsx'),
  'quests': () => import('../features/quests/World.jsx'),
  'observatory': () => import('../features/observatory/World.jsx'),
  'laboratory': () => import('../features/laboratory/World.jsx'),
  'mysteries': () => import('../features/mysteries/World.jsx'),
  'workshop': () => import('../features/workshop/World.jsx'),
  'sanctuary': () => import('../features/sanctuary/World.jsx'),
});

const pages = Object.freeze(Object.fromEntries(
  Object.entries(loaders).map(([id, load]) => [id, lazy(load)])
));

export const lazyWorldIds = Object.freeze(Object.keys(loaders));

export function getLazyWorld(id) {
  return Object.hasOwn(pages, id) ? pages[id] : null;
}
