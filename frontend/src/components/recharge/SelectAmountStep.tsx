import React, { useState } from 'react';
import {
  Box,
  Typography,
  Button,
  TextField,
  InputAdornment,
  Grid,
  Card,
  CardContent,
  Divider,
  Alert,
  Chip,
} from '@mui/material';
import CurrencyRupeeIcon from '@mui/icons-material/CurrencyRupee';
import ArrowForwardIcon  from '@mui/icons-material/ArrowForward';
import ArrowBackIcon     from '@mui/icons-material/ArrowBack';
import type { CardDetailResponse } from '../../types';
import { formatCurrency }          from '../../utils/formatUtils';

// ── Quick amount presets ──────────────────────────────────────
const QUICK_AMOUNTS = [10, 50, 100, 200, 500, 1000];
const MIN_AMOUNT    = 10;
const MAX_AMOUNT    = 3000;
const MAX_BALANCE   = 10000;

interface SelectAmountStepProps {
  card: CardDetailResponse;
  selectedAmount: number | null;
  onAmountSelected: (amount: number) => void;
  onBack: () => void;
}

/**
 * Step 2 — Select Recharge Amount.
 *
 * Shows:
 * - Card summary with current balance
 * - Quick-select preset buttons (₹10 – ₹1000)
 * - Custom amount text field
 * - Balance preview after recharge
 * - Validation (min ₹10, max ₹3000, balance ceiling ₹10,000)
 */
