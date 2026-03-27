import { describe, it, expect, vi } from 'vitest';
import { screen, render, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { ThemeProvider } from '@mui/material/styles';
import { theme } from './theme';
import App from './App';

// Suppress React Router future flag warnings
vi.spyOn(console, 'warn').mockImplementation(() => {});

/** Helper to render App with a MemoryRouter at a given route */
function renderApp(initialRoute = '/') {
  return render(
    <MemoryRouter initialEntries={[initialRoute]}>
      <ThemeProvider theme={theme}>
        <App />
      </ThemeProvider>
    </MemoryRouter>,
  );
}

describe('App', () => {
  it('renders without crashing', () => {
    renderApp();
    expect(screen.getByText('DOB ECB Tracker')).toBeInTheDocument();
  });

  it('default route redirects to /dashboard and shows Dashboard page', async () => {
    renderApp('/');
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Dashboard' })).toBeInTheDocument();
    });
  });

  it('renders Dashboard page at /dashboard', () => {
    renderApp('/dashboard');
    expect(screen.getByRole('heading', { name: 'Dashboard' })).toBeInTheDocument();
    expect(screen.getByText('Calendar Command Center')).toBeInTheDocument();
  });

  it('renders CalendarDashboard at /calendar', () => {
    renderApp('/calendar');
    expect(screen.getByRole('heading', { name: 'Calendar' })).toBeInTheDocument();
  });

  it('renders InvoiceBuilder at /invoices', () => {
    renderApp('/invoices');
    expect(screen.getByRole('heading', { name: 'Invoice Builder' })).toBeInTheDocument();
  });

  it('renders Templates at /templates', () => {
    renderApp('/templates');
    expect(screen.getByRole('heading', { name: 'Templates' })).toBeInTheDocument();
  });

  it('unknown route redirects to /dashboard', async () => {
    renderApp('/nonexistent');
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Dashboard' })).toBeInTheDocument();
    });
  });

  it('seeds mock data on mount', () => {
    renderApp('/dashboard');
    // The seeder persists to localStorage
    expect(localStorage.setItem).toHaveBeenCalled();
  });
});
