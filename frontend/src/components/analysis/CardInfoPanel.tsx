import React from 'react';
import {
  Box, Grid, Typography, Chip, Paper, Divider, LinearProgress, Tooltip,
} from '@mui/material';
import CreditCardIcon  from '@mui/icons-material/CreditCard';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import type { CardAnalysisCardInfo, CardStatus } from '../../types';
import { formatCurrency, formatDate, formatDateTime } from '../../utils/formatUtils';
import { CMRL_COLORS } from '../../theme/theme';

const STATUS_COLOR: Record<CardStatus, 'success' | 'error' | 'warning' | 'default'> = {
  ACTIVE:   'success',
  INACTIVE: 'default',
  BLOCKED:  'error',
  EXPIRED:  'warning',
  LOST:     'error',
  DAMAGED:  'warning',
};

const CARD_TYPE_LABEL: Record<string, string> = {
  REGULAR: 'Regular', STUDENT: 'Student', SENIOR_CITIZEN: 'Senior Citizen',
  DIFFERENTLY_ABLED: 'Differently Abled', CORPORATE: 'Corporate', TOURIST: 'Tourist',
};

interface CardInfoPanelProps { card: CardAnalysisCardInfo }

const InfoRow: React.FC<{ label: string; value: React.ReactNode }> = ({ label, value }) => (
  <Grid item xs={12} sm={6} md={4}>
    <Typography variant="caption" color="text.secondary" display="block">{label}</Typography>
    <Typography variant="body2" fontWeight={500}>{value}</Typography>
  </Grid>
);

const CardInfoPanel: React.FC<CardInfoPanelProps> = ({ card }) => {
  const expiryWarning = !card.isExpired && card.daysToExpiry <= 30;

  return (
    <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 2 }}>
      <Box display="flex" alignItems="center" gap={1} mb={2}>
        <CreditCardIcon color="primary" />
        <Typography variant="subtitle1" fontWeight={700}>Card Information</Typography>
        <Box flex={1} />
        <Chip
          label={card.cardStatus}
          color={STATUS_COLOR[card.cardStatus]}
          size="small"
          sx={{ fontWeight: 600 }}
        />
        {card.isExpired && (
          <Chip label="EXPIRED" color="error" size="small" variant="outlined" />
        )}
      </Box>

      {/* Visual card */}
      <Box
        sx={{
          background: card.cardStatus === 'ACTIVE'
            ? `linear-gradient(135deg, ${CMRL_COLORS.metroBlue} 0%, #1976D2 100%)`
            : 'linear-gradient(135deg, #616161 0%, #9E9E9E 100%)',
          borderRadius: 2, p: 2.5, mb: 2.5, color: 'white',
          position: 'relative', overflow: 'hidden',
          '&::after': {
            content: '""', position: 'absolute',
            top: -30, right: -30, width: 120, height: 120,
            borderRadius: '50%', bgcolor: 'rgba(255,255,255,0.07)',
          },
        }}
      >
        <Typography variant="caption" sx={{ opacity: 0.7, letterSpacing: 2, display: 'block' }}>
          CHENNAI METRO RAIL LIMITED
        </Typography>
        <Typography variant="h6" fontFamily="monospace" fontWeight={700} mt={1} letterSpacing={1.5}>
          {card.cardNumber.replace(/(.{4})/g, '$1 ').trim()}
        </Typography>
        <Box display="flex" justifyContent="space-between" alignItems="flex-end" mt={1.5}>
          <Box>
            <Typography variant="caption" sx={{ opacity: 0.7 }}>HOLDER</Typography>
            <Typography variant="body2" fontWeight={600}>{card.holderName}</Typography>
          </Box>
          <Box textAlign="right">
            <Typography variant="caption" sx={{ opacity: 0.7 }}>VALID THRU</Typography>
            <Typography variant="body2" fontWeight={600}>{formatDate(card.expiryDate)}</Typography>
          </Box>
          <Box textAlign="right">
            <Typography variant="caption" sx={{ opacity: 0.7 }}>TYPE</Typography>
            <Typography variant="body2" fontWeight={600}>
              {CARD_TYPE_LABEL[card.cardType] ?? card.cardType}
            </Typography>
          </Box>
        </Box>
      </Box>

      {/* Expiry warning bar */}
      {expiryWarning && (
        <Box mb={2} p={1} sx={{ bgcolor: 'warning.50', border: '1px solid', borderColor: 'warning.200', borderRadius: 1 }}>
          <Box display="flex" alignItems="center" gap={1} mb={0.5}>
            <WarningAmberIcon color="warning" fontSize="small" />
            <Typography variant="caption" color="warning.dark" fontWeight={600}>
              Card expires in {card.daysToExpiry} day{card.daysToExpiry !== 1 ? 's' : ''}
            </Typography>
          </Box>
          <Tooltip title={`${card.daysToExpiry} days remaining out of 5 years`}>
            <LinearProgress
              variant="determinate"
              value={Math.max(0, (card.daysToExpiry / 1825) * 100)}
              color="warning"
              sx={{ height: 4, borderRadius: 2 }}
            />
          </Tooltip>
        </Box>
      )}

      <Divider sx={{ mb: 2 }} />

      <Grid container spacing={2}>
        <InfoRow label="Card Number"   value={<Box fontFamily="monospace">{card.cardNumber}</Box>} />
        <InfoRow label="Card Type"     value={CARD_TYPE_LABEL[card.cardType] ?? card.cardType} />
        <InfoRow label="Mobile"        value={card.mobileNumber ?? '—'} />
        <InfoRow label="Issue Date"    value={formatDate(card.issueDate)} />
        <InfoRow label="Expiry Date"   value={formatDate(card.expiryDate)} />
        <InfoRow label="Total Trips"   value={card.tripCount.toLocaleString('en-IN')} />
        <InfoRow label="Total Recharged" value={formatCurrency(card.totalRecharged)} />
        <InfoRow label="Last Updated"  value={formatDateTime(card.updatedAt)} />
      </Grid>
    </Paper>
  );
};

export default CardInfoPanel;
