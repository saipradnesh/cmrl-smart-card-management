import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Button,
  Grid,
  Card,
  CardContent,
  TextField,
  InputAdornment,
  Divider,
  Paper,
  CircularProgress,
  Alert,
  ToggleButtonGroup,
  ToggleButton,
  Chip,
} from '@mui/material';
import CurrencyRupeeIcon from '@mui/icons-material/CurrencyRupee';
import ArrowBackIcon     from '@mui/icons-material/ArrowBack';
import LockIcon          from '@mui/icons-material/Lock';
import PaymentIcon       from '@mui/icons-material/Payment';
import PhoneAndroidIcon  from '@mui/icons-material/PhoneAndroid';
import AccountBalanceIcon from '@mui/icons-material/AccountBalance';
import type { CardDetailResponse, PaymentMode } from '../../types';
import { formatCurrency } from '../../utils/formatUtils';
import { CMRL_COLORS }   from '../../theme/theme';

// ── Payment mode groups ───────────────────────────────────────
interface ModeOption {
  value: PaymentMode;
  label: string;
  icon: React.ReactNode;
  group: 'cash' | 'upi' | 'card' | 'netbanking';
}

const MODE_OPTIONS: ModeOption[] = [
  { value: 'CASH',          label: 'Cash',        icon: <CurrencyRupeeIcon />, group: 'cash' },
  { value: 'UPI',           label: 'UPI',         icon: <PhoneAndroidIcon />,  group: 'upi'  },
  { value: 'GOOGLE_PAY',    label: 'Google Pay',  icon: <PhoneAndroidIcon />,  group: 'upi'  },
  { value: 'PHONEPE',       label: 'PhonePe',     icon: <PhoneAndroidIcon />,  group: 'upi'  },
  { value: 'PAYTM',         label: 'Paytm',       icon: <PhoneAndroidIcon />,  group: 'upi'  },
  { value: 'DEBIT_CARD',    label: 'Debit Card',  icon: <PaymentIcon />,       group: 'card' },
  { value: 'CREDIT_CARD',   label: 'Credit Card', icon: <PaymentIcon />,       group: 'card' },
  { value: 'NET_BANKING',   label: 'Net Banking', icon: <AccountBalanceIcon />, group: 'netbanking' },
];

const GROUP_LABELS: Record<string, string> = {
  cash:       'Cash',
  upi:        'UPI / Wallets',
  card:       'Debit / Credit Card',
  netbanking: 'Net Banking',
};

interface PaymentStepProps {
  card: CardDetailResponse;
  amount: number;
  onConfirmPayment: (
    mode: PaymentMode,
    tenderedAmount: number | null,
    gatewayRef: string | null,
  ) => void;
  onBack: () => void;
  isProcessing: boolean;
}

/**
 * Step 3 — Payment & Confirmation.
 *
 * Features:
 * - Payment mode selector (grouped: Cash, UPI, Card, Net Banking)
 * - Cash: tendered amount + auto-calculated change preview
 * - Digital: optional gateway reference field
 * - Summary panel before confirming
 * - Confirm Recharge button
 */
