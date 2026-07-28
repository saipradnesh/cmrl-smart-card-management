import React from 'react';
import { Box, Typography, Button, Paper } from '@mui/material';
import { Link } from 'react-router-dom';
import LockIcon from '@mui/icons-material/Lock';
import { ROUTES } from '../../router/routes';

const UnauthorizedPage: React.FC = () => (
  <Box display="flex" justifyContent="center" alignItems="center" minHeight="70vh">
    <Paper elevation={3} sx={{ p: 5, textAlign: 'center', maxWidth: 480 }}>
      <LockIcon sx={{ fontSize: 64, color: 'error.main', mb: 2 }} />
      <Typography variant="h3" fontWeight={700} gutterBottom>403</Typography>
      <Typography variant="h6" gutterBottom>Access Denied</Typography>
      <Typography variant="body2" color="text.secondary" mb={3}>
        You do not have permission to view this page.
      </Typography>
      <Button variant="contained" component={Link} to={ROUTES.DASHBOARD}>
        Back to Dashboard
      </Button>
    </Paper>
  </Box>
);

export default UnauthorizedPage;
