import React from 'react';
import {
  Box, Grid, Typography, Paper, Divider, Chip, Tooltip,
} from '@mui/material';
import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet';
import SyncIcon                 from '@mui/icons-material/Sync';
import SyncProblemIcon          from '@mui/icons-material/SyncProblem';
import type { CardAnalysisBalanceInfo } from '../../types';
import { formatCurrency } from '../../utils/formatUtils';

interface Props { balance: CardAnalysisBalanceInfo }

/**
 * Balance Comparison panel — shows chip balance vs host balance.
 *
 * In a software-only system both are equal. The panel surface exists
 * so a real AFC integration can populate them independently.
 */
const BalanceComparisonPanel: React.FC<Props> = ({ balance }) => {
  const totalActivity = balance.totalRecharged + balance.totalSpent;
  const rechargedPct  = totalActivity > 0
    ? Math.round((balance.totalRecharged / totalActivity) * 100)
    : 0;

  return (
    <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 2 }}>
      <Box display="flex" alignItems="center" gap={1} mb={2}>
        <AccountBalanceWalletIcon color="primary" />
        <Typography variant="subtitle1" fontWeight={700}>
          Balance Comparison
        </Typography>
        <Box flex={1} />
        <Tooltip title={balance.inSync ? 'Chip and host balances match' : 'Balances differ — review required'}>
          <Chip
            icon={balance.inSync ? <SyncIcon /> : <SyncProblemIcon />}
            label={balance.inSync ? 'In Sync' : 'Out of Sync'}
            color={balance.inSync ? 'success' : 'error'}
            size="small"
          />
        </Tooltip>
      </Box>

      <Divider sx={{ mb: 2 }} />

      {/* Main balance figures */}
      <Grid container spacing={2} mb={2}>
        {/* Chip balance */}
        <Grid item xs={12} sm={4}>
          <Paper
            elevation={0}
            sx={{
              p: 2, textAlign: 'center', borderRadius: 2,
              bgcolor: 'primary.50',
              border: '1px solid', borderColor: 'primary.100',
            }}
          >
            <Typography variant="caption" color="text.secondary" display="block" mb={0.5}>
              Chip Balance
            </Typography>
            <Typography variant="h5" fontWeight={700} color="primary.dark">
              {formatCurrency(balance.chipBalance)}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Stored on card
            </Typography>
          </Paper>
        </Grid>

        {/* Host balance */}
        <Grid item xs={12} sm={4}>
          <Paper
            elevation={0}
            sx={{
              p: 2, textAlign: 'center', borderRadius: 2,
              bgcolor: 'success.50',
              border: '1px solid', borderColor: 'success.100',
            }}
          >
            <Typography variant="caption" color="text.secondary" display="block" mb={0.5}>
              Host Balance
            </Typography>
            <Typography variant="h5" fontWeight={700} color="success.dark">
              {formatCurrency(balance.hostBalance)}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Server record
            </Typography>
          </Paper>
        </Grid>

        {/* Difference */}
        <Grid item xs={12} sm={4}>
          <Paper
            elevation={0}
            sx={{
              p: 2, textAlign: 'center', borderRadius: 2,
              bgcolor: balance.inSync ? 'grey.50' : 'error.50',
              border: '1px solid',
              borderColor: balance.inSync ? 'grey.200' : 'error.200',
            }}
          >
            <Typography variant="caption" color="text.secondary" display="block" mb={0.5}>
              Difference
            </Typography>
            <Typography
              variant="h5"
              fontWeight={700}
              color={balance.inSync ? 'text.secondary' : 'error.dark'}
            >
              {formatCurrency(Math.abs(balance.balanceDifference))}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {balance.inSync ? 'No variance' : 'Needs reconciliation'}
            </Typography>
          </Paper>
        </Grid>
      </Grid>

      <Divider sx={{ mb: 2 }} />

      {/* Lifetime stats */}
      <Grid container spacing={2}>
        <Grid item xs={6}>
          <Typography variant="caption" color="text.secondary" display="block">
            Total Recharged (Lifetime)
          </Typography>
          <Typography variant="body1" fontWeight={700} color="success.dark">
            {formatCurrency(balance.totalRecharged)}
          </Typography>
        </Grid>
        <Grid item xs={6}>
          <Typography variant="caption" color="text.secondary" display="block">
            Total Spent (Trips)
          </Typography>
          <Typography variant="body1" fontWeight={700} color="error.dark">
            {formatCurrency(balance.totalSpent)}
          </Typography>
        </Grid>
      </Grid>
    </Paper>
  );
};

export default BalanceComparisonPanel;
