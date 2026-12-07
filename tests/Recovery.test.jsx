import { fireEvent, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { render } from './renderWithRouter.jsx';
import { Link, useLocation } from 'react-router-dom';
import { useState } from 'react';
import IdleVerseApp from '../src/app/IdleVerseApp.jsx';
import RecoveryPage from '../src/layouts/RecoveryPage.jsx';
import VerseErrorBoundary from '../src/components/VerseErrorBoundary.jsx';
import { getRecoverySuggestions } from '../src/app/recoveryRoutes.js';

function destinationIds(path, base) { return getRecoverySuggestions(path, base).map(route => route.id); }

function Crash({ broken }) {
  if (broken) throw new Error('Intentional test render failure');
  return <p>Activity recovered</p>;
}

function RetryFixture() {
  const [broken, setBroken] = useState(true);
  return <><button type="button" onClick={() => setBroken(false)}>Resolve failure</button><VerseErrorBoundary renderFallback={retry => <RecoveryPage pathname="/arcade" overviewHref="/" onRetry={retry} onSearch={() => {}} />}><Crash broken={broken} /></VerseErrorBoundary></>;
}

function BoundaryFixture({ broken }) {
  const { pathname } = useLocation();
  return <><Link to="/next">Leave activity</Link><VerseErrorBoundary key={pathname} renderFallback={retry => <RecoveryPage pathname={pathname} basePath="/" overviewHref="/" onRetry={retry} onSearch={() => {}} />}><Crash broken={broken && pathname !== '/next'} /></VerseErrorBoundary></>;
}

describe('IdleVerse recovery', () => {
  it('suggests valid routes for typos and never returns duplicate suggestions', () => {
    expect(destinationIds('/puzles')[0]).toBe('puzzles');
    expect(destinationIds('/idleverse/colring', '/idleverse')[0]).toBe('coloring');
    expect(destinationIds('/idleverse-other/colring', '/idleverse')).toEqual(['rabbit-hole', 'arcade', 'puzzles']);
    const ids = destinationIds('/unrelated');
    expect(ids).toHaveLength(3);
    expect(new Set(ids).size).toBe(3);
  });
  it('shows a focused custom 404 and links to suggested worlds', async () => {
    render(<IdleVerseApp />, { initialEntries: ['/puzles'] });
    const page = screen.getByRole('region', { name: 'Lost in space' });
    expect(within(page).getByRole('heading', { name: 'Lost in space' })).toHaveFocus();
    fireEvent.click(within(page).getByRole('link', { name: /The Puzzle Vault/ }));
    expect(await screen.findByRole('heading', { name: 'The Puzzle Vault' })).toBeInTheDocument();
  });
  it('opens the existing search from recovery', () => {
    render(<IdleVerseApp />, { initialEntries: ['/unknown'] });
    fireEvent.click(screen.getByRole('button', { name: 'Find a world' }));
    expect(screen.getByRole('dialog', { name: 'Search IdleVerse' })).toBeInTheDocument();
  });
  it('keeps all recovery links within the embedded mount', () => {
    render(<IdleVerseApp embedded basePath="/idleverse" />, { initialEntries: ['/idleverse/colring'] });
    const page = screen.getByRole('region', { name: 'Lost in space' });
    expect(within(page).getByRole('link', { name: 'Back to overview' })).toHaveAttribute('href', '/idleverse');
    expect(within(page).getByRole('link', { name: /The Art Studio/ })).toHaveAttribute('href', '/idleverse/coloring');
  });
  it('catches a failed page and retries when the activity is ready', () => {
    render(<RetryFixture />);
    expect(screen.getByRole('heading', { name: 'Signal interrupted' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Resolve failure' }));
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(screen.getByText('Activity recovered')).toBeInTheDocument();
  });
  it('keeps surrounding navigation usable and resets on route change', () => {
    render(<BoundaryFixture broken />);
    expect(screen.getByRole('heading', { name: 'Signal interrupted' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('link', { name: 'Leave activity' }));
    expect(screen.getByText('Activity recovered')).toBeInTheDocument();
  });
});