const SelectAmountStep: React.FC<SelectAmountStepProps> = ({
  card,
  selectedAmount,
  onAmountSelected,
  onBack,
}) => {
  const [customInput, setCustomInput] = useState<string>(
    selectedAmount && !QUICK_AMOUNTS.includes(selectedAmount)
      ? String(selectedAmount)
      : '',
  );
  const [activeQuick, setActiveQuick] = useState<number | null>(
    selectedAmount && QUICK_AMOUNTS.includes(selectedAmount) ? selectedAmount : null,
  );
  const [inputError, setInputError] = useState<string | null>(null);

  // Derive effective amount from either quick or custom input
  const effectiveAmount: number | null = (() => {
    if (activeQuick !== null) return activeQuick;
    const parsed = parseFloat(customInput);
    return isNaN(parsed) ? null : parsed;
  })();

  const projectedBalance =
    effectiveAmount !== null ? card.balance + effectiveAmount : null;

  const validateAndProceed = () => {
    if (effectiveAmount === null) {
      setInputError('Please select or enter a recharge amount.');
      return;
    }
    if (effectiveAmount < MIN_AMOUNT) {
      setInputError(`Minimum recharge amount is ${formatCurrency(MIN_AMOUNT)}.`);
      return;
    }
    if (effectiveAmount > MAX_AMOUNT) {
      setInputError(`Maximum recharge amount is ${formatCurrency(MAX_AMOUNT)}.`);
      return;
    }
    if (projectedBalance !== null && projectedBalance > MAX_BALANCE) {
      setInputError(
        `This recharge would exceed the card balance limit of ${formatCurrency(MAX_BALANCE)}.`,
      );
      return;
    }
    setInputError(null);
    onAmountSelected(effectiveAmount);
  };

  const handleQuickSelect = (amount: number) => {
    setActiveQuick(amount);
    setCustomInput('');
    setInputError(null);
  };

  const handleCustomChange = (value: string) => {
    setCustomInput(value);
    setActiveQuick(null);
    setInputError(null);
  };

  return (
    <Box>
      <Typography variant="h6" fontWeight={600} gutterBottom>
        Step 2: Select Recharge Amount
      </Typography>

      {/* Card summary bar */}
      <Card
        sx={{
          mb: 3,
          background: 'linear-gradient(135deg, #1565C0 0%, #1976D2 100%)',
          color: 'white',
          borderRadius: 2,
        }}
        elevation={2}
      >
        <CardContent sx={{ py: 2, '&:last-child': { pb: 2 } }}>
          <Box display="flex" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={1}>
            <Box>
              <Typography variant="caption" sx={{ opacity: 0.75 }}>
                {card.cardNumber}
              </Typography>
              <Typography variant="subtitle1" fontWeight={700}>
                {card.holderName}
              </Typography>
            </Box>
            <Box textAlign="right">
              <Typography variant="caption" sx={{ opacity: 0.75 }}>
                Current Balance
              </Typography>
              <Typography variant="h5" fontWeight={700}>
                {formatCurrency(card.balance)}
              </Typography>
            </Box>
          </Box>
        </CardContent>
      </Card>

      {/* Quick amount buttons */}
      <Typography variant="subtitle2" fontWeight={600} mb={1.5}>
        Quick Recharge
      </Typography>
      <Grid container spacing={1.5} mb={3}>
        {QUICK_AMOUNTS.map((amt) => (
          <Grid item xs={4} sm={2} key={amt}>
            <Button
              fullWidth
              variant={activeQuick === amt ? 'contained' : 'outlined'}
              color="primary"
              onClick={() => handleQuickSelect(amt)}
              sx={{
                py: 1.5,
                fontWeight: 700,
                fontSize: '1rem',
                borderRadius: 2,
                borderWidth: activeQuick === amt ? 0 : 1.5,
              }}
              aria-pressed={activeQuick === amt}
              aria-label={`Recharge ₹${amt}`}
            >
              ₹{amt}
            </Button>
          </Grid>
        ))}
      </Grid>

      <Divider sx={{ mb: 3 }}>
        <Typography variant="caption" color="text.secondary">
          OR ENTER CUSTOM AMOUNT
        </Typography>
      </Divider>

      {/* Custom amount input */}
      <TextField
        label="Custom Amount (₹)"
        value={customInput}
        onChange={(e) => handleCustomChange(e.target.value.replace(/[^0-9.]/g, ''))}
        type="number"
        fullWidth
        error={!!inputError}
        helperText={inputError ?? `Min: ${formatCurrency(MIN_AMOUNT)}  |  Max: ${formatCurrency(MAX_AMOUNT)}`}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <CurrencyRupeeIcon color="action" />
            </InputAdornment>
          ),
        }}
        inputProps={{ min: MIN_AMOUNT, max: MAX_AMOUNT, 'aria-label': 'Custom recharge amount' }}
        sx={{ mb: 3 }}
      />

      {/* Balance preview */}
      {effectiveAmount !== null && effectiveAmount >= MIN_AMOUNT && (
        <Card
          variant="outlined"
          sx={{
            mb: 3,
            bgcolor: 'success.50',
            borderColor: 'success.200',
            borderRadius: 2,
          }}
        >
          <CardContent sx={{ py: 1.5, '&:last-child': { pb: 1.5 } }}>
            <Box display="flex" justifyContent="space-between" alignItems="center">
              <Typography variant="body2" color="text.secondary">
                Balance after recharge
              </Typography>
              <Box display="flex" gap={1} alignItems="center">
                <Typography variant="body2" color="text.secondary" sx={{ textDecoration: 'line-through' }}>
                  {formatCurrency(card.balance)}
                </Typography>
                <Typography variant="h6" fontWeight={700} color="success.main">
                  {formatCurrency(projectedBalance ?? 0)}
                </Typography>
                <Chip
                  label={`+${formatCurrency(effectiveAmount)}`}
                  color="success"
                  size="small"
                />
              </Box>
            </Box>
          </CardContent>
        </Card>
      )}

      {/* Navigation */}
      <Box display="flex" justifyContent="space-between" mt={1}>
        <Button variant="outlined" startIcon={<ArrowBackIcon />} onClick={onBack}>
          Back
        </Button>
        <Button
          variant="contained"
          size="large"
          endIcon={<ArrowForwardIcon />}
          onClick={validateAndProceed}
          disabled={effectiveAmount === null}
          sx={{ px: 4 }}
        >
          Proceed to Payment
        </Button>
      </Box>
    </Box>
  );
};

export default SelectAmountStep;
