import { render as renderReact } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

export function render(ui, { initialEntries = ['/'], ...options } = {}) {
  return renderReact(<MemoryRouter initialEntries={initialEntries}>{ui}</MemoryRouter>, options);
}
