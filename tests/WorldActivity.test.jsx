import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { fireEvent, screen, within } from '@testing-library/react';
import { render } from './renderWithRouter.jsx';
import IdleVerseApp from '../src/app/IdleVerseApp.jsx';
import { normalizeWorldActivity, readWorldActivity, recordWorldVisit, toggleFavoriteWorld, WORLD_ACTIVITY_KEY } from '../src/data/worldActivity.js';

beforeEach(() => localStorage.removeItem(WORLD_ACTIVITY_KEY));
afterEach(() => localStorage.removeItem(WORLD_ACTIVITY_KEY));

const empty = () => normalizeWorldActivity(null);
const favoritePanel = () => screen.getByRole('region', { name: 'Favorite worlds' });
const recentPanel = () => screen.getByRole('region', { name: 'Recently visited worlds' });

describe('World activity data', () => {
  it('normalizes malformed, duplicate and unknown entries', () => {
    expect(normalizeWorldActivity({ favorites: ['arcade', 'arcade', 'bad', 1], recent: 'arcade' })).toEqual({ favorites: ['arcade'], recent: [] });
    expect(readWorldActivity({ getItem: () => '{invalid' })).toEqual(empty());
    expect(readWorldActivity({ getItem: () => { throw new Error('blocked'); } })).toEqual(empty());
  });
  it('keeps visits unique, most recent first and limited to six', () => {
    let state = empty();
    for (const id of ['arcade','puzzles','coloring','quests','mysteries','workshop','sanctuary','puzzles']) state = recordWorldVisit(state, id);
    expect(state.recent).toEqual(['puzzles','sanctuary','workshop','mysteries','quests','coloring']);
    expect(recordWorldVisit(state, 'puzzles')).toBe(state);
    expect(recordWorldVisit(state, 'overview')).toBe(state);
  });
  it('toggles only known favorites without changing visit history', () => {
    const state = recordWorldVisit(empty(), 'arcade');
    const selected = toggleFavoriteWorld(state, 'puzzles');
    expect(selected.favorites).toEqual(['puzzles']);
    expect(selected.recent).toEqual(['arcade']);
    expect(toggleFavoriteWorld(selected, 'puzzles')).toEqual(state);
    expect(toggleFavoriteWorld(state, 'bad')).toBe(state);
  });
});

describe('Dashboard quick access', () => {
  it('shows honest empty states and stars worlds without navigating', () => {
    render(<IdleVerseApp />);
    expect(within(favoritePanel()).getByText(/Star a world/)).toBeInTheDocument();
    expect(within(recentPanel()).getByText(/Open a world/)).toBeInTheDocument();
    const star = screen.getByRole('button', { name: 'Favorite The Arcade' });
    fireEvent.click(star);
    expect(star).toHaveAttribute('aria-pressed', 'true');
    expect(within(favoritePanel()).getByRole('link', { name: 'Open favorite The Arcade' })).toHaveAttribute('href', '/arcade');
    expect(screen.getByRole('region', { name: 'Welcome' })).toBeInTheDocument();
    fireEvent.click(star);
    expect(star).toHaveAttribute('aria-pressed', 'false');
    expect(within(favoritePanel()).getByText(/Star a world/)).toBeInTheDocument();
  });
  it('persists favorites across app remounts and keeps the host route prefix', () => {
    const first = render(<IdleVerseApp />);
    fireEvent.click(screen.getByRole('button', { name: 'Favorite The Art Studio' }));
    first.unmount();
    render(<IdleVerseApp embedded basePath="/idleverse" />, { initialEntries: ['/idleverse'] });
    expect(screen.getByRole('button', { name: 'Favorite The Art Studio' })).toHaveAttribute('aria-pressed','true');
    expect(within(favoritePanel()).getByRole('link', { name: 'Open favorite The Art Studio' })).toHaveAttribute('href','/idleverse/coloring');
  });
  it('records world visits and clears history independently of favorites', async () => {
    render(<IdleVerseApp />);
    fireEvent.click(screen.getByRole('button', { name: 'Favorite The Arcade' }));
    fireEvent.click(screen.getByRole('link', { name: 'Enter The Arcade' }));
    fireEvent.click(await screen.findByRole('link', { name: 'Back to overview' }));
    expect(within(recentPanel()).getByRole('link', { name: 'Revisit The Arcade' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('link', { name: 'Enter The Puzzle Vault' }));
    fireEvent.click(await screen.findByRole('link', { name: 'Back to overview' }));
    expect(within(recentPanel()).getAllByRole('link').map(link => link.getAttribute('aria-label'))).toEqual(['Revisit The Puzzle Vault','Revisit The Arcade']);
    fireEvent.click(within(recentPanel()).getByRole('button', { name: 'Clear history' }));
    expect(within(recentPanel()).getByText(/Open a world/)).toBeInTheDocument();
    expect(within(favoritePanel()).getByRole('link', { name: 'Open favorite The Arcade' })).toBeInTheDocument();
  });
  it('records a direct world URL and restores recent history after a remount', async () => {
    const first = render(<IdleVerseApp />, { initialEntries: ['/coloring'] });
    expect(await screen.findByRole('heading', { name: 'The Art Studio' })).toBeInTheDocument();
    first.unmount();
    render(<IdleVerseApp />);
    expect(within(recentPanel()).getByRole('link', { name: 'Revisit The Art Studio' })).toHaveAttribute('href','/coloring');
  });
});
