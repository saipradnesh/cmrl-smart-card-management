import React from 'react';
import {
  Box,
  Typography,
  Grid,
  Divider,
  Chip,
  Paper,
  Button,
  CircularProgress,
} from '@mui/material';
import ArrowBackIcon    from '@mui/icons-material/ArrowBack';
import CheckCircleIcon  from '@mui/icons-material/CheckCircle';
import CreditCardIcon   from '@mui/icons-material/CreditCard';
import PersonIcon       from '@mui/icons-material/Person';
import BadgeIcon        from '@mui/icons-material/Badge';
import type { IssueCardRequest, CardType, CustomerCategory, IdType } from '../../types';
import { CMRL_COLORS } from '../../theme/theme';

// ── Label maps ────────────────────────────────────────────────
const CARD_TYPE_LABEL: Record<CardType, string> = {
  REGULAR:           'Regular',
  STUDENT:           'Student',
  SENIOR_CITIZEN:    'Senior Citizen',
  DIFFERENTLY_ABLED: 'Differently Abled',
  CORPORATE:         'Corporate',
  TOURIST:           'Tourist',
};

const CATEGORY_LABEL: Record<CustomerCategory, string> = {
  GENERAL:           'General',
  STUDENT:           'Student',
  SENIOR_CITIZEN:    'Senior Citizen',
  DIFFERENTLY_ABLED: 'Differently Abled',
  DEFENCE_PERSONNEL: 'Defence Personnel',
  CORPORATE:         'Corporate',
  TOURIST:           'Tourist',
};

const OVD_LABEL: Record<IdType, string> = {
  AADHAAR:          'Aadhaar',
  PAN_CARD:         'PAN Card',
  PASSPORT:         'Passport',
  VOTER_ID:         'Voter ID',
  DRIVING_LICENSE:  'Driving Licence',
  EMPLOYEE_ID:      'Employee ID',
};

// ── Row helper ────────────────────────────────────────────────
const ReviewRow: React.FC<{ label: string; value: string | undefined | null }> = ({
  label,
  value,
}) => (
  <Grid item xs={12} sm={6}>
    <Typography variant="caption" color="text.secondary" display="block">
      {label}
    </Typography>
    <Typography variant="body2" fontWeight={500}>
      {value || '—'}
    </Typography>
  </Grid>
);

// ── Section wrapper ───────────────────────────────────────────
const Section: React.FC<{
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}> = ({ title, icon, children }) => (
  <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 2 }}>
    <Box display="flex" alignItems="center" gap={1} mb={2}>
      <Box sx={{ color: 'primary.main' }}>{icon}</Box>
      <Typography variant="subtitle2" fontWeight={700} color="primary.dark">
        {title}
      </Typography>
    </Box>
    <Grid container spacing={2}>
      {children}
    </Grid>
  </Paper>
);

// ── Main ──────────────────────────────────────────────────────
interface ReviewScreenProps {
  formData: IssueCardRequest;
  onBack: () => void;
  onConfirm: () => void;
  isSubmitting: boolean;
}

const ReviewScreen: React.FC<ReviewScreenProps> = ({
  formData,
  onBack,
  onConfirm,
  isSubmitting,
}) => (
  <Box>
    {/* Header */}
    <Box
      sx={{
        background: `linear-gradient(135deg, ${CMRL_COLORS.metroBlue} 0%, #1976D2 100%)`,
        borderRadius: 2,
        p: 2.5,
        mb: 3,
        color: 'white',
        display: 'flex',
        alignItems: 'center',
        gap: 2,
      }}
    >
      <CheckCircleIcon sx={{ fontSize: 36 }} />
      <Box>
        <Typography variant="h6" fontWeight={700}>
          Review Application
        </Typography>
        <Typography variant="body2" sx={{ opacity: 0.85 }}>
          Please verify all details before issuing the card
        </Typography>
      </Box>
    </Box>

    <Box display="flex" flexDirection="column" gap={2.5}>
      {/* Card section */}
      <Section title="Card Details" icon={<CreditCardIcon />}>
        <ReviewRow label="Card Reference Number" value={formData.cardReferenceNumber} />
        <ReviewRow label="Card Type"             value={CARD_TYPE_LABEL[formData.cardType]} />
        <ReviewRow label="Customer Category"     value={CATEGORY_LABEL[formData.customerCategory]} />
      </Section>

      {/* Personal section */}
      <Section title="Personal Details" icon={<PersonIcon />}>
        <ReviewRow label="Title"           value={formData.title} />
        <ReviewRow label="First Name"      value={formData.firstName} />
        <ReviewRow label="Last Name"       value={formData.lastName} />
        <ReviewRow label="Gender"          value={formData.gender} />
        <ReviewRow label="Date of Birth"   value={formData.dateOfBirth} />
        <ReviewRow label="Mobile Number"   value={formData.mobileNumber} />
      </Section>

      {/* KYC / OVD section */}
      <Section title="KYC / Identity Documents" icon={<BadgeIcon />}>
        <ReviewRow label="PAN Number"   value={formData.pan} />
        <ReviewRow label="OVD Type"     value={formData.ovdType ? OVD_LABEL[formData.ovdType] : '—'} />
        <ReviewRow label="OVD Number"   value={formData.ovdNumber} />
      </Section>
    </Box>

    <Divider sx={{ my: 3 }} />

    {/* Issuance fee notice */}
    <Paper
      sx={{
        p: 2,
        mb: 3,
        bgcolor: 'warning.50',
        border: '1px solid',
        borderColor: 'warning.200',
        borderRadius: 2,
      }}
    >
      <Box display="flex" alignItems="center" justifyContent="space-between">
        <Typography variant="body2" fontWeight={500}>
          Card Issuance Fee
        </Typography>
        <Chip label="₹ 50.00" color="warning" size="small" />
      </Box>
      <Typography variant="caption" color="text.secondary">
        Collect payment before proceeding
      </Typography>
    </Paper>

    {/* Action buttons */}
    <Box display="flex" gap={2} justifyContent="flex-end">
      <Button
        variant="outlined"
        startIcon={<ArrowBackIcon />}
        onClick={onBack}
        disabled={isSubmitting}
      >
        Edit Details
      </Button>
      <Button
        variant="contained"
        size="large"
        onClick={onConfirm}
        disabled={isSubmitting}
        startIcon={
          isSubmitting
            ? <CircularProgress size={18} color="inherit" />
            : <CreditCardIcon />
        }
        sx={{ px: 4 }}
      >
        {isSubmitting ? 'Issuing Card…' : 'Confirm & Issue Card'}
      </Button>
    </Box>
  </Box>
);

export default ReviewScreen;
