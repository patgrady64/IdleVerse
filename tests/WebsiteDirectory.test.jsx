import { fireEvent, screen, within } from '@testing-library/react';
import { beforeEach, afterEach, describe, expect, it } from 'vitest';
import { render } from './renderWithRouter.jsx';
import IdleVerseApp from '../src/app/IdleVerseApp.jsx';
import WebsiteDirectory from '../src/features/rabbit-hole/WebsiteDirectory.jsx';
import { ACTIVITY_RECOMMENDATION_KEY, loadActivityRecommendation, saveActivityRecommendation } from '../src/data/activityRecommendation.js';
import { websiteCatalog } from '../src/data/websites/websiteCatalog.js';
import { chooseActivity } from '../src/engines/recommendation/chooseActivity.js';
import { activityCatalog } from '../src/data/activityCatalog.js';

beforeEach(() => localStorage.removeItem(ACTIVITY_RECOMMENDATION_KEY));
afterEach(() => localStorage.removeItem(ACTIVITY_RECOMMENDATION_KEY));

describe('Rabbit Hole directory', () => {
  it('opens a real directory from the embedded world route', async () => {
    render(<IdleVerseApp embedded basePath="/idleverse" />, { initialEntries: ['/idleverse/rabbit-hole'] });
    const directory = await screen.findByRole('region', { name: 'Website directory' });
    expect(within(directory).getAllByRole('article')).toHaveLength(websiteCatalog.length);
    expect(screen.getByRole('link', { name: 'Back to overview' })).toHaveAttribute('href', '/idleverse');
  });
  it('combines search and filters, handles no matches and resets them', () => {
    render(<WebsiteDirectory />);
    fireEvent.change(screen.getByLabelText('Search websites'), { target: { value: 'jigsaw' } });
    expect(screen.getAllByRole('article')).toHaveLength(1);
    expect(screen.getByRole('heading', { name: 'Jigsaw Planet' })).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('Website category'), { target: { value: 'Discover' } });
    expect(screen.getByRole('heading', { name: 'No websites match' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Clear search and filters' }));
    expect(screen.getAllByRole('article')).toHaveLength(websiteCatalog.length);
    fireEvent.click(screen.getByRole('button', { name: /Advanced filters/i }));
    fireEvent.change(screen.getByLabelText('Website tag'), { target: { value: 'jigsaw' } });
    expect(screen.getAllByRole('article')).toHaveLength(1);
  });
  it('shares permanent blocks with roulette and restores an excluded website', () => {
    render(<WebsiteDirectory />);
    fireEvent.click(screen.getByRole('button', { name: 'Block The Useless Web' }));
    expect(screen.queryByRole('heading', { name: 'The Useless Web' })).not.toBeInTheDocument();
    const prefs = loadActivityRecommendation();
    expect(prefs.blockedIds).toContain('useless-web');
    expect(chooseActivity({ catalog: activityCatalog.filter(a => a.id === 'useless-web'), ...prefs })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: /Advanced filters/i }));
    fireEvent.click(screen.getByRole('checkbox', { name: /Show blocked websites/ }));
    expect(screen.queryByRole('link', { name: 'Open The Useless Web' })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Restore The Useless Web' }));
    expect(screen.getByRole('link', { name: 'Open The Useless Web' })).toBeInTheDocument();
    expect(loadActivityRecommendation().blockedIds).not.toContain('useless-web');
  });
  it('reads existing roulette exclusions and records likes and explicit launch clicks', () => {
    saveActivityRecommendation({ ...loadActivityRecommendation(), blockedIds: ['useless-web'] });
    render(<WebsiteDirectory />);
    expect(screen.queryByRole('heading', { name: 'The Useless Web' })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Like Jigsaw Planet' }));
    expect(loadActivityRecommendation().likedIds).toContain('jigsaw-planet');
    const link = screen.getByRole('link', { name: 'Open Jigsaw Planet' });
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    // Prevent jsdom navigation while exercising the real click handler.
    link.addEventListener('click', event => event.preventDefault(), { once: true });
    fireEvent.click(link);
    expect(loadActivityRecommendation().launched[0]).toBe('jigsaw-planet');
  });
});


it('shares a newly added website exclusion with the universal catalog', () => {
  render(<WebsiteDirectory />);
  fireEvent.change(screen.getByLabelText('Search websites'), { target: { value: 'pointerpointer.com' } });
  expect(screen.getAllByRole('article')).toHaveLength(1);
  fireEvent.click(screen.getByRole('button', { name: 'Block Pointer Pointer' }));
  const prefs = loadActivityRecommendation();
  expect(prefs.blockedIds).toContain('pointer-pointer');
  expect(chooseActivity({ catalog: activityCatalog.filter(a => a.id === 'pointer-pointer'), ...prefs })).toBeNull();
  expect(screen.getByRole('heading', { name: 'No websites match' })).toBeInTheDocument();
});

it('combines time and energy caps and resets all search filters', () => {
  render(<WebsiteDirectory />);
  fireEvent.click(screen.getByRole('button', { name: /Advanced filters/i }));
  fireEvent.change(screen.getByLabelText('Available time'), { target: { value: '5' } });
  fireEvent.change(screen.getByLabelText('Energy level'), { target: { value: 'low' } });
  expect(screen.queryByRole('heading', { name: 'Jigsaw Planet' })).not.toBeInTheDocument();
  expect(screen.queryByRole('heading', { name: 'Lichess puzzles' })).not.toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'The Useless Web' })).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Reset directory filters' }));
  expect(screen.getAllByRole('article')).toHaveLength(websiteCatalog.length);
});

