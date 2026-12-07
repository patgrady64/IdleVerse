import { render } from './renderWithRouter.jsx';
import { fireEvent, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import IdleVerseApp from '../src/app/IdleVerseApp.jsx';

function openHelp() {
  const help = screen.getByRole('button', { name: 'Help' });
  help.focus();
  fireEvent.click(help);
  return screen.getByRole('dialog', { name: 'Welcome to IdleVerse' });
}

function openReset() {
  const help = openHelp();
  fireEvent.click(within(help).getByRole('button', { name: 'Reset view…' }));
  return screen.getByRole('dialog', { name: 'Reset your current view?' });
}

describe('IdleVerse shared overlays', () => {
  it('opens a named help dialog and returns keyboard focus when closed', () => {
    render(<IdleVerseApp />);
    const help = openHelp();
    expect(help).toHaveAttribute('aria-modal', 'true');
    expect(within(help).getByText('Try the Bored Button')).toBeInTheDocument();
    const done = within(help).getByRole('button', { name: 'Got it' });
    expect(done).toHaveFocus();
    fireEvent.click(done);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Help' })).toHaveFocus();
  });

  it('reveals the tooltip on keyboard focus and dismisses it with Escape', () => {
    render(<IdleVerseApp />);
    const help = screen.getByRole('button', { name: 'Help' });
    fireEvent.focus(help);
    expect(screen.getByRole('tooltip')).toHaveTextContent('Learn how IdleVerse works');
    expect(help).toHaveAttribute('aria-describedby', screen.getByRole('tooltip').id);
    fireEvent.keyDown(help, { key: 'Escape' });
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
  });

  it('dismisses the help dialog on the native cancel event', () => {
    render(<IdleVerseApp />);
    const help = openHelp();
    fireEvent(help, new Event('cancel', { cancelable: true }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('cancels a reset without changing the selected filter', () => {
    render(<IdleVerseApp />);
    fireEvent.click(screen.getByRole('button', { name: 'Play' }));
    const confirmation = openReset();
    const cancel = within(confirmation).getByRole('button', { name: 'Cancel' });
    expect(cancel).toHaveFocus();
    fireEvent.click(cancel);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Play' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('resets the current view, preserves motion and shows a dismissible notification', async () => {
    render(<IdleVerseApp />);
    const motion = screen.getByRole('button', { name: 'Motion: cosmic animations' });
    const preference = motion.getAttribute('aria-pressed');
    fireEvent.click(screen.getByRole('button', { name: 'Play' }));
    fireEvent.click(screen.getByRole('link', { name: 'Enter The Arcade' }));
    await screen.findByRole('region', { name: 'The Arcade' });
    const confirmation = openReset();
    fireEvent.click(within(confirmation).getByRole('button', { name: 'Reset view', exact: true }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(await screen.findByRole('button', { name: 'All worlds' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.queryByRole('region', { name: 'The Arcade' })).not.toBeInTheDocument();
    expect(motion).toHaveAttribute('aria-pressed', preference);
    expect(screen.getByRole('status')).toHaveTextContent('View reset');
    fireEvent.click(screen.getByRole('button', { name: 'Dismiss notification' }));
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
  });
});
