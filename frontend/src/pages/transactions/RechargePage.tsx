import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  Button,
  Grid,
  TextField,
  Dialog,
  DialogContent,
  CircularProgress,
} from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { useSnackbar }  from 'notistack';
import { useShift }     from '../../context/ShiftContext';
import CardReaderModal from '../../components/common/CardReaderModal';
import ServiceReadLoadingModal from '../../components/common/ServiceReadLoadingModal';
import { PrintReceiptModal } from '../../components/common/PrintReceiptModal';

type StoredValueStep =
  | 'SERVICE_READ'
  | 'CARD_DETAILS'
  | 'TOP_UP'
  | 'PAYMENT'
  | 'SUCCESS';

/**
 * Authentic CMRL TOM — Top Up Stored Value Module
 * Matches exact reference screenshots:
 * 1. Screen 1: Service read command screen with blue circular loading spinner modal:
 *    "Please wait, Service read is in progress"
 * 2. Screen 2: Card detail screen after service read with step progress indicator:
 *    - Steps: (1) CARD DETAILS  (2) TOP-UP  (3) PAYMENT
 *    - Ticket type: SV Pass
 *    - Status: Active
 *    - Chip Balance: ₹ 4307.00
 *    - Dark TOP UP button
 * 3. Screen 3: Top-up amount selection screen:
 *    - Frequent Top up options: ₹100, ₹200, ₹300, ₹400, ₹500
 *    - Total Top up Value input field + CLEAR button
 *    - Dark TOP UP button
 * 4. Screen 4: Payment screen:
 *    - PAYMENT METHOD options: Cash, Card, UPI
 *    - Store Value: ₹ 200.00
 *    - Total Amount: ₹ 200.00
 *    - Cash received input field & Change due display
 *    - Dark PAY button
 * 5. Screen 5: Success screen:
 *    - Large Green Checkmark Icon
 *    - "Topup successfull !"
 *    - "Card balance : ₹4507.0"
 *    - "Do you want receipt?" prompt box with PRINT and SKIP buttons
 */
