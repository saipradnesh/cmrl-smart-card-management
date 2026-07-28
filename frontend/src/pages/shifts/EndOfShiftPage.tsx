import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Grid,
} from '@mui/material';
import { useSnackbar } from 'notistack';
import { PrintReceiptModal } from '../../components/common/PrintReceiptModal';
import { useAuth } from '../../context/AuthContext';
import { useShift, ShiftRecordItem } from '../../context/ShiftContext';
import { generateEosPdfReport } from '../../utils/generateEosPdfReport';

/**
 * Authentic CMRL TOM — EOS Report Module
 * Tracks REAL-TIME transactions performed by the active working operator in the app!
 * Shift ID: 59 (active operator shift)
 * Operator ID: EMP003 (active working operator ID)
 * Real live timestamps & live count/amount accumulators.
 */
const EndOfShiftPage: React.FC = () => {
  const { operator } = useAuth();
  const { currentShift, shiftHistory } = useShift();
  const { enqueueSnackbar } = useSnackbar();

  const now = new Date();
  const todayStr = `${now.getFullYear()}-${(now.getMonth() + 1).toString().padStart(2, '0')}-${now.getDate().toString().padStart(2, '0')}`;

  const [startDate, setStartDate] = useState<string>(todayStr);
  const [endDate, setEndDate] = useState<string>(todayStr);

  // Combine real-time current shift with historical shifts
  const allShifts: ShiftRecordItem[] = [
    currentShift,
    ...shiftHistory.filter((s) => s.shiftId !== currentShift.shiftId),
  ];

  const [selectedShiftId, setSelectedShiftId] = useState<number>(currentShift.shiftId);
  const [isPrinting, setIsPrinting] = useState<boolean>(false);

  const selectedShift = allShifts.find((s) => s.shiftId === selectedShiftId) || currentShift;
  const t = selectedShift.txns;

  const totalCashCount = t.issueSvCash.count + t.topUpSvCash.count + t.cardReplacementCash.count + t.cardAdjustment.count;
  const totalCashAmount = t.issueSvCash.amount + t.topUpSvCash.amount + t.cardReplacementCash.amount + t.cardAdjustment.amount;

  const totalNonCashCount = t.issueSvNonCash.count + t.topUpSvNonCash.count + t.cardReplacementNonCash.count;
  const totalNonCashAmount = t.issueSvNonCash.amount + t.topUpSvNonCash.amount + t.cardReplacementNonCash.amount;

  const shiftTotalCount = totalCashCount + totalNonCashCount;
  const shiftTotalAmount = totalCashAmount + totalNonCashAmount;

  const handlePrint = () => {
    setIsPrinting(true);
  };
  const handlePrintComplete = () => {
    generateEosPdfReport({
      shiftRecord: selectedShift,
      stationName: 'KOYAMBEDU',
      stationId: '24',
      equipmentId: '4240105',
      stockEntry: 800,
      stockRemaining: 600,
    });
    enqueueSnackbar('End of Shift Report PDF generated and downloaded successfully!', { variant: 'success' });
  };

  return (
    <Box sx={{ width: '100%', minHeight: '80vh', bgcolor: '#FFFFFF', p: 3, borderRadius: 1 }}>
      {/* Title */}
      <Typography variant="h6" fontWeight={700} sx={{ color: '#333333', mb: 3 }}>
        EOS Report
      </Typography>

      {/* Main Container Card */}
      <Paper variant="outlined" sx={{ p: 3, borderRadius: 2, bgcolor: '#FFFFFF', borderColor: '#E0E0E0' }}>
        
        {/* Header Bar: Shift History Title & Date Pickers */}
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3} flexWrap="wrap" gap={2}>
          <Typography variant="subtitle1" fontWeight={700} sx={{ color: '#666666' }}>
            Shift History
          </Typography>

          {/* Date Pickers */}
          <Box display="flex" gap={2} alignItems="center">
            <Box>
              <Typography variant="caption" fontWeight={700} color="text.secondary" display="block" mb={0.5} align="center">
                SHIFT START
              </Typography>
              <TextField
                type="date"
                size="small"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                sx={{
                  bgcolor: '#FFFFFF',
                  width: 170,
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 1.5,
                    borderColor: '#1565C0',
                    fontSize: '0.85rem',
                    fontWeight: 600,
                  },
                }}
              />
            </Box>

            <Box>
              <Typography variant="caption" fontWeight={700} color="text.secondary" display="block" mb={0.5} align="center">
                SHIFT END
              </Typography>
              <TextField
                type="date"
                size="small"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                sx={{
                  bgcolor: '#FFFFFF',
                  width: 170,
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 1.5,
                    fontSize: '0.85rem',
                    fontWeight: 600,
                  },
                }}
              />
            </Box>
          </Box>
        </Box>

        {/* 2-Column Split: Shift History Table (Left) & Transaction Summary (Right) */}
        <Grid container spacing={3}>
          
          {/* Left Column: Shift History Table */}
          <Grid item xs={12} md={6}>
            <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 1.5, borderColor: '#E0E0E0', maxHeight: 420 }}>
              <Table size="small" stickyHeader>
                <TableHead sx={{ bgcolor: '#FAFAFA' }}>
                  <TableRow>
                    <TableCell sx={{ fontSize: '0.7rem', fontWeight: 800, color: '#333333' }}>SHIFT ID</TableCell>
                    <TableCell sx={{ fontSize: '0.7rem', fontWeight: 800, color: '#333333' }}>OPERATOR ID</TableCell>
                    <TableCell sx={{ fontSize: '0.7rem', fontWeight: 800, color: '#333333' }}>SHIFT START</TableCell>
                    <TableCell sx={{ fontSize: '0.7rem', fontWeight: 800, color: '#333333' }}>SHIFT END</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {allShifts.map((s) => {
                    const isSelected = s.shiftId === selectedShiftId;
                    return (
                      <TableRow
                        key={s.shiftId}
                        onClick={() => setSelectedShiftId(s.shiftId)}
                        sx={{
                          cursor: 'pointer',
                          bgcolor: isSelected ? '#54C085' : 'transparent',
                          '&:hover': {
                            bgcolor: isSelected ? '#43B074' : '#F5F5F5',
                          },
                          transition: 'background-color 0.15s ease',
                        }}
                      >
                        <TableCell sx={{ fontSize: '0.75rem', fontWeight: isSelected ? 800 : 500, color: isSelected ? '#FFFFFF' : '#333333' }}>
                          {s.shiftId}
                        </TableCell>
                        <TableCell sx={{ fontSize: '0.75rem', fontWeight: isSelected ? 800 : 500, color: isSelected ? '#FFFFFF' : '#333333' }}>
                          {s.operatorId}
                        </TableCell>
                        <TableCell sx={{ fontSize: '0.75rem', fontWeight: isSelected ? 800 : 500, color: isSelected ? '#FFFFFF' : '#333333' }}>
                          {s.shiftStart}
                        </TableCell>
                        <TableCell sx={{ fontSize: '0.75rem', fontWeight: isSelected ? 800 : 500, color: isSelected ? '#FFFFFF' : '#333333' }}>
                          {s.shiftEnd}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </TableContainer>
          </Grid>

          {/* Right Column: Transaction Summary Table */}
          <Grid item xs={12} md={6}>
            <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 1.5, borderColor: '#E0E0E0', mb: 3 }}>
              <Table size="small">
                <TableHead sx={{ bgcolor: '#FAFAFA' }}>
                  <TableRow>
                    <TableCell sx={{ fontSize: '0.7rem', fontWeight: 800, color: '#333333' }}>TXN TYPE</TableCell>
                    <TableCell align="right" sx={{ fontSize: '0.7rem', fontWeight: 800, color: '#333333' }}>COUNT</TableCell>
                    <TableCell align="right" sx={{ fontSize: '0.7rem', fontWeight: 800, color: '#333333' }}>AMOUNT</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  <TableRow>
                    <TableCell sx={{ fontSize: '0.75rem', color: '#555555' }}>Issue SV - Cash</TableCell>
                    <TableCell align="right" sx={{ fontSize: '0.75rem', fontWeight: 600 }}>{t.issueSvCash.count}</TableCell>
                    <TableCell align="right" sx={{ fontSize: '0.75rem', fontWeight: 600 }}>₹{t.issueSvCash.amount.toFixed(2)}</TableCell>
                  </TableRow>

                  <TableRow>
                    <TableCell sx={{ fontSize: '0.75rem', color: '#555555' }}>Top up SV - Cash</TableCell>
                    <TableCell align="right" sx={{ fontSize: '0.75rem', fontWeight: 600 }}>{t.topUpSvCash.count}</TableCell>
                    <TableCell align="right" sx={{ fontSize: '0.75rem', fontWeight: 600 }}>₹{t.topUpSvCash.amount.toFixed(2)}</TableCell>
                  </TableRow>

                  <TableRow>
                    <TableCell sx={{ fontSize: '0.75rem', color: '#555555' }}>Card Replacement - Cash</TableCell>
                    <TableCell align="right" sx={{ fontSize: '0.75rem', fontWeight: 600 }}>{t.cardReplacementCash.count}</TableCell>
                    <TableCell align="right" sx={{ fontSize: '0.75rem', fontWeight: 600 }}>₹{t.cardReplacementCash.amount.toFixed(2)}</TableCell>
                  </TableRow>

                  <TableRow>
                    <TableCell sx={{ fontSize: '0.75rem', color: '#555555' }}>Card Adjustment</TableCell>
                    <TableCell align="right" sx={{ fontSize: '0.75rem', fontWeight: 600 }}>{t.cardAdjustment.count}</TableCell>
                    <TableCell align="right" sx={{ fontSize: '0.75rem', fontWeight: 600 }}>₹{t.cardAdjustment.amount.toFixed(2)}</TableCell>
                  </TableRow>

                  <TableRow>
                    <TableCell sx={{ fontSize: '0.75rem', color: '#555555' }}>Issue SV - Non Cash</TableCell>
                    <TableCell align="right" sx={{ fontSize: '0.75rem', fontWeight: 600 }}>{t.issueSvNonCash.count}</TableCell>
                    <TableCell align="right" sx={{ fontSize: '0.75rem', fontWeight: 600 }}>₹{t.issueSvNonCash.amount.toFixed(2)}</TableCell>
                  </TableRow>

                  <TableRow>
                    <TableCell sx={{ fontSize: '0.75rem', color: '#555555' }}>Top up SV - Non Cash</TableCell>
                    <TableCell align="right" sx={{ fontSize: '0.75rem', fontWeight: 600 }}>{t.topUpSvNonCash.count}</TableCell>
                    <TableCell align="right" sx={{ fontSize: '0.75rem', fontWeight: 600 }}>₹{t.topUpSvNonCash.amount.toFixed(2)}</TableCell>
                  </TableRow>

                  <TableRow>
                    <TableCell sx={{ fontSize: '0.75rem', color: '#555555' }}>Card Replacement - Non Cash</TableCell>
                    <TableCell align="right" sx={{ fontSize: '0.75rem', fontWeight: 600 }}>{t.cardReplacementNonCash.count}</TableCell>
                    <TableCell align="right" sx={{ fontSize: '0.75rem', fontWeight: 600 }}>₹{t.cardReplacementNonCash.amount.toFixed(2)}</TableCell>
                  </TableRow>

                  <TableRow sx={{ bgcolor: '#FAFEEF' }}>
                    <TableCell sx={{ fontSize: '0.75rem', fontWeight: 700, color: '#333333' }}>Total Cash</TableCell>
                    <TableCell align="right" sx={{ fontSize: '0.75rem', fontWeight: 700 }}>{totalCashCount}</TableCell>
                    <TableCell align="right" sx={{ fontSize: '0.75rem', fontWeight: 700 }}>₹{totalCashAmount.toFixed(2)}</TableCell>
                  </TableRow>

                  <TableRow sx={{ bgcolor: '#FAFEEF' }}>
                    <TableCell sx={{ fontSize: '0.75rem', fontWeight: 700, color: '#333333' }}>Total Non-Cash</TableCell>
                    <TableCell align="right" sx={{ fontSize: '0.75rem', fontWeight: 700 }}>{totalNonCashCount}</TableCell>
                    <TableCell align="right" sx={{ fontSize: '0.75rem', fontWeight: 700 }}>₹{totalNonCashAmount.toFixed(2)}</TableCell>
                  </TableRow>

                  <TableRow sx={{ bgcolor: '#FFFFFF' }}>
                    <TableCell sx={{ fontSize: '0.85rem', fontWeight: 800, color: '#111111', pt: 2.5 }}>Shift total</TableCell>
                    <TableCell align="right" sx={{ fontSize: '0.85rem', fontWeight: 800, color: '#111111', pt: 2.5 }}>{shiftTotalCount}</TableCell>
                    <TableCell align="right" sx={{ fontSize: '0.85rem', fontWeight: 800, color: '#111111', pt: 2.5 }}>{shiftTotalAmount.toFixed(2)}</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </TableContainer>

            {/* Bottom Right PRINT Action Button */}
            <Box display="flex" justifyContent="flex-end">
              <Button
                variant="contained"
                onClick={handlePrint}
                sx={{
                  bgcolor: '#000000',
                  color: '#FFFFFF',
                  borderRadius: 6,
                  px: 6,
                  py: 1,
                  fontSize: '0.85rem',
                  fontWeight: 800,
                  letterSpacing: 0.5,
                  '&:hover': { bgcolor: '#222222' },
                }}
              >
                PRINT
              </Button>
            </Box>
          </Grid>
        </Grid>
      </Paper>

      {/* 5-Second Printing Receipt Animation Modal + PDF Generation */}
      <PrintReceiptModal
        open={isPrinting}
        onClose={() => setIsPrinting(false)}
        onComplete={handlePrintComplete}
      />
    </Box>
  );
};

export default EndOfShiftPage;
