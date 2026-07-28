import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Paper,
  Button,
  Grid,
  Dialog,
  DialogContent,
  CircularProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
} from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { useSnackbar }  from 'notistack';
import { useShift }     from '../../context/ShiftContext';
import CardReaderModal from '../../components/common/CardReaderModal';
import ServiceReadLoadingModal from '../../components/common/ServiceReadLoadingModal';
import { PrintReceiptModal } from '../../components/common/PrintReceiptModal';

type CardAnalysisStep = 'SERVICE_READ' | 'CARD_DETAILS' | 'PAYMENT' | 'SUCCESS';

export type MismatchScenario =
  | 'EXIT_NO_ENTRY'
  | 'ENTRY_SAME_TIME'
  | 'OVERSTAY_SAME_STATION'
  | 'OVERSTAY_DIFF_STATION'
  | 'ENTRY_NO_EXIT';

interface MismatchConfig {
  label: string;
  status: string;
  statusColor: string;
  adjustment: string;
  penalty: number;
  adjustmentAmount: number;
  chipBalance: number;
  entryStation?: string;
  entryDateTime?: string;
  transactions: Array<{
    type: string;
    dateTime: string;
    amount: number;
    equipmentId: string;
    station: string;
  }>;
}

/**
 * Dynamic Realistic Date & Time Generator for CMRL Card Analysis
 * Business Rules for Overstay Penalties:
 * 1. Same Station Entry & Exit:
 *    - Free up to 20 minutes.
 *    - Beyond 20 minutes: ₹10 per hour (or part thereof), maximum ₹100.
 * 2. Different Station Entry & Exit:
 *    - Allowed travel time: 170 minutes (2 hrs 50 mins).
 *    - Beyond 170 minutes: ₹10 per hour (or part thereof), maximum ₹100.
 * 3. Exit Mismatch - No Entry / Entry Mismatch - No Exit:
 *    - Uses yesterday's date to represent unclosed prior journeys.
 */