const RechargePage: React.FC = () => {
  const { recordTransaction } = useShift();
  const { enqueueSnackbar } = useSnackbar();

  // Workflow Step State
  const [step, setStep] = useState<StoredValueStep>('SERVICE_READ');
  const [isReading, setIsReading] = useState(true);
  const [isLoadingServiceRead, setIsLoadingServiceRead] = useState(false);

  // Card & Top-Up State
  const MAX_CHIP_BALANCE = 2000;
  const [ticketType, setTicketType] = useState('SV Pass');
  const [cardStatus, setCardStatus] = useState('Active');
  const [chipBalance, setChipBalance] = useState<number>(1800.0);
  const [hostBalance, setHostBalance] = useState<number>(0.0);

  // Top Up Amount State
  const [topUpAmount, setTopUpAmount] = useState<number>(200);
  const [amountInput, setAmountInput] = useState<string>('200');

  // Payment State
  const [paymentMode, setPaymentMode] = useState<'CASH' | 'CARD' | 'UPI'>('CASH');
  const [cashTendered, setCashTendered] = useState<string>('200');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isPrinting, setIsPrinting] = useState(false);

  // 1. Initial Service Read Progress Modal Simulation
  const handleStartServiceRead = () => {
    setIsReading(true);
    setIsLoadingServiceRead(false);
    setStep('SERVICE_READ');
  };

  const handleConfirmServiceRead = () => {
    setIsReading(false);
    setIsLoadingServiceRead(true);
    setTimeout(() => {
      setIsLoadingServiceRead(false);
      setStep('CARD_DETAILS');
    }, 5000);
  };

  useEffect(() => {
    handleStartServiceRead();
  }, []);

  // Step 2: Card Details -> Move to Top-Up Selection
  const handleProceedToTopUp = () => {
    setStep('TOP_UP');
  };

  // Step 3: Select Top Up Amount -> Move to Payment
  const handleSelectAmount = (amt: number) => {
    setTopUpAmount(amt);
    setAmountInput(amt.toString());
    setCashTendered(amt.toString());
  };

  const handleCustomAmountChange = (val: string) => {
    const numeric = val.replace(/\D/g, '');
    setAmountInput(numeric);
    const parsed = parseFloat(numeric) || 0;
    setTopUpAmount(parsed);
    setCashTendered(numeric);
  };

  const handleClearAmount = () => {
    setAmountInput('');
    setTopUpAmount(0);
    setCashTendered('0');
  };

  const handleProceedToPayment = () => {
    if (topUpAmount <= 0) {
      return;
    }
    setStep('PAYMENT');
  };

  // Step 4: Pay & Top Up — capped at ₹2000 chip max; overflow goes to host balance
  const handlePay = () => {
    setIsSubmitting(true);
    const txnCat = paymentMode === 'CASH' ? 'topUpSvCash' : 'topUpSvNonCash';
    recordTransaction(txnCat, topUpAmount);
    setTimeout(() => {
      setIsSubmitting(false);
      const newChip = Math.min(chipBalance + topUpAmount, MAX_CHIP_BALANCE);
      const overflow = Math.max(0, (chipBalance + topUpAmount) - MAX_CHIP_BALANCE);
      setChipBalance(newChip);
      setHostBalance((prev) => prev + overflow);
      setStep('SUCCESS');
    }, 1500);
  };

  // Step 5: Reset for Next Customer
  const handleReset = () => {
    setTopUpAmount(200);
    setAmountInput('200');
    setCashTendered('200');
    handleStartServiceRead();
  };

  const cashReceivedVal = parseFloat(cashTendered) || 0;
  const changeDue = Math.max(0, cashReceivedVal - topUpAmount);

  return (
    <Box sx={{ width: '100%', minHeight: '80vh', bgcolor: '#FFFFFF', p: 3, borderRadius: 1 }}>
      {/* Title */}
      <Typography variant="h6" fontWeight={700} sx={{ color: '#333333', mb: 3 }}>
        Top up Store Value
      </Typography>

      {/* ── STEP 1: SERVICE READ PROGRESS MODAL (GIF) ── */}
      <CardReaderModal
        open={isReading && step === 'SERVICE_READ'}
        onConfirm={handleConfirmServiceRead}
        title="Smart Card Recharge — Service Read"
        subtitle="Place smart card on EDC"
      />

      {/* ── 5-SECOND SERVICE READ LOADING MODAL ── */}
      <ServiceReadLoadingModal open={isLoadingServiceRead} />

      {/* Step Progress Indicator Header (for CARD DETAILS, TOP-UP, PAYMENT) */}
      {step !== 'SERVICE_READ' && step !== 'SUCCESS' && (
        <Box display="flex" justifyContent="center" alignItems="center" gap={3} mb={5}>
          {/* Step 1 */}
          <Box display="flex" alignItems="center" gap={1}>
            <Box
              sx={{
                width: 28,
                height: 28,
                borderRadius: '50%',
                bgcolor: step === 'CARD_DETAILS' ? '#1565C0' : '#CCCCCC',
                color: 'white',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 700,
                fontSize: '0.8rem',
              }}
            >
              1
            </Box>
            <Typography
              variant="caption"
              fontWeight={700}
              color={step === 'CARD_DETAILS' ? 'primary.main' : 'text.secondary'}
            >
              CARD DETAILS
            </Typography>
          </Box>

          <Box sx={{ width: 40, height: 1, bgcolor: '#DDDDDD' }} />

          {/* Step 2 */}
          <Box display="flex" alignItems="center" gap={1}>
            <Box
              sx={{
                width: 28,
                height: 28,
                borderRadius: '50%',
                bgcolor: step === 'TOP_UP' ? '#1565C0' : '#CCCCCC',
                color: 'white',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 700,
                fontSize: '0.8rem',
              }}
            >
              2
            </Box>
            <Typography
              variant="caption"
              fontWeight={700}
              color={step === 'TOP_UP' ? 'primary.main' : 'text.secondary'}
            >
              TOP -UP
            </Typography>
          </Box>

          <Box sx={{ width: 40, height: 1, bgcolor: '#DDDDDD' }} />

          {/* Step 3 */}
          <Box display="flex" alignItems="center" gap={1}>
            <Box
              sx={{
                width: 28,
                height: 28,
                borderRadius: '50%',
                bgcolor: step === 'PAYMENT' ? '#1565C0' : '#CCCCCC',
                color: 'white',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 700,
                fontSize: '0.8rem',
              }}
            >
              3
            </Box>
            <Typography
              variant="caption"
              fontWeight={700}
              color={step === 'PAYMENT' ? 'primary.main' : 'text.secondary'}
            >
              PAYMENT
            </Typography>
          </Box>
        </Box>
      )}

      {/* ── 2-COLUMN LAYOUT ── */}
      <Box sx={{ display: 'flex', gap: 4, alignItems: 'stretch' }}>

        {/* ══ LEFT SIDEBAR: Info Panels, Tips & Business Rules ══ */}
        <Box sx={{ width: '270px', flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 2, p: 2, bgcolor: '#F4F6F8', borderRadius: 2, borderRight: '2px solid #CBD5E1', minHeight: '60vh' }}>

          {/* 💡 Chip Balance Limit */}
          <Box sx={{ p: 2, bgcolor: '#FFF8E1', borderRadius: 2, border: '1px solid #FFE082' }}>
            <Typography variant="subtitle2" color="#B78103" fontWeight={700} gutterBottom>
              💡 Chip Balance Limit
            </Typography>
            <Typography variant="caption" color="#5D4037" display="block">
              Maximum chip balance is <strong>₹{MAX_CHIP_BALANCE}</strong>. Any top-up exceeding this limit goes to the <strong>host balance</strong>.
            </Typography>
            <Typography variant="caption" color="#5D4037" display="block" mt={0.5}>
              Customer must perform a <strong>Balance Sync</strong> to transfer host balance back to the chip.
            </Typography>
          </Box>

          {/* 💰 Accepted Payment Methods (shown during PAYMENT step) */}
          {step === 'PAYMENT' && (
            <Box sx={{ p: 2, bgcolor: '#E8F5E9', borderRadius: 2, border: '1px solid #A5D6A7' }}>
              <Typography variant="subtitle2" color="#2E7D32" fontWeight={700} gutterBottom>
                💰 Payment Tips
              </Typography>
              {['Cash — verify change before confirming', 'Card — swipe/tap POS terminal', 'UPI — scan QR and await confirmation'].map((m, i) => (
                <Typography key={i} variant="caption" color="#1B5E20" display="block" mt={0.5}>• {m}</Typography>
              ))}
            </Box>
          )}
        </Box>

        {/* ══ RIGHT MAIN CONTENT AREA ══ */}
        <Box sx={{ flex: 1, minWidth: 0 }}>

          {/* ── STEP 2: CARD DETAIL SCREEN AFTER SERVICE READ (Screenshot 2) ── */}
          {step === 'CARD_DETAILS' && (
            <Box sx={{ maxWidth: 600, pt: 2 }}>
              <Grid container spacing={4}>
                <Grid item xs={12} sm={6}>
                  <Box mb={4}>
                    <Typography variant="caption" color="text.secondary" display="block">Ticket type</Typography>
                    <Typography variant="subtitle1" fontWeight={700} color="#111111">{ticketType}</Typography>
                  </Box>

                  <Box mb={4}>
                    <Typography variant="caption" color="text.secondary" display="block">Chip Balance</Typography>
                    <Typography variant="subtitle1" fontWeight={700} color="#111111">₹ {chipBalance.toFixed(2)}</Typography>
                  </Box>

                  <Box mb={3}>
                    <Typography variant="caption" color="text.secondary" display="block">Host Balance</Typography>
                    <Typography variant="subtitle1" fontWeight={700} color="#111111">₹ {hostBalance.toFixed(2)}</Typography>
                  </Box>
                </Grid>

                <Grid item xs={12} sm={6}>
                  <Box mb={4}>
                    <Typography variant="caption" color="text.secondary" display="block">Status</Typography>
                    <Typography variant="subtitle1" fontWeight={700} color="success.main">{cardStatus}</Typography>
                  </Box>
                </Grid>
              </Grid>

              <Box display="flex" justifyContent="flex-end" mt={6}>
                <Button
                  variant="contained"
                  onClick={handleProceedToTopUp}
                  sx={{
                    bgcolor: '#111111',
                    color: '#FFFFFF',
                    borderRadius: 6,
                    px: 5,
                    py: 1,
                    fontSize: '0.85rem',
                    fontWeight: 700,
                    '&:hover': { bgcolor: '#000000' },
                  }}
                >
                  TOP UP
                </Button>
              </Box>
            </Box>
          )}

          {/* ── STEP 3: TOP-UP AMOUNT SELECTION SCREEN (Screenshot 3) ── */}
          {step === 'TOP_UP' && (
            <Box sx={{ maxWidth: 560, pt: 2 }}>
              <Typography variant="caption" fontWeight={700} color="text.secondary" mb={2} display="block">
                Frequent Top up:
              </Typography>

              {/* Preset Buttons */}
              <Box display="flex" gap={2} mb={5} flexWrap="wrap">
                {[100, 200, 300, 400, 500].map((amt) => (
                  <Button
                    key={amt}
                    variant={topUpAmount === amt ? 'contained' : 'outlined'}
                    onClick={() => handleSelectAmount(amt)}
                    sx={{
                      width: 90,
                      height: 48,
                      bgcolor: topUpAmount === amt ? '#3F51B5' : '#E8EAF6',
                      color: topUpAmount === amt ? '#FFFFFF' : '#111111',
                      fontWeight: 700,
                      fontSize: '1rem',
                      border: 'none',
                      '&:hover': { bgcolor: topUpAmount === amt ? '#303F9F' : '#C5CAE9' },
                    }}
                  >
                    ₹{amt}
                  </Button>
                ))}
              </Box>

              <Typography variant="caption" fontWeight={700} color="text.secondary" mb={1} display="block">
                Total Top up Value:
              </Typography>

              <Box display="flex" alignItems="center" gap={2} mb={6}>
                <TextField
                  value={amountInput}
                  onChange={(e) => handleCustomAmountChange(e.target.value)}
                  placeholder="Amount"
                  sx={{ width: 180 }}
                  inputProps={{ style: { fontWeight: 700, textAlign: 'center' } }}
                />
                <Button
                  variant="outlined"
                  onClick={handleClearAmount}
                  sx={{
                    bgcolor: '#EEEEEE',
                    color: '#333333',
                    borderColor: '#CCCCCC',
                    fontWeight: 700,
                    height: 40,
                    px: 2.5,
                  }}
                >
                  CLEAR
                </Button>
              </Box>

              <Box display="flex" justifyContent="flex-end">
                <Button
                  variant="contained"
                  onClick={handleProceedToPayment}
                  disabled={topUpAmount <= 0}
                  sx={{
                    bgcolor: topUpAmount > 0 ? '#111111' : '#CCCCCC',
                    color: '#FFFFFF',
                    borderRadius: 6,
                    px: 5,
                    py: 1,
                    fontSize: '0.85rem',
                    fontWeight: 700,
                    '&:hover': { bgcolor: '#000000' },
                  }}
                >
                  TOP UP
                </Button>
              </Box>
            </Box>
          )}

          {/* ── STEP 4: PAYMENT SCREEN (Screenshot 4) ── */}
          {step === 'PAYMENT' && (
            <Box sx={{ maxWidth: 680, pt: 2 }}>
              <Grid container spacing={4}>
                {/* Payment Method Options */}
                <Grid item xs={12} sm={4}>
                  <Typography variant="caption" fontWeight={700} sx={{ color: '#666666', mb: 2, display: 'block' }}>
                    PAYMENT METHOD
                  </Typography>
                  <Button
                    fullWidth
                    variant={paymentMode === 'CASH' ? 'contained' : 'outlined'}
                    onClick={() => setPaymentMode('CASH')}
                    sx={{
                      bgcolor: paymentMode === 'CASH' ? '#1565C0' : 'transparent',
                      color: paymentMode === 'CASH' ? '#FFFFFF' : '#333333',
                      py: 1.5,
                      mb: 1.5,
                      fontWeight: 700,
                    }}
                  >
                    Cash
                  </Button>
                  <Button
                    fullWidth
                    variant={paymentMode === 'CARD' ? 'contained' : 'outlined'}
                    onClick={() => setPaymentMode('CARD')}
                    sx={{
                      bgcolor: paymentMode === 'CARD' ? '#1565C0' : 'transparent',
                      color: paymentMode === 'CARD' ? '#FFFFFF' : '#333333',
                      py: 1.5,
                      mb: 1.5,
                      fontWeight: 700,
                    }}
                  >
                    Card
                  </Button>
                  <Button
                    fullWidth
                    variant={paymentMode === 'UPI' ? 'contained' : 'outlined'}
                    onClick={() => setPaymentMode('UPI')}
                    sx={{
                      bgcolor: paymentMode === 'UPI' ? '#1565C0' : 'transparent',
                      color: paymentMode === 'UPI' ? '#FFFFFF' : '#333333',
                      py: 1.5,
                      fontWeight: 700,
                    }}
                  >
                    UPI
                  </Button>
                </Grid>

                {/* Right: Payment Detail Card */}
                <Grid item xs={12} sm={8}>
                  <Paper variant="outlined" sx={{ p: 3, bgcolor: '#FAFEEF', borderColor: '#E0E0E0', borderRadius: 1 }}>
                    <Box display="flex" justifyContent="space-between" mb={3}>
                      <Typography variant="body2" color="text.secondary">Store Value</Typography>
                      <Typography variant="body2" fontWeight={700}>₹ {topUpAmount.toFixed(2)}</Typography>
                    </Box>

                    <Box display="flex" justifyContent="space-between" mb={3}>
                      <Typography variant="body2" fontWeight={700}>Total Amount</Typography>
                      <Typography variant="body2" fontWeight={700}>₹ {topUpAmount.toFixed(2)}</Typography>
                    </Box>

                    {paymentMode === 'CASH' && (
                      <>
                        <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                          <Typography variant="body2" color="primary.main">Cash received</Typography>
                          <TextField
                            size="small"
                            value={cashTendered}
                            onChange={(e) => setCashTendered(e.target.value.replace(/\D/g, ''))}
                            sx={{ width: 120, input: { textAlign: 'right', fontWeight: 700 } }}
                          />
                        </Box>
                        <Box display="flex" justifyContent="space-between" mb={2}>
                          <Typography variant="body2" color="text.secondary">Change</Typography>
                          <Typography variant="body2" fontWeight={700}>₹ {changeDue.toFixed(0)}</Typography>
                        </Box>
                      </>
                    )}
                  </Paper>

                  <Box display="flex" justifyContent="flex-end" mt={3}>
                    <Button
                      variant="contained"
                      onClick={handlePay}
                      disabled={isSubmitting}
                      sx={{
                        bgcolor: '#222222',
                        color: '#FFFFFF',
                        borderRadius: 6,
                        px: 5,
                        py: 1,
                        fontSize: '0.85rem',
                        fontWeight: 700,
                        '&:hover': { bgcolor: '#000000' },
                      }}
                    >
                      {isSubmitting ? 'PROCESSING...' : 'PAY'}
                    </Button>
                  </Box>
                </Grid>
              </Grid>
            </Box>
          )}

          {/* ── STEP 5: SUCCESS SCREEN (Screenshot 5) ── */}
          {step === 'SUCCESS' && (
            <Box sx={{ maxWidth: 500, textAlign: 'center', pt: 4 }}>
              {/* Green Checkmark Icon */}
              <CheckCircleIcon sx={{ fontSize: 90, color: '#2E7D32', mb: 2 }} />

              <Typography variant="h6" fontWeight={700} sx={{ color: '#333333', mb: 1 }}>
                Topup successfull !
              </Typography>

              <Typography variant="body2" color="text.secondary" fontWeight={600} mb={1}>
                Chip balance : ₹{chipBalance.toFixed(1)}
              </Typography>
              {hostBalance > 0 && (
                <Typography variant="body2" color="primary.main" fontWeight={600} mb={1}>
                  Host balance : ₹{hostBalance.toFixed(1)} (sync required to transfer to chip)
                </Typography>
              )}

              {/* Receipt Prompt Box */}
              <Paper
                variant="outlined"
                sx={{
                  p: 3,
                  borderColor: '#1565C0',
                  borderRadius: 1,
                  bgcolor: '#FFFFFF',
                  maxWidth: 340,
                  mx: 'auto',
                }}
              >
                <Typography variant="body2" color="primary.main" fontWeight={700} mb={2.5}>
                  Do you want receipt?
                </Typography>

                <Box display="flex" justifyContent="center" gap={2}>
                  <Button
                    variant="outlined"
                    onClick={() => setIsPrinting(true)}
                    sx={{
                      borderRadius: 6,
                      px: 3,
                      color: '#666666',
                      borderColor: '#CCCCCC',
                      fontSize: '0.75rem',
                      fontWeight: 700,
                    }}
                  >
                    PRINT
                  </Button>

                  <Button
                    variant="contained"
                    onClick={handleReset}
                    sx={{
                      borderRadius: 6,
                      px: 3,
                      bgcolor: '#222222',
                      color: '#FFFFFF',
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      '&:hover': { bgcolor: '#000000' },
                    }}
                  >
                    SKIP
                  </Button>
                </Box>
              </Paper>

              {/* 5-Second Loop Receipt Print Animation Modal */}
              <PrintReceiptModal open={isPrinting} onClose={() => setIsPrinting(false)} />
            </Box>
          )}
        </Box>
      </Box>
    </Box>
  );
};

export default RechargePage;
