import React, { useState, useEffect } from 'react';
import {
  AppBar,
  Toolbar,
  IconButton,
  Typography,
  Box,
  Avatar,
  Menu,
  MenuItem,
  Divider,
  Tooltip,
  Paper,
  Button,
} from '@mui/material';
import MenuIcon    from '@mui/icons-material/Menu';
import PersonIcon  from '@mui/icons-material/Person';
import CircleIcon  from '@mui/icons-material/Circle';
import PauseIcon   from '@mui/icons-material/Pause';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import cmrlLogo    from '../../assets/cmrl-logo.png';
import { useAuth } from '../../context/AuthContext';
import { useStock } from '../../context/StockContext';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '../../router/routes';

interface AppHeaderProps {
  drawerWidth: number;
  sideNavOpen: boolean;
  onToggleSideNav: () => void;
}

/**
 * Authentic CMRL TOM Top Bar & Profile Menu (Matches Screenshot):
 *
 * Header display:
 * - Cards (0)
 * - Hardware Status Badges: PDU, CCU, QR Scanner, Receipt, EDC (Green pills)
 * - Operator Info on Right: Name, Op Id, Equipment Id, Shift ID, Profile Avatar Button
 *
 * Profile Dropdown (upon clicking Profile Avatar):
 * - Operator Name & Op ID header (e.g. Dhanashree / 10001)
 * - Equipment Id (e.g. 10010)
 * - System Time (real-time live clock HH:mm:ss)
 * - "Print Last Transaction" link
 * - PAUSE toggle button
 * - LOG OUT button
 */
