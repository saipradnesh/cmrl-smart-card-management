import React from 'react';
import {
  Box, Grid, Typography, Paper, Divider, Chip, Button,
  Alert, CircularProgress,
} from '@mui/material';
import ArrowBackIcon     from '@mui/icons-material/ArrowBack';
import SwapHorizIcon     from '@mui/icons-material/SwapHoriz';
import CreditCardIcon    from '@mui/icons-material/CreditCard';
import CurrencyRupeeIcon from '@mui/icons-material/CurrencyRupee';
import BlockIcon         from '@mui/icons-material/Block';
import FiberNewIcon      from '@mui/icons-material/FiberNew';
import type { CardDetailResponse, ReplacementReason } from '../../types';
import { formatCurrency, formatDate } from '../../utils/formatUtils';
import { CMRL_COLORS } from '../../theme/theme';

const REASON_LABEL: Record<ReplacementReason, string> = {
  DAMAGED:                 'Card Damaged',
  LOST:                    'Card Lost',
  STOLEN:                  'Card Stolen',
  CHIP_MALFUNCTION:        'Chip Malfunction',
  MAGNETIC_STRIPE_FAILURE: 'Magnetic Stripe Failure',
  CARD_EXPIRED:            'Card Expired',
  OTHER:                   'Other',
};

const REPLACEMENT_FEE     = 100;
const INITIAL_NEW_BALANCE = 100;

interface Props {
  oldCard:       CardDetailResponse;
  newCardNumber: string;
  reason:        ReplacementReason;
  remarks:       string;
  onBack:        () => void;
  onConfirm:     () => void;
  isSubmitting:  boolean;
}

// ── Mini card visual ──────────────────────────────────────────
const MiniCard: React.FC<{
  label:      string;
  cardNumber: string;
  holderName: string;
  tagLine:    string;
  color:      string;
  icon:       React.ReactNode;
}> = ({ label, cardNumber, holderName, tagLine, color, icon }) => (
  <Box>
    <Typography variant="caption" color="text.secondary" display="block" mb={1}>
      {label}
    </Typography>
    <Box
      sx={{
        background: `linear-gradient(135deg, ${color} 0%, ${color}BB 100%)`,
        borderRadius: 2, p: 2, color: 'white',
        position: 'relative', overflow: 'hidden',
        '&::after': {
          content: '""', position: 'absolute',
          top: -20, right: -20, width: 80, height: 80,
          borderRadius: '50%', bgcolor: 'rgba(255,255,255,0.08)',
        },
      }}
    >
      <Box display="flex" alignItems="center" gap={1} mb={0.5}>
        {icon}
        <Typography variant="caption" sx={{ opacity: 0.85, letterSpacing: 1 }}>
          CHENNAI METRO RAIL LIMITED
        </Typography>
      </Box>
      <Typography variant="body1" fontFamily="monospace" fontWeight={700} letterSpacing={1}>
        {cardNumber.replace(/(.{4})/g, '$1 ').trim()}
      </Typography>
      <Box display="flex" justifyContent="space-between" mt={1.5}>
        <Box>
          <Typography variant="caption" sx={{ opacity: 0.7 }}>HOLDER</Typography>
          <Typography variant="caption" display="block" fontWeight={600}>{holderName}</Typography>
        </Box>
        <Box textAlign="right">
          <Typography variant="caption" sx={{ opacity: 0.7 }}>NOTE</Typography>
          <Typography variant="caption" display="block" fontWeight={600}>{tagLine}</Typography>
        </Box>
      </Box>
    </Box>
  </Box>
);

