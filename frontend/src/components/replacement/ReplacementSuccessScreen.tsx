import React from 'react';
import {
  Box, Typography, Paper, Button, Grid, Divider, Chip, Alert,
} from '@mui/material';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import PrintIcon              from '@mui/icons-material/Print';
import SwapHorizIcon          from '@mui/icons-material/SwapHoriz';
import HomeIcon               from '@mui/icons-material/Home';
import BlockIcon              from '@mui/icons-material/Block';
import { useNavigate }        from 'react-router-dom';
import type { CardReplacementResponse, ReplacementReason } from '../../types';
import { formatCurrency, formatDate, formatDateTime } from '../../utils/formatUtils';
import { useAuth }     from '../../context/AuthContext';
import { ROUTES }      from '../../router/routes';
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

interface Props {
  response:         CardReplacementResponse;
  onReplaceAnother: () => void;
}

// ── Printable receipt ─────────────────────────────────────────
const PrintableReceipt: React.FC<{ r: CardReplacementResponse }> = ({ r }) => (
  <Box
    id="replacement-printable-receipt"
    sx={{
      fontFamily: 'monospace', fontSize: '12px', width: 300,
      mx: 'auto', p: 2, border: '1px dashed #ccc', borderRadius: 1, bgcolor: 'white',
    }}
  >
    <Box textAlign="center" mb={1}>
      <Typography variant="subtitle2" fontWeight={700} fontFamily="monospace">
        CHENNAI METRO RAIL LIMITED
      </Typography>
      <Typography variant="caption" display="block" fontFamily="monospace">
        Card Replacement Receipt
      </Typography>
      <Divider sx={{ my: 0.5, borderStyle: 'dashed' }} />
    </Box>

    {[
      ['Receipt No',          r.receiptNumber],
      ['Old Card No',         r.oldCard.cardNumber],
      ['Old Card Status',     r.oldCard.cardStatus],
      ['New Card No',         r.newCard.cardNumber],
      ['Holder Name',         r.holderName],
      ['Card Type',           r.newCard.cardType],
      ['Replacement Fee',     formatCurrency(r.replacementFee)],
      ['New Card Balance',    formatCurrency(r.newCard.balance)],
      ['Forfeited Balance',   formatCurrency(r.forfeitedBalance)],
      ['New Expiry',          formatDate(r.newCard.expiryDate)],
      ['Reason',              REASON_LABEL[r.reason]],
      ['Txn Ref',             r.referenceNumber],
      ['Date & Time',         formatDateTime(r.transactionTime)],
      ['Station',             r.stationName],
      ['Operator',            r.operatorName],
    ].map(([label, value]) => (
      <Box key={String(label)} display="flex" justifyContent="space-between" mb={0.25}>
        <Typography variant="caption" fontFamily="monospace" sx={{ opacity: 0.7 }}>
          {label}:
        </Typography>
        <Typography variant="caption" fontFamily="monospace" fontWeight={600}>
          {String(value)}
        </Typography>
      </Box>
    ))}

    <Divider sx={{ my: 1, borderStyle: 'dashed' }} />
    <Box textAlign="center">
      <Typography variant="caption" display="block" fontFamily="monospace">
        Thank you for travelling with CMRL
      </Typography>
      <Typography variant="caption" display="block" fontFamily="monospace" sx={{ opacity: 0.6 }}>
        * Computer generated receipt *
      </Typography>
    </Box>
  </Box>
);

