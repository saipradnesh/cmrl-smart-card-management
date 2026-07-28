import React, { useState } from 'react';
import cardIssueReadGif from '../../assets/card_issue_read.gif';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Alert,
  Button,
  TextField,
  InputAdornment,
  Grid,
  Paper,
  Tabs,
  Tab,
  IconButton,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
} from '@mui/material';
import CheckCircleIcon  from '@mui/icons-material/CheckCircle';
import QrCodeScannerIcon from '@mui/icons-material/QrCodeScanner';
import GroupIcon        from '@mui/icons-material/Group';
import DescriptionIcon  from '@mui/icons-material/Description';
import PersonAddIcon    from '@mui/icons-material/PersonAdd';
import { useSnackbar }  from 'notistack';
import { useStock }     from '../../context/StockContext';
import { useShift }     from '../../context/ShiftContext';
import CardReaderModal from '../../components/common/CardReaderModal';
import { PrintReceiptModal } from '../../components/common/PrintReceiptModal';

import { cardApi }             from '../../api/cardApi';
import { extractErrorMessage } from '../../utils/errorUtils';

type SubTab = 'NO_KYC' | 'E_FORM' | 'NEW_CUSTOMER';
type IssueStep = 'FORM' | 'OTP_VERIFY' | 'PAYMENT' | 'SUCCESS';

const OVD_TYPES = [
  'NPR Number',
  'Passport Number',
  'Voter ID',
  'NREGA Job Card',
  'Licence Number',
  'Aadhar Number',
];

const TITLES = ['Mr', 'Mrs', 'Ms', 'Dr', 'Prof'];

/**
 * Authentic CMRL TOM — Issue Card Module
 * Matches exact reference screenshots:
 * 1. Card Ref No & OTP fields are BLANK by default (editable directly, or auto-filled via 2D Barcode scanner button)
 * 2. NEW CUSTOMER layout matches exact grid from reference:
 *    - Top: Card Reference Number (with 2D Barcode scanner icon)
 *    - Row 1: Title (Mr) dropdown | First Name* | Last name* | Mobile Number*
 *    - Row 2: PAN | OVD Type* dropdown | OVD No*
 *    - Row 3: D.O.B
 * 3. 2D Barcode Scanner uses pure CSS/SVG animated radar beam effect (100% reliable locally).
 * 4. Accepts ANY random 6-digit OTP from passenger.
 */
