import React from 'react';
import { Box, Typography } from '@mui/material';
import BuildIcon from '@mui/icons-material/Build';

/**
 * Maintenance page — placeholder for supervisors/admins.
 */
const MaintenancePage: React.FC = () => (
  <Box>
    <Box
      sx={{
        background: 'linear-gradient(135deg, #E65100 0%, #F57C00 100%)',
        borderRadius: 2, p: 3, mb: 3, color: 'white',
        display: 'flex', alignItems: 'center', gap: 2,
      }}
    >
      <BuildIcon sx={{ fontSize: 40 }} />
      <Box>
        <Typography variant="h5" fontWeight={700}>Maintenance</Typography>
        <Typography variant="body2" sx={{ opacity: 0.85 }}>
          Supervisor access — device and system management
        </Typography>
      </Box>
    </Box>
    <Typography color="text.secondary">
      Maintenance module — coming soon.
    </Typography>
  </Box>
);

export default MaintenancePage;