// ── Main ──────────────────────────────────────────────────────
const ReplacementSuccessScreen: React.FC<Props> = ({ response: r, onReplaceAnother }) => {
  const navigate     = useNavigate();
  const { operator } = useAuth();

  const handlePrint = () => {
    const el = document.getElementById('replacement-printable-receipt');
    if (!el) return;
    const w = window.open('', '_blank', 'width=400,height=680');
    if (!w) return;
    w.document.write(`<html><head><title>CMRL Replacement – ${r.receiptNumber}</title>
      <style>body{font-family:monospace;font-size:12px;margin:4mm;}</style>
      </head><body>${el.innerHTML}</body></html>`);
    w.document.close();
    w.focus();
    w.print();
    w.close();
  };

  return (
    <Box>
      {/* Success banner */}
      <Paper
        elevation={0}
        sx={{
          background: 'linear-gradient(135deg, #1B5E20 0%, #2E7D32 100%)',
          borderRadius: 3, p: 4, mb: 3, color: 'white', textAlign: 'center',
        }}
      >
        <CheckCircleOutlineIcon sx={{ fontSize: 72, mb: 1, opacity: 0.9 }} />
        <Typography variant="h4" fontWeight={700} gutterBottom>
          Card Replaced Successfully!
        </Typography>
        <Typography variant="body1" sx={{ opacity: 0.85 }}>
          New card issued with {formatCurrency(r.newCard.balance)} initial balance
        </Typography>
      </Paper>

      <Grid container spacing={3}>
        {/* Left — Summary */}
        <Grid item xs={12} md={7}>
          <Paper variant="outlined" sx={{ p: 3, borderRadius: 2 }}>
            <Typography variant="h6" fontWeight={700} gutterBottom>
              Replacement Summary
            </Typography>
            <Divider sx={{ mb: 2 }} />

            {/* Old → New visual */}
            <Grid container spacing={1.5} mb={2.5} alignItems="center">
              <Grid item xs={5}>
                <Paper
                  elevation={0}
                  sx={{ p: 1.5, bgcolor: 'grey.100', borderRadius: 2, textAlign: 'center' }}
                >
                  <BlockIcon color="error" sx={{ fontSize: 20 }} />
                  <Typography variant="overline" color="text.secondary" display="block">
                    Old Card
                  </Typography>
                  <Typography variant="body2" fontFamily="monospace" fontWeight={700} fontSize="0.7rem">
                    {r.oldCard.cardNumber}
                  </Typography>
                  <Chip label="BLOCKED" color="error" size="small" sx={{ mt: 0.5 }} />
                  <Typography variant="caption" color="error.main" display="block" mt={0.5}>
                    {formatCurrency(r.forfeitedBalance)} forfeited
                  </Typography>
                </Paper>
              </Grid>

              <Grid item xs={2} sx={{ textAlign: 'center' }}>
                <SwapHorizIcon color="success" sx={{ fontSize: 32 }} />
              </Grid>

              <Grid item xs={5}>
                <Paper
                  elevation={0}
                  sx={{
                    p: 1.5, borderRadius: 2, textAlign: 'center',
                    background: `linear-gradient(135deg, ${CMRL_COLORS.metroBlue}18 0%, ${CMRL_COLORS.metroBlue}08 100%)`,
                    border: `1px solid ${CMRL_COLORS.metroBlue}40`,
                  }}
                >
                  <Typography variant="overline" color="primary" display="block">New Card</Typography>
                  <Typography variant="body2" fontFamily="monospace" fontWeight={700} fontSize="0.7rem">
                    {r.newCard.cardNumber}
                  </Typography>
                  <Chip label="ACTIVE" color="success" size="small" sx={{ mt: 0.5 }} />
                  <Typography variant="caption" color="success.dark" display="block" mt={0.5}>
                    {formatCurrency(r.newCard.balance)} initial bal.
                  </Typography>
                </Paper>
              </Grid>
            </Grid>

            {/* Fee highlight */}
            <Box
              sx={{
                p: 2, mb: 2, borderRadius: 2,
                bgcolor: 'warning.50',
                border: '1px solid', borderColor: 'warning.200',
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              }}
            >
              <Box>
                <Typography variant="caption" color="text.secondary">Replacement Fee Collected</Typography>
                <Typography variant="h6" fontWeight={700} color="warning.dark">
                  {formatCurrency(r.replacementFee)}
                </Typography>
              </Box>
              <Chip label="CASH" color="warning" size="small" />
            </Box>

            {/* Details grid */}
            <Grid container spacing={1.5}>
              {[
                ['Holder Name',          r.holderName],
                ['Mobile',               r.mobileNumber ?? '—'],
                ['Card Type',            r.newCard.cardType],
                ['Replacement Reason',   REASON_LABEL[r.reason]],
                ['Forfeited Balance',    formatCurrency(r.forfeitedBalance)],
                ['New Card Balance',     formatCurrency(r.newCard.balance)],
                ['New Expiry',           formatDate(r.newCard.expiryDate)],
                ['Receipt No',           r.receiptNumber],
                ['Transaction Ref',      r.referenceNumber],
                ['Date & Time',          formatDateTime(r.transactionTime)],
                ['Station',              r.stationName],
                ['Operator',             r.operatorName],
                ['Remarks',              r.remarks ?? '—'],
              ].map(([label, val]) => (
                <Grid item xs={6} key={String(label)}>
                  <Typography variant="caption" color="text.secondary" display="block">
                    {label}
                  </Typography>
                  <Typography variant="body2" fontWeight={500}>{val}</Typography>
                </Grid>
              ))}
            </Grid>
          </Paper>
        </Grid>

        {/* Right — Receipt preview */}
        <Grid item xs={12} md={5}>
          <Paper variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
            <Typography variant="subtitle2" fontWeight={700} mb={2}>
              Receipt Preview
            </Typography>
            <PrintableReceipt r={r} />
          </Paper>
        </Grid>
      </Grid>

      <Alert severity="info" sx={{ mt: 3 }}>
        Hand the <strong>new card ({r.newCard.cardNumber})</strong> to the customer.
        The new card is active with <strong>{formatCurrency(r.newCard.balance)}</strong> balance.
        The old card remains blocked for records.
      </Alert>

      <Box display="flex" gap={2} mt={3} flexWrap="wrap">
        <Button
          variant="contained"
          color="secondary"
          startIcon={<PrintIcon />}
          onClick={handlePrint}
          size="large"
        >
          Print Receipt
        </Button>
        <Button
          variant="outlined"
          startIcon={<SwapHorizIcon />}
          onClick={onReplaceAnother}
          size="large"
        >
          Replace Another Card
        </Button>
        <Button
          variant="text"
          startIcon={<HomeIcon />}
          onClick={() => navigate(ROUTES.DASHBOARD)}
          size="large"
        >
          Back to Dashboard
        </Button>
      </Box>
    </Box>
  );
};

export default ReplacementSuccessScreen;
