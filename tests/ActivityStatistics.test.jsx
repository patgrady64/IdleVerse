import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, renderHook, screen, within } from '@testing-library/react';
import { render } from './renderWithRouter.jsx';
import IdleVerseApp from '../src/app/IdleVerseApp.jsx';
import useActivityStatistics from '../src/hooks/useActivityStatistics.js';
import { STATISTICS_KEY, addActivity, clearStatistics, formatDuration, localDay, normalizeStatistics, readStatistics, summarizeStatistics } from '../src/data/activityStatistics.js';
import { DASHBOARD_KEY } from '../src/data/dashboardPreferences.js';
import { WORLD_ACTIVITY_KEY } from '../src/data/worldActivity.js';

const day = new Date(2026, 11, 7, 12);
const fresh = () => normalizeStatistics(null);
const enabled = () => ({ ...fresh(), enabled: true });
const panel = () => screen.getByRole('region', { name: 'Activity statistics' });
const total = () => within(panel()).getByTestId('iv-total-visits');
const toggle = () => fireEvent.click(within(panel()).getByRole('button', { name: 'Track activity statistics' }));
const go = name => fireEvent.click(within(screen.getByRole('navigation', { name: 'IdleVerse worlds' })).getByRole('link', { name }));
beforeEach(() => { for (const key of [STATISTICS_KEY, DASHBOARD_KEY, WORLD_ACTIVITY_KEY]) localStorage.removeItem(key); });
afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks(); for (const key of [STATISTICS_KEY, DASHBOARD_KEY, WORLD_ACTIVITY_KEY]) localStorage.removeItem(key); });

describe('Activity statistics', () => {
  it('starts disabled, sanitizes invalid data and ignores corrupt storage', () => {
    expect(fresh()).toEqual({ enabled: false, byWorld: {}, days: {} });
    expect(normalizeStatistics({ enabled: 'yes', byWorld: { arcade: { visits: 3, milliseconds: -5 }, bad: { visits: 99 } }, days: { bad: { visits: 4 } } })).toEqual({ enabled: false, byWorld: { arcade: { visits: 3, milliseconds: 0 } }, days: {} });
    expect(readStatistics({ getItem: () => '{bad' })).toEqual(fresh());
  });
  it('records only enabled valid destinations and ranks by actual visit counts', () => {
    expect(addActivity(fresh(), 'arcade', { visits: 1 })).toEqual(fresh());
    expect(addActivity(enabled(), 'unknown', { visits: 1 })).toEqual(enabled());
    let state = addActivity(enabled(), 'arcade', { visits: 2, milliseconds: 4500, date: day });
    state = addActivity(state, 'puzzles', { visits: 1, milliseconds: 10000, date: day });
    const summary = summarizeStatistics(state, day);
    expect(summary.visits).toBe(3);
    expect(summary.milliseconds).toBe(14500);
    expect(summary.ranked.map(world => world.id)).toEqual(['arcade', 'puzzles']);
    expect(summary.week.at(-1)).toMatchObject({ key: localDay(day), visits: 3 });
    expect(summary.week[0].visits).toBe(0);
    expect(formatDuration(3660000)).toBe('1h 1m');
  });
  it('bounds daily records and clears counts without changing tracking consent', () => {
    let state = enabled();
    for (let i = 0; i < 100; i++) state = addActivity(state, 'arcade', { visits: 1, date: new Date(2026, 0, i + 1, 12) });
    expect(Object.keys(state.days)).toHaveLength(90);
    expect(summarizeStatistics(state).visits).toBe(100);
    expect(clearStatistics(state)).toEqual(enabled());
  });
  it('records visible time, pauses in hidden tabs and stops when disabled', () => {
    vi.useFakeTimers();
    let visibility = 'visible';
    vi.spyOn(document, 'visibilityState', 'get').mockImplementation(() => visibility);
    localStorage.setItem(STATISTICS_KEY, JSON.stringify(enabled()));
    const { result, rerender, unmount } = renderHook(({ id }) => useActivityStatistics(id), { initialProps: { id: 'arcade' } });
    expect(result.current.statistics.byWorld.arcade.visits).toBe(1);
    act(() => vi.advanceTimersByTime(5000));
    expect(result.current.statistics.byWorld.arcade.milliseconds).toBe(5000);
    act(() => { visibility = 'hidden'; document.dispatchEvent(new Event('visibilitychange')); vi.advanceTimersByTime(15000); });
    expect(result.current.statistics.byWorld.arcade.milliseconds).toBe(5000);
    act(() => { visibility = 'visible'; document.dispatchEvent(new Event('visibilitychange')); vi.advanceTimersByTime(5000); });
    expect(result.current.statistics.byWorld.arcade.milliseconds).toBe(10000);
    rerender({ id: null });
    rerender({ id: 'arcade' });
    expect(result.current.statistics.byWorld.arcade.visits).toBe(2);
    act(() => result.current.setEnabled(false));
    act(() => vi.advanceTimersByTime(10000));
    expect(result.current.statistics.byWorld.arcade.milliseconds).toBe(10000);
    unmount();
  });
  it('only counts opted-in visits and preserves totals on remount', async () => {
    const first = render(<IdleVerseApp />);
    go('The Arcade');
    await screen.findByRole('region', { name: 'The Arcade' });
    go('Overview');
    expect(total()).toHaveTextContent('0');
    toggle();
    go('The Arcade');
    await screen.findByRole('region', { name: 'The Arcade' });
    go('Overview');
    expect(total()).toHaveTextContent('1');
    expect(within(panel()).getByText('The Arcade')).toBeInTheDocument();
    first.unmount();
    render(<IdleVerseApp />);
    expect(total()).toHaveTextContent('1');
    expect(within(panel()).getByRole('button', { name: 'Track activity statistics' })).toHaveAttribute('aria-pressed', 'true');
  });
  it('confirms clearing statistics without deleting favorites or turning off tracking', () => {
    localStorage.setItem(STATISTICS_KEY, JSON.stringify(addActivity(enabled(), 'arcade', { visits: 2 })));
    localStorage.setItem(WORLD_ACTIVITY_KEY, JSON.stringify({ favorites: ['arcade'], recent: ['puzzles'] }));
    render(<IdleVerseApp />);
    fireEvent.click(within(panel()).getByRole('button', { name: 'Clear statistics' }));
    const dialog = screen.getByRole('dialog', { name: 'Clear activity statistics?' });
    fireEvent.click(within(dialog).getByRole('button', { name: 'Cancel' }));
    expect(total()).toHaveTextContent('2');
    fireEvent.click(within(panel()).getByRole('button', { name: 'Clear statistics' }));
    fireEvent.click(within(screen.getByRole('dialog', { name: 'Clear activity statistics?' })).getByRole('button', { name: 'Clear statistics' }));
    expect(total()).toHaveTextContent('0');
    expect(readStatistics(localStorage)).toEqual(enabled());
    expect(screen.getByRole('button', { name: 'Favorite The Arcade' })).toHaveAttribute('aria-pressed', 'true');
  });
  it('allows tracking controls even when the dashboard statistics shelf is hidden', () => {
    localStorage.setItem(DASHBOARD_KEY, JSON.stringify({ hidden: ['statistics'] }));
    render(<IdleVerseApp />);
    expect(screen.queryByRole('region', { name: 'Activity statistics' })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Settings' }));
    const control = screen.getByRole('button', { name: 'Activity tracking in settings' });
    fireEvent.click(control);
    expect(control).toHaveAttribute('aria-pressed', 'true');
    expect(readStatistics(localStorage).enabled).toBe(true);
  });
});
