import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import IdleVerseApp from '../src/app/IdleVerseApp.jsx';
import App from '../src/App.jsx';

describe('IdleVerse launch screen', () => {
  it('renders the accessible application heading and tagline', () => {
    render(<IdleVerseApp />);

    expect(screen.getByRole('heading', { level: 1, name: /idle\s*verse/i })).toBeInTheDocument();
    expect(screen.getByText('A universe of possibilities.')).toBeInTheDocument();
  });

  it('renders the initial foundation status', () => {
    render(<IdleVerseApp />);

    expect(screen.getByText('Project foundation ready')).toBeInTheDocument();
    expect(screen.getByText('Explore. Play. Learn. Create. Relax.')).toBeInTheDocument();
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