export function getMismatchConfig(scenarioKey: MismatchScenario, now: Date = new Date()): MismatchConfig {
  const formatDate = (d: Date) => {
    const day = d.getDate().toString().padStart(2, '0');
    const month = (d.getMonth() + 1).toString().padStart(2, '0');
    const year = d.getFullYear();
    const hrs = d.getHours().toString().padStart(2, '0');
    const mins = d.getMinutes().toString().padStart(2, '0');
    const secs = d.getSeconds().toString().padStart(2, '0');
    return `${day}/${month}/${year} ${hrs}:${mins}:${secs}`;
  };

  switch (scenarioKey) {
    case 'EXIT_NO_ENTRY': {
      const yesterday1 = new Date(now.getTime() - 22 * 3600 * 1000);
      const yesterday2 = new Date(now.getTime() - 24 * 3600 * 1000);
      const yesterday3 = new Date(now.getTime() - 26 * 3600 * 1000);
      const dayBefore  = new Date(now.getTime() - 48 * 3600 * 1000);
      return {
        label: 'Exit Mismatch - No Entry',
        status: 'Exit Done',
        statusColor: 'success.main',
        adjustment: 'Exit Mismatch - No Entry',
        penalty: 0.0,
        adjustmentAmount: 16.0,
        chipBalance: 952.0,
        transactions: [
          { type: 'Exit done', dateTime: formatDate(yesterday1), amount: 16.0, equipmentId: '4220500', station: 'ARUMBAKKAM' },
          { type: 'Exit done', dateTime: formatDate(yesterday2), amount: 16.0, equipmentId: '4200500', station: 'ASHOK NAGAR' },
          { type: 'Exit done', dateTime: formatDate(yesterday3), amount: 16.0, equipmentId: '4220500', station: 'ARUMBAKKAM' },
          { type: 'Exit done', dateTime: formatDate(dayBefore),  amount: 8.0,  equipmentId: '4240500', station: 'KOYAMBEDU' },
        ],
      };
    }

    case 'ENTRY_SAME_TIME': {
      const entryTime = new Date(now.getTime() - (2 * 3600 + 15 * 60 * 1000));
      const prevTxn1 = new Date(now.getTime() - 18 * 3600 * 1000);
      const prevTxn2 = new Date(now.getTime() - 42 * 3600 * 1000);
      const prevTxn3 = new Date(now.getTime() - 66 * 3600 * 1000);
      return {
        label: 'Entry mismatch - Same time',
        status: 'Entry Done',
        statusColor: 'success.main',
        adjustment: 'Entry mismatch - Same time',
        penalty: 0.0,
        adjustmentAmount: 0.0,
        chipBalance: 266.0,
        entryStation: 'SAIDAPET',
        entryDateTime: formatDate(entryTime),
        transactions: [
          { type: 'Exit done', dateTime: formatDate(prevTxn1), amount: 24.0, equipmentId: '3070500', station: 'SAIDAPET' },
          { type: 'Exit done', dateTime: formatDate(prevTxn2), amount: 24.0, equipmentId: '3120500', station: 'LIC' },
          { type: 'Exit done', dateTime: formatDate(prevTxn3), amount: 24.0, equipmentId: '3120500', station: 'LIC' },
        ],
      };
    }

    case 'OVERSTAY_SAME_STATION': {
      // Entry 1 hour 15 mins (75 mins) ago today
      // Same station free limit: 20 mins. Overstay = 55 mins -> 1 hr -> ₹10.00 penalty
      const entryTime = new Date(now.getTime() - (75 * 60 * 1000));
      const diffMins = Math.max(0, Math.floor((now.getTime() - entryTime.getTime()) / (1000 * 60)));
      const freeMins = 20;
      const excessMins = Math.max(0, diffMins - freeMins);
      const overtimeHours = Math.ceil(excessMins / 60);
      const calculatedPenalty = Math.min(100, overtimeHours * 10); // ₹10.00

      const prevTxn1 = new Date(now.getTime() - 4 * 3600 * 1000);
      const prevTxn2 = new Date(now.getTime() - 28 * 3600 * 1000);
      const prevTxn3 = new Date(now.getTime() - 52 * 3600 * 1000);

      return {
        label: 'Same station - Overtime (Overstay >20 mins)',
        status: 'Entry Done',
        statusColor: 'success.main',
        adjustment: 'Same station - Overtime',
        penalty: calculatedPenalty,
        adjustmentAmount: 0.0,
        chipBalance: 48.0,
        entryStation: 'SAIDAPET',
        entryDateTime: formatDate(entryTime),
        transactions: [
          { type: 'Exit done', dateTime: formatDate(prevTxn1), amount: 32.0, equipmentId: '3070500', station: 'SAIDAPET' },
          { type: 'Exit done', dateTime: formatDate(prevTxn2), amount: 32.0, equipmentId: '3350500', station: 'NEW WASHERMENPET METRO' },
          { type: 'Exit done', dateTime: formatDate(prevTxn3), amount: 32.0, equipmentId: '3070500', station: 'SAIDAPET' },
        ],
      };
    }

    case 'OVERSTAY_DIFF_STATION': {
      // Entry 4 hours 45 mins (285 mins) ago today
      // Diff station free limit: 170 mins (2h 50m). Overstay = 115 mins -> 2 hrs -> ₹20.00 penalty
      const entryTime = new Date(now.getTime() - (285 * 60 * 1000));
      const diffMins = Math.max(0, Math.floor((now.getTime() - entryTime.getTime()) / (1000 * 60)));
      const freeMins = 170;
      const excessMins = Math.max(0, diffMins - freeMins);
      const overtimeHours = Math.ceil(excessMins / 60);
      const calculatedPenalty = Math.min(100, overtimeHours * 10); // ₹20.00

      const prevTxn1 = new Date(now.getTime() - 6 * 3600 * 1000);
      const prevTxn2 = new Date(now.getTime() - 30 * 3600 * 1000);

      return {
        label: 'Different station - Overtime (Overstay >170 mins)',
        status: 'Entry Done',
        statusColor: 'success.main',
        adjustment: 'Different station - Overtime',
        penalty: calculatedPenalty,
        adjustmentAmount: 0.0,
        chipBalance: 120.0,
        entryStation: 'SAIDAPET',
        entryDateTime: formatDate(entryTime),
        transactions: [
          { type: 'Exit done', dateTime: formatDate(prevTxn1), amount: 32.0, equipmentId: '3070500', station: 'SAIDAPET' },
          { type: 'Exit done', dateTime: formatDate(prevTxn2), amount: 40.0, equipmentId: '3120500', station: 'AIRPORT' },
        ],
      };
    }

    case 'ENTRY_NO_EXIT': {
      // Unclosed journey from yesterday at 18:21 (28 hours ago)
      const entryTime = new Date(now.getTime() - (28 * 3600 + 30 * 60 * 1000));
      const prevTxn1 = new Date(now.getTime() - 32 * 3600 * 1000);
      const prevTxn2 = new Date(now.getTime() - 54 * 3600 * 1000);
      const prevTxn3 = new Date(now.getTime() - 78 * 3600 * 1000);

      return {
        label: 'Entry mismatch - No Exit',
        status: 'Entry Done',
        statusColor: 'success.main',
        adjustment: 'Entry mismatch - No Exit',
        penalty: 0.0,
        adjustmentAmount: 32.0,
        chipBalance: 116.0,
        entryStation: 'LIC',
        entryDateTime: formatDate(entryTime),
        transactions: [
          { type: 'Exit done', dateTime: formatDate(prevTxn1), amount: 32.0, equipmentId: '3120500', station: 'LIC' },
          { type: 'Exit done', dateTime: formatDate(prevTxn2), amount: 32.0, equipmentId: '3010500', station: 'AIRPORT' },
          { type: 'Exit done', dateTime: formatDate(prevTxn3), amount: 32.0, equipmentId: '3120500', station: 'LIC' },
        ],
      };
    }
  }
}

