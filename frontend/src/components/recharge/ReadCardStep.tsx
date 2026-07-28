import React, { useState } from 'react';
import {
  Box,
  TextField,
  Button,
  InputAdornment,
  CircularProgress,
  Typography,
  Alert,
  Card,
  CardContent,
  Grid,
  Chip,
  Divider,
} from '@mui/material';
import NfcIcon          from '@mui/icons-material/Nfc';
import SearchIcon       from '@mui/icons-material/Search';
import CreditCardIcon   from '@mui/icons-material/CreditCard';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import CheckCircleIcon  from '@mui/icons-material/CheckCircle';
import type { CardDetailResponse, CardStatus } from '../../types';
import { formatCurrency, formatDate } from '../../utils/formatUtils';
import { CMRL_COLORS } from '../../theme/theme';

// ── Status chip config ────────────────────────────────────────
const STATUS_COLOR: Record<CardStatus, 'success' | 'error' | 'warning' | 'default'> = {
  ACTIVE:   'success',
  INACTIVE: 'default',
  BLOCKED:  'error',
  EXPIRED:  'warning',
  LOST:     'error',
  DAMAGED:  'warning',
};

interface ReadCardStepProps {
  onCardFound: (card: CardDetailResponse) => void;
  onReadCard: () => void;
  isReading: boolean;
  isSearching: boolean;
  onSearchCard: (cardNumber: string) => void;
  foundCard: CardDetailResponse | null;
  searchError: string | null;
}

/**
 * Step 1 — Read/Search Card.
 *
 * Two entry modes:
 *  - "Read Card" button: simulates NFC tap, auto-fills the card number field
 *  - Manual search: operator types card number and clicks Search
 */
