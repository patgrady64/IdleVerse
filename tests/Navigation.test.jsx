import { fireEvent, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { useLocation, useNavigate } from 'react-router-dom';
import { render } from './renderWithRouter.jsx';
import IdleVerseApp from '../src/app/IdleVerseApp.jsx';
import { getRouteHref, getRouteForLocation } from '../src/app/routeNavigation.js';
import { routeManifest } from '../src/app/routeManifest.js';

function HistoryProbe() {
  const navigate = useNavigate();
  const location = useLocation();
  return <><output data-testid="route-path">{location.pathname}</output><button onClick={() => navigate(-1)}>History back</button><button onClick={() => navigate(1)}>History forward</button></>;
}

const nav = () => screen.getByRole('navigation', { name: 'IdleVerse worlds' });

describe('IdleVerse page navigation', () => {
  it('maps all eleven routes to root and embedded URLs', () => {
    for (const route of routeManifest) {
      expect(getRouteForLocation(getRouteHref(route.id), '/')).toBe(route);
      expect(getRouteForLocation(getRouteHref(route.id, '/idleverse/'), '/idleverse')).toBe(route);
    }
    expect(getRouteForLocation('/idleverse-other/arcade', '/idleverse')).toBeNull();
    expect(getRouteForLocation('/idleverse/arcade/', '/idleverse')).toBe(routeManifest.find(r => r.id === 'arcade'));
  });
  it('opens a direct world URL without visiting the dashboard first', async () => {
    render(<IdleVerseApp />, { initialEntries: ['/puzzles?mode=preview'] });
    expect(await screen.findByRole('heading', { name: 'The Puzzle Vault' })).toBeInTheDocument();
    expect(within(nav()).getByRole('link', { name: 'The Puzzle Vault' })).toHaveAttribute('aria-current', 'page');
    expect(screen.queryByRole('region', { name: 'Welcome' })).not.toBeInTheDocument();
  });
  it('changes the URL and supports history back and forward', async () => {
    render(<><IdleVerseApp /><HistoryProbe /></>);
    fireEvent.click(screen.getByRole('link', { name: 'Enter The Arcade' }));
    expect(await screen.findByRole('heading', { name: 'The Arcade' })).toBeInTheDocument();
    expect(screen.getByTestId('route-path')).toHaveTextContent('/arcade');
    fireEvent.click(screen.getByRole('button', { name: 'History back' }));
    expect(await screen.findByRole('region', { name: 'Welcome' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'History forward' }));
    expect(await screen.findByRole('heading', { name: 'The Arcade' })).toBeInTheDocument();
  });
  it('keeps navigation within the host mount without nesting a router', async () => {
    render(<main><IdleVerseApp embedded basePath="/idleverse" /><HistoryProbe /></main>, { initialEntries: ['/idleverse'] });
    const card = screen.getByRole('link', { name: 'Enter The Art Studio' });
    expect(card).toHaveAttribute('href', '/idleverse/coloring');
    fireEvent.click(card);
    await screen.findByRole('heading', { name: 'The Art Studio' });
    expect(screen.getByTestId('route-path')).toHaveTextContent('/idleverse/coloring');
    expect(screen.getByRole('link', { name: 'Back to overview' })).toHaveAttribute('href', '/idleverse');
    expect(screen.getAllByRole('main')).toHaveLength(1);
  });
  it('shows a recovery link for an unknown URL', async () => {
    render(<IdleVerseApp />, { initialEntries: ['/unknown'] });
    expect(screen.getByRole('heading', { name: 'Lost in space' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('link', { name: 'Back to overview' }));
    expect(await screen.findByRole('region', { name: 'Welcome' })).toBeInTheDocument();
  });
  it('moves keyboard focus to the destination heading and updates active navigation', async () => {
    render(<IdleVerseApp />);
    fireEvent.click(within(nav()).getByRole('link', { name: 'The Rabbit Hole' }));
    expect(await screen.findByRole('heading', { name: 'The Rabbit Hole' })).toHaveFocus();
    expect(within(nav()).getByRole('link', { name: 'The Rabbit Hole' })).toHaveAttribute('aria-current', 'page');
    expect(within(nav()).getByRole('link', { name: 'Overview' })).not.toHaveAttribute('aria-current');
  });
});