export const MISMATCH_SCENARIO_OPTIONS: Array<{ key: MismatchScenario; label: string }> = [
  { key: 'EXIT_NO_ENTRY', label: 'Exit Mismatch - No Entry' },
  { key: 'ENTRY_SAME_TIME', label: 'Entry mismatch - Same time' },
  { key: 'OVERSTAY_SAME_STATION', label: 'Same station - Overtime (Overstay >20 mins)' },
  { key: 'OVERSTAY_DIFF_STATION', label: 'Different station - Overtime (Overstay >170 mins)' },
  { key: 'ENTRY_NO_EXIT', label: 'Entry mismatch - No Exit' },
];

/**
 * Authentic CMRL TOM — Card Analysis & Adjustment Module
 * Full support for CMRL Mismatch Types & Overstay Penalty Business Rules:
 * 1. Service Read loading modal ("Please Wait - Service Read is in progress")
 * 2. Mismatch Scenarios:
 *    - Exit Mismatch - No Entry (Penalty: ₹0.00, Adjustment: ₹16.00)
 *    - Entry mismatch - Same time (Penalty: ₹0.00, Adjustment: ₹0.00)
 *    - Same station - Overtime (Overstay >20 min: Penalty ₹10/hr up to max ₹100)
 *    - Different station - Overtime (Overstay >170 min: Penalty ₹10/hr up to max ₹100)
 *    - Entry mismatch - No Exit (Penalty: ₹0.00, Adjustment: ₹32.00)
 * 3. Payment / Penalty Deduction screen with Cash, Card, and Chip payment options
 * 4. Success screen displaying "Penalty & Adjustment complete" with receipt prompt (PRINT / SKIP)
 */
