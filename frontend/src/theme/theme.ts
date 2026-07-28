import { createTheme, alpha } from '@mui/material/styles';

/**
 * CMRL brand palette:
 *   Primary  — Metro Blue  (#1565C0)
 *   Secondary — Metro Gold (#F9A825)
 *   Error    — Standard red
 *   Success  — Standard green
 */
export const CMRL_COLORS = {
  metroBlue:   '#1565C0',
  metroGold:   '#F9A825',
  navBg:       '#0D47A1',
  sidebarBg:   '#1A237E',
} as const;

export const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main:        CMRL_COLORS.metroBlue,
      dark:        '#0D47A1',
      light:       '#1976D2',
      contrastText:'#FFFFFF',
    },
    secondary: {
      main:        CMRL_COLORS.metroGold,
      dark:        '#F57F17',
      light:       '#FFCA28',
      contrastText:'#000000',
    },
    background: {
      default: '#F5F7FA',
      paper:   '#FFFFFF',
    },
    text: {
      primary:   '#1A1A2E',
      secondary: '#4A5568',
    },
  },

  typography: {
    fontFamily: '"Roboto", "Helvetica Neue", Arial, sans-serif',
    h1: { fontWeight: 700, fontSize: '2rem' },
    h2: { fontWeight: 700, fontSize: '1.75rem' },
    h3: { fontWeight: 600, fontSize: '1.5rem' },
    h4: { fontWeight: 600, fontSize: '1.25rem' },
    h5: { fontWeight: 600, fontSize: '1.1rem' },
    h6: { fontWeight: 600, fontSize: '1rem' },
    body1: { fontSize: '0.9375rem' },
    body2: { fontSize: '0.875rem' },
    caption: { fontSize: '0.75rem' },
  },

  shape: {
    borderRadius: 8,
  },

  components: {
    MuiAppBar: {
      styleOverrides: {
        root: {
          backgroundColor: CMRL_COLORS.navBg,
          boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
        },
      },
    },
    MuiButton: {
      defaultProps: {
        disableElevation: true,
      },
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 500,
          borderRadius: 8,
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          boxShadow: '0 2px 12px rgba(0,0,0,0.08)',
        },
      },
    },
    MuiTableHead: {
      styleOverrides: {
        root: ({ theme: t }) => ({
          backgroundColor: alpha(t.palette.primary.main, 0.08),
          '& .MuiTableCell-head': {
            fontWeight: 600,
            color: t.palette.primary.dark,
          },
        }),
      },
    },
    MuiModal: {
      defaultProps: {
        disableScrollLock: true,
      },
    },
    MuiMenu: {
      defaultProps: {
        disableScrollLock: true,
      },
    },
    MuiPopover: {
      defaultProps: {
        disableScrollLock: true,
      },
    },
    MuiSelect: {
      defaultProps: {
        MenuProps: {
          disableScrollLock: true,
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 6,
        },
      },
    },
  },
});
