import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import IdleVerseApp from '../src/app/IdleVerseApp.jsx';
import App from '../src/App.jsx';

describe('IdleVerse dashboard', () => {
  it('renders the accessible application heading and tagline', () => {
    render(<IdleVerseApp />);

    expect(screen.getByRole('heading', { level: 1, name: /idle\s*verse/i })).toBeInTheDocument();
    expect(screen.getByText('A universe of possibilities.')).toBeInTheDocument();
  });

  it('renders the foundation status and all ten worlds', () => {
    render(<IdleVerseApp />);

    expect(screen.getByText(/Project foundation ready/)).toBeInTheDocument();
    expect(screen.getByText(/Explore\. Play\. Learn\. Create\. Relax\./)).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: /^Preview The/ })).toHaveLength(10);
  });
});

describe('IdleVerse integration boundary', () => {
  it('uses a main landmark when mounted as the standalone application', () => {
    render(<App />);
    expect(screen.getByRole('main', { name: /idle\s*verse/i })).toBeInTheDocument();
  });

  it('can be mounted inside a host main without nesting main landmarks', () => {
    render(<main><IdleVerseApp embedded /></main>);
    expect(screen.getAllByRole('main')).toHaveLength(1);
    expect(screen.getByRole('region', { name: /idle\s*verse/i })).toBeInTheDocument();
  });

  it('assigns unique accessible heading IDs to separate instances', () => {
    render(<><IdleVerseApp embedded /><IdleVerseApp embedded /></>);
    const headings = screen.getAllByRole('heading', { name: /idle\s*verse/i });
    const regions = screen.getAllByRole('region', { name: /idle\s*verse/i });
    expect(headings[0].id).not.toBe(headings[1].id);
    regions.forEach((region, index) => {
      expect(region).toHaveAttribute('aria-labelledby', headings[index].id);
    });
  });
});


describe('Dashboard design preview interactions', () => {
  it('filters world cards by category and restores the complete grid', () => {
    render(<IdleVerseApp />);
    const filters = screen.getByRole('group', { name: 'Filter worlds' });
    fireEvent.click(within(filters).getByRole('button', { name: 'Play' }));
    expect(screen.getAllByRole('button', { name: /^Preview The/ })).toHaveLength(2);
    expect(screen.getByRole('button', { name: 'Preview The Arcade' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Preview The Art Studio' })).not.toBeInTheDocument();
    fireEvent.click(within(filters).getByRole('button', { name: 'All worlds' }));
    expect(screen.getAllByRole('button', { name: /^Preview The/ })).toHaveLength(10);
  });

  it('opens and closes a clearly labeled world preview', () => {
    render(<IdleVerseApp />);
    fireEvent.click(screen.getByRole('button', { name: 'Preview The Art Studio' }));
    const detail = screen.getByRole('region', { name: 'The Art Studio' });
    expect(within(detail).getByText(/not available yet/)).toBeInTheDocument();
    fireEvent.click(within(detail).getByRole('button', { name: 'Close world preview' }));
    expect(screen.queryByRole('region', { name: 'The Art Studio' })).not.toBeInTheDocument();
  });

  it('previews a random world from the active filter', () => {
    render(<IdleVerseApp />);
    fireEvent.click(screen.getByRole('button', { name: 'Relax' }));
    fireEvent.click(screen.getByRole('button', { name: /I.m bored/i }));
    expect(screen.getByRole('region', { name: 'The Sanctuary' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Relax' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('opens the navigation preview and returns to overview', () => {
    render(<IdleVerseApp />);
    const nav = screen.getByRole('navigation', { name: 'IdleVerse worlds' });
    fireEvent.click(within(nav).getByRole('button', { name: 'The Puzzle Vault' }));
    expect(screen.getByRole('region', { name: 'The Puzzle Vault' })).toBeInTheDocument();
    fireEvent.click(within(nav).getByRole('button', { name: 'Overview' }));
    expect(screen.queryByRole('region', { name: 'The Puzzle Vault' })).not.toBeInTheDocument();
  });
});
