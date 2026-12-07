export const DEFAULT_THEME = 'midnight';
export const themes = [
  { id: 'midnight', name: 'Midnight Cosmic', description: 'The original IdleVerse universe.', colors: ['#080b17','#101426','#7751ce','#b9a6ff','#75e0cc'] },
  { id: 'aurora', name: 'Aurora', description: 'Emerald skies and northern lights.', colors: ['#071715','#102d29','#11735f','#6ee7c9','#b8f8e6'] },
  { id: 'crimson', name: 'Crimson Nebula', description: 'Ruby stars and deep red space.', colors: ['#17090f','#30121e','#a82c48','#ffa0b2','#ffd0d8'] },
  { id: 'ocean', name: 'Deep Ocean', description: 'Midnight blue and luminous cyan.', colors: ['#06121e','#102840','#126da2','#82d8ff','#b9f1ff'] },
  { id: 'golden', name: 'Golden Eclipse', description: 'Warm amber and golden horizons.', colors: ['#151108','#2b2413','#8c5912','#fbd178','#fff0bc'] },
  { id: 'starlight', name: 'Starlight', description: 'A bright, soft lavender workspace.', colors: ['#f4f4fa','#ffffff','#6644b8','#6843b7','#166b80'] },
];
export function isTheme(id) {
  return themes.some(theme => theme.id === id);
}
