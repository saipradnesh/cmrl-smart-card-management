import React from 'react';
import { Box, Typography, Button, Paper } from '@mui/material';
import { Link } from 'react-router-dom';
import TrainIcon from '@mui/icons-material/Train';
import { ROUTES } from '../../router/routes';

/**
 * 404 Not Found page.
 */
const NotFoundPage: React.FC = () => (
  <Box
    display="flex"
    justifyContent="center"
    alignItems="center"
    minHeight="70vh"
  >
    <Paper elevation={3} sx={{ p: 5, textAlign: 'center', maxWidth: 480 }}>
      <TrainIcon sx={{ fontSize: 64, color: 'primary.main', mb: 2 }} />
      <Typography variant="h3" fontWeight={700} gutterBottom>
        404
      </Typography>
      <Typography variant="h6" gutterBottom>
        Page Not Found
      </Typography>
      <Typography variant="body2" color="text.secondary" mb={3}>
        The page you are looking for doesn't exist or has been moved.
      </Typography>
      <Button variant="contained" component={Link} to={ROUTES.DASHBOARD}>
        Back to Dashboard
      </Button>
    </Paper>
  </Box>
);

export default NotFoundPage;
