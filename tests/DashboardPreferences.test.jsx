import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, screen, within } from '@testing-library/react';
import { render } from './renderWithRouter.jsx';
import IdleVerseApp from '../src/app/IdleVerseApp.jsx';
import { WORLD_ACTIVITY_KEY } from '../src/data/worldActivity.js';
import { DASHBOARD_KEY, normalizeDashboard, readDashboard, moveDashboardSection, toggleDashboardSection, toggleDashboardPin } from '../src/data/dashboardPreferences.js';

const defaults = () => normalizeDashboard(null);
const open = () => { fireEvent.click(screen.getByRole('button', { name: 'Customize dashboard' })); return screen.getByRole('dialog', { name: 'Customize your dashboard' }); };
const close = dialog => fireEvent.click(within(dialog).getByRole('button', { name: 'Done' }));
const order = () => [...document.querySelectorAll('.iv-dashboard-sections > section')].map(section => section.getAttribute('aria-label'));
beforeEach(() => { localStorage.removeItem(DASHBOARD_KEY); localStorage.removeItem(WORLD_ACTIVITY_KEY); });
afterEach(() => { vi.restoreAllMocks(); localStorage.removeItem(DASHBOARD_KEY); localStorage.removeItem(WORLD_ACTIVITY_KEY); });

describe('Dashboard preferences', () => {
  it('normalizes malformed preferences and restores missing sections', () => {
    expect(normalizeDashboard({ order: ['worlds','bad','worlds'], hidden: ['worlds','quick','bad'], density: 'bad', pins: ['arcade','arcade','bad','puzzles','coloring','quests','workshop'] })).toEqual({ order: ['worlds','quick','continue','discoveries','statistics'], hidden: ['quick'], density: 'comfortable', pins: ['arcade','puzzles','coloring','quests'] });
    expect(readDashboard({ getItem: () => '{broken' })).toEqual(defaults());
  });
  it('moves sections only within bounds, keeps the world grid visible and limits pins', () => {
    const state = defaults();
    expect(moveDashboardSection(state, 'quick', -1)).toBe(state);
    expect(moveDashboardSection(state, 'statistics', 1)).toBe(state);
    expect(moveDashboardSection(state, 'worlds', -1).order).toEqual(['quick','worlds','continue','discoveries','statistics']);
    expect(toggleDashboardSection(state, 'worlds')).toBe(state);
    const pinned = ['arcade','puzzles','coloring','quests'].reduce(toggleDashboardPin, state);
    expect(toggleDashboardPin(pinned, 'workshop')).toBe(pinned);
    expect(toggleDashboardPin(pinned, 'arcade').pins).toEqual(['puzzles','coloring','quests']);
  });
  it('shows the default section order and no empty pinned shelf', () => {
    render(<IdleVerseApp />);
    expect(order()).toEqual(['Quick access','Continue where you left off','Explore the worlds','Discover something new','Activity statistics']);
    expect(screen.queryByRole('region', { name: 'Pinned shortcuts' })).not.toBeInTheDocument();
  });
  it('reorders, hides and restores optional sections, leaving the grid accessible', () => {
    render(<IdleVerseApp />);
    const dialog = open();
    fireEvent.click(within(dialog).getByRole('button', { name: 'Move Explore your worlds up' }));
    fireEvent.click(within(dialog).getByRole('checkbox', { name: 'Quick access' }));
    expect(within(dialog).getByRole('checkbox', { name: /Explore your worlds/ })).toBeDisabled();
    close(dialog);
    expect(order()).toEqual(['Explore the worlds','Continue where you left off','Discover something new','Activity statistics']);
    expect(screen.getAllByRole('link', { name: /^Enter The/ })).toHaveLength(10);
    const reopened = open();
    fireEvent.click(within(reopened).getByRole('checkbox', { name: 'Quick access' }));
    close(reopened);
    expect(order()).toEqual(['Quick access','Explore the worlds','Continue where you left off','Discover something new','Activity statistics']);
  });
  it('persists density, hidden sections and pinned links across remount with a host prefix', async () => {
    const first = render(<IdleVerseApp />);
    const dialog = open();
    fireEvent.click(within(dialog).getByRole('button', { name: 'Compact' }));
    fireEvent.click(within(dialog).getByRole('checkbox', { name: 'Discover something new' }));
    fireEvent.click(within(dialog).getByRole('checkbox', { name: 'The Arcade' }));
    close(dialog);
    first.unmount();
    render(<IdleVerseApp embedded basePath="/idleverse" />, { initialEntries: ['/idleverse'] });
    expect(document.querySelector('.iv-dashboard-sections')).toHaveAttribute('data-iv-density', 'compact');
    expect(order()).not.toContain('Discover something new');
    const link = screen.getByRole('link', { name: 'Open pinned The Arcade' });
    expect(link).toHaveAttribute('href', '/idleverse/arcade');
    fireEvent.click(link);
    expect(await screen.findByRole('region', { name: 'The Arcade' })).toBeInTheDocument();
  });
  it('restores only layout defaults, not favorite worlds', () => {
    render(<IdleVerseApp />);
    const star = screen.getByRole('button', { name: 'Favorite The Arcade' });
    if (star.getAttribute('aria-pressed') === 'false') fireEvent.click(star);
    const dialog = open();
    fireEvent.click(within(dialog).getByRole('button', { name: 'Compact' }));
    fireEvent.click(within(dialog).getByRole('checkbox', { name: 'The Arcade' }));
    fireEvent.click(within(dialog).getByRole('button', { name: 'Restore default layout' }));
    close(dialog);
    expect(readDashboard(localStorage)).toEqual(defaults());
    expect(screen.getByRole('button', { name: 'Favorite The Arcade' })).toHaveAttribute('aria-pressed','true');
    expect(screen.queryByRole('region', { name: 'Pinned shortcuts' })).not.toBeInTheDocument();
  });
  it('retains session-only changes and warns when storage fails', () => {
    const original = Storage.prototype.setItem;
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(function(key, value) {
      if (key === DASHBOARD_KEY) throw Error('blocked');
      return original.call(this, key, value);
    });
    render(<IdleVerseApp />);
    const dialog = open();
    fireEvent.click(within(dialog).getByRole('button', { name: 'Compact' }));
    expect(within(dialog).getByRole('status')).toHaveTextContent(/session only/);
    close(dialog);
    expect(document.querySelector('.iv-dashboard-sections')).toHaveAttribute('data-iv-density','compact');
  });
});
