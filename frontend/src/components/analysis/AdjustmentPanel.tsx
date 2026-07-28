import React, { useState } from 'react';
import {
  Box, Grid, Typography, Paper, Divider, TextField, Button,
  MenuItem, Select, FormControl, InputLabel, InputAdornment,
  Alert, CircularProgress, Chip, FormHelperText,
} from '@mui/material';
import TuneIcon          from '@mui/icons-material/Tune';
import CheckCircleIcon   from '@mui/icons-material/CheckCircle';
import CurrencyRupeeIcon from '@mui/icons-material/CurrencyRupee';
import type { AdjustmentRequest, AdjustmentResponse, AdjustmentType } from '../../types';
import { formatCurrency, formatDateTime } from '../../utils/formatUtils';

// ── Adjustment type options ───────────────────────────────────
const ADJ_TYPES: { value: AdjustmentType; label: string; debit: boolean }[] = [
  { value: 'OVERCHARGE_CORRECTION',    label: 'Overcharge Correction',      debit: false },
  { value: 'FAILED_TRANSACTION_REFUND',label: 'Failed Transaction Refund',  debit: false },
  { value: 'CARD_REPLACEMENT_TRANSFER',label: 'Card Replacement Transfer',  debit: false },
  { value: 'CONCESSION_CREDIT',        label: 'Concession Credit',          debit: false },
  { value: 'GOODWILL_CREDIT',          label: 'Goodwill Credit',            debit: false },
  { value: 'OPERATIONAL_DEBIT',        label: 'Penalty / Operational Debit',debit: true  },
  { value: 'BALANCE_WRITE_OFF',        label: 'Balance Write-Off',          debit: true  },
  { value: 'OTHER',                    label: 'Other',                      debit: false },
];

interface Props {
  cardNumber: string;
  currentBalance: number;
  onAdjust: (req: AdjustmentRequest) => Promise<void>;
  isAdjusting: boolean;
  lastResult: AdjustmentResponse | null;
}

/**
 * Adjustment panel — allows TOM operators to apply manual balance corrections.
 *
 * Positive amounts (credits) and negative amounts (debits/penalties)
 * are both supported, controlled by the adjustment type selection.
 */
