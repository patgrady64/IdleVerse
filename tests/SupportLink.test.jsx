import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import VerseSupportLink from '../src/components/VerseSupportLink.jsx';

afterEach(() => vi.unstubAllEnvs());

describe('Buy Me a Coffee support link', () => {
  it('does not display a donation link before the owner configures a recipient', () => {
    vi.stubEnv('VITE_BUY_ME_A_COFFEE_URL', '');
    render(<VerseSupportLink />);
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });
  it('opens the configured creator page in a protected new tab', () => {
    vi.stubEnv('VITE_BUY_ME_A_COFFEE_URL', 'https://buymeacoffee.com/example_creator');
    render(<VerseSupportLink />);
    const link = screen.getByRole('link', { name: /buy me a coffee/i });
    expect(link).toHaveAttribute('href', 'https://buymeacoffee.com/example_creator');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  });
});
