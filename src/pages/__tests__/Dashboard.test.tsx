import { describe, it, expect } from 'vitest';
import { screen } from '@testing-library/react';
import Dashboard from '../Dashboard';
import { renderWithProviders } from '../../test/testUtils';

describe('Dashboard', () => {
  it('renders "Dashboard" heading', () => {
    renderWithProviders(<Dashboard />);
    expect(screen.getByRole('heading', { name: 'Dashboard' })).toBeInTheDocument();
  });

  it('renders Calendar Command Center', () => {
    renderWithProviders(<Dashboard />);
    expect(screen.getByText('Calendar Command Center')).toBeInTheDocument();
  });

  it('renders violation count subtitle', () => {
    renderWithProviders(<Dashboard />);
    expect(screen.getByText(/DOB ECB violations across 3 buildings/)).toBeInTheDocument();
  });

  it('renders the violations grid header', () => {
    renderWithProviders(<Dashboard />);
    expect(screen.getByText(/Showing \d+ of \d+ violations/)).toBeInTheDocument();
  });
});