const ReadCardStep: React.FC<ReadCardStepProps> = ({
  onCardFound,
  onReadCard,
  isReading,
  isSearching,
  onSearchCard,
  foundCard,
  searchError,
}) => {
  const [cardInput, setCardInput] = useState('');

  const handleSearch = () => {
    if (cardInput.trim()) onSearchCard(cardInput.trim());
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleSearch();
  };

  return (
    <Box>
      <Typography variant="h6" fontWeight={600} gutterBottom>
        Step 1: Read / Search Card
      </Typography>
      <Typography variant="body2" color="text.secondary" mb={3}>
        Place the card on the reader or enter the card number manually.
      </Typography>

      {/* Input row */}
      <Box display="flex" gap={1.5} alignItems="flex-start" mb={2}>
        <TextField
          label="Card Number"
          value={cardInput}
          onChange={(e) => setCardInput(e.target.value)}
          onKeyDown={handleKeyDown}
          fullWidth
          placeholder="e.g. CMRL202401010001"
          disabled={isReading || isSearching}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <CreditCardIcon color={cardInput ? 'primary' : 'action'} />
              </InputAdornment>
            ),
            sx: { fontFamily: cardInput ? 'monospace' : 'inherit', letterSpacing: cardInput ? 1 : 0 },
          }}
          inputProps={{ 'aria-label': 'Card number' }}
        />

        {/* Search button */}
        <Button
          variant="outlined"
          onClick={handleSearch}
          disabled={!cardInput.trim() || isSearching || isReading}
          startIcon={isSearching ? <CircularProgress size={16} /> : <SearchIcon />}
          sx={{ minWidth: 110, height: 56, whiteSpace: 'nowrap' }}
        >
          {isSearching ? 'Searching…' : 'Search'}
        </Button>

        {/* Read Card button */}
        <Button
          variant="contained"
          color="secondary"
          onClick={onReadCard}
          disabled={isReading || isSearching}
          startIcon={isReading ? <CircularProgress size={16} color="inherit" /> : <NfcIcon />}
          sx={{ minWidth: 130, height: 56, whiteSpace: 'nowrap' }}
        >
          {isReading ? 'Reading…' : 'Read Card'}
        </Button>
      </Box>

      {/* Error */}
      {searchError && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => {}}>
          {searchError}
        </Alert>
      )}

      {/* Found Card display */}
      {foundCard && (
        <Box>
          <Alert
            severity={foundCard.cardStatus === 'ACTIVE' ? 'success' : 'warning'}
            icon={<CheckCircleIcon />}
            sx={{ mb: 2 }}
          >
            Card found — {foundCard.cardStatus === 'ACTIVE'
              ? 'Ready for recharge'
              : `Card status is ${foundCard.cardStatus} — recharge not available`}
          </Alert>

          {/* Visual card */}
          <Box
            sx={{
              background: foundCard.cardStatus === 'ACTIVE'
                ? `linear-gradient(135deg, ${CMRL_COLORS.metroBlue} 0%, #1976D2 100%)`
                : 'linear-gradient(135deg, #757575 0%, #9E9E9E 100%)',
              borderRadius: 3,
              p: 3,
              mb: 3,
              color: 'white',
              position: 'relative',
              overflow: 'hidden',
              maxWidth: 440,
              '&::after': {
                content: '""',
                position: 'absolute',
                top: -40, right: -40,
                width: 160, height: 160,
                borderRadius: '50%',
                bgcolor: 'rgba(255,255,255,0.08)',
              },
            }}
          >
            <Typography variant="caption" sx={{ opacity: 0.7, letterSpacing: 2 }}>
              CHENNAI METRO RAIL LIMITED
            </Typography>
            <Typography variant="h5" fontFamily="monospace" fontWeight={700} mt={2} letterSpacing={2}>
              {foundCard.cardNumber.replace(/(.{4})/g, '$1 ').trim()}
            </Typography>
            <Box display="flex" justifyContent="space-between" alignItems="flex-end" mt={2}>
              <Box>
                <Typography variant="caption" sx={{ opacity: 0.7 }}>HOLDER</Typography>
                <Typography variant="body2" fontWeight={600}>{foundCard.holderName}</Typography>
              </Box>
              <Box textAlign="right">
                <Typography variant="caption" sx={{ opacity: 0.7 }}>VALID THRU</Typography>
                <Typography variant="body2" fontWeight={600}>
                  {formatDate(foundCard.expiryDate)}
                </Typography>
              </Box>
            </Box>
          </Box>

          {/* Card detail table */}
          <Card variant="outlined">
            <CardContent>
              <Grid container spacing={2}>
                {[
                  ['Card Number',   foundCard.cardNumber],
                  ['Holder Name',   foundCard.holderName],
                  ['Card Type',     foundCard.cardType],
                  ['Status',        <Chip key="s" label={foundCard.cardStatus}
                                          color={STATUS_COLOR[foundCard.cardStatus]}
                                          size="small" />],
                  ['Current Balance', formatCurrency(foundCard.balance)],
                  ['Mobile',        foundCard.mobileNumber ?? '—'],
                  ['Issue Date',    formatDate(foundCard.issueDate)],
                  ['Expiry Date',   formatDate(foundCard.expiryDate)],
                ].map(([label, val]) => (
                  <Grid item xs={6} sm={4} key={String(label)}>
                    <Typography variant="caption" color="text.secondary" display="block">
                      {label}
                    </Typography>
                    <Typography variant="body2" fontWeight={500}>{val}</Typography>
                  </Grid>
                ))}
              </Grid>
            </CardContent>
          </Card>

          <Divider sx={{ my: 3 }} />

          {/* Proceed button — only if ACTIVE */}
          <Box display="flex" justifyContent="flex-end">
            <Button
              variant="contained"
              size="large"
              endIcon={<ArrowForwardIcon />}
              disabled={foundCard.cardStatus !== 'ACTIVE'}
              onClick={() => onCardFound(foundCard)}
              sx={{ px: 4 }}
            >
              Proceed to Recharge
            </Button>
          </Box>
        </Box>
      )}
    </Box>
  );
};

export default ReadCardStep;
