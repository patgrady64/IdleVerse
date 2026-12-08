import { worlds } from './worlds.js';
import { expandedDestinations } from './websites/expandedDestinations.js';
import { SCRATCHPAD_ID } from './activitySessions.js';
import { canonicalWebsiteUrl, websiteIdentity } from './websites/websiteUrl.js';

// Activity discovery metadata is independent of save-data validators.
export const energyLevels = Object.freeze(['low', 'medium', 'high']);
const worldById = new Map(worlds.map(world => [world.id, world]));
const idPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function requiredText(value, name) {
  if (typeof value !== 'string' || !value.trim()) throw new TypeError(`Invalid ${name}`);
  return value.trim();
}

export function createActivityCatalog(entries) {
  if (!Array.isArray(entries)) throw new TypeError('Expected activity entries');
  const seen = new Set(), externalUrls = new Set();
  return Object.freeze(entries.map(entry => {
    if (!entry || typeof entry !== 'object') throw new TypeError('Invalid activity');
    const id = requiredText(entry.id, 'activity ID');
    if (!idPattern.test(id) || seen.has(id)) throw new TypeError(`Invalid or duplicate activity ID: ${id}`);
    seen.add(id);
    const world = worldById.get(entry.worldId);
    if (!world) throw new TypeError('Unknown activity world');
    if (!Number.isSafeInteger(entry.minMinutes) || entry.minMinutes < 1 || entry.minMinutes > 1440) throw new TypeError('Invalid suggested duration');
    if (!energyLevels.includes(entry.energy)) throw new TypeError('Invalid energy level');
    if (!Array.isArray(entry.tags) || !entry.tags.length) throw new TypeError('Invalid tags');
    const tags = Object.freeze([...new Set(entry.tags.map(tag => requiredText(tag, 'tag').toLowerCase()))]);
    let launch;
    if (entry.launch?.kind === 'internal') {
      // Route IDs, not hard-coded paths, work in the host's /idleverse mount.
      if (entry.launch.worldId !== world.id) throw new TypeError('Invalid internal destination');
      launch = { kind: 'internal', worldId: world.id };
    } else if (entry.launch?.kind === 'external') {
      const url = canonicalWebsiteUrl(entry.launch.url);
      const identity = websiteIdentity(url);
      if (externalUrls.has(identity)) throw new TypeError(`Duplicate external destination: ${id}`);
      externalUrls.add(identity);
      launch = { kind: 'external', url };
    } else throw new TypeError('Invalid launch kind');
    return Object.freeze({ id, title: requiredText(entry.title, 'title'), description: requiredText(entry.description, 'description'), worldId: world.id, category: world.category, minMinutes: entry.minMinutes, energy: entry.energy, tags, launch: Object.freeze(launch) });
  }));
}

const external = (id, title, description, worldId, minMinutes, energy, tags, url) => ({ id, title, description, worldId, minMinutes, energy, tags, launch: { kind: 'external', url } });

// Durations and energy levels are editorial starting estimates, not site claims.
// Only available destinations belong here; planned world pages are not activities.
export const activityCatalog = createActivityCatalog([
  { id: SCRATCHPAD_ID, title: 'Creative scratchpad', description: 'Write a story idea or a short scene in your own private scratchpad.', worldId: 'workshop', minMinutes: 5, energy: 'low', tags: ['writing', 'creative', 'offline'], launch: { kind: 'internal', worldId: 'workshop' } },
  external('useless-web', 'The Useless Web', 'Explore strange and delightfully unnecessary corners of the internet.', 'rabbit-hole', 2, 'low', ['random', 'weird', 'websites'], 'https://theuselessweb.com/'),
  external('bored-button', 'Bored Button', 'Press a button to discover a random interactive website.', 'rabbit-hole', 5, 'low', ['random', 'websites'], 'https://www.boredbutton.com/'),
  external('neal-fun', 'Neal.fun', 'Explore a collection of unusual games and interactive experiments.', 'rabbit-hole', 5, 'low', ['experiments', 'games', 'weird'], 'https://neal.fun/'),
  external('crazygames', 'CrazyGames', 'Browse browser games and choose something to play.', 'arcade', 10, 'medium', ['games', 'arcade'], 'https://www.crazygames.com/'),
  external('jigsaw-planet', 'Jigsaw Planet', 'Choose a picture and assemble a jigsaw puzzle at your own pace.', 'puzzles', 10, 'medium', ['jigsaw', 'puzzles'], 'https://www.jigsawplanet.com/'),
  external('silk-art', 'Silk', 'Draw flowing symmetrical patterns with interactive generative art.', 'coloring', 5, 'low', ['drawing', 'art', 'symmetry'], 'https://weavesilk.com/'),
  external('chess-puzzles', 'Lichess puzzles', 'Try chess tactics and challenge your pattern recognition.', 'quests', 5, 'high', ['chess', 'logic', 'puzzles'], 'https://lichess.org/training'),
  external('stellarium', 'Stellarium Web', 'Explore constellations, planets and the night sky in an online planetarium.', 'observatory', 10, 'low', ['astronomy', 'science', 'space'], 'https://stellarium.com/sky/'),
  external('music-lab', 'Chrome Music Lab', 'Experiment with sound, rhythm and music through interactive tools.', 'workshop', 5, 'medium', ['music', 'art', 'experiments'], 'https://musiclab.chromeexperiments.com/'),
  external('sandspiel', 'Sandspiel', 'Experiment with a falling-sand simulation at your own pace.', 'sanctuary', 5, 'low', ['sandbox', 'simulation', 'relax'], 'https://sandspiel.club/'),
  ...expandedDestinations.map(entry => external(...entry)),
]);

export function getActivityById(id) {
  return activityCatalog.find(entry => entry.id === id) ?? null;
}
