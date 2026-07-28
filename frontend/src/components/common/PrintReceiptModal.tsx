import serviceReadGif from '../../assets/service_read.gif';
import cardIssueReadGif from '../../assets/card_issue_read.gif';
import highQualityReceiptGif from '../../assets/high_quality_receipt.gif';

import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  Typography,
  Box,
  CircularProgress,
} from '@mui/material';

interface PrintReceiptModalProps {
  open: boolean;
  onClose: () => void;
  onComplete?: () => void;
}

export const PrintReceiptModal: React.FC<PrintReceiptModalProps> = ({ open, onClose, onComplete }) => {
  useEffect(() => {
    if (open) {
      const timer = setTimeout(() => {
        onClose();
        if (onComplete) {
          onComplete();
        }
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [open, onClose, onComplete]);

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="xs"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 3,
          p: 1,
          textAlign: 'center',
          backgroundColor: '#ffffff',
          boxShadow: '0 12px 32px rgba(0, 0, 0, 0.2)',
        },
      }}
    >
      <DialogContent sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', py: 3 }}>
        <Typography variant="h6" fontWeight={700} color="#0d47a1" gutterBottom>
          Printing Receipt
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          Please wait while the receipt is printing...
        </Typography>

        <Box
          sx={{
            width: '100%',
            maxHeight: 260,
            overflow: 'hidden',
            borderRadius: 2,
            mb: 2,
            backgroundColor: '#000000',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            border: '1px solid #e2e8f0',
          }}
        >
          <img
            src={highQualityReceiptGif}
            alt="Printing Receipt Animation"
            style={{
              width: '100%',
              height: 'auto',
              maxHeight: '260px',
              objectFit: 'contain',
              display: 'block',
            }}
          />
        </Box>

        <Box display="flex" alignItems="center" gap={1} mt={1}>
          <CircularProgress size={18} color="primary" />
          <Typography variant="caption" color="text.secondary" fontWeight={600}>
            Printing in progress (5s auto-close)...
          </Typography>
        </Box>
      </DialogContent>
    </Dialog>
  );
};
