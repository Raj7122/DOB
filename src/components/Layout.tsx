/**
 * Layout — app shell with Header and main content area
 * Wraps all authenticated routes via React Router <Outlet />
 * Adapted from OATH Summons Tracker Layout.tsx
 */

import { Box } from '@mui/material';
import { Outlet } from 'react-router-dom';

import Header from './Header';

const Layout = () => {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Header />
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: 3,
          backgroundColor: 'background.default',
        }}
      >
        <Outlet />
      </Box>
    </Box>
  );
};

export default Layout;