const AppHeader: React.FC<AppHeaderProps> = ({ onToggleSideNav }) => {
  const { operator, logout } = useAuth();
  const { availableCards } = useStock();
  const navigate = useNavigate();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [currentTime, setCurrentTime] = useState<string>('');
  const [isPaused, setIsPaused] = useState<boolean>(false);

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(
        now.toLocaleTimeString('en-GB', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: false,
        })
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleOpen  = (e: React.MouseEvent<HTMLElement>) => setAnchorEl(e.currentTarget);
  const handleClose = () => setAnchorEl(null);

  const handleLogout = async () => {
    handleClose();
    await logout();
    navigate('/login', { replace: true });
  };

  const opName = operator?.fullName || 'Dhanashree';
  const opId = operator?.employeeId || '10001';
  const equipmentId = operator?.assignedStation?.stationCode ? '100' + operator.assignedStation.stationCode : '10010';
  const shiftId = '59';

  const hardwareBadges = ['PDU', 'CCU', 'QR Scanner', 'Receipt', 'EDC'];

  return (
    <AppBar position="fixed" elevation={0} sx={{ zIndex: (theme) => theme.zIndex.drawer + 1, bgcolor: '#FFFFFF', borderBottom: '1px solid #E0E0E0' }}>
      <Toolbar disableGutters sx={{ px: 2, minHeight: '52px !important', height: 52, bgcolor: '#FFFFFF', justifyContent: 'space-between' }}>
        
        {/* Left: Menu toggle + Clickable CMRL Logo + Cards count */}
        <Box display="flex" alignItems="center" gap={2}>
          <IconButton color="default" onClick={onToggleSideNav} edge="start" sx={{ color: '#333333' }}>
            <MenuIcon />
          </IconButton>

          {/* Clickable CMRL Logo -> Navigates to Dashboard / Home */}
          <Box
            component="img"
            src={cmrlLogo}
            alt="CMRL Logo"
            onClick={() => navigate('/dashboard')}
            title="Go to Home Dashboard"
            sx={{
              height: 38,
              cursor: 'pointer',
              objectFit: 'contain',
              transition: 'transform 0.15s ease-in-out',
              '&:hover': { transform: 'scale(1.05)' },
            }}
          />

          <Tooltip title="Click to manage counter card stock">
            <Box
              onClick={() => navigate(ROUTES.STOCK_MANAGEMENT)}
              sx={{
                borderBottom: '2px solid #1565C0',
                pb: 0.2,
                minWidth: 60,
                textAlign: 'center',
                ml: 1,
                cursor: 'pointer',
                transition: 'background-color 0.15s ease-in-out',
                p: 0.5,
                borderRadius: 1,
                '&:hover': { bgcolor: '#F5F5F5' },
              }}
            >
              <Typography variant="caption" sx={{ color: '#666666', display: 'block', fontSize: '0.7rem', fontWeight: 600 }}>
                Cards
              </Typography>
              <Typography variant="body2" fontWeight={800} sx={{ color: '#1565C0' }}>
                {availableCards}
              </Typography>
            </Box>
          </Tooltip>

          {/* Hardware Peripheral Badges */}
          <Box display="flex" gap={1.2} ml={1}>
            {hardwareBadges.map((badge) => (
              <Box
                key={badge}
                sx={{
                  bgcolor: '#C8E6C9',
                  color: '#2E7D32',
                  px: 1.8,
                  py: 0.4,
                  borderRadius: 4,
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 0.5,
                }}
              >
                {badge}
              </Box>
            ))}
          </Box>
        </Box>

        {/* Right: Operator Header Info & Profile Menu trigger */}
        <Box display="flex" alignItems="center" gap={3}>
          <Box textAlign="right" sx={{ color: '#333333' }}>
            <Typography variant="caption" display="block" sx={{ fontSize: '0.75rem', color: '#666666' }}>
              Name: <strong style={{ color: '#111111' }}>{opName}</strong>
            </Typography>
            <Typography variant="caption" display="block" sx={{ fontSize: '0.75rem', color: '#666666' }}>
              Op Id: <strong style={{ color: '#111111' }}>{opId}</strong>
            </Typography>
            <Typography variant="caption" display="block" sx={{ fontSize: '0.75rem', color: '#666666' }}>
              Equipment Id: <strong style={{ color: '#111111' }}>{equipmentId}</strong>
            </Typography>
          </Box>

          <Box textAlign="center" sx={{ color: '#333333', borderLeft: '1px solid #E0E0E0', pl: 2 }}>
            <Tooltip title="Click for Operator Profile Options">
              <IconButton onClick={handleOpen} sx={{ p: 0.5 }}>
                <Avatar sx={{ width: 38, height: 38, bgcolor: '#1565C0', color: '#FFFFFF', fontWeight: 700 }}>
                  <PersonIcon />
                </Avatar>
              </IconButton>
            </Tooltip>
            <Typography variant="caption" display="block" fontWeight={700} sx={{ fontSize: '0.75rem', color: '#333333' }}>
              Shift ID : {shiftId}
            </Typography>
          </Box>
        </Box>

      </Toolbar>

      {/* Profile Dropdown (Matches Screenshot) */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleClose}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
        slotProps={{
          paper: {
            elevation: 4,
            sx: {
              mt: 1,
              width: 240,
              borderRadius: 2,
              p: 1.5,
              textAlign: 'center',
              bgcolor: '#FFFFFF',
            },
          },
        }}
      >
        <Typography variant="subtitle2" fontWeight={800} sx={{ color: '#333333' }}>
          {opName}
        </Typography>
        <Typography variant="caption" display="block" sx={{ color: '#666666', mb: 1.5 }}>
          {opId}
        </Typography>
        <Divider sx={{ mb: 1.5 }} />

        <Box display="flex" justifyContent="space-between" mb={1} px={1}>
          <Typography variant="caption" color="text.secondary">Equipment Id</Typography>
          <Typography variant="caption" fontWeight={700}>{equipmentId}</Typography>
        </Box>

        <Box display="flex" justifyContent="space-between" mb={1.5} px={1}>
          <Typography variant="caption" color="text.secondary">System Time</Typography>
          <Typography variant="caption" fontWeight={700} sx={{ fontFamily: 'monospace' }}>{currentTime}</Typography>
        </Box>

        <Box mb={2}>
          <Typography
            variant="caption"
            sx={{
              color: '#0D47A1',
              textDecoration: 'underline',
              cursor: 'pointer',
              fontWeight: 600,
            }}
            onClick={() => {
              alert('Printing Last Transaction Receipt...');
              handleClose();
            }}
          >
            Print Last Transaction
          </Typography>
        </Box>

        {/* PAUSE Button */}
        <Button
          fullWidth
          variant="contained"
          size="small"
          startIcon={isPaused ? <PlayArrowIcon /> : <PauseIcon />}
          onClick={() => setIsPaused(!isPaused)}
          sx={{
            bgcolor: isPaused ? '#2E7D32' : '#000000',
            color: '#FFFFFF',
            fontWeight: 700,
            mb: 1,
            '&:hover': { bgcolor: isPaused ? '#1B5E20' : '#222222' },
          }}
        >
          {isPaused ? 'RESUME' : 'PAUSE'}
        </Button>

        {/* LOG OUT Button */}
        <Button
          fullWidth
          variant="outlined"
          size="small"
          onClick={handleLogout}
          sx={{
            color: '#333333',
            borderColor: '#CCCCCC',
            fontWeight: 700,
            fontSize: '0.75rem',
            '&:hover': { bgcolor: '#F5F5F5' },
          }}
        >
          LOG OUT
        </Button>
      </Menu>
    </AppBar>
  );
};

export default AppHeader;
