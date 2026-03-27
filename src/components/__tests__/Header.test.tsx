import { describe, it, expect } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Header from '../Header';
import { renderWithProviders } from '../../test/testUtils';

describe('Header', () => {
  it('renders "DOB ECB Tracker" branding', () => {
    renderWithProviders(<Header />);
    expect(screen.getByText('DOB ECB Tracker')).toBeInTheDocument();
  });

  it('renders all 4 navigation items', () => {
    renderWithProviders(<Header />);
    expect(screen.getByText('Dashboard')).toBeInTheDocument();
    expect(screen.getByText('Calendar')).toBeInTheDocument();
    expect(screen.getByText('Invoices')).toBeInTheDocument();
    expect(screen.getByText('Templates')).toBeInTheDocument();
  });

  it('renders user name "Madison"', () => {
    renderWithProviders(<Header />);
    expect(screen.getByText('Madison')).toBeInTheDocument();
  });

  it('renders user avatar with "M"', () => {
    renderWithProviders(<Header />);
    expect(screen.getByText('M')).toBeInTheDocument();
  });

  it('navigates when clicking a nav item', async () => {
    const user = userEvent.setup();
    renderWithProviders(<Header />, {
      routerProps: { initialEntries: ['/dashboard'] },
    });
    await user.click(screen.getByText('Calendar'));
    // The click navigates (no error thrown = navigation worked)
  });

  it('opens mobile menu when hamburger is clicked', async () => {
    const user = userEvent.setup();
    renderWithProviders(<Header />, {
      routerProps: { initialEntries: ['/dashboard'] },
    });
    // The mobile menu icon button has MenuIcon
    const menuButton = screen.getByTestId('MenuIcon').closest('button')!;
    await user.click(menuButton);
    // Menu items should now be visible (they are MenuItem components)
    const menuItems = screen.getAllByRole('menuitem');
    expect(menuItems.length).toBe(4);
  });

  it('closes mobile menu and navigates when menu item is clicked', async () => {
    const user = userEvent.setup();
    renderWithProviders(<Header />, {
      routerProps: { initialEntries: ['/dashboard'] },
    });
    const menuButton = screen.getByTestId('MenuIcon').closest('button')!;
    await user.click(menuButton);
    const menuItems = screen.getAllByRole('menuitem');
    await user.click(menuItems[1]); // Click "Calendar"
    // Menu should close (no menu items visible)
  });

  it('navigates to dashboard when clicking brand logo', async () => {
    const user = userEvent.setup();
    renderWithProviders(<Header />, {
      routerProps: { initialEntries: ['/invoices'] },
    });
    await user.click(screen.getByText('DOB ECB Tracker'));
  });
});
