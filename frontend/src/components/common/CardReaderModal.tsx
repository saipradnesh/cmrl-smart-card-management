import React from 'react';
import serviceReadGif from '../../assets/service_read.gif';
import {
  Dialog,
  DialogContent,
  Typography,
  Button,
  Box,
} from '@mui/material';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';

interface CardReaderModalProps {
  open: boolean;
  onConfirm: () => void;
  title?: string;
  subtitle?: string;
  gifSrc?: string;
}

/**
 * Clean SVG Barcode Scanner Visualizer for Card Reader Modal
 * Embedded inline SVG guarantees 100% rendering reliability across Electron file:// protocol.
 */
const BarcodeScanVisualizer: React.FC = () => (
  <Box
    sx={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      width: '100%',
      height: 220,
      bgcolor: '#0f172a',
      borderRadius: 2,
      mb: 3,
      p: 2,
      border: '1px solid #1e293b',
    }}
  >
    <svg width="220" height="90" viewBox="0 0 220 90" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="10" width="8" height="90" fill="#38bdf8" />
      <rect x="24" width="4" height="90" fill="#38bdf8" />
      <rect x="34" width="12" height="90" fill="#38bdf8" />
      <rect x="52" width="6" height="90" fill="#38bdf8" />
      <rect x="64" width="10" height="90" fill="#38bdf8" />
      <rect x="80" width="4" height="90" fill="#38bdf8" />
      <rect x="90" width="14" height="90" fill="#38bdf8" />
      <rect x="110" width="8" height="90" fill="#38bdf8" />
      <rect x="128" width="10" height="90" fill="#38bdf8" />
      <rect x="144" width="6" height="90" fill="#38bdf8" />
      <rect x="156" width="4" height="90" fill="#38bdf8" />
      <rect x="166" width="9" height="90" fill="#38bdf8" />
      <rect x="180" width="4" height="90" fill="#38bdf8" />
      <rect x="190" width="12" height="90" fill="#38bdf8" />
      <rect x="208" width="4" height="90" fill="#38bdf8" />
    </svg>

    <Typography variant="caption" sx={{ color: '#94a3b8', mt: 2, fontFamily: 'monospace', letterSpacing: 2 }}>
      CARD READ ACTIVE
    </Typography>
  </Box>
);

export const CardReaderModal: React.FC<CardReaderModalProps> = ({
  open,
  onConfirm,
  title = 'Service Read in Progress',
  subtitle = 'Place smart card on EDC',
  gifSrc = serviceReadGif,
}) => {
  return (
    <Dialog
      open={open}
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
          {title}
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>
          {subtitle}
        </Typography>

        {/* Animated Looping GIF Container */}
        <Box
          sx={{
            width: '100%',
            maxHeight: 260,
            overflow: 'hidden',
            borderRadius: 2,
            mb: 3,
            backgroundColor: '#000000',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            border: '1px solid #e2e8f0',
          }}
        >
          <img
            src={gifSrc}
            alt="Card Reading Animation"
            style={{
              width: '100%',
              height: 'auto',
              maxHeight: '260px',
              objectFit: 'contain',
              display: 'block',
            }}
          />
        </Box>

        <Button
          variant="contained"
          color="primary"
          size="large"
          fullWidth
          onClick={onConfirm}
          startIcon={<CheckCircleOutlineIcon />}
          sx={{
            py: 1.2,
            fontWeight: 700,
            borderRadius: 2,
            textTransform: 'none',
            fontSize: '1rem',
            boxShadow: '0 4px 14px rgba(13, 71, 161, 0.4)',
          }}
        >
          OK
        </Button>
      </DialogContent>
    </Dialog>
  );
};

export default CardReaderModal;
