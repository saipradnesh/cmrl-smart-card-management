import React, { useState } from 'react';
import {
  Box, Typography, Paper, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, TableSortLabel, Chip, Tooltip,
} from '@mui/material';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import type { CardAnalysisTransactionItem, TransactionType } from '../../types';
import { formatCurrency, formatDateTime } from '../../utils/formatUtils';

// ── Type colours ──────────────────────────────────────────────
const TYPE_COLOR: Partial<Record<TransactionType, 'primary' | 'success' | 'warning' | 'error' | 'default'>> = {
  RECHARGE:           'success',
  TRIP_DEBIT:         'primary',
  REFUND:             'warning',
  CARD_ISSUANCE:      'default',
  CARD_BLOCK:         'error',
  CARD_UNBLOCK:       'success',
  BALANCE_INQUIRY:    'default',
  CARD_REPLACEMENT:   'warning',
  CONCESSION_RECHARGE:'success',
  BALANCE_SYNC:       'primary',
};

const TYPE_LABEL: Record<TransactionType, string> = {
  RECHARGE:            'Recharge',
  TRIP_DEBIT:          'Trip Debit',
  REFUND:              'Refund',
  CARD_ISSUANCE:       'Card Issue',
  CARD_BLOCK:          'Block',
  CARD_UNBLOCK:        'Unblock',
  BALANCE_INQUIRY:     'Inquiry',
  CARD_REPLACEMENT:    'Replacement',
  CONCESSION_RECHARGE: 'Concession',
  BALANCE_SYNC:        'Balance Sync',
};

type SortField = 'transactionTime' | 'amount' | 'transactionType';
type SortDir   = 'asc' | 'desc';

interface Props {
  transactions: CardAnalysisTransactionItem[];
  title?: string;
}

/**
 * Sortable transaction table — shows up to 10 recent transactions.
 * Client-side sort only (data already loaded from server).
 */
const TransactionTable: React.FC<Props> = ({
  transactions,
  title = 'Recent Transactions (Last 10)',
}) => {
  const [sortField, setSortField] = useState<SortField>('transactionTime');
  const [sortDir,   setSortDir]   = useState<SortDir>('desc');

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDir('desc');
    }
  };

  const sorted = [...transactions].sort((a, b) => {
    let cmp = 0;
    if (sortField === 'transactionTime') {
      cmp = new Date(a.transactionTime).getTime() - new Date(b.transactionTime).getTime();
    } else if (sortField === 'amount') {
      cmp = a.amount - b.amount;
    } else if (sortField === 'transactionType') {
      cmp = a.transactionType.localeCompare(b.transactionType);
    }
    return sortDir === 'asc' ? cmp : -cmp;
  });

  return (
    <Paper variant="outlined" sx={{ borderRadius: 2 }}>
      <Box display="flex" alignItems="center" gap={1} p={2} pb={1.5}>
        <ReceiptLongIcon color="primary" />
        <Typography variant="subtitle1" fontWeight={700}>{title}</Typography>
        <Box flex={1} />
        <Chip label={`${transactions.length} records`} size="small" variant="outlined" />
      </Box>

      <TableContainer>
        <Table size="small" aria-label="Transaction history table">
          <TableHead>
            <TableRow>
              <TableCell>
                <TableSortLabel
                  active={sortField === 'transactionType'}
                  direction={sortField === 'transactionType' ? sortDir : 'desc'}
                  onClick={() => handleSort('transactionType')}
                >
                  Type
                </TableSortLabel>
              </TableCell>
              <TableCell align="right">
                <TableSortLabel
                  active={sortField === 'amount'}
                  direction={sortField === 'amount' ? sortDir : 'desc'}
                  onClick={() => handleSort('amount')}
                >
                  Amount
                </TableSortLabel>
              </TableCell>
              <TableCell align="right">Balance Before</TableCell>
              <TableCell align="right">Balance After</TableCell>
              <TableCell>Station</TableCell>
              <TableCell>
                <TableSortLabel
                  active={sortField === 'transactionTime'}
                  direction={sortField === 'transactionTime' ? sortDir : 'desc'}
                  onClick={() => handleSort('transactionTime')}
                >
                  Date & Time
                </TableSortLabel>
              </TableCell>
              <TableCell>Status</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {sorted.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} align="center" sx={{ py: 4, color: 'text.secondary' }}>
                  No transactions found
                </TableCell>
              </TableRow>
            ) : (
              sorted.map((tx) => (
                <TableRow key={tx.id} hover>
                  <TableCell>
                    <Chip
                      label={TYPE_LABEL[tx.transactionType] ?? tx.transactionType}
                      color={TYPE_COLOR[tx.transactionType] ?? 'default'}
                      size="small"
                      sx={{ fontSize: '0.7rem' }}
                    />
                  </TableCell>
                  <TableCell align="right">
                    <Typography
                      variant="body2"
                      fontWeight={600}
                      color={
                        tx.transactionType === 'RECHARGE' ? 'success.main' :
                        tx.transactionType === 'TRIP_DEBIT' ? 'error.main' : 'text.primary'
                      }
                    >
                      {tx.transactionType === 'TRIP_DEBIT' ? '−' : '+'}{formatCurrency(tx.amount)}
                    </Typography>
                  </TableCell>
                  <TableCell align="right">
                    <Typography variant="body2" color="text.secondary">
                      {formatCurrency(tx.balanceBefore)}
                    </Typography>
                  </TableCell>
                  <TableCell align="right">
                    <Typography variant="body2" fontWeight={500}>
                      {formatCurrency(tx.balanceAfter)}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">{tx.stationName}</Typography>
                    <Typography variant="caption" color="text.secondary">{tx.operatorName}</Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">
                      {formatDateTime(tx.transactionTime)}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={tx.status}
                      color={tx.status === 'SUCCESS' ? 'success' : tx.status === 'FAILED' ? 'error' : 'default'}
                      size="small"
                      variant="outlined"
                      sx={{ fontSize: '0.65rem' }}
                    />
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Paper>
  );
};

export default TransactionTable;
