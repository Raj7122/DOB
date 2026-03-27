import { describe, it, expect } from 'vitest';
import { screen } from '@testing-library/react';
import CalendarDashboard from '../CalendarDashboard';
import { renderWithProviders } from '../../test/testUtils';

describe('CalendarDashboard', () => {
  it('renders "Calendar" heading', () => {
    renderWithProviders(<CalendarDashboard />);
    expect(screen.getByRole('heading', { name: 'Calendar' })).toBeInTheDocument();
  });

  it('renders placeholder text', () => {
    renderWithProviders(<CalendarDashboard />);
    expect(screen.getByText(/calendar view/i)).toBeInTheDocument();
  });
});
