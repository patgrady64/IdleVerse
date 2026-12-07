import { routeManifest } from './routeManifest.js';

const aliases = {
  overview: 'home dashboard start',
  'rabbit-hole': 'random website web internet bored button time wasters',
  arcade: 'play games snake solitaire 2048 browser arcade',
  puzzles: 'jigsaw sudoku nonogram crossword word search maze cryptogram',
  coloring: 'colour colourings coloring drawing painting mandala pixel art',
  quests: 'rpg missions challenges xp achievements campaigns',
  observatory: 'learn education science physics astronomy facts',
  laboratory: 'programming coding python cyber security cybersecurity digital forensics math',
  mysteries: 'detective crime mystery investigation escape room',
  workshop: 'writing story creative worldbuilding',
  sanctuary: 'relax calming ambient sounds music scenery',
};

function normalize(value) {
  return String(value ?? '').toLowerCase().normalize('NFKD').replace(/\p{M}/gu, '').trim();
}

// Only real destinations are indexed. Matching a planned activity returns its world.
export function searchWorlds(query) {
  const text = normalize(query);
  if (!text) return [...routeManifest];
  const terms = text.split(/\s+/);
  return routeManifest.map(route => {
    const name = normalize(route.name);
    const extra = normalize([route.path, route.category, route.description, route.detail, aliases[route.id]].join(' '));
    const scores = terms.map(term => name.includes(term) ? 4 : extra.includes(term) ? 1 : 0);
    return { route, score: scores.every(Boolean) ? scores.reduce((sum, n) => sum + n, 0) + (name.includes(text) ? 8 : 0) : 0 };
  }).filter(item => item.score > 0).sort((a, b) => b.score - a.score).map(item => item.route);
}
