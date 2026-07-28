import React, { useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Toolbar,
  Divider,
  Typography,
  Box,
  Collapse,
} from '@mui/material';
import ExpandLess from '@mui/icons-material/ExpandLess';
import ExpandMore from '@mui/icons-material/ExpandMore';
import cmrlLogo from '../../assets/cmrl-logo.png';
import { ROUTES } from '../../router/routes';
import { useAuth } from '../../context/AuthContext';

interface SideNavProps {
  drawerWidth: number;
  open: boolean;
  onClose: () => void;
}

/**
 * Authentic CMRL TOM Side Navigation:
 * Matches exact hierarchy:
 * - CMRL Logo & Station Header (ST. THOMAS MOUNT / Station ID: 18)
 * - Issue section -> Issue Card
 * - Top-Up section -> Stored Value
 * - Others section -> Service Creation, Card Analysis, Card Replacement, Card Block, Balance Sync, Maintenance, EOS
 */
const SideNav: React.FC<SideNavProps> = ({ drawerWidth, open, onClose }) => {
  const { pathname } = useLocation();
  const { operator } = useAuth();
  const navigate = useNavigate();
  const [othersOpen, setOthersOpen] = useState(true);

  const stationName = operator?.assignedStation?.stationName?.toUpperCase() || 'ST. THOMAS MOUNT';
  const stationId = operator?.assignedStation?.stationCode ? 'Station ID : ' + operator.assignedStation.stationCode : 'Station ID : 18';

  const isOthersActive = [
    ROUTES.CARD_ANALYSIS,
    ROUTES.CARD_REPLACEMENT,
    ROUTES.CARD_BLOCK,
    ROUTES.BALANCE_SYNC,
    ROUTES.MAINTENANCE,
    ROUTES.END_OF_SHIFT,
  ].some((path) => pathname === path);

  return (
    <Drawer
      variant="persistent"
      open={open}
      onClose={onClose}
      sx={{
        width: drawerWidth,
        flexShrink: 0,
        '& .MuiDrawer-paper': {
          width: drawerWidth,
          boxSizing: 'border-box',
          bgcolor: '#EAECEF',
          color: '#333333',
          display: 'flex',
          flexDirection: 'column',
          borderRight: '1px solid #CBD5E1',
        },
      }}
    >
      <Toolbar disableGutters sx={{ minHeight: '84px !important' }} />

      {/* Station Header & CMRL Logo Block */}
      <Box
        sx={{
          p: 2,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          bgcolor: '#EAECEF',
          borderBottom: '1px solid #CBD5E1',
        }}
      >
        <Box
          component="img"
          src={cmrlLogo}
          alt="CMRL Logo"
          onClick={() => navigate('/dashboard')}
          title="Go to Home Dashboard"
          sx={{
            height: 64,
            mb: 1,
            objectFit: 'contain',
            cursor: 'pointer',
            transition: 'transform 0.15s ease-in-out',
            '&:hover': { transform: 'scale(1.04)' },
          }}
        />
        <Typography variant="subtitle2" fontWeight={800} sx={{ color: '#555555', letterSpacing: 0.5, fontSize: '0.85rem' }}>
          {stationName}
        </Typography>
        <Typography variant="caption" sx={{ color: '#777777', fontSize: '0.7rem' }}>
          {stationId}
        </Typography>
      </Box>

      {/* Navigation Groups */}
      <Box sx={{ flex: 1, overflowY: 'auto', py: 1 }}>
        
        {/* SECTION: Issue */}
        <Box sx={{ px: 2, pt: 1.5, pb: 0.5 }}>
          <Typography variant="caption" fontWeight={700} sx={{ color: '#888888', fontSize: '0.75rem' }}>
            Issue
          </Typography>
        </Box>
        <List dense disablePadding>
          <ListItem disablePadding>
            <ListItemButton
              component={NavLink}
              to={ROUTES.ISSUE_CARD}
              selected={pathname === ROUTES.ISSUE_CARD}
              sx={{
                px: 2.5,
                py: 1,
                color: '#333333',
                '&.Mui-selected': {
                  bgcolor: '#E0E0E0',
                  fontWeight: 700,
                  borderLeft: '4px solid #0D47A1',
                  '&:hover': { bgcolor: '#D5D5D5' },
                },
                '&:hover': { bgcolor: '#EEEEEE' },
              }}
            >
              <ListItemText
                primary="Issue Card"
                primaryTypographyProps={{ fontSize: '0.85rem', fontWeight: pathname === ROUTES.ISSUE_CARD ? 700 : 500 }}
              />
            </ListItemButton>
          </ListItem>
        </List>

        <Divider sx={{ my: 1, borderColor: '#E0E0E0' }} />

        {/* SECTION: Top-Up */}
        <Box sx={{ px: 2, pt: 0.5, pb: 0.5 }}>
          <Typography variant="caption" fontWeight={700} sx={{ color: '#888888', fontSize: '0.75rem' }}>
            Top-Up
          </Typography>
        </Box>
        <List dense disablePadding>
          <ListItem disablePadding>
            <ListItemButton
              component={NavLink}
              to={ROUTES.RECHARGE}
              selected={pathname === ROUTES.RECHARGE}
              sx={{
                px: 2.5,
                py: 1,
                color: '#333333',
                '&.Mui-selected': {
                  bgcolor: '#E0E0E0',
                  fontWeight: 700,
                  borderLeft: '4px solid #0D47A1',
                  '&:hover': { bgcolor: '#D5D5D5' },
                },
                '&:hover': { bgcolor: '#EEEEEE' },
              }}
            >
              <ListItemText
                primary="Stored Value"
                primaryTypographyProps={{ fontSize: '0.85rem', fontWeight: pathname === ROUTES.RECHARGE ? 700 : 500 }}
              />
            </ListItemButton>
          </ListItem>
        </List>

        <Divider sx={{ my: 1, borderColor: '#E0E0E0' }} />

        {/* SECTION: Others */}
        <ListItemButton
          onClick={() => setOthersOpen(!othersOpen)}
          sx={{ px: 2, py: 0.75, color: '#666666' }}
        >
          <ListItemText
            primary="Others"
            primaryTypographyProps={{ fontSize: '0.75rem', fontWeight: 700, color: '#888888' }}
          />
          {othersOpen ? <ExpandLess fontSize="small" /> : <ExpandMore fontSize="small" />}
        </ListItemButton>

        <Collapse in={othersOpen} timeout="auto" unmountOnExit>
          <List dense disablePadding>
            {[
              { label: 'Service Creation', path: ROUTES.SERVICE_CREATION },
              { label: 'Card Analysis',    path: ROUTES.CARD_ANALYSIS },
              { label: 'Card Replacement', path: ROUTES.CARD_REPLACEMENT },
              { label: 'Card Block',       path: ROUTES.CARD_BLOCK },
              { label: 'Balance Sync',     path: ROUTES.BALANCE_SYNC },
              { label: 'Maintenance',      path: ROUTES.MAINTENANCE },
              { label: 'EOS',              path: ROUTES.END_OF_SHIFT },
            ].map((item) => {
              const isActive = pathname === item.path;
              return (
                <ListItem key={item.label} disablePadding>
                  <ListItemButton
                    component={NavLink}
                    to={item.path}
                    selected={isActive}
                    sx={{
                      px: 2.5,
                      py: 0.8,
                      color: '#333333',
                      cursor: 'pointer',
                      '&.Mui-selected': {
                        bgcolor: '#E0E0E0',
                        fontWeight: 700,
                        borderLeft: '4px solid #0D47A1',
                      },
                      '&:hover': { bgcolor: '#EEEEEE' },
                    }}
                  >
                    <ListItemText
                      primary={item.label}
                      primaryTypographyProps={{ fontSize: '0.82rem', fontWeight: isActive ? 700 : 400 }}
                    />
                  </ListItemButton>
                </ListItem>
              );
            })}
          </List>
        </Collapse>

      </Box>
    </Drawer>
  );
};

export default SideNav;
