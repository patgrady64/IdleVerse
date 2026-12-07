import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { fireEvent, screen } from '@testing-library/react';
import { render } from './renderWithRouter.jsx';
import IdleVerseApp from '../src/app/IdleVerseApp.jsx';
import { SIDEBAR_STORAGE_KEY } from '../src/services/storage/preferences.js';

beforeEach(() => localStorage.removeItem(SIDEBAR_STORAGE_KEY));
afterEach(() => localStorage.removeItem(SIDEBAR_STORAGE_KEY));

describe('Persistent sidebar', () => {
  it('restores the collapsed sidebar across mounts and saves expansion', () => {
    const first = render(<IdleVerseApp />);
    fireEvent.click(screen.getByRole('button', { name: 'Collapse sidebar' }));
    expect(localStorage.getItem(SIDEBAR_STORAGE_KEY)).toBe('collapsed');
    first.unmount();
    const second = render(<IdleVerseApp />);
    expect(second.container.querySelector('.iv-shell')).toHaveClass('iv-shell-collapsed');
    fireEvent.click(screen.getByRole('button', { name: 'Expand sidebar' }));
    expect(localStorage.getItem(SIDEBAR_STORAGE_KEY)).toBe('expanded');
    expect(second.container.querySelector('.iv-shell')).not.toHaveClass('iv-shell-collapsed');
  });
});