it('filters liked sites and updates results immediately when a like is removed', () => {
  saveActivityRecommendation({ ...loadActivityRecommendation(), likedIds: ['piskel'] });
  render(<WebsiteDirectory />);
  fireEvent.click(screen.getByRole('button', { name: /Advanced filters/i }));
  fireEvent.change(screen.getByLabelText('Website activity'), { target: { value: 'liked' } });
  expect(screen.getAllByRole('article')).toHaveLength(1);
  fireEvent.click(screen.getByRole('button', { name: 'Like Piskel' }));
  expect(screen.getByRole('heading', { name: 'No websites match' })).toBeInTheDocument();
});

it('filters and sorts recorded launch clicks using shared history', () => {
  saveActivityRecommendation({ ...loadActivityRecommendation(), launched: ['piskel', 'neal-fun'] });
  render(<WebsiteDirectory />);
  fireEvent.click(screen.getByRole('button', { name: /Advanced filters/i }));
  fireEvent.change(screen.getByLabelText('Website activity'), { target: { value: 'recent' } });
  fireEvent.change(screen.getByLabelText('Sort websites'), { target: { value: 'recent' } });
  expect(screen.getAllByRole('article')).toHaveLength(2);
  expect(within(screen.getAllByRole('article')[0]).getByRole('heading', { name: 'Piskel' })).toBeInTheDocument();
  fireEvent.change(screen.getByLabelText('Website activity'), { target: { value: 'not-recent' } });
  expect(screen.getAllByRole('article')).toHaveLength(48);
});

it('switches between grid and list without losing filters or results', () => {
  render(<WebsiteDirectory />);
  fireEvent.change(screen.getByLabelText('Search websites'), { target: { value: 'neal fun' } });
  fireEvent.click(screen.getByRole('button', { name: 'List view' }));
  expect(screen.getByRole('button', { name: 'List view' })).toHaveAttribute('aria-pressed', 'true');
  expect(screen.getByRole('article').parentElement).toHaveAttribute('data-view', 'list');
  expect(screen.getByRole('heading', { name: 'Neal.fun' })).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Grid view' }));
  expect(screen.getByRole('article').parentElement).toHaveAttribute('data-view', 'grid');
});

it('exposes historical review counts and unknown assessments in a collapsible panel', () => {
  render(<WebsiteDirectory />);
  const summary = screen.getByText('Catalog review and quality', { exact: false });
  const panel = summary.closest('details');
  fireEvent.click(summary);
  expect(within(panel).getByText('50 of 50 pages checked')).toBeInTheDocument();
  expect(within(panel).getByText('Advertising unknown')).toBeInTheDocument();
  expect(within(panel).getByText(/No structural issues found/)).toBeInTheDocument();
});

it('filters checked and pending websites and resets review filtering', () => {
  render(<WebsiteDirectory catalog={[websiteCatalog[0], { ...websiteCatalog[1], reviewedOn: null }]} />);
  fireEvent.click(screen.getByRole('button', { name: /Advanced filters/i }));
  const select = screen.getByLabelText('Page review status');
  fireEvent.change(select, { target: { value: 'pending' } });
  expect(screen.getAllByRole('article')).toHaveLength(1);
  expect(screen.getByRole('heading', { name: websiteCatalog[1].title })).toBeInTheDocument();
  fireEvent.change(select, { target: { value: 'checked' } });
  expect(screen.getByRole('heading', { name: websiteCatalog[0].title })).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Reset directory filters' }));
  expect(screen.getAllByRole('article')).toHaveLength(2);
});


