import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Paper,
  Button,
  RadioGroup,
  FormControlLabel,
  Radio,
  Dialog,
  DialogContent,
  CircularProgress,
} from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { useSnackbar }  from 'notistack';
import CardReaderModal from '../../components/common/CardReaderModal';
import ServiceReadLoadingModal from '../../components/common/ServiceReadLoadingModal';

type ServiceCreationStep = 'FORM' | 'PROGRESS_MODAL' | 'SUCCESS';

/**
 * Authentic CMRL TOM — Service Creation Module
 * Matches exact reference screenshots:
 * 1. Screen 1: Language selection radio buttons (English / Hindi) + dark CONFIRM button.
 * 2. Screen 2: SERVICE CREATION progress modal with blue circular loading spinner:
 *    "Please wait , SERVICE CREATION command is in progress"
 * 3. Screen 3: Service Creation successful screen:
 *    - Large Green Checkmark Icon
 *    - "Service created and updated successful"
 */
const ServiceCreationPage: React.FC = () => {
  const { enqueueSnackbar } = useSnackbar();

  // Workflow State
  const [step, setStep] = useState<ServiceCreationStep>('FORM');
  const [language, setLanguage] = useState<'ENGLISH' | 'HINDI'>('ENGLISH');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isLoadingCommand, setIsLoadingCommand] = useState(false);

  // Trigger Service Creation Progress
  const handleConfirm = () => {
    setIsProcessing(true);
    setIsLoadingCommand(false);
    setStep('PROGRESS_MODAL');
  };

  const handleConfirmServiceModal = () => {
    setIsLoadingCommand(true);
    setTimeout(() => {
      setIsLoadingCommand(false);
      setIsProcessing(false);
      setStep('SUCCESS');
    }, 5000);
  };

  // Reset for next service creation
  const handleReset = () => {
    setStep('FORM');
    setIsProcessing(false);
  };

  return (
    <Box sx={{ width: '100%', minHeight: '80vh', bgcolor: '#FFFFFF', p: 3, borderRadius: 1 }}>
      {/* Title */}
      <Typography variant="h6" fontWeight={700} sx={{ color: '#333333', mb: 3 }}>
        Service creation
      </Typography>

      {/* ── STEP 1: FORM WITH LANGUAGE SELECTION & CONFIRM BUTTON ── */}
      {step === 'FORM' && (
        <Box sx={{ maxWidth: 800, mx: 'auto', pt: 2 }}>
          <Typography variant="body2" color="text.secondary" fontWeight={600} mb={2}>
            Language Selection
          </Typography>

          <RadioGroup
            value={language}
            onChange={(e) => setLanguage(e.target.value as 'ENGLISH' | 'HINDI')}
            sx={{ mb: 6 }}
          >
            <FormControlLabel
              value="ENGLISH"
              control={<Radio color="primary" />}
              label={<Typography variant="body1" fontWeight={600}>English</Typography>}
              sx={{ mb: 1 }}
            />
            <FormControlLabel
              value="HINDI"
              control={<Radio color="primary" />}
              label={<Typography variant="body1" fontWeight={600}>हिंदी</Typography>}
            />
          </RadioGroup>

          <Box display="flex" justifyContent="flex-end" mt={4}>
            <Button
              variant="contained"
              onClick={handleConfirm}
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
              CONFIRM
            </Button>
          </Box>
        </Box>
      )}

      {/* ── STEP 2: SERVICE CREATION PROGRESS MODAL ── */}
      <CardReaderModal
        open={isProcessing && step === 'PROGRESS_MODAL' && !isLoadingCommand}
        onConfirm={handleConfirmServiceModal}
        title="Service Creation — Service Read"
        subtitle="Place smart card on EDC"
      />

      {/* ── 5-SECOND SERVICE CREATION COMMAND LOADING MODAL ── */}
      <ServiceReadLoadingModal
        open={isLoadingCommand}
        message="Please wait , SERVICE CREATION command is in progress"
      />

      {/* ── STEP 3: SUCCESS SCREEN (Screenshot 2) ── */}
      {step === 'SUCCESS' && (
        <Box sx={{ maxWidth: 500, mx: 'auto', textAlign: 'center', pt: 8 }}>
          {/* Green Checkmark Icon */}
          <CheckCircleIcon sx={{ fontSize: 90, color: '#2E7D32', mb: 2 }} />

          <Typography variant="h6" fontWeight={700} sx={{ color: '#333333', mb: 4 }}>
            Service created and updated successful
          </Typography>

          <Button
            variant="contained"
            onClick={handleReset}
            sx={{
              bgcolor: '#111111',
              color: '#FFFFFF',
              borderRadius: 6,
              px: 4,
              py: 1,
              fontWeight: 700,
              fontSize: '0.85rem',
              '&:hover': { bgcolor: '#000000' },
            }}
          >
            CREATE ANOTHER SERVICE
          </Button>
        </Box>
      )}
    </Box>
  );
};

export default ServiceCreationPage;
