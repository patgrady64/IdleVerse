import { fireEvent, screen, within } from '@testing-library/react';
import { beforeEach, afterEach, describe, expect, it } from 'vitest';
import { render } from './renderWithRouter.jsx';
import IdleVerseApp from '../src/app/IdleVerseApp.jsx';
import WebsiteRoulette from '../src/features/rabbit-hole/WebsiteRoulette.jsx';
import { activityCatalog } from '../src/data/activityCatalog.js';
import { ACTIVITY_RECOMMENDATION_KEY, loadActivityRecommendation, saveActivityRecommendation } from '../src/data/activityRecommendation.js';
import { StorageScope, getAccountScope } from '../src/services/storage/StorageScope.jsx';
import { chooseActivity } from '../src/engines/recommendation/chooseActivity.js';

const catalog = activityCatalog.filter(a => ['useless-web', 'jigsaw-planet', 'silk-art'].includes(a.id));
const first = () => 0;
function draw() { fireEvent.click(screen.getByRole('button', { name: 'Find a website' })); }
function seed(patch) { saveActivityRecommendation({ ...loadActivityRecommendation(), ...patch }); }
const account = getAccountScope('roulette-test:alice');
beforeEach(() => { localStorage.removeItem(ACTIVITY_RECOMMENDATION_KEY); account.storage.removeItem(ACTIVITY_RECOMMENDATION_KEY); });
afterEach(() => { localStorage.removeItem(ACTIVITY_RECOMMENDATION_KEY); account.storage.removeItem(ACTIVITY_RECOMMENDATION_KEY); });

describe('Dedicated website roulette', () => {
  it('waits for a deliberate draw, excludes internal activities and records shared suggestions', () => {
    render(<WebsiteRoulette random={first} />);
    expect(screen.getByText('50 eligible / 50')).toBeInTheDocument();
    expect(loadActivityRecommendation().recent).toEqual([]);
    draw();
    const id = loadActivityRecommendation().recent[0];
    expect(activityCatalog.find(a => a.id === id).launch.kind).toBe('external');
    expect(screen.getByRole('link', { name: 'Open website' })).toHaveAttribute('target', '_blank');
    expect(loadActivityRecommendation().launched).toEqual([]);
  });
  it('uses the last shared suggestion to avoid an immediate repeat in either mode', () => {
    seed({ mode: 'random', recent: ['useless-web'] });
    render(<WebsiteRoulette catalog={catalog} random={first} />);
    draw();
    expect(loadActivityRecommendation().recent[0]).toBe('jigsaw-planet');
    fireEvent.click(screen.getByRole('button', { name: 'Smart' }));
    fireEvent.click(screen.getByRole('button', { name: 'Find another website' }));
    expect(loadActivityRecommendation().recent[0]).not.toBe('jigsaw-planet');
    expect(loadActivityRecommendation().mode).toBe('smart');
  });
  it('records explicit launches separately and retains persistent likes', () => {
    render(<WebsiteRoulette catalog={catalog} random={first} />);
    draw();
    const link = screen.getByRole('link', { name: 'Open website' });
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    link.addEventListener('click', event => event.preventDefault(), { once: true });
    fireEvent.click(link);
    fireEvent.click(screen.getByRole('button', { name: 'Like activity' }));
    expect(screen.getByRole('button', { name: 'Like activity' })).toHaveAttribute('aria-pressed', 'true');
    expect(loadActivityRecommendation().likedIds).toEqual(['useless-web']);
    expect(loadActivityRecommendation().launched).toEqual(['useless-web']);
    const history = screen.getByRole('region', { name: 'Website roulette' });
    fireEvent.click(within(history).getByText('Recent website activity'));
    expect(within(screen.getByRole('region', { name: 'Recent website launches' })).getByText('The Useless Web')).toBeInTheDocument();
  });
  it('permanently blocks the result and rerolls without leaking it to the universal engine', () => {
    render(<WebsiteRoulette catalog={catalog} random={first} />);
    draw();
    fireEvent.click(screen.getByRole('button', { name: 'Never suggest' }));
    expect(loadActivityRecommendation().blockedIds).toEqual(['useless-web']);
    expect(screen.queryByRole('heading', { name: 'The Useless Web' })).not.toBeInTheDocument();
    expect(chooseActivity({ catalog: catalog.slice(0, 1), ...loadActivityRecommendation() })).toBeNull();
  });
  it('keeps category filtering strict and handles a single website then an empty category', () => {
    render(<WebsiteRoulette catalog={catalog} random={first} />);
    fireEvent.change(screen.getByLabelText('Roulette category'), { target: { value: 'Play' } });
    draw();
    expect(screen.getByRole('heading', { name: 'Jigsaw Planet' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Find another website' })).toBeDisabled();
    fireEvent.click(screen.getByRole('button', { name: 'Never suggest' }));
    expect(screen.getByRole('heading', { name: 'No websites in this category' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Find a website' })).toBeDisabled();
  });
  it('does not invoke the random source when all websites are blocked', () => {
    seed({ blockedIds: catalog.map(a => a.id) });
    render(<WebsiteRoulette catalog={catalog} random={() => { throw new Error('Unexpected draw'); }} />);
    expect(screen.getByRole('heading', { name: 'No eligible websites' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Find a website' })).toBeDisabled();
    expect(loadActivityRecommendation().recent).toEqual([]);
  });
  it('uses account-specific storage instead of modifying guest history', () => {
    seed({ blockedIds: ['useless-web'] });
    render(<StorageScope.Provider value={account}><WebsiteRoulette catalog={catalog} random={first}/></StorageScope.Provider>);
    draw();
    expect(loadActivityRecommendation(account.storage).recent[0]).toBe('useless-web');
    expect(loadActivityRecommendation().recent).toEqual([]);
    expect(loadActivityRecommendation().blockedIds).toEqual(['useless-web']);
  });
  it('shares directory exclusions when switching tools inside the real world', async () => {
    render(<IdleVerseApp />, { initialEntries: ['/rabbit-hole'] });
    const directory = await screen.findByRole('region', { name: 'Website directory' });
    fireEvent.click(within(directory).getByRole('button', { name: 'Block The Useless Web' }));
    fireEvent.click(screen.getByRole('button', { name: 'Website roulette' }));
    const roulette = screen.getByRole('region', { name: 'Website roulette' });
    expect(within(roulette).getByText('49 eligible / 50')).toBeInTheDocument();
    draw();
    expect(loadActivityRecommendation().recent[0]).not.toBe('useless-web');
    fireEvent.click(screen.getByRole('button', { name: 'Browse directory' }));
    expect(screen.queryByRole('heading', { name: 'The Useless Web' })).not.toBeInTheDocument();
  });
});
