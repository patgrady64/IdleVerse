import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, screen, within } from '@testing-library/react';
import { render } from './renderWithRouter.jsx';
import IdleVerseApp from '../src/app/IdleVerseApp.jsx';
import { ACTIVITY_SESSIONS_KEY, SCRATCHPAD_ID, SCRATCHPAD_LIMIT, normalizeActivitySessions, readActivitySessions, saveScratchpad, writeActivitySessions } from '../src/data/activitySessions.js';

const empty = () => normalizeActivitySessions(null);
const shelf = () => screen.getByRole('region', { name: 'Continue where you left off' });
const draft = () => screen.findByRole('textbox', { name: 'Your draft' });

beforeEach(() => localStorage.removeItem(ACTIVITY_SESSIONS_KEY));
afterEach(() => { vi.restoreAllMocks(); localStorage.removeItem(ACTIVITY_SESSIONS_KEY); });

describe('Versioned activity saves', () => {
  it('accepts only registered, valid and bounded records and keeps the most recent duplicate', () => {
    const valid = saveScratchpad(empty(), 'Latest', 100).records[0];
    expect(normalizeActivitySessions({ version: 1, records: [valid, { ...valid, updatedAt: 1, payload: { text: 'Old' } }, { ...valid, id: 'constructor' }, { ...valid, type: 'other' }, { ...valid, updatedAt: NaN }, { ...valid, payload: { text: 'x'.repeat(SCRATCHPAD_LIMIT + 1) } }] }).records).toEqual([valid]);
    expect(normalizeActivitySessions({ version: 2, records: [valid] })).toEqual(empty());
  });
  it('updates a single draft, preserves exact whitespace and removes it when empty', () => {
    const first = saveScratchpad(empty(), 'Hello', 1);
    const next = saveScratchpad(first, ' Hello\nworld ', 2);
    expect(next.records).toEqual([{ id: SCRATCHPAD_ID, type: 'writing-draft', version: 1, updatedAt: 2, payload: { text: ' Hello\nworld ' } }]);
    expect(saveScratchpad(next, '')).toEqual(empty());
    expect(saveScratchpad(next, 'x'.repeat(SCRATCHPAD_LIMIT + 1))).toBe(next);
  });
  it('round-trips local storage and handles corrupt or blocked storage', () => {
    const state = saveScratchpad(empty(), 'A story', 1);
    expect(writeActivitySessions(localStorage, state)).toBe(true);
    expect(readActivitySessions(localStorage)).toEqual({ sessions: state, durable: true });
    localStorage.setItem(ACTIVITY_SESSIONS_KEY, '{bad');
    expect(readActivitySessions(localStorage).sessions).toEqual(empty());
    const blocked = { getItem() { throw Error('blocked'); }, setItem() { throw Error('blocked'); } };
    expect(readActivitySessions(blocked).durable).toBe(false);
    expect(writeActivitySessions(blocked, state)).toBe(false);
  });
});

describe('Continue real activities', () => {
  it('shows an honest empty state and opens the actual scratchpad', async () => {
    render(<IdleVerseApp />);
    expect(within(shelf()).getByText('No unfinished activities yet')).toBeInTheDocument();
    fireEvent.click(within(shelf()).getByRole('link', { name: 'Start writing' }));
    expect(await draft()).toHaveValue('');
  });
  it('saves immediately and resumes the exact text after navigating away', async () => {
    render(<IdleVerseApp />, { initialEntries: ['/workshop'] });
    fireEvent.change(await draft(), { target: { value: 'The stars vanished.\nChapter one.' } });
    expect(readActivitySessions(localStorage).sessions.records[0].payload.text).toBe('The stars vanished.\nChapter one.');
    fireEvent.click(screen.getByRole('link', { name: 'Back to overview' }));
    const resume = within(shelf()).getByRole('link', { name: 'Resume Creative scratchpad' });
    expect(resume).toHaveAttribute('href', '/workshop');
    fireEvent.click(resume);
    expect(await draft()).toHaveValue('The stars vanished.\nChapter one.');
  });
  it('restores a persisted draft after remount and respects the embedded route prefix', async () => {
    const first = render(<IdleVerseApp />, { initialEntries: ['/workshop'] });
    fireEvent.change(await draft(), { target: { value: 'Remember this' } });
    first.unmount();
    render(<IdleVerseApp embedded basePath="/idleverse" />, { initialEntries: ['/idleverse'] });
    const resume = within(shelf()).getByRole('link', { name: 'Resume Creative scratchpad' });
    expect(resume).toHaveAttribute('href', '/idleverse/workshop');
    fireEvent.click(resume);
    expect(await draft()).toHaveValue('Remember this');
  });
  it('removes the resume entry when the draft is emptied', async () => {
    render(<IdleVerseApp />, { initialEntries: ['/workshop'] });
    fireEvent.change(await draft(), { target: { value: 'Temporary' } });
    fireEvent.change(await draft(), { target: { value: '' } });
    fireEvent.click(screen.getByRole('link', { name: 'Back to overview' }));
    expect(within(shelf()).queryByRole('link', { name: 'Resume Creative scratchpad' })).not.toBeInTheDocument();
    expect(readActivitySessions(localStorage).sessions.records).toEqual([]);
  });
  it('warns when saving is blocked but retains the draft during in-app navigation', async () => {
    const original = Storage.prototype.setItem;
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(function(key, value) {
      if (key === ACTIVITY_SESSIONS_KEY) throw Error('quota');
      return original.call(this, key, value);
    });
    render(<IdleVerseApp />, { initialEntries: ['/workshop'] });
    fireEvent.change(await draft(), { target: { value: 'Keep me in memory' } });
    expect(screen.getByText(/Not saved to browser/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('link', { name: 'Back to overview' }));
    expect(within(shelf()).getByText(/Browser storage is unavailable/)).toBeInTheDocument();
    fireEvent.click(within(shelf()).getByRole('link', { name: 'Resume Creative scratchpad' }));
    expect(await draft()).toHaveValue('Keep me in memory');
  });
});
