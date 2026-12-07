import { act, fireEvent, render as renderReact, screen, within } from '@testing-library/react';
import { lazy } from 'react';
import { describe, expect, it } from 'vitest';
import { render } from './renderWithRouter.jsx';
import IdleVerseApp from '../src/app/IdleVerseApp.jsx';
import { lazyWorldIds, getLazyWorld } from '../src/app/lazyWorlds.js';
import { worldRoutes } from '../src/app/routeManifest.js';
import VersePageSuspense from '../src/components/VersePageSuspense.jsx';

function ReadyActivity() { return <h2>Activity ready</h2>; }

describe('On-demand world loading', () => {
  it('registers exactly the ten world routes with stable lazy component identities', () => {
    expect(lazyWorldIds).toEqual(worldRoutes.map(world => world.id));
    for (const id of lazyWorldIds) {
      expect(getLazyWorld(id)).toBeTruthy();
      expect(getLazyWorld(id)).toBe(getLazyWorld(id));
    }
    expect(getLazyWorld('overview')).toBeNull();
    expect(getLazyWorld('constructor')).toBeNull();
  });

  it('shows an accessible loading status until the actual module resolves', async () => {
    let resolve;
    const Pending = lazy(() => new Promise(done => { resolve = done; }));
    renderReact(<VersePageSuspense worldName="The Arcade"><Pending /></VersePageSuspense>);
    const loading = screen.getByRole('region', { name: 'World loading' });
    expect(within(loading).getByRole('status')).toHaveTextContent('Loading The Arcade…');
    expect(screen.queryByRole('heading', { name: 'Activity ready' })).not.toBeInTheDocument();
    await act(async () => { resolve({ default: ReadyActivity }); });
    expect(await screen.findByRole('heading', { name: 'Activity ready' })).toBeInTheDocument();
    expect(screen.queryByRole('region', { name: 'World loading' })).not.toBeInTheDocument();
  });

  it('keeps shell controls available while opening a cold world', async () => {
    render(<IdleVerseApp />, { initialEntries: ['/observatory'] });
    expect(screen.getByRole('navigation', { name: 'IdleVerse worlds' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Search IdleVerse' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Settings' })).toBeInTheDocument();
    expect(await screen.findByRole('heading', { name: 'The Observatory' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Science simulations' })).toBeInTheDocument();
  });

  it('loads every world on demand without leaving the shell or losing the active theme', async () => {
    const { container } = render(<IdleVerseApp />);
    fireEvent.click(screen.getByRole('button', { name: 'Settings' }));
    const dialog = screen.getByRole('dialog', { name: 'Personalize your universe' });
    fireEvent.click(within(dialog).getByRole('radio', { name: 'Aurora' }));
    fireEvent.click(within(dialog).getByRole('button', { name: 'Done' }));
    const nav = screen.getByRole('navigation', { name: 'IdleVerse worlds' });
    for (const world of worldRoutes) {
      fireEvent.click(within(nav).getByRole('link', { name: world.name }));
      expect(await screen.findByRole('region', { name: world.name })).toBeInTheDocument();
      expect(container.querySelector('.iv-root')).toHaveAttribute('data-iv-theme', 'aurora');
      expect(screen.getByRole('navigation', { name: 'IdleVerse worlds' })).toBe(nav);
    }
    fireEvent.click(within(nav).getByRole('link', { name: 'Overview' }));
    expect(await screen.findByRole('region', { name: 'Welcome' })).toBeInTheDocument();
    // Restore persistent appearance for subsequent tests.
    fireEvent.click(screen.getByRole('button', { name: 'Settings' }));
    fireEvent.click(screen.getByRole('button', { name: 'Restore default theme' }));
  }, 15000);

  it('keeps the embedded back link inside the host mount after loading', async () => {
    render(<IdleVerseApp embedded basePath="/idleverse" />, { initialEntries: ['/idleverse/puzzles'] });
    expect(await screen.findByRole('heading', { name: 'The Puzzle Vault' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Back to overview' })).toHaveAttribute('href', '/idleverse');
  });
});