it('keeps advanced controls collapsed initially and preserves active filters when closing', () => {
  render(<WebsiteDirectory />);
  const toggle = screen.getByRole('button', { name: /Advanced filters/i });
  expect(toggle).toHaveAttribute('aria-expanded', 'false');
  expect(screen.queryByRole('combobox', { name: 'Available time' })).not.toBeInTheDocument();
  fireEvent.click(toggle);
  expect(toggle).toHaveAttribute('aria-expanded', 'true');
  fireEvent.change(screen.getByRole('combobox', { name: 'Available time' }), { target: { value: '5' } });
  fireEvent.change(screen.getByRole('combobox', { name: 'Energy level' }), { target: { value: 'low' } });
  const count = screen.getAllByRole('article').length;
  fireEvent.click(toggle);
  expect(toggle).toHaveAttribute('aria-expanded', 'false');
  expect(screen.getAllByRole('article')).toHaveLength(count);
  expect(screen.getByLabelText('2 active advanced filters')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Remove filter: Up to 5 min' })).toBeInTheDocument();
  fireEvent.click(toggle);
  expect(screen.getByRole('combobox', { name: 'Available time' })).toHaveValue('5');
});

it('removes individual filter chips and clears search independently', () => {
  render(<WebsiteDirectory />);
  fireEvent.change(screen.getByLabelText('Website category'), { target: { value: 'Discover' } });
  fireEvent.change(screen.getByLabelText('Search websites'), { target: { value: 'neal fun' } });
  expect(screen.getAllByRole('article')).toHaveLength(1);
  fireEvent.click(screen.getByRole('button', { name: 'Clear website search' }));
  expect(screen.getByLabelText('Search websites')).toHaveValue('');
  expect(screen.getByLabelText('Website category')).toHaveValue('Discover');
  expect(screen.getByLabelText('Search websites')).toHaveFocus();
  fireEvent.click(screen.getByRole('button', { name: 'Remove filter: Discover' }));
  expect(screen.getByLabelText('Website category')).toHaveValue('all');
  expect(screen.getAllByRole('article')).toHaveLength(websiteCatalog.length);
});

it('shows a tag filter chip when selecting a card tag without opening advanced filters', () => {
  render(<WebsiteDirectory />);
  const toggle = screen.getByRole('button', { name: /Advanced filters/i });
  fireEvent.click(screen.getByRole('button', { name: 'Filter by jigsaw' }));
  expect(toggle).toHaveAttribute('aria-expanded', 'false');
  expect(screen.getAllByRole('article')).toHaveLength(1);
  fireEvent.click(screen.getByRole('button', { name: 'Remove filter: Tag: jigsaw' }));
  expect(screen.getAllByRole('article')).toHaveLength(websiteCatalog.length);
});


it('shows an explicit liked state in grid and list views and restores it on remount', () => {
  const result = render(<WebsiteDirectory />);
  const getLike = () => screen.getByRole('button', { name: 'Like Jigsaw Planet' });
  expect(getLike()).toHaveTextContent(/^Like$/);
  expect(getLike()).toHaveAttribute('aria-pressed', 'false');
  fireEvent.click(getLike());
  expect(getLike()).toHaveTextContent(/^Liked$/);
  expect(getLike()).toHaveAttribute('aria-pressed', 'true');
  fireEvent.mouseLeave(getLike());
  fireEvent.blur(getLike());
  expect(getLike()).toHaveAttribute('aria-pressed', 'true');
  expect(getLike()).not.toHaveClass('iv-button--secondary');
  fireEvent.click(screen.getByRole('button', { name: 'List view' }));
  expect(getLike()).toHaveTextContent(/^Liked$/);
  result.unmount();
  render(<WebsiteDirectory />);
  expect(getLike()).toHaveTextContent(/^Liked$/);
  fireEvent.click(getLike());
  expect(getLike()).toHaveTextContent(/^Like$/);
  expect(getLike()).toHaveAttribute('aria-pressed', 'false');
  expect(loadActivityRecommendation().likedIds).not.toContain('jigsaw-planet');
});
