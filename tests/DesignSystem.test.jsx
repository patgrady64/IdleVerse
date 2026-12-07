import { render } from './renderWithRouter.jsx';
import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import VerseButton from '../src/components/VerseButton.jsx';
import VerseWorldCard from '../src/components/VerseWorldCard.jsx';
import VerseSectionHeading from '../src/components/VerseSectionHeading.jsx';
import { worlds } from '../src/data/worlds.js';

describe('Shared design system', () => {
  it('uses native button semantics and forwards accessible attributes', () => {
    const click = vi.fn();
    render(<VerseButton variant="primary" aria-pressed={false} onClick={click}>Explore</VerseButton>);
    const button = screen.getByRole('button', { name: 'Explore' });
    expect(button).toHaveAttribute('type', 'button');
    expect(button).toHaveAttribute('aria-pressed', 'false');
    expect(button).toHaveClass('iv-button--primary');
    fireEvent.click(button);
    expect(click).toHaveBeenCalledTimes(1);
  });
  it('preserves bare feature classes and explicit submit type', () => {
    render(<VerseButton className="iv-motion-toggle" type="submit">Save</VerseButton>);
    const button = screen.getByRole('button', { name: 'Save' });
    expect(button).toHaveClass('iv-button', 'iv-motion-toggle');
    expect(button).not.toHaveClass('iv-button--primary');
    expect(button).toHaveAttribute('type', 'submit');
  });
  it('prevents interaction when disabled', () => {
    const click = vi.fn();
    render(<VerseButton disabled variant="secondary" onClick={click}>Unavailable</VerseButton>);
    const button = screen.getByRole('button', { name: 'Unavailable' });
    expect(button).toBeDisabled();
    fireEvent.click(button);
    expect(click).not.toHaveBeenCalled();
  });
  it('renders a world card and selects the corresponding world', () => {
    const world = worlds[0];
    const select = vi.fn();
    render(<VerseWorldCard world={world} number={1} to="/rabbit-hole" onSelect={select} />);
    const card = screen.getByRole('link', { name: `Enter ${world.name}` });
    expect(card).toHaveTextContent(world.description);
    expect(card).toHaveTextContent('01 / IV');
    fireEvent.click(card);
    expect(select).toHaveBeenCalledWith(world);
  });
  it('renders a semantic section heading with optional metadata', () => {
    render(<VerseSectionHeading title="Explore" eyebrow="DISCOVER" aside="10 worlds" id="worlds-heading" />);
    expect(screen.getByRole('heading', { level: 2, name: 'Explore' })).toHaveAttribute('id', 'worlds-heading');
    expect(screen.getByText('DISCOVER')).toBeInTheDocument();
    expect(screen.getByText('10 worlds')).toBeInTheDocument();
  });
});