const PaymentStep: React.FC<PaymentStepProps> = ({
  card,
  amount,
  onConfirmPayment,
  onBack,
  isProcessing,
}) => {
  const [mode,         setMode]         = useState<PaymentMode>('CASH');
  const [tendered,     setTendered]     = useState<string>('');
  const [gatewayRef,   setGatewayRef]   = useState<string>('');
  const [tenderedError, setTenderedErr] = useState<string | null>(null);

  // Reset extra fields when mode changes
  useEffect(() => {
    setTendered('');
    setGatewayRef('');
    setTenderedErr(null);
  }, [mode]);

  const tenderedNum  = parseFloat(tendered) || 0;
  const change       = mode === 'CASH' && tenderedNum >= amount
    ? tenderedNum - amount
    : null;

  const handleConfirm = () => {
    if (mode === 'CASH') {
      if (!tendered || tenderedNum < amount) {
        setTenderedErr(
          `Tendered amount must be ≥ ${formatCurrency(amount)}`
        );
        return;
      }
    }
    onConfirmPayment(
      mode,
      mode === 'CASH' ? tenderedNum : null,
      gatewayRef.trim() || null,
    );
  };

  // Group mode options
  const groups = Array.from(new Set(MODE_OPTIONS.map((m) => m.group)));

  return (
    <Box>
      <Typography variant="h6" fontWeight={600} gutterBottom>
        Step 3: Payment
      </Typography>

      <Grid container spacing={3}>
        {/* Left: Payment form */}
        <Grid item xs={12} md={7}>

          {/* Payment mode selector */}
          {groups.map((group) => (
            <Box key={group} mb={2}>
              <Typography
                variant="overline"
                color="text.secondary"
                sx={{ letterSpacing: 1, fontSize: '0.65rem' }}
              >
                {GROUP_LABELS[group]}
              </Typography>
              <Box display="flex" flexWrap="wrap" gap={1} mt={0.5}>
                {MODE_OPTIONS.filter((m) => m.group === group).map((opt) => (
                  <Button
                    key={opt.value}
                    variant={mode === opt.value ? 'contained' : 'outlined'}
                    size="small"
                    startIcon={opt.icon}
                    onClick={() => setMode(opt.value)}
                    sx={{
                      borderRadius: 2,
                      fontWeight: mode === opt.value ? 700 : 400,
                      borderWidth: mode === opt.value ? 0 : 1,
                    }}
                    aria-pressed={mode === opt.value}
                  >
                    {opt.label}
                  </Button>
                ))}
              </Box>
            </Box>
          ))}

          <Divider sx={{ my: 2 }} />

          {/* Cash: tendered amount */}
          {mode === 'CASH' && (
            <Box>
              <TextField
                label="Cash Tendered (₹)"
                value={tendered}
                onChange={(e) => {
                  setTendered(e.target.value.replace(/[^0-9.]/g, ''));
                  setTenderedErr(null);
                }}
                type="number"
                fullWidth
                required
                error={!!tenderedError}
                helperText={tenderedError ?? 'Amount handed over by the customer'}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <CurrencyRupeeIcon color="action" />
                    </InputAdornment>
                  ),
                }}
                inputProps={{ min: amount, 'aria-label': 'Cash tendered' }}
                sx={{ mb: 1.5 }}
              />
              {change !== null && change >= 0 && (
                <Alert severity="info" icon={<CurrencyRupeeIcon />}>
                  Change to return:{' '}
                  <strong>{formatCurrency(change)}</strong>
                </Alert>
              )}
            </Box>
          )}

          {/* Digital: gateway reference */}
          {mode !== 'CASH' && (
            <TextField
              label="Gateway Reference / Approval Code"
              value={gatewayRef}
              onChange={(e) => setGatewayRef(e.target.value)}
              fullWidth
              placeholder="Optional — UPI ref, POS auth code, etc."
              helperText="Leave blank if not available"
              inputProps={{ 'aria-label': 'Gateway reference' }}
            />
          )}
        </Grid>

        {/* Right: Summary panel */}
        <Grid item xs={12} md={5}>
          <Paper
            sx={{
              p: 2.5,
              borderRadius: 2,
              background: `linear-gradient(135deg, ${CMRL_COLORS.sidebarBg} 0%, ${CMRL_COLORS.metroBlue} 100%)`,
              color: 'white',
            }}
            elevation={3}
          >
            <Typography variant="subtitle2" sx={{ opacity: 0.8, mb: 1.5 }}>
              Transaction Summary
            </Typography>

            {[
              ['Card',           card.cardNumber],
              ['Holder',         card.holderName],
              ['Balance Before', formatCurrency(card.balance)],
              ['Recharge',       formatCurrency(amount)],
              ['Balance After',  formatCurrency(card.balance + amount)],
              ['Payment Mode',   MODE_OPTIONS.find((m) => m.value === mode)?.label ?? mode],
            ].map(([label, value]) => (
              <Box
                key={String(label)}
                display="flex"
                justifyContent="space-between"
                py={0.5}
                sx={{ borderBottom: '1px solid rgba(255,255,255,0.1)' }}
              >
                <Typography variant="caption" sx={{ opacity: 0.7 }}>
                  {label}
                </Typography>
                <Typography variant="caption" fontWeight={600}>
                  {value}
                </Typography>
              </Box>
            ))}

            <Box
              mt={2}
              py={1.5}
              px={2}
              sx={{
                bgcolor: 'rgba(249,168,37,0.25)',
                borderRadius: 1,
                border: '1px solid rgba(249,168,37,0.5)',
              }}
            >
              <Box display="flex" justifyContent="space-between" alignItems="center">
                <Typography variant="body2" fontWeight={600}>
                  Amount to Collect
                </Typography>
                <Typography variant="h6" fontWeight={800} color="#FFCA28">
                  {formatCurrency(amount)}
                </Typography>
              </Box>
            </Box>
          </Paper>
        </Grid>
      </Grid>

      {/* Action buttons */}
      <Box display="flex" justifyContent="space-between" mt={3}>
        <Button
          variant="outlined"
          startIcon={<ArrowBackIcon />}
          onClick={onBack}
          disabled={isProcessing}
        >
          Back
        </Button>
        <Button
          variant="contained"
          size="large"
          startIcon={
            isProcessing
              ? <CircularProgress size={18} color="inherit" />
              : <LockIcon />
          }
          onClick={handleConfirm}
          disabled={isProcessing}
          sx={{ px: 5, fontWeight: 700 }}
        >
          {isProcessing ? 'Processing…' : `Confirm Recharge ${formatCurrency(amount)}`}
        </Button>
      </Box>
    </Box>
  );
};

export default PaymentStep;
