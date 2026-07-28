import React from 'react';
import { Box, Typography } from '@mui/material';
import cmrlLogo from '../../assets/cmrl-logo.png';

/**
 * Authentic CMRL TOM Home Screen:
 * Displays centered official CMRL Logo with "Welcome To Chennai Metro!" greeting.
 */
const DashboardPage: React.FC = () => {
  return (
    <Box
      sx={{
        minHeight: '75vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
      }}
    >
      <Box
        component="img"
        src={cmrlLogo}
        alt="Chennai Metro Rail Logo"
        sx={{
          height: 140,
          mb: 4,
          objectFit: 'contain',
        }}
      />
      <Typography
        variant="h3"
        fontWeight={600}
        sx={{ color: '#757575', fontFamily: '"Roboto", "Helvetica Neue", Arial, sans-serif' }}
      >
        Welcome To Chennai Metro!
      </Typography>
    </Box>
  );
};

export default DashboardPage;