const AdjustmentPanel: React.FC<Props> = ({
  cardNumber,
  currentBalance,
  onAdjust,
  isAdjusting,
  lastResult,
}) => {
  const [adjType,       setAdjType]       = useState<AdjustmentType | ''>('');
  const [amountInput,   setAmountInput]   = useState('');
  const [reason,        setReason]        = useState('');
  const [penaltyCode,   setPenaltyCode]   = useState('');
  const [refTicket,     setRefTicket]     = useState('');
  const [formError,     setFormError]     = useState<string | null>(null);

  const selectedType = ADJ_TYPES.find((t) => t.value === adjType);
  const isDebit      = selectedType?.debit ?? false;

  // Signed amount: debit types use negative values
  const signedAmount = (() => {
    const raw = parseFloat(amountInput);
    if (isNaN(raw) || raw <= 0) return null;
    return isDebit ? -raw : raw;
  })();

  const projectedBalance = signedAmount !== null ? currentBalance + signedAmount : null;

  const validate = (): boolean => {
    if (!adjType) { setFormError('Please select an adjustment type.'); return false; }
    if (!amountInput || parseFloat(amountInput) <= 0) {
      setFormError('Enter a positive adjustment amount.'); return false;
    }
    if (parseFloat(amountInput) > 3000) {
      setFormError('Adjustment cannot exceed ₹3000.'); return false;
    }
    if (projectedBalance !== null && projectedBalance < 0) {
      setFormError('Adjustment would make balance negative.'); return false;
    }
    if (reason.trim().length < 10) {
      setFormError('Please provide a detailed reason (at least 10 characters).'); return false;
    }
    return true;
  };

  const handleSubmit = async () => {
    setFormError(null);
    if (!validate() || signedAmount === null) return;
    await onAdjust({
      adjustmentType:  adjType as AdjustmentType,
      amount:          signedAmount,
      reason:          reason.trim(),
      penaltyCode:     penaltyCode.trim() || undefined,
      referenceTicket: refTicket.trim()   || undefined,
    });
    // Reset form on success
    setAdjType('');
    setAmountInput('');
    setReason('');
    setPenaltyCode('');
    setRefTicket('');
  };

  return (
    <Paper
      variant="outlined"
      sx={{
        p: 2.5, borderRadius: 2,
        borderColor: isDebit ? 'warning.300' : 'primary.200',
      }}
    >
      <Box display="flex" alignItems="center" gap={1} mb={2}>
        <TuneIcon color="primary" />
        <Typography variant="subtitle1" fontWeight={700}>Balance Adjustment</Typography>
        <Box flex={1} />
        <Chip
          label={`Current: ${formatCurrency(currentBalance)}`}
          color="primary"
          variant="outlined"
          size="small"
        />
      </Box>

      <Divider sx={{ mb: 2 }} />

      {formError && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setFormError(null)}>
          {formError}
        </Alert>
      )}

      {/* Last result banner */}
      {lastResult && (
        <Alert severity="success" icon={<CheckCircleIcon />} sx={{ mb: 2 }}>
          Adjustment applied — New balance:{' '}
          <strong>{formatCurrency(lastResult.newBalance)}</strong>
          {' '}| Ref: {lastResult.adjustmentId.slice(0, 8)}…
          {' '}| {formatDateTime(lastResult.adjustmentTime)}
        </Alert>
      )}

      <Grid container spacing={2}>
        {/* Adjustment type */}
        <Grid item xs={12} sm={6}>
          <FormControl fullWidth required error={!adjType && !!formError}>
            <InputLabel>Adjustment Type</InputLabel>
            <Select
              value={adjType}
              label="Adjustment Type"
              onChange={(e) => { setAdjType(e.target.value as AdjustmentType); setFormError(null); }}
            >
              {ADJ_TYPES.map((t) => (
                <MenuItem key={t.value} value={t.value}>
                  <Box display="flex" alignItems="center" gap={1}>
                    <Chip
                      label={t.debit ? 'Debit' : 'Credit'}
                      color={t.debit ? 'error' : 'success'}
                      size="small"
                      sx={{ fontSize: '0.6rem', height: 18 }}
                    />
                    {t.label}
                  </Box>
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>

        {/* Amount */}
        <Grid item xs={12} sm={6}>
          <TextField
            label={`Amount (₹) — ${isDebit ? 'Debit / Penalty' : 'Credit'}`}
            value={amountInput}
            onChange={(e) => { setAmountInput(e.target.value.replace(/[^0-9.]/g, '')); setFormError(null); }}
            type="number"
            fullWidth
            required
            inputProps={{ min: 0.01, max: 3000, step: 0.01 }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <CurrencyRupeeIcon color="action" />
                </InputAdornment>
              ),
              sx: { color: isDebit ? 'error.main' : 'success.main' },
            }}
            helperText={
              projectedBalance !== null
                ? `New balance: ${formatCurrency(projectedBalance)}`
                : 'Max ₹3000 per adjustment'
            }
          />
        </Grid>

        {/* Reason */}
        <Grid item xs={12}>
          <TextField
            label="Reason"
            value={reason}
            onChange={(e) => { setReason(e.target.value); setFormError(null); }}
            multiline
            rows={2}
            fullWidth
            required
            placeholder="Describe why this adjustment is being made (min 10 characters)"
            inputProps={{ maxLength: 1000 }}
            helperText={`${reason.length}/1000 characters`}
          />
        </Grid>

        {/* Penalty code (optional) */}
        <Grid item xs={12} sm={6}>
          <TextField
            label="Penalty Code (optional)"
            value={penaltyCode}
            onChange={(e) => setPenaltyCode(e.target.value)}
            fullWidth
            placeholder="e.g. PEN-001"
            inputProps={{ maxLength: 50 }}
          />
        </Grid>

        {/* Reference ticket (optional) */}
        <Grid item xs={12} sm={6}>
          <TextField
            label="Reference Ticket (optional)"
            value={refTicket}
            onChange={(e) => setRefTicket(e.target.value)}
            fullWidth
            placeholder="e.g. TKT-2024-123"
            inputProps={{ maxLength: 50 }}
          />
        </Grid>

        {/* Submit */}
        <Grid item xs={12}>
          <Box display="flex" justifyContent="flex-end">
            <Button
              variant="contained"
              color={isDebit ? 'error' : 'primary'}
              size="large"
              onClick={handleSubmit}
              disabled={isAdjusting || !adjType || !amountInput || !reason}
              startIcon={isAdjusting ? <CircularProgress size={18} color="inherit" /> : <TuneIcon />}
              sx={{ px: 4 }}
            >
              {isAdjusting
                ? 'Applying…'
                : isDebit
                  ? `Apply Debit ${amountInput ? formatCurrency(parseFloat(amountInput) || 0) : ''}`
                  : `Apply Credit ${amountInput ? formatCurrency(parseFloat(amountInput) || 0) : ''}`
              }
            </Button>
          </Box>
        </Grid>
      </Grid>
    </Paper>
  );
};

export default AdjustmentPanel;
