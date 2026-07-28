import React, { useRef } from 'react';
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
import AddCardIcon            from '@mui/icons-material/AddCard';
import HomeIcon               from '@mui/icons-material/Home';
import { useNavigate }        from 'react-router-dom';
import type { IssueCardResponse } from '../../types';
import { formatDateTime }     from '../../utils/formatUtils';
import { ROUTES }             from '../../router/routes';
import { CMRL_COLORS }        from '../../theme/theme';
import { useAuth }            from '../../context/AuthContext';

interface SuccessScreenProps {
  response: IssueCardResponse;
  onIssueAnother: () => void;
}

// ── Printable Receipt ─────────────────────────────────────────
const PrintableReceipt: React.FC<{ response: IssueCardResponse; operatorName: string }> = ({
  response,
  operatorName,
}) => (
  <Box
    id="printable-receipt"
    sx={{
      fontFamily: 'monospace',
      fontSize: '12px',
      width: 300,
      mx: 'auto',
      p: 2,
      border: '1px dashed #ccc',
      borderRadius: 1,
      bgcolor: 'white',
      '@media print': {
        width: '80mm',
        border: 'none',
        margin: 0,
        padding: '4mm',
      },
    }}
  >
    {/* Header */}
    <Box textAlign="center" mb={1}>
      <Typography variant="subtitle2" fontWeight={700} fontFamily="monospace">
        CHENNAI METRO RAIL LIMITED
      </Typography>
      <Typography variant="caption" display="block" fontFamily="monospace">
        Smart Card Issuance Receipt
      </Typography>
      <Divider sx={{ my: 0.5, borderStyle: 'dashed' }} />
    </Box>

    {/* Receipt details */}
    {[
      ['Receipt No',   response.receiptNumber],
      ['Card Number',  response.cardNumber],
      ['Holder Name',  response.holderName],
      ['Card Type',    response.cardType],
      ['Status',       response.cardStatus],
      ['Issue Date',   response.issueDate],
      ['Expiry Date',  response.expiryDate],
      ['Mobile',       response.mobileNumber],
      ['Txn Ref',      response.referenceNumber],
      ['Date & Time',  formatDateTime(response.transactionTime)],
      ['Issued By',    operatorName],
      ['Amount Paid',  '₹ 50.00'],
    ].map(([label, value]) => (
      <Box key={label} display="flex" justifyContent="space-between" mb={0.25}>
        <Typography variant="caption" fontFamily="monospace" sx={{ opacity: 0.7 }}>
          {label}:
        </Typography>
        <Typography variant="caption" fontFamily="monospace" fontWeight={600}>
          {value}
        </Typography>
      </Box>
    ))}

    <Divider sx={{ my: 1, borderStyle: 'dashed' }} />

    <Box textAlign="center">
      <Typography variant="caption" display="block" fontFamily="monospace">
        Thank you for travelling with CMRL
      </Typography>
      <Typography variant="caption" display="block" fontFamily="monospace" sx={{ opacity: 0.6 }}>
        * This is a computer generated receipt *
      </Typography>
    </Box>
  </Box>
);

