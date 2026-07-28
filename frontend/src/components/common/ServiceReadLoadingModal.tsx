import React from 'react';
import {
  Dialog,
  DialogContent,
  Typography,
  CircularProgress,
  Box,
} from '@mui/material';

interface ServiceReadLoadingModalProps {
  open: boolean;
  message?: string;
}

export const ServiceReadLoadingModal: React.FC<ServiceReadLoadingModalProps> = ({
  open,
  message = 'Please wait, Service read is in progress',
}) => {
  return (
    <Dialog
      open={open}
      maxWidth="xs"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 2,
          p: 2,
          textAlign: 'center',
          backgroundColor: '#ffffff',
          boxShadow: '0 8px 24px rgba(0, 0, 0, 0.15)',
          maxWidth: 440,
        },
      }}
    >
      <DialogContent sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', py: 4 }}>
        <Box sx={{ mb: 2.5 }}>
          <CircularProgress
            size={52}
            thickness={4.5}
            sx={{ color: '#1a365d' }}
          />
        </Box>
        <Typography
          variant="body1"
          fontWeight={600}
          sx={{ color: '#2b6cb0', fontSize: '1.05rem' }}
        >
          {message}
        </Typography>
      </DialogContent>
    </Dialog>
  );
};

export default ServiceReadLoadingModal;
