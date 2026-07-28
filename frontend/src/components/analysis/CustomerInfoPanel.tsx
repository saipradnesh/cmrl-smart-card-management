import React from 'react';
import {
  Box, Grid, Typography, Paper, Divider, Chip,
} from '@mui/material';
import PersonIcon      from '@mui/icons-material/Person';
import VerifiedIcon    from '@mui/icons-material/Verified';
import PendingIcon     from '@mui/icons-material/Pending';
import type { CardAnalysisCustomerInfo } from '../../types';
import { formatDate, formatDateTime } from '../../utils/formatUtils';

const CATEGORY_LABEL: Record<string, string> = {
  GENERAL: 'General', STUDENT: 'Student', SENIOR_CITIZEN: 'Senior Citizen',
  DIFFERENTLY_ABLED: 'Differently Abled', DEFENCE_PERSONNEL: 'Defence Personnel',
  CORPORATE: 'Corporate', TOURIST: 'Tourist',
};

const OVD_LABEL: Record<string, string> = {
  AADHAAR: 'Aadhaar', PAN_CARD: 'PAN Card', PASSPORT: 'Passport',
  VOTER_ID: 'Voter ID', DRIVING_LICENSE: 'Driving Licence', EMPLOYEE_ID: 'Employee ID',
};

const GENDER_LABEL: Record<string, string> = {
  MALE: 'Male', FEMALE: 'Female', OTHER: 'Other', PREFER_NOT_TO_SAY: 'Not Specified',
};

interface Props { customer: CardAnalysisCustomerInfo | null }

const InfoRow: React.FC<{ label: string; value: React.ReactNode }> = ({ label, value }) => (
  <Grid item xs={12} sm={6} md={4}>
    <Typography variant="caption" color="text.secondary" display="block">{label}</Typography>
    <Typography variant="body2" fontWeight={500}>{value ?? '—'}</Typography>
  </Grid>
);

const CustomerInfoPanel: React.FC<Props> = ({ customer }) => {
  if (!customer) {
    return (
      <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 2 }}>
        <Box display="flex" alignItems="center" gap={1} mb={1.5}>
          <PersonIcon color="action" />
          <Typography variant="subtitle1" fontWeight={700}>Customer Information</Typography>
        </Box>
        <Typography variant="body2" color="text.secondary">
          This is an anonymous card — no registered customer profile.
        </Typography>
      </Paper>
    );
  }

  const fullName = [customer.firstName, customer.lastName].filter(Boolean).join(' ');

  return (
    <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 2 }}>
      <Box display="flex" alignItems="center" gap={1} mb={2}>
        <PersonIcon color="primary" />
        <Typography variant="subtitle1" fontWeight={700}>Customer Information</Typography>
        <Box flex={1} />
        {customer.kycVerified ? (
          <Chip icon={<VerifiedIcon />} label="KYC Verified" color="success" size="small" />
        ) : (
          <Chip icon={<PendingIcon />} label="KYC Pending" color="warning" size="small" variant="outlined" />
        )}
      </Box>

      <Divider sx={{ mb: 2 }} />

      <Grid container spacing={2}>
        <InfoRow label="Full Name"         value={fullName} />
        <InfoRow label="Gender"            value={GENDER_LABEL[customer.gender] ?? customer.gender} />
        <InfoRow label="Date of Birth"     value={customer.dateOfBirth ? formatDate(customer.dateOfBirth) : '—'} />
        <InfoRow label="Mobile Number"     value={customer.mobileNumber} />
        <InfoRow label="Email"             value={customer.email ?? '—'} />
        <InfoRow label="Category"          value={CATEGORY_LABEL[customer.customerCategory] ?? customer.customerCategory} />
        <InfoRow label="ID Type"           value={OVD_LABEL[customer.idType] ?? customer.idType} />
        <InfoRow label="ID Number"         value={customer.idNumber} />
        {customer.kycVerified && customer.kycVerifiedAt && (
          <InfoRow label="KYC Verified At" value={formatDateTime(customer.kycVerifiedAt)} />
        )}
      </Grid>
    </Paper>
  );
};

export default CustomerInfoPanel;