// ── Main ──────────────────────────────────────────────────────
const SuccessScreen: React.FC<SuccessScreenProps> = ({ response, onIssueAnother }) => {
  const navigate     = useNavigate();
  const { operator } = useAuth();
  const printRef     = useRef<HTMLDivElement>(null);

  const handlePrint = () => {
    // Focus the receipt div, then trigger browser print
    const receiptEl = document.getElementById('printable-receipt');
    if (!receiptEl) return;

    const printWindow = window.open('', '_blank', 'width=400,height=600');
    if (!printWindow) return;

    printWindow.document.write(`
      <html>
        <head>
          <title>CMRL Receipt – ${response.receiptNumber}</title>
          <style>
            body { font-family: monospace; font-size: 12px; margin: 4mm; }
            .row { display: flex; justify-content: space-between; margin-bottom: 2px; }
            .center { text-align: center; }
            .divider { border-top: 1px dashed #000; margin: 6px 0; }
          </style>
        </head>
        <body>${receiptEl.innerHTML}</body>
      </html>
    `);
    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
    printWindow.close();
  };

  return (
    <Box>
      {/* Success banner */}
      <Paper
        sx={{
          background: `linear-gradient(135deg, #1B5E20 0%, #2E7D32 100%)`,
          borderRadius: 3,
          p: 4,
          mb: 3,
          color: 'white',
          textAlign: 'center',
        }}
        elevation={0}
      >
        <CheckCircleOutlineIcon sx={{ fontSize: 72, mb: 1, opacity: 0.9 }} />
        <Typography variant="h4" fontWeight={700} gutterBottom>
          Card Issued Successfully!
        </Typography>
        <Typography variant="body1" sx={{ opacity: 0.85 }}>
          The smart card has been activated and is ready to use.
        </Typography>
      </Paper>

      <Grid container spacing={3}>
        {/* Left: Card summary */}
        <Grid item xs={12} md={7}>
          <Paper variant="outlined" sx={{ p: 3, borderRadius: 2 }}>
            <Typography variant="h6" fontWeight={700} gutterBottom>
              Card Summary
            </Typography>
            <Divider sx={{ mb: 2 }} />

            {/* Visual card */}
            <Box
              sx={{
                background: `linear-gradient(135deg, ${CMRL_COLORS.metroBlue} 0%, #1976D2 100%)`,
                borderRadius: 3,
                p: 3,
                mb: 3,
                color: 'white',
                minHeight: 160,
                position: 'relative',
                overflow: 'hidden',
                '&::after': {
                  content: '""',
                  position: 'absolute',
                  top: -40,
                  right: -40,
                  width: 160,
                  height: 160,
                  borderRadius: '50%',
                  bgcolor: 'rgba(255,255,255,0.08)',
                },
              }}
            >
              <Typography variant="caption" sx={{ opacity: 0.7, letterSpacing: 2 }}>
                CHENNAI METRO RAIL LIMITED
              </Typography>
              <Typography variant="h5" fontFamily="monospace" fontWeight={700} mt={2} letterSpacing={2}>
                {response.cardNumber.replace(/(.{4})/g, '$1 ').trim()}
              </Typography>
              <Box display="flex" justifyContent="space-between" alignItems="flex-end" mt={2}>
                <Box>
                  <Typography variant="caption" sx={{ opacity: 0.7 }}>HOLDER</Typography>
                  <Typography variant="body2" fontWeight={600}>{response.holderName}</Typography>
                </Box>
                <Box textAlign="right">
                  <Typography variant="caption" sx={{ opacity: 0.7 }}>VALID THRU</Typography>
                  <Typography variant="body2" fontWeight={600}>{response.expiryDate}</Typography>
                </Box>
              </Box>
            </Box>

            {/* Details grid */}
            <Grid container spacing={1.5}>
              {[
                ['Card Type',      response.cardType],
                ['Status',         <Chip key="s" label={response.cardStatus} color="success" size="small" />],
                ['Balance',        '₹ 0.00'],
                ['Mobile',         response.mobileNumber],
                ['Receipt No',     response.receiptNumber],
                ['Transaction Ref', response.referenceNumber],
                ['Issued At',      formatDateTime(response.transactionTime)],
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

        {/* Right: Receipt */}
        <Grid item xs={12} md={5}>
          <Paper variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
            <Typography variant="subtitle2" fontWeight={700} mb={2}>
              Receipt Preview
            </Typography>
            <PrintableReceipt
              response={response}
              operatorName={operator?.fullName ?? 'System'}
            />
          </Paper>
        </Grid>
      </Grid>

      {/* Important notice */}
      <Alert severity="info" sx={{ mt: 3 }}>
        Hand the physical card to the customer. The card is activated immediately with ₹0 balance.
        Please guide the customer to recharge at any CMRL station.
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
          startIcon={<AddCardIcon />}
          onClick={onIssueAnother}
          size="large"
        >
          Issue Another Card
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

export default SuccessScreen;
