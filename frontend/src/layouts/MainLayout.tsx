import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Box } from '@mui/material';
import AppHeader   from '../components/navigation/AppHeader';
import SideNav     from '../components/navigation/SideNav';
import ErrorBoundary from '../components/error/ErrorBoundary';

const DRAWER_WIDTH    = 240;
const APPBAR_HEIGHT   = 64; // px — matches TOM top bar height

/**
 * Root authenticated application shell.
 *
 * Layout structure:
 *   ┌──────────────────────────────────────┐
 *   │              AppBar (fixed)          │
 *   ├──────────┬───────────────────────────┤
 *   │ SideNav  │   Page content (Outlet)   │
 *   │(persist) │                           │
 *   └──────────┴───────────────────────────┘
 *
 * The main content area shifts right when the drawer is open,
 * and uses CSS transition to animate the margin change.
 */
const MainLayout: React.FC = () => {
  const [drawerOpen, setDrawerOpen] = useState(true);

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'background.default' }}>

      {/* Fixed top bar */}
      <AppHeader
        drawerWidth={DRAWER_WIDTH}
        sideNavOpen={drawerOpen}
        onToggleSideNav={() => setDrawerOpen((prev) => !prev)}
      />

      {/* Persistent left drawer */}
      <SideNav
        drawerWidth={DRAWER_WIDTH}
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
      />

      {/* Main content — shifts right when drawer open */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          minHeight: '100vh',
          mt: `${APPBAR_HEIGHT}px`,
          ml: drawerOpen ? `${DRAWER_WIDTH}px` : 0,
          p: 3,
          transition: (t) =>
            t.transitions.create(['margin-left'], {
              easing: drawerOpen
                ? t.transitions.easing.easeOut
                : t.transitions.easing.sharp,
              duration: drawerOpen
                ? t.transitions.duration.enteringScreen
                : t.transitions.duration.leavingScreen,
            }),
        }}
      >
        <ErrorBoundary>
          <Outlet />
        </ErrorBoundary>
      </Box>
    </Box>
  );
};

export default MainLayout;
