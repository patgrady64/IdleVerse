import { fireEvent, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { render } from './renderWithRouter.jsx';
import IdleVerseApp from '../src/app/IdleVerseApp.jsx';
import { searchWorlds } from '../src/app/worldSearch.js';

function openSearch() {
  const trigger = screen.getByRole('button', { name: 'Search IdleVerse' });
  trigger.focus();
  fireEvent.click(trigger);
  const dialog = screen.getByRole('dialog', { name: 'Search IdleVerse' });
  return { dialog, input: within(dialog).getByRole('textbox', { name: 'Search worlds' }), trigger };
}

describe('Universal search and compact navigation', () => {
  it('indexes all eleven destinations and matches names, aliases and interests', () => {
    expect(searchWorlds('')).toHaveLength(11);
    expect(searchWorlds('  SUDOKU  ')[0].id).toBe('puzzles');
    expect(searchWorlds('digital forensics')[0].id).toBe('laboratory');
    expect(searchWorlds('The Arcade')[0].id).toBe('arcade');
    expect(searchWorlds('colour')[0].id).toBe('coloring');
    expect(searchWorlds('zzzzzzzz')).toEqual([]);
  });
  it('opens from the top bar, focuses the input and filters live results', () => {
    render(<IdleVerseApp />);
    const { dialog, input } = openSearch();
    expect(input).toHaveFocus();
    fireEvent.change(input, { target: { value: 'sudoku' } });
    const results = within(dialog).getByRole('list', { name: 'Search results' });
    expect(within(results).getAllByRole('button')).toHaveLength(1);
    expect(within(results).getByRole('button', { name: /The Puzzle Vault/ })).toBeInTheDocument();
    fireEvent.change(input, { target: { value: 'zzzzzzzz' } });
    expect(within(dialog).getByText('No worlds found')).toBeInTheDocument();
  });
  it('supports arrow keys and selecting a world with Enter from the input', async () => {
    render(<IdleVerseApp />);
    const { dialog, input } = openSearch();
    fireEvent.change(input, { target: { value: 'sudoku' } });
    fireEvent.keyDown(input, { key: 'ArrowDown' });
    const result = within(dialog).getByRole('button', { name: /The Puzzle Vault/ });
    expect(result).toHaveFocus();
    fireEvent.keyDown(result, { key: 'ArrowUp' });
    expect(input).toHaveFocus();
    fireEvent.keyDown(input, { key: 'Enter' });
    expect(await screen.findByRole('heading', { name: 'The Puzzle Vault' })).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
  it('supports Command+K and Control+K and restores focus when closed', () => {
    render(<IdleVerseApp />);
    const trigger = screen.getByRole('button', { name: 'Search IdleVerse' });
    trigger.focus();
    fireEvent.keyDown(document, { key: 'k', metaKey: true });
    expect(screen.getByRole('textbox', { name: 'Search worlds' })).toHaveFocus();
    fireEvent.click(screen.getByRole('button', { name: 'Close dialog' }));
    expect(trigger).toHaveFocus();
    fireEvent.keyDown(document, { key: 'k', ctrlKey: true });
    expect(screen.getByRole('dialog', { name: 'Search IdleVerse' })).toBeInTheDocument();
    fireEvent.keyDown(document, { key: 'k', ctrlKey: true });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
  it('does not interrupt an existing Help dialog with the search shortcut', () => {
    render(<IdleVerseApp />);
    fireEvent.click(screen.getByRole('button', { name: 'Help' }));
    fireEvent.keyDown(document, { key: 'k', metaKey: true });
    expect(screen.getByRole('dialog', { name: 'Welcome to IdleVerse' })).toBeInTheDocument();
    expect(screen.queryByRole('dialog', { name: 'Search IdleVerse' })).not.toBeInTheDocument();
  });
  it('collapses and expands navigation without removing its accessible links', async () => {
    const { container } = render(<IdleVerseApp />);
    fireEvent.click(screen.getByRole('button', { name: 'Collapse sidebar' }));
    expect(container.querySelector('.iv-shell')).toHaveClass('iv-shell-collapsed');
    const nav = screen.getByRole('navigation', { name: 'IdleVerse worlds' });
    fireEvent.click(within(nav).getByRole('link', { name: 'The Arcade' }));
    expect(await screen.findByRole('heading', { name: 'The Arcade' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Expand sidebar' }));
    expect(container.querySelector('.iv-shell')).not.toHaveClass('iv-shell-collapsed');
  });
  it('keeps embedded search inside the host prefix and ignores outside shortcuts', async () => {
    render(<><button type="button">Host control</button><IdleVerseApp embedded basePath="/idleverse" /></>, { initialEntries: ['/idleverse'] });
    screen.getByRole('button', { name: 'Host control' }).focus();
    fireEvent.keyDown(document, { key: 'k', metaKey: true });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    const { dialog, input } = openSearch();
    fireEvent.change(input, { target: { value: 'coloring' } });
    fireEvent.click(within(dialog).getByRole('button', { name: /The Art Studio/ }));
    expect(await screen.findByRole('heading', { name: 'The Art Studio' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Back to overview' })).toHaveAttribute('href', '/idleverse');
  });
});
