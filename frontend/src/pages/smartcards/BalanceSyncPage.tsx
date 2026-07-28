import React, { useState } from 'react';
import {
  Box,
  Typography,
  Paper,
  Button,
} from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { useSnackbar }  from 'notistack';
import CardReaderModal from '../../components/common/CardReaderModal';
import ServiceReadLoadingModal from '../../components/common/ServiceReadLoadingModal';
import { PrintReceiptModal } from '../../components/common/PrintReceiptModal';

type SyncStep = 'SERVICE_READ' | 'MONEY_ADD' | 'SUCCESS';

/**
 * Authentic CMRL TOM — Balance Sync Module
 * Enforces business rule: Maximum Chip Balance is ₹2000.00.
 * Excess host balance beyond ₹2000 remains in Host Balance.
 */
const BalanceSyncPage: React.FC = () => {
  const { enqueueSnackbar } = useSnackbar();
  const MAX_CHIP_BALANCE = 2000.0;

  // Workflow Step State
  const [step, setStep] = useState<SyncStep>('SERVICE_READ');
  const [isReading, setIsReading] = useState(true);
  const [isLoadingServiceRead, setIsLoadingServiceRead] = useState(false);
  const [isLoadingMoneyAdd, setIsLoadingMoneyAdd] = useState(false);
  const [isPrinting, setIsPrinting] = useState(false);

  // Initial balance values before sync:
  // E.g. Host balance = ₹500.0, Chip balance = ₹1700.0, Total = ₹2200.0
  const [hostBalance, setHostBalance] = useState<number>(200.0);
  const [chipBalance, setChipBalance] = useState<number>(2000.0);
  const [totalBalance, setTotalBalance] = useState<number>(2200.0);

  // Trigger Service Read Progress
  const handleStartSync = () => {
    setIsReading(true);
    setIsLoadingServiceRead(false);
    setIsLoadingMoneyAdd(false);
    setStep('SERVICE_READ');
  };

  const handleConfirmServiceRead = () => {
    setIsReading(false);
    setIsLoadingServiceRead(true);
    setTimeout(() => {
      setIsLoadingServiceRead(false);
      setStep('MONEY_ADD');
      setIsLoadingMoneyAdd(true);

      // Perform sync following ₹2000 max chip balance business rule
      setTimeout(() => {
        setIsLoadingMoneyAdd(false);
        setStep('SUCCESS');

        // Initial scenario before sync simulation:
        const initialChip = 1700.0;
        const initialHost = 500.0;
        const total = initialChip + initialHost; // 2200.0

        const syncedChip = Math.min(MAX_CHIP_BALANCE, total); // 2000.0
        const syncedHost = Math.max(0, total - MAX_CHIP_BALANCE); // 200.0

        setChipBalance(syncedChip);
        setHostBalance(syncedHost);
        setTotalBalance(total);
      }, 5000);
    }, 5000);
  };

  // Auto-start sync workflow when page loads
  React.useEffect(() => {
    handleStartSync();
  }, []);

  // Reset for Next Balance Sync
  const handleReset = () => {
    handleStartSync();
  };

  return (
    <Box sx={{ width: '100%', minHeight: '80vh', bgcolor: '#FFFFFF', p: 3, borderRadius: 1 }}>
      {/* Header Title */}
      <Typography variant="h6" fontWeight={700} sx={{ color: '#333333', mb: 3 }}>
        Balance Sync
      </Typography>

      {/* ── STEP 1: SERVICE READ PROGRESS MODAL (GIF) ── */}
      <CardReaderModal
        open={isReading && step === 'SERVICE_READ' && !isLoadingServiceRead}
        onConfirm={handleConfirmServiceRead}
        title="Balance Sync — Service Read"
        subtitle="Place smart card on EDC"
      />

      {/* ── 5-SECOND SERVICE READ LOADING MODAL ── */}
      <ServiceReadLoadingModal
        open={isLoadingServiceRead}
        message="Please wait, Service read is in progress"
      />

      {/* ── 5-SECOND MONEY ADD (BALANCE SYNC) LOADING MODAL ── */}
      <ServiceReadLoadingModal
        open={isLoadingMoneyAdd}
        message="Please wait, MONEY ADD (BALANCE SYNC) is in progress"
      />

      {/* ── 2-COLUMN LAYOUT ── */}
      <Box sx={{ display: 'flex', gap: 4, alignItems: 'stretch' }}>

        {/* ══ LEFT SIDEBAR ══ */}
        <Box sx={{ width: '270px', flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 2, p: 2, bgcolor: '#F4F6F8', borderRadius: 2, borderRight: '2px solid #CBD5E1', minHeight: '60vh' }}>
          {/* 💡 Business Rule Box */}
          <Box sx={{ p: 2, bgcolor: '#FFF8E1', borderRadius: 2, border: '1px solid #FFE082' }}>
            <Typography variant="subtitle2" color="#B78103" fontWeight={700} gutterBottom>
              💡 Chip Balance Limit
            </Typography>
            <Typography variant="caption" color="#5D4037" display="block">
              Maximum chip balance is <strong>₹{MAX_CHIP_BALANCE.toFixed(0)}</strong>.
            </Typography>
            <Typography variant="caption" color="#5D4037" display="block" mt={0.5}>
              Balance sync transfers host balance to chip <strong>up to ₹{MAX_CHIP_BALANCE.toFixed(0)}</strong>. Any excess balance remains safely in host balance.
            </Typography>
          </Box>
        </Box>

        {/* ══ RIGHT MAIN CONTENT AREA ══ */}
        <Box sx={{ flex: 1, minWidth: 0 }}>
          {/* ── STEP 3: BALANCE SYNC SUCCESS SCREEN ── */}
          {step === 'SUCCESS' && (
            <Box sx={{ maxWidth: 520, mx: 'auto', textAlign: 'center', pt: 4 }}>
              {/* Large Green Checkmark */}
              <CheckCircleIcon sx={{ fontSize: 90, color: '#2E7D32', mb: 2 }} />

              <Typography variant="h6" fontWeight={700} sx={{ color: '#333333', mb: 4 }}>
                Balance synced Successfully!
              </Typography>

              {/* Balance Details Box */}
              <Paper
                variant="outlined"
                sx={{
                  p: 3,
                  mb: 4,
                  bgcolor: '#EDE7F6',
                  borderColor: '#D1C4E9',
                  borderRadius: 1,
                  maxWidth: 380,
                  mx: 'auto',
                }}
              >
                <Box display="flex" justifyContent="space-between" mb={1.5}>
                  <Typography variant="body2" color="text.secondary">Host balance :</Typography>
                  <Typography variant="body2" fontWeight={700}>₹{hostBalance.toFixed(1)}</Typography>
                </Box>

                <Box display="flex" justifyContent="space-between" mb={1.5}>
                  <Typography variant="body2" color="text.secondary">Chip balance :</Typography>
                  <Typography variant="body2" fontWeight={700} color="primary.main">₹{chipBalance.toFixed(1)}</Typography>
                </Box>

                <Box display="flex" justifyContent="space-between">
                  <Typography variant="body2" color="text.secondary">Total Balance :</Typography>
                  <Typography variant="body2" fontWeight={700}>₹{totalBalance.toFixed(1)}</Typography>
                </Box>
              </Paper>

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

export default BalanceSyncPage;

