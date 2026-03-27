import { describe, it, expect } from 'vitest';
import { screen } from '@testing-library/react';
import InvoiceBuilder from '../InvoiceBuilder';
import { renderWithProviders } from '../../test/testUtils';

describe('InvoiceBuilder', () => {
  it('renders "Invoice Builder" heading', () => {
    renderWithProviders(<InvoiceBuilder />);
    expect(screen.getByText('Invoice Builder')).toBeInTheDocument();
  });

  it('renders placeholder text', () => {
    renderWithProviders(<InvoiceBuilder />);
    expect(screen.getByText(/invoice editor/i)).toBeInTheDocument();
  });
});