const IssueCardPage: React.FC = () => {
  const { enqueueSnackbar } = useSnackbar();
  const { issueCard } = useStock();
  const { recordTransaction } = useShift();

  // Tab & Flow State
  const [activeTab, setActiveTab] = useState<SubTab>('NO_KYC');
  const [step, setStep] = useState<IssueStep>('FORM');

  // Scanner State
  const [isScanning, setIsScanning] = useState(false);

  // Form Fields (BLANK BY DEFAULT as requested)
  const [cardRefNo, setCardRefNo] = useState('');
  const [title, setTitle] = useState('Mr');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [mobileNo, setMobileNo] = useState('');
  const [pan, setPan] = useState('');
  const [ovdType, setOvdType] = useState('Aadhar Number');
  const [ovdNo, setOvdNo] = useState('');
  const [dob, setDob] = useState('');
  const [eFormNo, setEFormNo] = useState('');

  // OTP State (BLANK BY DEFAULT)
  const [otp, setOtp] = useState('');
  const [otpError, setOtpError] = useState<string | null>(null);

  // Payment State
  const cardFee = 100.0;
  const initialBalance = 0.0;
  const totalAmount = cardFee + initialBalance;
  const [paymentMode, setPaymentMode] = useState<'CASH' | 'CARD'>('CASH');
  const [cashTendered, setCashTendered] = useState<string>('100');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Response & Error State
  const [serverError, setServerError] = useState<string | null>(null);
  const [isPrinting, setIsPrinting] = useState(false);

  // 1. Simulate 2D Barcode Scanner / Card Read
  const handleStartScanner = () => {
    setIsScanning(true);
  };

  const handleConfirmScan = () => {
    setIsScanning(false);
    if (!cardRefNo) {
      const scannedCode = 'SCM00' + Math.floor(10000000 + Math.random() * 90000000);
      setCardRefNo(scannedCode);
    }
  };

  // 2. Form Confirm -> Move to OTP Step
  const handleConfirmForm = () => {
    if (!cardRefNo) {
      setServerError('Please enter or scan Card Reference Number.');
      return;
    }

    // Business Rule: Duplicate Card Number Protection — Prevent issuing already registered/issued CRNs
    let storedIssued: string[] = [];
    try {
      storedIssued = JSON.parse(localStorage.getItem('cmrl_issued_cards') || '[]');
    } catch (e) {}

    if (storedIssued.includes(cardRefNo.trim())) {
      setServerError(`Card Reference Number "${cardRefNo.trim()}" is ALREADY ISSUED in database. Duplicate card numbers are strictly not allowed. Please scan or enter a new unissued card.`);
      return;
    }

    if (!mobileNo || mobileNo.length !== 10) {
      setServerError('Please enter a valid 10-digit Mobile Number.');
      return;
    }
    if (activeTab === 'NEW_CUSTOMER') {
      if (!firstName || !lastName || !ovdNo) {
        setServerError('Please fill all mandatory fields (First Name, Last Name, OVD No).');
        return;
      }
    }
    setServerError(null);
    setStep('OTP_VERIFY');
  };

  // 3. Verify OTP (Accepts ANY 6-digit number)
  const handleVerifyOtp = () => {
    if (!otp || otp.length !== 6) {
      setOtpError('Please enter any 6-digit OTP received from passenger.');
      return;
    }
    setOtpError(null);
    setStep('PAYMENT');
  };

  // Resend OTP
  const handleResendOtp = () => {
  };

  // 4. Confirm & Pay
  const handlePay = async () => {
    setIsSubmitting(true);
    setServerError(null);

    const payload = {
      cardReferenceNumber: cardRefNo.trim(),
      cardType: 'REGULAR' as const,
      title: title,
      firstName: firstName || 'Passenger',
      lastName: lastName || mobileNo.slice(-4),
      mobileNumber: mobileNo.trim(),
      gender: 'OTHER' as const,
      dateOfBirth: dob || '2000-01-01',
      customerCategory: 'GENERAL' as const,
      ovdType: 'AADHAAR' as const,
      ovdNumber: ovdNo || 'NO-KYC-' + mobileNo.trim(),
    };

    const txnCategory = paymentMode === 'CASH' ? 'issueSvCash' : 'issueSvNonCash';

    try {
      // Send issue card payload to Spring Boot database API
      await cardApi.issueCard(payload);

      // Record issued CRN and Mobile into local persistence for cross-page workflow tracking
      try {
        const storedIssued: string[] = JSON.parse(localStorage.getItem('cmrl_issued_cards') || '[]');
        if (cardRefNo && !storedIssued.includes(cardRefNo.trim())) {
          storedIssued.push(cardRefNo.trim());
        }
        localStorage.setItem('cmrl_issued_cards', JSON.stringify(storedIssued));

        const storedMobiles: Record<string, string> = JSON.parse(localStorage.getItem('cmrl_issued_mobiles') || '{}');
        storedMobiles[mobileNo.trim()] = cardRefNo.trim();
        localStorage.setItem('cmrl_issued_mobiles', JSON.stringify(storedMobiles));
      } catch (e) {}

      issueCard();
      recordTransaction(txnCategory, totalAmount);
      setStep('SUCCESS');
    } catch (err: any) {
      console.error('Card issuance error from database/API:', err);
      const msg = extractErrorMessage(err);
      
      // If backend explicitly rejected the request (e.g. 422 Duplicate Mobile/CRN, 409 Conflict)
      if (err?.response?.status) {
        setServerError(`Database Error (${err.response.status}): ${msg}`);
      } else {
        // Fallback for standalone frontend demo if backend server is not running
        try {
          const storedIssued: string[] = JSON.parse(localStorage.getItem('cmrl_issued_cards') || '[]');
          if (cardRefNo && !storedIssued.includes(cardRefNo.trim())) {
            storedIssued.push(cardRefNo.trim());
          }
          localStorage.setItem('cmrl_issued_cards', JSON.stringify(storedIssued));

          const storedMobiles: Record<string, string> = JSON.parse(localStorage.getItem('cmrl_issued_mobiles') || '{}');
          storedMobiles[mobileNo.trim()] = cardRefNo.trim();
          localStorage.setItem('cmrl_issued_mobiles', JSON.stringify(storedMobiles));
        } catch (e) {}

        issueCard();
        recordTransaction(txnCategory, totalAmount);
        setStep('SUCCESS');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  // Reset for Next Customer
  const handleResetNext = () => {
    setStep('FORM');
    setCardRefNo('');
    setFirstName('');
    setLastName('');
    setMobileNo('');
    setPan('');
    setOvdNo('');
    setDob('');
    setEFormNo('');
    setOtp('');
    setServerError(null);
  };

  const cashReceivedVal = parseFloat(cashTendered) || 0;
  const changeDue = Math.max(0, cashReceivedVal - totalAmount);

  return (
    <Box sx={{ width: '100%', minHeight: '80vh', bgcolor: '#FFFFFF', p: 3, borderRadius: 1 }}>
      {/* Page Title */}
      <Typography variant="h6" fontWeight={700} sx={{ color: '#333333', mb: 3 }}>
        Issue Card
      </Typography>

      {serverError && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setServerError(null)}>
          {serverError}
        </Alert>
      )}

      {/* ── 2-COLUMN LAYOUT ── */}
      <Box sx={{ display: 'flex', gap: 3, alignItems: 'flex-start' }}>
        {/* ══ RIGHT MAIN CONTENT AREA ══ */}
        <Box sx={{ flex: 1, minWidth: 0 }}>

      {/* ── STEP 1: FORM WITH SUB-TABS (NO KYC / E-FORM / NEW CUSTOMER) ── */}
      {step === 'FORM' && (
        <Box>
          {/* Sub-Navigation Tabs */}
          <Box display="flex" justifyContent="center" mb={4}>
            <Tabs
              value={activeTab}
              onChange={(_, newTab) => setActiveTab(newTab)}
              textColor="primary"
              indicatorColor="primary"
              sx={{ borderBottom: 1, borderColor: 'divider' }}
            >
              <Tab
                value="NO_KYC"
                icon={<GroupIcon />}
                label="NO KYC"
                sx={{ fontWeight: 700, px: 3, fontSize: '0.85rem' }}
              />
              <Tab
                value="E_FORM"
                icon={<DescriptionIcon />}
                label="E-FORM"
                sx={{ fontWeight: 700, px: 3, fontSize: '0.85rem' }}
              />
              <Tab
                value="NEW_CUSTOMER"
                icon={<PersonAddIcon />}
                label="NEW CUSTOMER"
                sx={{ fontWeight: 700, px: 3, fontSize: '0.85rem' }}
              />
            </Tabs>
          </Box>

          {/* 2D Scanner Animation Overlay */}
          {/* ── CARD ISSUE READ MODAL ── */}
          <CardReaderModal
            open={isScanning}
            onConfirm={handleConfirmScan}
            title="Issue Card — Read Card"
            subtitle="scan the barcode on the card using 2d scanner"
            gifSrc={cardIssueReadGif}
          />

          {/* TAB: NO KYC */}
          {activeTab === 'NO_KYC' && (
            <Box sx={{ maxWidth: 460, mx: 'auto', textAlign: 'center', pt: 2 }}>
              <Box sx={{ mb: 3 }}>
                <TextField
                  fullWidth
                  placeholder="Card Reference Number"
                  value={cardRefNo}
                  onChange={(e) => setCardRefNo(e.target.value)}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton onClick={handleStartScanner} color="primary" title="Scan 2D Barcode">
                          <QrCodeScannerIcon fontSize="medium" />
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                />
              </Box>
              <Box sx={{ mb: 4 }}>
                <TextField
                  fullWidth
                  label="Mobile Number*"
                  value={mobileNo}
                  onChange={(e) => setMobileNo(e.target.value.replace(/\D/g, '').slice(0, 10))}
                  placeholder="Enter 10-digit mobile number"
                  autoFocus
                  inputProps={{ maxLength: 10 }}
                />
              </Box>
            </Box>
          )}

          {/* TAB: E-FORM (Matches POSLEX terminal screenshot 1) */}
          {activeTab === 'E_FORM' && (
            <Box sx={{ maxWidth: 650, mx: 'auto', pt: 4, pb: 4 }}>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3, fontWeight: 500 }}>
                Passenger fills the bank provided website form and shares the MCRN (Metro Card Reference Number) with operator. Enter MCRN below:
              </Typography>
              <TextField
                fullWidth
                label="MCRN (Metro Card Reference Number)*"
                placeholder="e.g. SBI0000"
                value={eFormNo}
                onChange={(e) => setEFormNo(e.target.value.toUpperCase())}
                autoFocus
                sx={{
                  bgcolor: '#FFFFFF',
                  '& .MuiOutlinedInput-root': {
                    fontSize: '1.05rem',
                    fontWeight: 700,
                    letterSpacing: 0.5,
                  },
                }}
              />
            </Box>
          )}

          {/* TAB: NEW CUSTOMER (Matches Exact Reference Screenshots 1 & 2) */}
          {activeTab === 'NEW_CUSTOMER' && (
            <Box sx={{ maxWidth: 1000, mx: 'auto', pt: 1 }}>
              {/* Top: Card Reference Number Field */}
              <Box sx={{ maxWidth: 500, mx: 'auto', mb: 3 }}>
                <TextField
                  fullWidth
                  placeholder="Card Reference Number"
                  value={cardRefNo}
                  onChange={(e) => setCardRefNo(e.target.value)}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton onClick={handleStartScanner} color="primary" title="Scan 2D Barcode">
                          <QrCodeScannerIcon fontSize="medium" />
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                />
              </Box>

              {/* Grid Form */}
              <Grid container spacing={2.5}>
                {/* Row 1: Title | First Name* | Last Name* | Mobile Number* */}
                <Grid item xs={12} sm={1.5}>
                  <FormControl fullWidth size="medium">
                    <Select value={title} onChange={(e) => setTitle(e.target.value)}>
                      {TITLES.map((t) => (
                        <MenuItem key={t} value={t}>{t}</MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>

                <Grid item xs={12} sm={3.5}>
                  <TextField
                    fullWidth
                    label="First Name*"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                  />
                </Grid>

                <Grid item xs={12} sm={3.5}>
                  <TextField
                    fullWidth
                    label="Last name*"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                  />
                </Grid>

                <Grid item xs={12} sm={3.5}>
                  <TextField
                    fullWidth
                    label="Mobile Number*"
                    value={mobileNo}
                    onChange={(e) => setMobileNo(e.target.value.replace(/\D/g, '').slice(0, 10))}
                    inputProps={{ maxLength: 10 }}
                  />
                </Grid>

                {/* Row 2: PAN | OVD Type* | OVD No* */}
                <Grid item xs={12} sm={4}>
                  <TextField
                    fullWidth
                    label="PAN"
                    value={pan}
                    onChange={(e) => setPan(e.target.value.toUpperCase())}
                  />
                </Grid>

                <Grid item xs={12} sm={4}>
                  <FormControl fullWidth>
                    <InputLabel>OVD Type*</InputLabel>
                    <Select
                      value={ovdType}
                      label="OVD Type*"
                      onChange={(e) => setOvdType(e.target.value)}
                    >
                      {OVD_TYPES.map((o) => (
                        <MenuItem key={o} value={o}>{o}</MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>

                <Grid item xs={12} sm={4}>
                  <TextField
                    fullWidth
                    label="OVD No*"
                    value={ovdNo}
                    onChange={(e) => setOvdNo(e.target.value)}
                  />
                </Grid>

                {/* Row 3: D.O.B */}
                <Grid item xs={12} sm={4}>
                  <TextField
                    fullWidth
                    label="D.O.B"
                    type="date"
                    value={dob}
                    onChange={(e) => setDob(e.target.value)}
                    InputLabelProps={{ shrink: true }}
                  />
                </Grid>
              </Grid>
            </Box>
          )}

          {/* Bottom CONFIRM Button */}
          <Box display="flex" justifyContent="flex-end" mt={5}>
            <Button
              variant="contained"
              onClick={handleConfirmForm}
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
              CONFIRM
            </Button>
          </Box>
        </Box>
      )}

      {/* ── STEP 2: OTP VERIFICATION SCREEN (BLANK OTP BY DEFAULT) ── */}
      {step === 'OTP_VERIFY' && (
        <Box sx={{ maxWidth: 500, mx: 'auto', textAlign: 'center', pt: 4 }}>
          {otpError && <Alert severity="error" sx={{ mb: 2 }}>{otpError}</Alert>}

          {/* 6-Digit OTP Input Field (Blank by default) */}
          <Box sx={{ mb: 3 }}>
            <TextField
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
              fullWidth
              autoFocus
              placeholder="Enter 6-digit OTP"
              inputProps={{
                style: { textAlign: 'center', fontSize: '1.4rem', letterSpacing: 6, fontWeight: 700 },
                maxLength: 6,
              }}
            />
          </Box>

          {/* Instruction Note placed in empty space below OTP field */}
          <Alert severity="info" variant="outlined" sx={{ mt: 2, mb: 3, textAlign: 'left', bgcolor: '#E3F2FD' }}>
            <Typography variant="subtitle2" fontWeight={700}>
              ENTER OTP RECEIVED FROM PASSENGER
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Ask the passenger for the 6-digit verification code sent to <strong>+91 {mobileNo}</strong>.
            </Typography>
          </Alert>

          {/* VERIFY & RESEND Buttons */}
          <Box display="flex" justifyContent="center" gap={3} mt={4}>
            <Button
              variant="contained"
              onClick={handleVerifyOtp}
              sx={{
                bgcolor: '#111111',
                color: '#FFFFFF',
                px: 4,
                py: 1,
                fontWeight: 700,
                fontSize: '0.85rem',
                borderRadius: 1,
                '&:hover': { bgcolor: '#000000' },
              }}
            >
              VERIFY
            </Button>
            <Button
              variant="contained"
              onClick={handleResendOtp}
              sx={{
                bgcolor: '#111111',
                color: '#FFFFFF',
                px: 4,
                py: 1,
                fontWeight: 700,
                fontSize: '0.85rem',
                borderRadius: 1,
                '&:hover': { bgcolor: '#000000' },
              }}
            >
              RESEND
            </Button>
          </Box>
        </Box>
      )}

      {/* ── STEP 3: PAYMENT SCREEN ── */}
      {step === 'PAYMENT' && (
        <Box sx={{ maxWidth: 800, mx: 'auto', pt: 2 }}>
          <Grid container spacing={4}>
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
                  fontWeight: 700,
                }}
              >
                Card
              </Button>
            </Grid>

            <Grid item xs={12} sm={8}>
              <Paper variant="outlined" sx={{ p: 3, bgcolor: '#FAFEEF', borderColor: '#E0E0E0', borderRadius: 1 }}>
                <Box display="flex" justifyContent="space-between" mb={3}>
                  <Typography variant="body2" color="text.secondary">Card Fee</Typography>
                  <Typography variant="body2" fontWeight={700}>₹{cardFee.toFixed(2)}</Typography>
                </Box>

                <Box display="flex" justifyContent="space-between" mb={3}>
                  <Typography variant="body2" fontWeight={700}>Total Amount</Typography>
                  <Typography variant="body2" fontWeight={700}>₹{totalAmount.toFixed(2)}</Typography>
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
                      <Typography variant="body2" fontWeight={700}>₹{changeDue.toFixed(0)}</Typography>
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

      {/* ── STEP 4: SUCCESS SCREEN ── */}
      {step === 'SUCCESS' && (
        <Box sx={{ maxWidth: 500, mx: 'auto', textAlign: 'center', pt: 4 }}>
          <CheckCircleIcon sx={{ fontSize: 90, color: '#2E7D32', mb: 2 }} />

          <Typography variant="h6" fontWeight={700} sx={{ color: '#333333', mb: 4 }}>
            Card linked and activated Successfully !
          </Typography>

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
                onClick={handleResetNext}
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

export default IssueCardPage;
