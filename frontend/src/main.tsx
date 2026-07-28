import React from 'react';
import ReactDOM from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import { ThemeProvider, CssBaseline } from '@mui/material';
import { SnackbarProvider } from 'notistack';

import App from './App';
import { theme } from './theme/theme';
import { AuthProvider } from './context/AuthContext';
import { StockProvider } from './context/StockContext';
import { ShiftProvider } from './context/ShiftContext';

const root = ReactDOM.createRoot(
  document.getElementById('root') as HTMLElement,
);

root.render(
  <React.StrictMode>
    {/*
     * HashRouter must wrap AuthProvider because AuthProvider uses
     * the Axios instance which may redirect — but the React Router
     * hooks themselves are used inside child components, not here.
     * 
     * Using HashRouter is required for correct routing under file:// protocol.
     */}
    <HashRouter>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <SnackbarProvider
          maxSnack={0}
          domRoot={document.getElementById('root') || undefined}
        >
          <AuthProvider>
            <StockProvider>
              <ShiftProvider>
                <App />
              </ShiftProvider>
            </StockProvider>
          </AuthProvider>
        </SnackbarProvider>
      </ThemeProvider>
    </HashRouter>
  </React.StrictMode>,
);
