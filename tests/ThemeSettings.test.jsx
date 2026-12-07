import { render } from './renderWithRouter.jsx';
import { fireEvent, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import IdleVerseApp from '../src/app/IdleVerseApp.jsx';
import { THEME_STORAGE_KEY } from '../src/hooks/useVerseTheme.js';
import { MOTION_STORAGE_KEY } from '../src/hooks/useCosmicMotion.js';

function clearPreferences() {
  window.localStorage.removeItem(THEME_STORAGE_KEY);
  window.localStorage.removeItem(MOTION_STORAGE_KEY);
}
beforeEach(clearPreferences);
afterEach(clearPreferences);
function openSettings() {
  fireEvent.click(screen.getByRole('button', { name: 'Settings' }));
  return screen.getByRole('dialog', { name: 'Personalize your universe' });
}

describe('IdleVerse appearance settings', () => {
  it('defaults to Midnight Cosmic and displays six choices', () => {
    const { container } = render(<IdleVerseApp />);
    expect(container.querySelector('.iv-root')).toHaveAttribute('data-iv-theme', 'midnight');
    const dialog = openSettings();
    expect(within(dialog).getAllByRole('radio')).toHaveLength(6);
    expect(within(dialog).getByRole('radio', { name: 'Midnight Cosmic' })).toBeChecked();
  });
  it('applies each theme immediately without closing settings', () => {
    const { container } = render(<IdleVerseApp />);
    const dialog = openSettings();
    for (const [name, id] of [['Aurora','aurora'],['Crimson Nebula','crimson'],['Deep Ocean','ocean'],['Golden Eclipse','golden'],['Starlight','starlight'],['Midnight Cosmic','midnight']]) {
      const radio = within(dialog).getByRole('radio', { name });
      fireEvent.click(radio);
      expect(radio).toBeChecked();
      expect(container.querySelector('.iv-root')).toHaveAttribute('data-iv-theme', id);
    }
  });
  it('persists the selected theme after a fresh mount', () => {
    const first = render(<IdleVerseApp />);
    fireEvent.click(within(openSettings()).getByRole('radio', { name: 'Deep Ocean' }));
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('ocean');
    first.unmount();
    const second = render(<IdleVerseApp />);
    expect(second.container.querySelector('.iv-root')).toHaveAttribute('data-iv-theme', 'ocean');
  });
  it('falls back to Midnight Cosmic for an invalid saved value', () => {
    window.localStorage.setItem(THEME_STORAGE_KEY, 'invalid');
    const { container } = render(<IdleVerseApp />);
    expect(container.querySelector('.iv-root')).toHaveAttribute('data-iv-theme', 'midnight');
  });
  it('restores the default theme without changing motion or the active filter', () => {
    const { container } = render(<IdleVerseApp />);
    fireEvent.click(screen.getByRole('button', { name: 'Play' }));
    const dialog = openSettings();
    fireEvent.click(within(dialog).getByRole('radio', { name: 'Starlight' }));
    fireEvent.click(within(dialog).getByRole('button', { name: 'Cosmic motion in settings' }));
    fireEvent.click(within(dialog).getByRole('button', { name: 'Restore default theme' }));
    expect(container.querySelector('.iv-root')).toHaveAttribute('data-iv-theme', 'midnight');
    expect(container.querySelector('.iv-root')).toHaveAttribute('data-iv-motion', 'off');
    fireEvent.click(within(dialog).getByRole('button', { name: 'Done' }));
    expect(screen.getByRole('button', { name: 'Play' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'Motion: cosmic animations' })).toHaveAttribute('aria-pressed', 'false');
  });
  it('closes settings and restores focus to its trigger', () => {
    render(<IdleVerseApp />);
    const trigger = screen.getByRole('button', { name: 'Settings' });
    trigger.focus();
    const dialog = openSettings();
    fireEvent.click(within(dialog).getByRole('button', { name: 'Done' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });
});
