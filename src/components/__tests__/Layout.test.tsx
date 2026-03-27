import { describe, it, expect } from 'vitest';
import { screen } from '@testing-library/react';
import { Route, Routes } from 'react-router-dom';
import Layout from '../Layout';
import { renderWithProviders } from '../../test/testUtils';

describe('Layout', () => {
  it('renders Header component', () => {
    renderWithProviders(
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<div>Child Content</div>} />
        </Route>
      </Routes>,
      { routerProps: { initialEntries: ['/'] } },
    );
    expect(screen.getByText('DOB ECB Tracker')).toBeInTheDocument();
  });

  it('renders Outlet (child) content', () => {
    renderWithProviders(
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<div>Test Child Content</div>} />
        </Route>
      </Routes>,
      { routerProps: { initialEntries: ['/'] } },
    );
    expect(screen.getByText('Test Child Content')).toBeInTheDocument();
  });
});
