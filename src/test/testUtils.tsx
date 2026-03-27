/**
 * Test utilities — provides renderWithProviders() helper
 * Wraps components in all required providers for testing
 */

import { type ReactNode } from 'react';
import { render, type RenderOptions } from '@testing-library/react';
import { MemoryRouter, type MemoryRouterProps } from 'react-router-dom';
import { ThemeProvider } from '@mui/material/styles';

import { theme } from '../theme';
import { MockUserProvider } from '../contexts/MockUserContext';
import { ViolationProvider } from '../contexts/ViolationContext';
import { CalendarFilterProvider } from '../contexts/CalendarFilterContext';

interface ProvidersProps {
  children: ReactNode;
  routerProps?: MemoryRouterProps;
}

function AllProviders({ children, routerProps }: ProvidersProps) {
  return (
    <MemoryRouter {...routerProps}>
      <ThemeProvider theme={theme}>
        <MockUserProvider>
          <ViolationProvider>
            <CalendarFilterProvider>
              {children}
            </CalendarFilterProvider>
          </ViolationProvider>
        </MockUserProvider>
      </ThemeProvider>
    </MemoryRouter>
  );
}

export function renderWithProviders(
  ui: React.ReactElement,
  options?: Omit<RenderOptions, 'wrapper'> & { routerProps?: MemoryRouterProps },
) {
  const { routerProps, ...renderOptions } = options || {};
  return render(ui, {
    wrapper: ({ children }) => <AllProviders routerProps={routerProps}>{children}</AllProviders>,
    ...renderOptions,
  });
}

export { render };
