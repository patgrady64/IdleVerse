import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { fireEvent, screen, within } from '@testing-library/react';
import { render } from './renderWithRouter.jsx';
import IdleVerseApp from '../src/app/IdleVerseApp.jsx';
import VerseDiscoveries from '../src/components/VerseDiscoveries.jsx';
import { getDiscoveryDay, getWorldDiscovery } from '../src/engines/recommendation/worldDiscovery.js';
import { WORLD_ACTIVITY_KEY } from '../src/data/worldActivity.js';
import { worlds } from '../src/data/worlds.js';

beforeEach(() => localStorage.removeItem(WORLD_ACTIVITY_KEY));
afterEach(() => localStorage.removeItem(WORLD_ACTIVITY_KEY));
const ids = result => result.recommendations.map(item => item.world.id);

describe('Daily discovery and recommendations', () => {
  it('uses the same local calendar day regardless of time and advances on the next day', () => {
    const morning = getDiscoveryDay(new Date(2026, 11, 7, 1));
    const evening = getDiscoveryDay(new Date(2026, 11, 7, 23));
    expect(morning).toBe(evening);
    expect(getDiscoveryDay(new Date(2026, 11, 8, 1))).toBe(morning + 1);
    expect(getWorldDiscovery(null, morning)).toEqual(getWorldDiscovery(null, evening));
  });
  it('rotates through all ten worlds without repeating on consecutive days', () => {
    const seen = Array.from({ length: 10 }, (_, i) => getWorldDiscovery(null, i).featured.id);
    expect(new Set(seen).size).toBe(10);
    expect(getWorldDiscovery(null, 10).featured.id).toBe(seen[0]);
  });
  it('prefers related favorites and does not repeat the daily pick or favorite destinations when alternatives exist', () => {
    const result = getWorldDiscovery({ favorites: ['arcade'], recent: [] }, 0);
    expect(result.recommendations[0].world.id).toBe('puzzles');
    expect(result.recommendations[0].reason).toBe('Matches a favorite category');
    expect(ids(result)).not.toContain('arcade');
    expect(ids(result)).not.toContain(result.featured.id);
  });
  it('prefers worlds outside recent history when no favorites are saved', () => {
    const result = getWorldDiscovery({ recent: ['arcade','puzzles','coloring','quests','observatory','laboratory'] }, 0);
    expect(ids(result)).toEqual(['mysteries','workshop','sanctuary']);
  });
  it('handles malformed data and all-favorite profiles with three distinct recommendations', () => {
    const favorites = worlds.map(world => world.id);
    const result = getWorldDiscovery({ favorites, recent: 'invalid' }, 0);
    expect(new Set(ids(result)).size).toBe(3);
    expect(ids(result)).not.toContain(result.featured.id);
    expect(getWorldDiscovery({ favorites: ['missing', null] }, 0)).toEqual(getWorldDiscovery(null, 0));
  });
  it('renders labeled previews and uses host-prefixed links', () => {
    render(<VerseDiscoveries favorites={['arcade']} recent={[]} basePath="/idleverse" day={0} />);
    const shelf = screen.getByRole('region', { name: 'Discover something new' });
    expect(within(shelf).getByText(/Activities coming soon/)).toBeInTheDocument();
    expect(within(shelf).getByRole('link', { name: 'Explore daily discovery: The Rabbit Hole' })).toHaveAttribute('href','/idleverse/rabbit-hole');
    expect(within(shelf).getByRole('link', { name: 'Explore recommendation: The Puzzle Vault' })).toHaveAttribute('href','/idleverse/puzzles');
  });
  it('opens the daily world from the dashboard and records the real visit', async () => {
    render(<IdleVerseApp />);
    const featured = getWorldDiscovery(null).featured;
    fireEvent.click(screen.getByRole('link', { name: `Explore daily discovery: ${featured.name}` }));
    expect(await screen.findByRole('heading', { name: featured.name })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('link', { name: 'Back to overview' }));
    expect(within(screen.getByRole('region', { name: 'Recently visited worlds' })).getByRole('link', { name: `Revisit ${featured.name}` })).toBeInTheDocument();
  });
});