const CardAnalysisPage: React.FC = () => {
  const { recordTransaction } = useShift();
  const { enqueueSnackbar } = useSnackbar();

  // Workflow State
  const [step, setStep] = useState<CardAnalysisStep>('SERVICE_READ');
  const [isReading, setIsReading] = useState(true);
  const [isLoadingServiceRead, setIsLoadingServiceRead] = useState(false);

  // Selected Mismatch Scenario (Default to EXIT_NO_ENTRY as initial view)
  const [selectedScenarioKey, setSelectedScenarioKey] = useState<MismatchScenario>('EXIT_NO_ENTRY');
  const config = getMismatchConfig(selectedScenarioKey);

  // Dynamic Chip Balance state for live deduction simulation
  const [chipBalance, setChipBalance] = useState<number>(config.chipBalance);

  // Payment State — Chip only for Card Analysis (business rule)
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isPrinting, setIsPrinting] = useState(false);

  // Trigger Service Read Progress
  const handleStartServiceRead = (scenarioKey: MismatchScenario = selectedScenarioKey) => {
    setIsReading(true);
    setIsLoadingServiceRead(false);
    setStep('SERVICE_READ');
    const cfg = getMismatchConfig(scenarioKey);
    setChipBalance(cfg.chipBalance);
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

  const handleScenarioChange = (newKey: MismatchScenario) => {
    setSelectedScenarioKey(newKey);
    handleStartServiceRead(newKey);
  };

  // Step 2: Click ADJUST Button -> Move to Payment / Penalty Deduction
  const handleProceedToAdjust = () => {
    setStep('PAYMENT');
  };

  // Step 3: Pay & Deduct Penalty / Adjustment (Chip only — business rule)
  const handlePay = () => {
    const totalToDeduct = config.penalty + config.adjustmentAmount;
    if (chipBalance < totalToDeduct) {
      return;
    }
    setIsSubmitting(true);
    recordTransaction('cardAdjustment', totalToDeduct);
    setTimeout(() => {
      setIsSubmitting(false);
      setChipBalance((prev) => Math.max(0, prev - totalToDeduct));
      setStep('SUCCESS');
    }, 1500);
  };

  const getRandomScenarioKey = (): MismatchScenario => {
    const keys = MISMATCH_SCENARIO_OPTIONS.map((o) => o.key);
    const randomIndex = Math.floor(Math.random() * keys.length);
    return keys[randomIndex] || 'EXIT_NO_ENTRY';
  };

  // Step 4: Reset for Next Analysis — picks a random mismatch scenario each time
  const handleReset = () => {
    const randomKey = getRandomScenarioKey();
    setSelectedScenarioKey(randomKey);
    handleStartServiceRead(randomKey);
  };

  const totalAmountToPay = config.penalty + config.adjustmentAmount;

  return (
    <Box sx={{ width: '100%', minHeight: '80vh', bgcolor: '#FFFFFF', p: 3, borderRadius: 1 }}>
      <Typography variant="h6" fontWeight={700} sx={{ color: '#333333', mb: 3 }}>
        Card Analysis
      </Typography>

      <CardReaderModal
        open={isReading && step === 'SERVICE_READ'}
        onConfirm={handleConfirmServiceRead}
        title="Card Analysis — Service Read"
        subtitle="Place smart card on EDC"
      />

      <ServiceReadLoadingModal open={isLoadingServiceRead} />

      <Box sx={{ display: 'flex', gap: 4, alignItems: 'stretch' }}>
        <Box sx={{ width: '270px', flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 2, p: 2, bgcolor: '#F4F6F8', borderRadius: 2, borderRight: '2px solid #CBD5E1', minHeight: '60vh' }}>
          <Box sx={{ p: 2, bgcolor: '#F8FAFC', borderRadius: 2, border: '1px solid #CFD8DC' }}>
            <Typography variant="subtitle2" color="#37474F" fontWeight={700} gutterBottom>
              🎭 Mismatch Scenario
            </Typography>
            <FormControl size="small" fullWidth>
              <Select
                value={selectedScenarioKey}
                onChange={(e) => handleScenarioChange(e.target.value as MismatchScenario)}
                sx={{ bgcolor: '#FFFFFF', borderRadius: 1.5 }}
              >
                {MISMATCH_SCENARIO_OPTIONS.map((opt) => (
                  <MenuItem key={opt.key} value={opt.key}>
                    {opt.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>

          <Box sx={{ p: 2, bgcolor: '#FFF3E0', borderRadius: 2, border: '1px solid #FFB74D' }}>
            <Typography variant="subtitle2" color="#E65100" fontWeight={700} gutterBottom>
              ⚠️ Chip Payment Only
            </Typography>
            <Typography variant="caption" color="#BF360C" display="block">
              Penalties can only be deducted from the <strong>chip balance</strong>. Cash & card are <strong>not accepted</strong>.
            </Typography>
            <Typography variant="caption" color="#BF360C" display="block" mt={0.5}>
              If balance is insufficient, customer must <strong>top up first</strong>.
            </Typography>
          </Box>
        </Box>

        <Box sx={{ flex: 1, minWidth: 0 }}>
          {step === 'CARD_DETAILS' && (
            <Box sx={{ maxWidth: 800, pt: 1 }}>
              <Grid container spacing={3} mb={3}>
                <Grid item xs={12} sm={6}>
                  <Box mb={2}>
                    <Typography variant="caption" color="text.secondary" display="block">Ticket Type</Typography>
                    <Typography variant="subtitle1" fontWeight={700} color="#111111">Stored Value Pass</Typography>
                  </Box>
                  <Box mb={2}>
                    <Typography variant="caption" color="text.secondary" display="block">Chip Balance</Typography>
                    <Typography variant="subtitle1" fontWeight={700} color="#111111">₹ {chipBalance.toFixed(2)}</Typography>
                  </Box>
                  <Box mb={2}>
                    <Typography variant="caption" color="text.secondary" display="block">Status :</Typography>
                    <Typography variant="subtitle1" fontWeight={700} color={config.statusColor}>{config.status}</Typography>
                  </Box>
                  <Box mb={2}>
                    <Typography variant="caption" color="text.secondary" display="block">Adjustment</Typography>
                    <Typography variant="subtitle1" fontWeight={700} color="error.main">{config.adjustment}</Typography>
                  </Box>
                </Grid>
                <Grid item xs={12} sm={6}>
                  {config.entryStation && (
                    <Box mb={2}>
                      <Typography variant="caption" color="text.secondary" display="block">Entry Station</Typography>
                      <Typography variant="subtitle1" fontWeight={700} color="#111111">{config.entryStation}</Typography>
                    </Box>
                  )}
                  {config.entryDateTime && (
                    <Box mb={2}>
                      <Typography variant="caption" color="text.secondary" display="block">Entry Date & time</Typography>
                      <Typography variant="subtitle1" fontWeight={700} color="#111111">{config.entryDateTime}</Typography>
                    </Box>
                  )}
                  <Box mb={2}>
                    <Typography variant="caption" color="text.secondary" display="block">Penalty</Typography>
                    <Typography variant="subtitle1" fontWeight={700} color="#111111">₹ {config.penalty.toFixed(2)}</Typography>
                  </Box>
                  <Box mb={2}>
                    <Typography variant="caption" color="text.secondary" display="block">Adjustment amount</Typography>
                    <Typography variant="subtitle1" fontWeight={700} color="#111111">₹ {config.adjustmentAmount.toFixed(2)}</Typography>
                  </Box>
                </Grid>
              </Grid>

              <Typography variant="caption" fontWeight={700} color="text.secondary" sx={{ letterSpacing: 0.5, mb: 1, display: 'block' }}>
                LAST 4 TRANSACTIONS
              </Typography>

              <TableContainer component={Paper} variant="outlined" sx={{ mb: 4, borderRadius: 1 }}>
                <Table size="small">
                  <TableHead sx={{ bgcolor: '#FAFAFA' }}>
                    <TableRow>
                      <TableCell sx={{ fontSize: '0.75rem', fontWeight: 700, color: '#666666' }}>TRANSACTION TYPE</TableCell>
                      <TableCell sx={{ fontSize: '0.75rem', fontWeight: 700, color: '#666666' }}>DATE & TIME</TableCell>
                      <TableCell sx={{ fontSize: '0.75rem', fontWeight: 700, color: '#666666' }}>AMOUNT</TableCell>
                      <TableCell sx={{ fontSize: '0.75rem', fontWeight: 700, color: '#666666' }}>EQUIPMENT ID</TableCell>
                      <TableCell sx={{ fontSize: '0.75rem', fontWeight: 700, color: '#666666' }}>STATION</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {config.transactions.map((tx, idx) => (
                      <TableRow key={idx} hover>
                        <TableCell sx={{ fontSize: '0.8rem' }}>{tx.type}</TableCell>
                        <TableCell sx={{ fontSize: '0.8rem' }}>{tx.dateTime}</TableCell>
                        <TableCell sx={{ fontSize: '0.8rem', fontWeight: 600 }}>₹ {tx.amount.toFixed(2)}</TableCell>
                        <TableCell sx={{ fontSize: '0.8rem' }}>{tx.equipmentId}</TableCell>
                        <TableCell sx={{ fontSize: '0.8rem' }}>{tx.station}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>

              <Box display="flex" justifyContent="flex-end">
                <Button
                  variant="contained"
                  onClick={handleProceedToAdjust}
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
                  ADJUST
                </Button>
              </Box>
            </Box>
          )}

          {step === 'PAYMENT' && (
            <Box sx={{ maxWidth: 680, pt: 2 }}>
              <Grid container spacing={4}>
                <Grid item xs={12} sm={4}>
                  <Typography variant="caption" fontWeight={700} sx={{ color: '#666666', mb: 2, display: 'block' }}>
                    PAYMENT METHOD
                  </Typography>
                  <Button fullWidth disabled variant="outlined"
                    sx={{ bgcolor: '#F5F5F5', color: '#BBBBBB', py: 1.5, mb: 1.5, fontWeight: 700, border: 'none' }}>
                    Cash
                  </Button>
                  <Button fullWidth disabled variant="outlined"
                    sx={{ bgcolor: '#F5F5F5', color: '#BBBBBB', py: 1.5, mb: 1.5, fontWeight: 700, border: 'none' }}>
                    Card
                  </Button>
                  <Button fullWidth variant="contained"
                    sx={{ bgcolor: '#1565C0', color: '#FFFFFF', py: 1.5, fontWeight: 700, '&:hover': { bgcolor: '#1565C0' } }}>
                    Chip
                  </Button>
                </Grid>

                <Grid item xs={12} sm={8}>
                  <Paper variant="outlined" sx={{ p: 3, bgcolor: '#FAFEEF', borderColor: '#E0E0E0', borderRadius: 1 }}>
                    <Box display="flex" justifyContent="space-between" mb={3}>
                      <Typography variant="body2" color="text.secondary">Adjustment Amount</Typography>
                      <Typography variant="body2" fontWeight={700}>₹ {config.adjustmentAmount.toFixed(2)}</Typography>
                    </Box>
                    <Box display="flex" justifyContent="space-between" mb={3}>
                      <Typography variant="body2" color="text.secondary">Penalty</Typography>
                      <Typography variant="body2" fontWeight={700}>₹ {config.penalty.toFixed(2)}</Typography>
                    </Box>
                    <Box display="flex" justifyContent="space-between" mb={3}>
                      <Typography variant="body2" color="text.secondary">Available Chip Balance</Typography>
                      <Typography variant="body2" fontWeight={700} color={chipBalance < totalAmountToPay ? 'error.main' : 'success.main'}>
                        ₹ {chipBalance.toFixed(2)}
                      </Typography>
                    </Box>
                    <Box display="flex" justifyContent="space-between" mb={chipBalance < totalAmountToPay ? 2 : 0}>
                      <Typography variant="body2" fontWeight={700}>Total Amount</Typography>
                      <Typography variant="body2" fontWeight={700}>₹ {totalAmountToPay.toFixed(2)}</Typography>
                    </Box>
                    {chipBalance < totalAmountToPay && (
                      <Box sx={{ mt: 2, p: 1.5, bgcolor: '#FFEBEE', borderRadius: 1, border: '1px solid #EF9A9A' }}>
                        <Typography variant="caption" color="error.main" fontWeight={700} display="block">
                          ⛔ Insufficient Chip Balance
                        </Typography>
                        <Typography variant="caption" color="error.dark" display="block" mt={0.5}>
                          Chip balance (₹{chipBalance.toFixed(2)}) is below the required (₹{totalAmountToPay.toFixed(2)}). Customer must top up ₹{(totalAmountToPay - chipBalance).toFixed(2)} first.
                        </Typography>
                      </Box>
                    )}
                  </Paper>

                  <Box display="flex" justifyContent="flex-end" mt={4}>
                    <Button
                      variant="contained"
                      onClick={handlePay}
                      disabled={isSubmitting || chipBalance < totalAmountToPay}
                      sx={{
                        bgcolor: chipBalance < totalAmountToPay ? '#CCCCCC' : '#111111',
                        color: '#FFFFFF',
                        borderRadius: 6,
                        px: 5,
                        py: 1,
                        fontSize: '0.85rem',
                        fontWeight: 700,
                        '&:hover': { bgcolor: chipBalance < totalAmountToPay ? '#CCCCCC' : '#000000' },
                      }}
                    >
                      {isSubmitting ? 'PROCESSING...' : chipBalance < totalAmountToPay ? 'TOP UP REQUIRED' : 'PAY'}
                    </Button>
                  </Box>
                </Grid>
              </Grid>
            </Box>
          )}

          {step === 'SUCCESS' && (
            <Box sx={{ maxWidth: 500, textAlign: 'center', pt: 4 }}>
              <CheckCircleIcon sx={{ fontSize: 90, color: '#2E7D32', mb: 2 }} />
              <Typography variant="h6" fontWeight={700} sx={{ color: '#333333', mb: 4 }}>
                Penalty & Adjustment complete
              </Typography>
              <Paper variant="outlined" sx={{ p: 3, borderColor: '#1565C0', borderRadius: 1, bgcolor: '#FFFFFF', maxWidth: 340, mx: 'auto' }}>
                <Typography variant="body2" color="primary.main" fontWeight={700} mb={2.5}>
                  Do you want receipt?
                </Typography>
                <Box display="flex" justifyContent="center" gap={2}>
                  <Button
                    variant="outlined"
                    onClick={() => setIsPrinting(true)}
                    sx={{ borderRadius: 6, px: 3, color: '#666666', borderColor: '#CCCCCC', fontSize: '0.75rem', fontWeight: 700 }}
                  >
                    PRINT
                  </Button>
                  <Button
                    variant="contained"
                    onClick={handleReset}
                    sx={{ borderRadius: 6, px: 3, bgcolor: '#222222', color: '#FFFFFF', fontSize: '0.75rem', fontWeight: 700, '&:hover': { bgcolor: '#000000' } }}
                  >
                    SKIP
                  </Button>
                </Box>
              </Paper>
              <PrintReceiptModal open={isPrinting} onClose={() => setIsPrinting(false)} />
            </Box>
          )}
        </Box>
      </Box>
    </Box>
  );
};

export default CardAnalysisPage;
