import { activityCatalog } from '../../data/activityCatalog.js';

// Uniform starter selection. The next steps add eligibility filters and weighting.
export function chooseActivity({ catalog = activityCatalog, previousId = null, random = Math.random } = {}) {
  if (!catalog.length) return null;
  const alternatives = catalog.filter(activity => activity.id !== previousId);
  const pool = alternatives.length ? alternatives : catalog;
  const value = random();
  if (!Number.isFinite(value) || value < 0 || value >= 1) throw new RangeError('Random source must return a number in [0, 1)');
  return pool[Math.floor(value * pool.length)];
}
