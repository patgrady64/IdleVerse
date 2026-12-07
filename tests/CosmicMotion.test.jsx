import { render } from './renderWithRouter.jsx';
import { fireEvent, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import IdleVerseApp from '../src/app/IdleVerseApp.jsx';
import VerseLoading from '../src/components/VerseLoading.jsx';
import { MOTION_STORAGE_KEY } from '../src/hooks/useCosmicMotion.js';

beforeEach(() => window.localStorage.removeItem(MOTION_STORAGE_KEY));
afterEach(() => window.localStorage.removeItem(MOTION_STORAGE_KEY));

describe('Cosmic motion preference', () => {
  it('enables the animation preference by default and keeps decoration hidden from assistive technology', () => {
    const { container } = render(<IdleVerseApp />);
    expect(screen.getByRole('main')).toHaveAttribute('data-iv-motion', 'on');
    expect(screen.getByRole('button', { name: 'Motion: cosmic animations' })).toHaveAttribute('aria-pressed', 'true');
    expect(container.querySelector('.iv-atmosphere')).toHaveAttribute('aria-hidden', 'true');
    expect(container.querySelectorAll('.iv-star')).toHaveLength(32);
    expect(container.querySelectorAll('.iv-star-bright')).toHaveLength(8);
  });

  it('switches motion off and restores it without changing worlds', async () => {
    render(<IdleVerseApp />);
    fireEvent.click(screen.getByRole('link', { name: 'Enter The Arcade' }));
    await screen.findByRole('region', { name: 'The Arcade' });
    const button = screen.getByRole('button', { name: 'Motion: cosmic animations' });
    fireEvent.click(button);
    expect(button).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByRole('main')).toHaveAttribute('data-iv-motion', 'off');
    expect(screen.getByRole('region', { name: 'The Arcade' })).toBeInTheDocument();
    fireEvent.click(button);
    expect(screen.getByRole('main')).toHaveAttribute('data-iv-motion', 'on');
  });

  it('remembers the preference after a fresh mount', () => {
    const first = render(<IdleVerseApp />);
    fireEvent.click(screen.getByRole('button', { name: 'Motion: cosmic animations' }));
    expect(window.localStorage.getItem(MOTION_STORAGE_KEY)).toBe('off');
    first.unmount();
    render(<IdleVerseApp />);
    expect(screen.getByRole('button', { name: 'Motion: cosmic animations' })).toHaveAttribute('aria-pressed', 'false');
  });

  it('provides an accessible loading status for future activities', () => {
    render(<VerseLoading label="Preparing puzzle…" />);
    expect(screen.getByRole('status')).toHaveTextContent('Preparing puzzle…');
  });
});
