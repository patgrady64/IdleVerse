import { render, screen, fireEvent, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { activityCatalog } from '../src/data/activityCatalog.js';
import VerseActivityTrial from '../src/components/VerseActivityTrial.jsx';
import IdleVerseApp from '../src/app/IdleVerseApp.jsx';
import { render as renderApp } from './renderWithRouter.jsx';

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
    expect(within(dialog).getByText(/11 starter activities/)).toBeInTheDocument();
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
