import React from 'react';
import {
  Box,
  Typography,
  Paper,
  Button,
  Grid,
  Divider,
  Chip,
  Alert,
} from '@mui/material';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import PrintIcon              from '@mui/icons-material/Print';
import AddIcon                from '@mui/icons-material/Add';
import HomeIcon               from '@mui/icons-material/Home';
import { useNavigate }        from 'react-router-dom';
import type { RechargeResponse } from '../../types';
import { formatCurrency, formatDateTime } from '../../utils/formatUtils';
import { useAuth }            from '../../context/AuthContext';
import { ROUTES }             from '../../router/routes';

// ── Payment mode labels ───────────────────────────────────────
const MODE_LABEL: Record<string, string> = {
  CASH:         'Cash',
  UPI:          'UPI',
  GOOGLE_PAY:   'Google Pay',
  PHONEPE:      'PhonePe',
  PAYTM:        'Paytm',
  DEBIT_CARD:   'Debit Card',
  CREDIT_CARD:  'Credit Card',
  NET_BANKING:  'Net Banking',
  OTHER_DIGITAL:'Digital',
};

// ── Printable receipt ─────────────────────────────────────────
const PrintableReceipt: React.FC<{ r: RechargeResponse }> = ({ r }) => (
  <Box
    id="recharge-printable-receipt"
    sx={{
      fontFamily: 'monospace',
      fontSize: '12px',
      width: 300,
      mx: 'auto',
      p: 2,
      border: '1px dashed #ccc',
      borderRadius: 1,
      bgcolor: 'white',
    }}
  >
    <Box textAlign="center" mb={1}>
      <Typography variant="subtitle2" fontWeight={700} fontFamily="monospace">
        CHENNAI METRO RAIL LIMITED
      </Typography>
      <Typography variant="caption" display="block" fontFamily="monospace">
        Smart Card Recharge Receipt
      </Typography>
      <Divider sx={{ my: 0.5, borderStyle: 'dashed' }} />
    </Box>

    {[
      ['Receipt No',    r.receiptNumber],
      ['Card Number',   r.cardNumber],
      ['Holder',        r.holderName],
      ['Card Type',     r.cardType],
      ['Recharge Amt',  formatCurrency(r.rechargeAmount)],
      ['Bal Before',    formatCurrency(r.balanceBefore)],
      ['Bal After',     formatCurrency(r.balanceAfter)],
      ['Payment Mode',  MODE_LABEL[r.paymentMode] ?? r.paymentMode],
      ...(r.paymentMode === 'CASH' && r.tenderedAmount != null
        ? [
            ['Cash Tendered', formatCurrency(r.tenderedAmount)],
            ['Change Given',  formatCurrency(r.changeAmount)],
          ]
        : []),
      ['Txn Ref',       r.transactionReference],
      ['Date & Time',   formatDateTime(r.transactionTime)],
      ['Station',       r.stationName],
      ['Operator',      r.operatorName],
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
interface RechargeSuccessScreenProps {
  response: RechargeResponse;
  onRechargeAnother: () => void;
}

const RechargeSuccessScreen: React.FC<RechargeSuccessScreenProps> = ({
  response: r,
  onRechargeAnother,
}) => {
  const navigate = useNavigate();

  const handlePrint = () => {
    const el = document.getElementById('recharge-printable-receipt');
    if (!el) return;
    const w = window.open('', '_blank', 'width=400,height=650');
    if (!w) return;
    w.document.write(`
      <html>
        <head>
          <title>CMRL Recharge Receipt – ${r.receiptNumber}</title>
          <style>
            body{font-family:monospace;font-size:12px;margin:4mm;}
            .row{display:flex;justify-content:space-between;margin-bottom:2px;}
            hr{border:none;border-top:1px dashed #000;margin:6px 0;}
          </style>
        </head>
        <body>${el.innerHTML}</body>
      </html>`);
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
          borderRadius: 3,
          p: 4,
          mb: 3,
          color: 'white',
          textAlign: 'center',
        }}
      >
        <CheckCircleOutlineIcon sx={{ fontSize: 72, mb: 1, opacity: 0.9 }} />
        <Typography variant="h4" fontWeight={700} gutterBottom>
          Recharge Successful!
        </Typography>
        <Typography variant="body1" sx={{ opacity: 0.85 }}>
          {formatCurrency(r.rechargeAmount)} added to card {r.cardNumber}
        </Typography>
      </Paper>

      <Grid container spacing={3}>
        {/* Left — Transaction summary */}
        <Grid item xs={12} md={7}>
          <Paper variant="outlined" sx={{ p: 3, borderRadius: 2 }}>
            <Typography variant="h6" fontWeight={700} gutterBottom>
              Recharge Summary
            </Typography>
            <Divider sx={{ mb: 2 }} />

            {/* Balance change highlight */}
            <Box
              sx={{
                bgcolor: 'success.50',
                border: '1px solid',
                borderColor: 'success.200',
                borderRadius: 2,
                p: 2,
                mb: 2.5,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 1,
              }}
            >
              <Box>
                <Typography variant="caption" color="text.secondary">Balance Before</Typography>
                <Typography variant="h6" color="text.secondary" sx={{ textDecoration: 'line-through' }}>
                  {formatCurrency(r.balanceBefore)}
                </Typography>
              </Box>
              <Chip
                label={`+${formatCurrency(r.rechargeAmount)}`}
                color="success"
                sx={{ fontWeight: 700, fontSize: '1rem', px: 1 }}
              />
              <Box textAlign="right">
                <Typography variant="caption" color="text.secondary">New Balance</Typography>
                <Typography variant="h5" fontWeight={700} color="success.dark">
                  {formatCurrency(r.balanceAfter)}
                </Typography>
              </Box>
            </Box>

            <Grid container spacing={1.5}>
              {[
                ['Card Number',       r.cardNumber],
                ['Card Type',         r.cardType],
                ['Holder Name',       r.holderName],
                ['Mobile',            r.mobileNumber ?? '—'],
                ['Payment Mode',      MODE_LABEL[r.paymentMode] ?? r.paymentMode],
                ...(r.paymentMode === 'CASH' && r.tenderedAmount != null
                  ? [
                      ['Cash Tendered',  formatCurrency(r.tenderedAmount)],
                      ['Change Returned', formatCurrency(r.changeAmount)],
                    ]
                  : []),
                ['Receipt No',        r.receiptNumber],
                ['Transaction Ref',   r.transactionReference],
                ['Date & Time',       formatDateTime(r.transactionTime)],
                ['Station',           r.stationName],
                ['Operator',          r.operatorName],
              ].map(([label, val]) => (
                <Grid item xs={6} key={String(label)}>
                  <Typography variant="caption" color="text.secondary" display="block">
                    {label}
                  </Typography>
                  <Typography variant="body2" fontWeight={500}>
                    {val}
                  </Typography>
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

      <Alert severity="success" sx={{ mt: 3 }}>
        New balance <strong>{formatCurrency(r.balanceAfter)}</strong> is live on the card.
        Hand the receipt to the customer.
      </Alert>

      {/* Action buttons */}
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
          startIcon={<AddIcon />}
          onClick={onRechargeAnother}
          size="large"
        >
          Recharge Another Card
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

export default RechargeSuccessScreen;