const ConfirmReplacementScreen: React.FC<Props> = ({
  oldCard, newCardNumber, reason, remarks, onBack, onConfirm, isSubmitting,
}) => (
  <Box>
    {/* Header */}
    <Box
      sx={{
        background: 'linear-gradient(135deg, #E65100 0%, #F57C00 100%)',
        borderRadius: 2, p: 2.5, mb: 3, color: 'white',
        display: 'flex', alignItems: 'center', gap: 2,
      }}
    >
      <SwapHorizIcon sx={{ fontSize: 36 }} />
      <Box>
        <Typography variant="h6" fontWeight={700}>Confirm Card Replacement</Typography>
        <Typography variant="body2" sx={{ opacity: 0.85 }}>
          Review all details carefully before confirming
        </Typography>
      </Box>
    </Box>

    <Paper variant="outlined" sx={{ p: 3, borderRadius: 2, mb: 3 }}>
      <Typography variant="subtitle2" fontWeight={700} mb={2.5}>
        Card Replacement Summary
      </Typography>

      {/* Old card → New card side by side */}
      <Grid container spacing={2} alignItems="stretch" mb={3}>
        <Grid item xs={12} sm={5}>
          <MiniCard
            label="OLD CARD — will remain BLOCKED"
            cardNumber={oldCard.cardNumber}
            holderName={oldCard.holderName}
            tagLine="Balance forfeited"
            color="#616161"
            icon={<BlockIcon fontSize="small" />}
          />
        </Grid>

        <Grid item xs={12} sm={2}>
          <Box
            display="flex"
            flexDirection="column"
            alignItems="center"
            justifyContent="center"
            height="100%"
            gap={0.5}
          >
            <SwapHorizIcon sx={{ fontSize: 32, color: 'warning.main' }} />
            <Typography variant="caption" color="text.secondary" textAlign="center">
              Replace with
            </Typography>
          </Box>
        </Grid>

        <Grid item xs={12} sm={5}>
          <MiniCard
            label="NEW CARD — will be ACTIVE"
            cardNumber={newCardNumber}
            holderName={oldCard.holderName}
            tagLine={`₹${INITIAL_NEW_BALANCE} initial bal.`}
            color={CMRL_COLORS.metroBlue}
            icon={<FiberNewIcon fontSize="small" />}
          />
        </Grid>
      </Grid>

      <Divider sx={{ mb: 2.5 }} />

      {/* Details grid */}
      <Grid container spacing={2}>
        <Grid item xs={12} sm={6}>
          <Typography variant="caption" color="text.secondary" display="block">Holder Name</Typography>
          <Typography variant="body2" fontWeight={500}>{oldCard.holderName}</Typography>
        </Grid>
        <Grid item xs={12} sm={6}>
          <Typography variant="caption" color="text.secondary" display="block">Mobile Number</Typography>
          <Typography variant="body2" fontWeight={500}>{oldCard.mobileNumber ?? '—'}</Typography>
        </Grid>
        <Grid item xs={12} sm={6}>
          <Typography variant="caption" color="text.secondary" display="block">Card Type</Typography>
          <Typography variant="body2" fontWeight={500}>{oldCard.cardType}</Typography>
        </Grid>
        <Grid item xs={12} sm={6}>
          <Typography variant="caption" color="text.secondary" display="block">Replacement Reason</Typography>
          <Typography variant="body2" fontWeight={500}>{REASON_LABEL[reason]}</Typography>
        </Grid>
        <Grid item xs={12} sm={6}>
          <Typography variant="caption" color="text.secondary" display="block">
            Old Card Balance (Forfeited)
          </Typography>
          <Typography variant="body2" fontWeight={600} color="error.main">
            {formatCurrency(oldCard.balance)} — FORFEITED
          </Typography>
        </Grid>
        <Grid item xs={12} sm={6}>
          <Typography variant="caption" color="text.secondary" display="block">Remarks</Typography>
          <Typography variant="body2" fontWeight={500}>{remarks || '—'}</Typography>
        </Grid>
      </Grid>
    </Paper>

    {/* Fee & initial balance panel */}
    <Paper
      sx={{
        p: 2.5, mb: 3, borderRadius: 2,
        bgcolor: 'warning.50',
        border: '1px solid', borderColor: 'warning.200',
      }}
    >
      <Typography variant="subtitle2" fontWeight={700} mb={1.5} display="flex" alignItems="center" gap={1}>
        <CurrencyRupeeIcon fontSize="small" color="warning" />
        Payment & Balance Details
      </Typography>
      <Grid container spacing={2}>
        {[
          ['Replacement Fee to Collect', formatCurrency(REPLACEMENT_FEE)],
          ['Initial Balance on New Card', formatCurrency(INITIAL_NEW_BALANCE)],
          ['Old Card Balance (Forfeited)', formatCurrency(oldCard.balance)],
        ].map(([label, value]) => (
          <Grid item xs={12} sm={4} key={String(label)}>
            <Typography variant="caption" color="text.secondary" display="block">{label}</Typography>
            <Typography variant="body1" fontWeight={700}>{value}</Typography>
          </Grid>
        ))}
      </Grid>
      <Typography variant="caption" color="text.secondary" display="block" mt={1}>
        * Collect ₹100 cash from the customer before confirming replacement.
      </Typography>
    </Paper>

    {/* Warning */}
    <Alert severity="warning" sx={{ mb: 3 }}>
      <strong>This action cannot be undone.</strong> The old card{' '}
      <strong>{oldCard.cardNumber}</strong> will remain BLOCKED permanently.
      Its balance of <strong>{formatCurrency(oldCard.balance)}</strong> is{' '}
      <strong>forfeited</strong> and will NOT be transferred.
      The new card <strong>{newCardNumber}</strong> will start with ₹100.
    </Alert>

    {/* Actions */}
    <Box display="flex" justifyContent="space-between">
      <Button
        variant="outlined"
        startIcon={<ArrowBackIcon />}
        onClick={onBack}
        disabled={isSubmitting}
      >
        Go Back
      </Button>
      <Button
        variant="contained"
        color="warning"
        size="large"
        startIcon={
          isSubmitting
            ? <CircularProgress size={18} color="inherit" />
            : <SwapHorizIcon />
        }
        onClick={onConfirm}
        disabled={isSubmitting}
        sx={{ px: 5, fontWeight: 700 }}
      >
        {isSubmitting ? 'Processing…' : 'Confirm & Replace Card'}
      </Button>
    </Box>
  </Box>
);

export default ConfirmReplacementScreen;
