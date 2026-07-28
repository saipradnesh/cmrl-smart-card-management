import React from 'react';
import {
  Box,
  TextField,
  Button,
  InputAdornment,
  CircularProgress,
  Tooltip,
  Typography,
} from '@mui/material';
import CreditCardIcon from '@mui/icons-material/CreditCard';
import NfcIcon        from '@mui/icons-material/Nfc';

interface CardReferenceFieldProps {
  value: string;
  onChange: (value: string) => void;
  onReadCard: () => void;
  isReading: boolean;
  error?: string;
  disabled?: boolean;
}

/**
 * Card Reference Number field with "Read Card" button.
 * Simulates a physical NFC/RFID card reader at the TOM terminal.
 */
const CardReferenceField: React.FC<CardReferenceFieldProps> = ({
  value,
  onChange,
  onReadCard,
  isReading,
  error,
  disabled,
}) => (
  <Box>
    <Typography variant="caption" color="text.secondary" display="block" mb={0.5}>
      Place the blank smart card on the card reader, then click "Read Card"
    </Typography>
    <Box display="flex" gap={1.5} alignItems="flex-start">
      <TextField
        label="Card Reference Number"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        fullWidth
        required
        error={!!error}
        helperText={error ?? 'Auto-filled when you click Read Card'}
        disabled={disabled || isReading}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <CreditCardIcon color={value ? 'primary' : 'action'} />
            </InputAdornment>
          ),
          readOnly: true,
          sx: {
            fontFamily: 'monospace',
            letterSpacing: value ? 1 : 0,
            bgcolor: value ? 'success.50' : undefined,
          },
        }}
        inputProps={{ 'aria-label': 'Card reference number' }}
      />
      <Tooltip title="Simulate placing a blank card on the NFC reader">
        <span>
          <Button
            variant="contained"
            color="secondary"
            onClick={onReadCard}
            disabled={isReading || disabled}
            startIcon={
              isReading
                ? <CircularProgress size={16} color="inherit" />
                : <NfcIcon />
            }
            sx={{ minWidth: 130, height: 56, whiteSpace: 'nowrap' }}
          >
            {isReading ? 'Reading…' : 'Read Card'}
          </Button>
        </span>
      </Tooltip>
    </Box>
  </Box>
);

export default CardReferenceField;
