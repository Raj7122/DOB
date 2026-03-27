import { describe, it, expect } from 'vitest';
import { screen } from '@testing-library/react';
import Templates from '../Templates';
import { renderWithProviders } from '../../test/testUtils';

describe('Templates', () => {
  it('renders "Templates" heading', () => {
    renderWithProviders(<Templates />);
    expect(screen.getByText('Templates')).toBeInTheDocument();
  });

  it('renders placeholder text', () => {
    renderWithProviders(<Templates />);
    expect(screen.getByText(/answer generator templates/i)).toBeInTheDocument();
  });
});
