import React, { useState, useEffect, useCallback } from 'react';
import {
  Box, Typography, Button, Card, CardContent, TextField, Grid,
  Table, TableHead, TableRow, TableCell, TableBody, TableContainer,
  Chip, CircularProgress, Alert, Pagination, InputAdornment,
} from '@mui/material';
import AddIcon        from '@mui/icons-material/Add';
import SearchIcon     from '@mui/icons-material/Search';
import { Link }       from 'react-router-dom';
import { ROUTES }     from '../../router/routes';
import axiosInstance  from '../../api/axiosInstance';
import { extractErrorMessage } from '../../utils/errorUtils';
import { formatCurrency, formatDateTime } from '../../utils/formatUtils';
import type { ApiResponse, PagedResponse, TransactionResponse, TransactionType } from '../../types';

const TYPE_COLOR: Partial<Record<TransactionType, 'success'|'primary'|'warning'|'error'|'default'>> = {
  RECHARGE: 'success', TRIP_DEBIT: 'primary', REFUND: 'warning',
  CARD_ISSUANCE: 'default', CARD_BLOCK: 'error', CARD_REPLACEMENT: 'warning',
  BALANCE_SYNC: 'primary',
};

const today = new Date().toISOString().split('T')[0];
const weekAgo = new Date(Date.now() - 7 * 86400000).toISOString().split('T')[0];

const TransactionsPage: React.FC = () => {
  const [txns,      setTxns]      = useState<TransactionResponse[]>([]);
  const [total,     setTotal]     = useState(0);
  const [page,      setPage]      = useState(1);
  const [pageSize]                = useState(20);
  const [fromDate,  setFromDate]  = useState(weekAgo);
  const [toDate,    setToDate]    = useState(today);
  const [cardInput, setCardInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error,     setError]     = useState<string | null>(null);

  const loadTxns = useCallback(async (pg: number) => {
    setIsLoading(true); setError(null);
    try {
      let url: string;
      if (cardInput.trim()) {
        // Fetch by card number via analysis API
        const cardResp = await axiosInstance.get<ApiResponse<{id: string}>>(`/v1/cards/${cardInput.trim()}`);
        const cardId   = (cardResp.data.data as any).cardId;
        url = `/v1/transactions/card/${cardId}?page=${pg - 1}&size=${pageSize}`;
      } else {
        const from = new Date(fromDate as string).toISOString();
        const to   = new Date((toDate as string) + 'T23:59:59').toISOString();
        url = `/v1/transactions/date-range?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}&page=${pg - 1}&size=${pageSize}`;
      }
      const { data } = await axiosInstance.get<ApiResponse<PagedResponse<TransactionResponse>>>(url);
      setTxns(data.data.content);
      setTotal(data.data.totalElements);
    } catch (err) {
      setError(extractErrorMessage(err));
      setTxns([]); setTotal(0);
    } finally { setIsLoading(false); }
  }, [fromDate, toDate, cardInput, pageSize]);

  useEffect(() => { loadTxns(page); }, [page]);

  const handleSearch = () => { setPage(1); loadTxns(1); };

  return (
    <Box>
      <Box display="flex" alignItems="center" justifyContent="space-between" mb={3} flexWrap="wrap" gap={2}>
        <Box>
          <Typography variant="h4" fontWeight={700}>Transactions</Typography>
          <Typography variant="body2" color="text.secondary">
            {total.toLocaleString('en-IN')} transactions found
          </Typography>
        </Box>
        <Button variant="contained" startIcon={<AddIcon />} component={Link} to={ROUTES.RECHARGE}>
          Recharge Card
        </Button>
      </Box>

      <Card sx={{ mb: 3 }}>
        <CardContent sx={{ py: 2 }}>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} sm={5} md={4}>
              <TextField label="Filter by Card Number" value={cardInput}
                onChange={e => setCardInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSearch()}
                placeholder="e.g. CMRL202401010001" fullWidth size="small"
                InputProps={{ startAdornment: (<InputAdornment position="start"><SearchIcon color="action" /></InputAdornment>) }}
              />
            </Grid>
            <Grid item xs={12} sm={3} md={2.5}>
              <TextField label="From Date" type="date" value={fromDate}
                onChange={e => setFromDate(e.target.value)}
                fullWidth size="small" InputLabelProps={{ shrink: true }} />
            </Grid>
            <Grid item xs={12} sm={3} md={2.5}>
              <TextField label="To Date" type="date" value={toDate}
                onChange={e => setToDate(e.target.value)}
                fullWidth size="small" InputLabelProps={{ shrink: true }} />
            </Grid>
            <Grid item xs="auto">
              <Button variant="outlined" startIcon={<SearchIcon />} onClick={handleSearch}>Search</Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>{error}</Alert>}

      <Card>
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Reference</TableCell>
                <TableCell>Card Number</TableCell>
                <TableCell>Type</TableCell>
                <TableCell align="right">Amount</TableCell>
                <TableCell align="right">Balance Before</TableCell>
                <TableCell align="right">Balance After</TableCell>
                <TableCell>Station</TableCell>
                <TableCell>Date & Time</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {isLoading ? (
                <TableRow><TableCell colSpan={8} align="center" sx={{ py: 6 }}><CircularProgress size={32} /></TableCell></TableRow>
              ) : txns.length === 0 ? (
                <TableRow><TableCell colSpan={8} align="center" sx={{ py: 6, color: 'text.secondary' }}>No transactions found</TableCell></TableRow>
              ) : txns.map(t => (
                <TableRow key={t.id} hover>
                  <TableCell><Typography variant="caption" fontFamily="monospace">{t.referenceNumber?.slice(0, 12)}…</Typography></TableCell>
                  <TableCell><Typography fontFamily="monospace" variant="body2" fontSize="0.75rem">{t.cardNumber}</Typography></TableCell>
                  <TableCell>
                    <Chip label={t.transactionType.replace('_', ' ')} size="small"
                      color={TYPE_COLOR[t.transactionType] ?? 'default'}
                      sx={{ fontSize: '0.65rem' }} />
                  </TableCell>
                  <TableCell align="right">
                    <Typography variant="body2" fontWeight={600}
                      color={t.transactionType === 'RECHARGE' ? 'success.main' : t.transactionType === 'TRIP_DEBIT' ? 'error.main' : 'text.primary'}>
                      {formatCurrency(t.amount)}
                    </Typography>
                  </TableCell>
                  <TableCell align="right"><Typography variant="body2" color="text.secondary">{formatCurrency(t.balanceBefore)}</Typography></TableCell>
                  <TableCell align="right"><Typography variant="body2" fontWeight={500}>{formatCurrency(t.balanceAfter)}</Typography></TableCell>
                  <TableCell><Typography variant="body2">{t.stationCode ?? '—'}</Typography></TableCell>
                  <TableCell><Typography variant="body2">{formatDateTime(t.transactionTime)}</Typography></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
        {total > pageSize && (
          <Box display="flex" justifyContent="center" py={2}>
            <Pagination count={Math.ceil(total / pageSize)} page={page}
              onChange={(_, p) => setPage(p)} color="primary" />
          </Box>
        )}
      </Card>
    </Box>
  );
};

export default TransactionsPage;
