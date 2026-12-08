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

describe('Website Smart preference controls', () => {
  it('persists settings across remount and resets them without clearing likes or exclusions', () => {
    seed({ blockedIds: ['silk-art'], likedIds: ['jigsaw-planet'] });
    const { unmount } = render(<WebsiteRoulette catalog={catalog} random={first}/>);
    fireEvent.click(screen.getByText('Smart preferences'));
    fireEvent.change(screen.getByLabelText('Recency strength'), { target: { value: 'strong' } });
    fireEvent.click(screen.getByRole('checkbox', { name: /Boost liked websites/ }));
    fireEvent.click(screen.getByRole('checkbox', { name: /Increase website variety/ }));
    expect(loadActivityRecommendation().websitePreferences).toEqual({ recency: 'strong', favorLikes: false, diversify: false });
    unmount();
    render(<WebsiteRoulette catalog={catalog} random={first}/>);
    fireEvent.click(screen.getByText(/Smart preferences/));
    expect(screen.getByLabelText('Recency strength')).toHaveValue('strong');
    expect(screen.getByRole('checkbox', { name: /Boost liked websites/ })).not.toBeChecked();
    fireEvent.click(screen.getByRole('button', { name: 'Restore Smart defaults' }));
    expect(loadActivityRecommendation().websitePreferences).toBeUndefined();
    expect(loadActivityRecommendation().blockedIds).toEqual(['silk-art']);
    expect(loadActivityRecommendation().likedIds).toEqual(['jigsaw-planet']);
    expect(loadActivityRecommendation().recent).toEqual([]);
  });
  it('disables the controls in Random mode and keeps settings scoped to the signed-in account', () => {
    render(<StorageScope.Provider value={account}><WebsiteRoulette catalog={catalog} random={first}/></StorageScope.Provider>);
    fireEvent.click(screen.getByText('Smart preferences'));
    fireEvent.change(screen.getByLabelText('Recency strength'), { target: { value: 'off' } });
    fireEvent.click(screen.getByRole('button', { name: 'Random' }));
    expect(screen.getByLabelText('Recency strength')).toBeDisabled();
    expect(screen.getByRole('checkbox', { name: /Boost liked websites/ })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Restore Smart defaults' })).toBeDisabled();
    expect(loadActivityRecommendation(account.storage).websitePreferences.recency).toBe('off');
    expect(loadActivityRecommendation().websitePreferences).toBeUndefined();
    fireEvent.click(screen.getByRole('button', { name: 'Smart' }));
    expect(screen.getByLabelText('Recency strength')).toHaveValue('off');
    expect(screen.getByLabelText('Recency strength')).toBeEnabled();
  });
});


describe('Website roulette pool recovery', () => {
  it('shows category counts and offers explicit widening without recording a draw', () => {
    seed({ blockedIds: ['jigsaw-planet'] });
    render(<WebsiteRoulette catalog={catalog} random={first}/>);
    expect(screen.getByRole('option', { name: 'Play (0)' })).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('Roulette category'), { target: { value: 'Play' } });
    expect(screen.getByRole('heading', { name: 'No websites in this category' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Use all categories (2)' }));
    expect(screen.getByLabelText('Roulette category')).toHaveValue('all');
    expect(screen.getByText('2 eligible / 3')).toBeInTheDocument();
    expect(loadActivityRecommendation().recent).toEqual([]);
    expect(loadActivityRecommendation().blockedIds).toEqual(['jigsaw-planet']);
    draw();
    expect(loadActivityRecommendation().recent[0]).not.toBe('jigsaw-planet');
  });
  it('restores only the selected blocked website without restoring likes or drawing', () => {
    seed({ blockedIds: ['useless-web', 'jigsaw-planet'], likedIds: ['silk-art'], recent: ['silk-art'] });
    render(<WebsiteRoulette catalog={catalog} random={first}/>);
    fireEvent.change(screen.getByLabelText('Roulette category'), { target: { value: 'Play' } });
    fireEvent.click(screen.getByText('Restore excluded websites (1)'));
    expect(screen.queryByRole('button', { name: 'Restore The Useless Web' })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Restore Jigsaw Planet' }));
    expect(loadActivityRecommendation().blockedIds).toEqual(['useless-web']);
    expect(loadActivityRecommendation().likedIds).toEqual(['silk-art']);
    expect(loadActivityRecommendation().recent).toEqual(['silk-art']);
    expect(screen.getByLabelText('Roulette category')).toHaveValue('Play');
    draw();
    expect(screen.getByRole('heading', { name: 'Jigsaw Planet' })).toBeInTheDocument();
  });
  it('explains two-site alternation and stays within the eligible pool', () => {
    seed({ blockedIds: ['silk-art'] });
    render(<WebsiteRoulette catalog={catalog} random={first}/>);
    expect(screen.getByText('Two eligible websites')).toBeInTheDocument();
    draw();
    expect(loadActivityRecommendation().recent[0]).toBe('useless-web');
    fireEvent.click(screen.getByRole('button', { name: 'Find another website' }));
    expect(loadActivityRecommendation().recent[0]).toBe('jigsaw-planet');
    fireEvent.click(screen.getByRole('button', { name: 'Random' }));
    fireEvent.click(screen.getByRole('button', { name: 'Find another website' }));
    expect(loadActivityRecommendation().recent[0]).toBe('useless-web');
  });
  it('distinguishes an empty catalog from a completely excluded pool', () => {
    render(<WebsiteRoulette catalog={[]} random={() => { throw Error('Unexpected draw'); }}/>);
    expect(screen.getByRole('heading', { name: 'No websites available' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Find a website' })).toBeDisabled();
    expect(screen.queryByText(/Restore excluded websites/)).not.toBeInTheDocument();
  });
  it('restores an excluded website within the active account only', () => {
    seed({ blockedIds: ['useless-web'] });
    saveActivityRecommendation({ ...loadActivityRecommendation(account.storage), blockedIds: catalog.map(site => site.id) }, account.storage);
    render(<StorageScope.Provider value={account}><WebsiteRoulette catalog={catalog} random={first}/></StorageScope.Provider>);
    fireEvent.click(screen.getByText('Restore excluded websites (3)'));
    fireEvent.click(screen.getByRole('button', { name: 'Restore The Useless Web' }));
    expect(loadActivityRecommendation(account.storage).blockedIds).not.toContain('useless-web');
    expect(loadActivityRecommendation().blockedIds).toEqual(['useless-web']);
    expect(loadActivityRecommendation(account.storage).recent).toEqual([]);
    expect(screen.getByText('One eligible website')).toBeInTheDocument();
    draw();
    expect(screen.getByRole('button', { name: 'Find another website' })).toBeDisabled();
  });
});
