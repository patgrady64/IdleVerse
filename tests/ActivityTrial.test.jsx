import { render, screen, fireEvent, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { activityCatalog } from '../src/data/activityCatalog.js';
import VerseActivityTrial from '../src/components/VerseActivityTrial.jsx';
import IdleVerseApp from '../src/app/IdleVerseApp.jsx';
import { render as renderApp } from './renderWithRouter.jsx';

import { ACTIVITY_FILTERS_KEY } from '../src/data/activityFilters.js';

import { ACTIVITY_RECOMMENDATION_KEY, loadActivityRecommendation } from '../src/data/activityRecommendation.js';
function clearDiscoveryStorage() {
  localStorage.removeItem(ACTIVITY_FILTERS_KEY);
  localStorage.removeItem(ACTIVITY_RECOMMENDATION_KEY);
}
beforeEach(clearDiscoveryStorage);
afterEach(clearDiscoveryStorage);

const [native, website] = activityCatalog;
function renderTrial(props = {}) {
  const onClose = vi.fn();
  render(<MemoryRouter><VerseActivityTrial onClose={onClose} random={() => 0} {...props} /></MemoryRouter>);
  return onClose;
}

describe('Early activity preview', () => {
  it('opens from the homepage without replacing the random-world button', () => {
    renderApp(<IdleVerseApp />);
    fireEvent.click(screen.getByRole('button', { name: 'Try an activity' }));
    const dialog = screen.getByRole('dialog', { name: 'Try an activity' });
    expect(within(dialog).getByText(/51 available activities/)).toBeInTheDocument();
    fireEvent.click(within(dialog).getByRole('button', { name: 'Close dialog' }));
    expect(screen.getByRole('button', { name: /I.m bored/i })).toBeInTheDocument();
  });
  it('creates a mount-relative launch link for the scratchpad', () => {
    const onClose = renderTrial({ catalog: [native], basePath: '/idleverse' });
    const link = screen.getByRole('link', { name: 'Start activity' });
    expect(link).toHaveAttribute('href', '/idleverse/workshop');
    expect(screen.getByRole('button', { name: 'Try another' })).toBeDisabled();
    fireEvent.click(link);
    expect(onClose).toHaveBeenCalledOnce();
  });
  it('rerolls without repeating and offers an explicit protected external link', () => {
    renderTrial({ catalog: [native, website] });
    fireEvent.click(screen.getByRole('button', { name: 'Try another' }));
    expect(screen.getByRole('heading', { name: website.title })).toBeInTheDocument();
    const link = screen.getByRole('link', { name: 'Open website' });
    expect(link).toHaveAttribute('href', website.launch.url);
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    fireEvent.click(screen.getByRole('button', { name: 'Try another' }));
    expect(screen.getByRole('heading', { name: native.title })).toBeInTheDocument();
  });
  it('handles an empty catalog without offering a launch link', () => {
    const onClose = renderTrial({ catalog: [] });
    expect(screen.getByRole('status')).toHaveTextContent('No activities');
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Close', exact: true }));
    expect(onClose).toHaveBeenCalledOnce();
  });
});


describe('Activity preview filters', () => {
  it('updates matches immediately and never launches an excluded destination', () => {
    renderTrial();
    fireEvent.change(screen.getByLabelText('Destination'), { target: { value: 'external' } });
    expect(screen.getByText('50 of 51 matching activities')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: website.title })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Start activity' })).not.toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('Available time'), { target: { value: '5' } });
    fireEvent.change(screen.getByLabelText('Energy level'), { target: { value: 'low' } });
    expect(screen.getByText('23 of 51 matching activities')).toBeInTheDocument();
  });
  it('allows zero matches and surprise mode explicitly resets filters', () => {
    renderTrial();
    for (const category of ['Discover','Play','Create','Challenge','Relax']) fireEvent.click(screen.getByRole('checkbox', { name: category }));
    expect(screen.getByRole('status')).toHaveTextContent('No activities match');
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Surprise me' }));
    expect(screen.getByText('51 of 51 matching activities')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Start activity' })).toBeInTheDocument();
  });
  it('restores preferences when reopening the dialog', () => {
    const props = { onClose: vi.fn(), random: () => 0 };
    const result = render(<MemoryRouter><VerseActivityTrial {...props} /></MemoryRouter>);
    fireEvent.change(screen.getByLabelText('Destination'), { target: { value: 'internal' } });
    fireEvent.change(screen.getByLabelText('Available time'), { target: { value: '15' } });
    result.unmount();
    render(<MemoryRouter><VerseActivityTrial {...props} /></MemoryRouter>);
    expect(screen.getByLabelText('Destination')).toHaveValue('internal');
    expect(screen.getByLabelText('Available time')).toHaveValue('15');
    expect(screen.getByText('1 of 51 matching activities')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Try another' })).toBeDisabled();
    fireEvent.click(screen.getByRole('button', { name: 'Reset filters' }));
    expect(screen.getByText('51 of 51 matching activities')).toBeInTheDocument();
  });
});


describe('Activity recommendation preferences', () => {
  it('remembers mode and suggestions across reopening, avoiding the last suggestion', () => {
    const props = { catalog: [native, website], onClose: vi.fn(), random: () => 0 };
    const result = render(<MemoryRouter><VerseActivityTrial {...props} /></MemoryRouter>);
    expect(screen.getByLabelText('Selection mode')).toHaveValue('smart');
    expect(screen.getByRole('heading', { name: native.title })).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('Selection mode'), { target: { value: 'random' } });
    expect(screen.getByLabelText('Prioritize favorite worlds and categories')).toBeDisabled();
    result.unmount();
    render(<MemoryRouter><VerseActivityTrial {...props} /></MemoryRouter>);
    expect(screen.getByLabelText('Selection mode')).toHaveValue('random');
    expect(screen.getByRole('heading', { name: website.title })).toBeInTheDocument();
    expect(loadActivityRecommendation().recent.slice(0,2)).toEqual([website.id,native.id]);
  });
  it('saves the favorite preference and preserves mode during Surprise me', () => {
    renderTrial();
    fireEvent.click(screen.getByLabelText('Prioritize favorite worlds and categories'));
    expect(loadActivityRecommendation().useFavorites).toBe(false);
    fireEvent.click(screen.getByRole('button', { name: 'Surprise me' }));
    expect(screen.getByLabelText('Selection mode')).toHaveValue('smart');
    expect(loadActivityRecommendation().useFavorites).toBe(false);
    expect(loadActivityRecommendation().recent).toHaveLength(2);
  });
});


describe('Activity thumbs-down and restoration', () => {
  const dislike = () => fireEvent.click(screen.getByRole('button', { name: /Never suggest again/ }));
  it('blocks the current activity immediately and excludes it from random and Surprise me', () => {
    renderTrial({ catalog: [native, website] });
    dislike();
    expect(screen.getByRole('heading', { name: website.title })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: native.title })).not.toBeInTheDocument();
    expect(screen.getByText('1 of 2 matching activities')).toBeInTheDocument();
    expect(loadActivityRecommendation().blockedIds).toEqual([native.id]);
    fireEvent.change(screen.getByLabelText('Selection mode'), { target: { value: 'random' } });
    fireEvent.click(screen.getByRole('button', { name: 'Surprise me' }));
    fireEvent.click(screen.getByRole('button', { name: 'Reset filters' }));
    expect(screen.getByRole('heading', { name: website.title })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Try another' })).toBeDisabled();
  });
  it('keeps exclusions after reopening and restores only the requested activity', () => {
    const props = { catalog: [native, website], onClose: vi.fn(), random: () => 0 };
    const result = render(<MemoryRouter><VerseActivityTrial {...props} /></MemoryRouter>);
    dislike();
    result.unmount();
    render(<MemoryRouter><VerseActivityTrial {...props} /></MemoryRouter>);
    expect(screen.getByRole('heading', { name: website.title })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Blocked activities (1)' }));
    fireEvent.click(screen.getByRole('button', { name: `Restore ${native.title}` }));
    expect(loadActivityRecommendation().blockedIds).toEqual([]);
    expect(screen.getByText('2 of 2 matching activities')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Try another' }));
    expect(screen.getByRole('heading', { name: native.title })).toBeInTheDocument();
  });
  it('allows blocking every activity without ever offering a blocked launch', () => {
    renderTrial({ catalog: [native, website] });
    dislike();
    dislike();
    expect(screen.getByRole('status')).toHaveTextContent('All activities are blocked');
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Surprise me' }));
    expect(screen.getByRole('status')).toHaveTextContent('All activities are blocked');
    fireEvent.click(screen.getByRole('button', { name: `Restore ${website.title}` }));
    expect(screen.getByRole('heading', { name: website.title })).toBeInTheDocument();
    expect(loadActivityRecommendation().blockedIds).toEqual([native.id]);
  });
  it('does not bypass filters when restoring an activity', () => {
    renderTrial({ catalog: [native, website] });
    dislike();
    fireEvent.change(screen.getByLabelText('Destination'), { target: { value: 'internal' } });
    expect(screen.getByRole('status')).toHaveTextContent('No activities match');
    fireEvent.click(screen.getByRole('button', { name: 'Blocked activities (1)' }));
    fireEvent.click(screen.getByRole('button', { name: `Restore ${native.title}` }));
    expect(screen.getByRole('heading', { name: native.title })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Start activity' })).toBeInTheDocument();
  });
});


describe('Activity likes and history', () => {
  const openHistory = () => fireEvent.click(screen.getByRole('button', { name: 'Activity history' }));
  const like = () => fireEvent.click(screen.getByRole('button', { name: 'Like activity' }));
  it('persists likes on reopening and permits removing them from the manager', () => {
    const props = { catalog: [native], onClose: vi.fn(), random: () => 0 };
    const result = render(<MemoryRouter><VerseActivityTrial {...props} /></MemoryRouter>);
    like();
    expect(screen.getByRole('button', { name: 'Like activity' })).toHaveAttribute('aria-pressed', 'true');
    result.unmount();
    render(<MemoryRouter><VerseActivityTrial {...props} /></MemoryRouter>);
    expect(screen.getByRole('button', { name: 'Like activity' })).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(screen.getByRole('button', { name: 'Liked activities (1)' }));
    fireEvent.click(screen.getByRole('button', { name: `Remove like for ${native.title}` }));
    expect(loadActivityRecommendation().likedIds).toEqual([]);
  });
  it('counts explicit internal launches before closing and can reopen them from history', () => {
    const onClose = renderTrial({ catalog: [native], basePath: '/idleverse' });
    expect(loadActivityRecommendation().launched).toEqual([]);
    fireEvent.click(screen.getByRole('link', { name: 'Start activity' }));
    expect(onClose).toHaveBeenCalledOnce();
    expect(loadActivityRecommendation().launched).toEqual([native.id]);
    openHistory();
    const history = within(screen.getByRole('region', { name: 'Launch history' }));
    const link = history.getByRole('link', { name: `Open ${native.title}` });
    expect(link).toHaveAttribute('href', '/idleverse/workshop');
    fireEvent.click(link);
    expect(loadActivityRecommendation().launched).toEqual([native.id, native.id]);
    expect(onClose).toHaveBeenCalledTimes(2);
  });
  it('keeps suggestion history separate and never offers a blocked history link', () => {
    renderTrial({ catalog: [native, website] });
    like();
    fireEvent.click(screen.getByRole('button', { name: /Never suggest again/ }));
    expect(loadActivityRecommendation().likedIds).toEqual([]);
    openHistory();
    const history = within(screen.getByRole('region', { name: 'Suggestion history' }));
    expect(history.getByText('Blocked')).toBeInTheDocument();
    expect(history.queryByRole('link', { name: `Open ${native.title}` })).not.toBeInTheDocument();
    expect(history.getByRole('link', { name: `Open ${website.title}` })).toHaveAttribute('rel', 'noopener noreferrer');
    expect(loadActivityRecommendation().launched).toEqual([]);
  });
  it('clears launch and suggestion histories independently while retaining likes and blocks', () => {
    localStorage.setItem(ACTIVITY_RECOMMENDATION_KEY, JSON.stringify({ mode: 'smart', useFavorites: true, recent: [website.id], launched: [native.id], likedIds: [native.id], blockedIds: [website.id] }));
    renderTrial({ catalog: [native, website] });
    openHistory();
    fireEvent.click(screen.getByRole('button', { name: 'Clear suggestions' }));
    expect(loadActivityRecommendation()).toMatchObject({ recent: [], launched: [native.id], likedIds: [native.id], blockedIds: [website.id] });
    fireEvent.click(screen.getByRole('button', { name: 'Clear launches' }));
    expect(loadActivityRecommendation()).toMatchObject({ recent: [], launched: [], likedIds: [native.id], blockedIds: [website.id] });
    expect(screen.getByRole('button', { name: 'Clear launches' })).toBeDisabled();
  });
});


it('uses a labeled like toggle in roulette and updates it immediately in both directions', () => {
  renderTrial({ catalog: [native] });
  const getLike = () => screen.getByRole('button', { name: 'Like activity' });
  expect(getLike()).toHaveTextContent(/^Like$/);
  expect(getLike()).toHaveAttribute('aria-pressed', 'false');
  fireEvent.click(getLike());
  expect(getLike()).toHaveTextContent(/^Liked$/);
  expect(getLike()).toHaveAttribute('aria-pressed', 'true');
  fireEvent.mouseLeave(getLike());
  fireEvent.blur(getLike());
  expect(getLike()).toHaveAttribute('aria-pressed', 'true');
  expect(getLike()).not.toHaveClass('iv-button--secondary');
  expect(loadActivityRecommendation().likedIds).toContain(native.id);
  fireEvent.click(getLike());
  expect(getLike()).toHaveTextContent(/^Like$/);
  expect(getLike()).toHaveAttribute('aria-pressed', 'false');
  expect(loadActivityRecommendation().likedIds).not.toContain(native.id);
});
