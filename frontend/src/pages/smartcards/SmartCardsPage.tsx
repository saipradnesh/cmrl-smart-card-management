import React, { useState, useEffect, useCallback } from 'react';
import {
  Box, Typography, Button, Card, CardContent, TextField, InputAdornment,
  Table, TableHead, TableRow, TableCell, TableBody, TableContainer,
  Chip, CircularProgress, Alert, Pagination, Select, MenuItem,
  FormControl, InputLabel, Grid, Tooltip, IconButton,
} from '@mui/material';
import AddIcon          from '@mui/icons-material/Add';
import SearchIcon       from '@mui/icons-material/Search';
import CreditCardIcon   from '@mui/icons-material/CreditCard';
import ManageSearchIcon from '@mui/icons-material/ManageSearch';
import SwapHorizIcon    from '@mui/icons-material/SwapHoriz';
import BlockIcon        from '@mui/icons-material/Block';
import { Link, useNavigate } from 'react-router-dom';
import { ROUTES } from '../../router/routes';
import axiosInstance from '../../api/axiosInstance';
import { extractErrorMessage } from '../../utils/errorUtils';
import { formatCurrency, formatDate } from '../../utils/formatUtils';
import type { ApiResponse, CardStatus, CardType, PagedResponse, SmartCardResponse } from '../../types';

const STATUS_COLOR: Record<CardStatus, 'success'|'error'|'warning'|'default'> = {
  ACTIVE: 'success', BLOCKED: 'error', EXPIRED: 'warning',
  INACTIVE: 'default', LOST: 'error', DAMAGED: 'warning',
};

const CARD_TYPE_LABEL: Record<CardType, string> = {
  REGULAR: 'Regular', STUDENT: 'Student', SENIOR_CITIZEN: 'Senior Citizen',
  DIFFERENTLY_ABLED: 'Differently Abled', CORPORATE: 'Corporate', TOURIST: 'Tourist',
};

const SmartCardsPage: React.FC = () => {
  const navigate = useNavigate();
  const [cards,      setCards]      = useState<SmartCardResponse[]>([]);
  const [total,      setTotal]      = useState(0);
  const [page,       setPage]       = useState(1);
  const [pageSize]                  = useState(15);
  const [search,     setSearch]     = useState('');
  const [statusFilter, setStatus]   = useState<CardStatus | 'ALL'>('ALL');
  const [isLoading,  setIsLoading]  = useState(false);
  const [error,      setError]      = useState<string | null>(null);

  const loadCards = useCallback(async (pg: number, q: string, st: CardStatus | 'ALL') => {
    setIsLoading(true); setError(null);
    try {
      let url = `/v1/smart-cards?page=${pg - 1}&size=${pageSize}&sortBy=createdAt&direction=DESC`;
      if (st !== 'ALL') url = `/v1/smart-cards?page=${pg - 1}&size=${pageSize}&status=${st}&sortBy=createdAt&direction=DESC`;
      const { data } = await axiosInstance.get<ApiResponse<PagedResponse<SmartCardResponse>>>(url);
      setCards(data.data.content);
      setTotal(data.data.totalElements);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally { setIsLoading(false); }
  }, [pageSize]);

  useEffect(() => { loadCards(page, search, statusFilter); }, [page, statusFilter]);

  const handleSearch = () => { setPage(1); loadCards(1, search, statusFilter); };

  return (
    <Box>
      {/* Header */}
      <Box display="flex" alignItems="center" justifyContent="space-between" mb={3} flexWrap="wrap" gap={2}>
        <Box>
          <Typography variant="h4" fontWeight={700}>Smart Cards</Typography>
          <Typography variant="body2" color="text.secondary">
            {total.toLocaleString('en-IN')} total cards
          </Typography>
        </Box>
        <Box display="flex" gap={1.5}>
          <Button variant="contained" startIcon={<AddIcon />} component={Link} to={ROUTES.ISSUE_CARD}>
            Issue New Card
          </Button>
        </Box>
      </Box>

      {/* Filters */}
      <Card sx={{ mb: 3 }}>
        <CardContent sx={{ py: 2 }}>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} sm={6} md={5}>
              <TextField
                label="Search by card number or holder name"
                value={search}
                onChange={e => setSearch(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSearch()}
                fullWidth size="small"
                InputProps={{
                  startAdornment: (<InputAdornment position="start"><SearchIcon color="action" /></InputAdornment>),
                }}
              />
            </Grid>
            <Grid item xs={12} sm={4} md={3}>
              <FormControl fullWidth size="small">
                <InputLabel>Status Filter</InputLabel>
                <Select value={statusFilter} label="Status Filter"
                  onChange={e => { setStatus(e.target.value as CardStatus | 'ALL'); setPage(1); }}>
                  <MenuItem value="ALL">All Statuses</MenuItem>
                  {(['ACTIVE','BLOCKED','EXPIRED','INACTIVE','LOST','DAMAGED'] as CardStatus[]).map(s => (
                    <MenuItem key={s} value={s}>{s}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs="auto">
              <Button variant="outlined" onClick={handleSearch} startIcon={<SearchIcon />}>Search</Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>{error}</Alert>}

      {/* Table */}
      <Card>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Card Number</TableCell>
                <TableCell>Holder Name</TableCell>
                <TableCell>Type</TableCell>
                <TableCell align="right">Balance</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Issue Date</TableCell>
                <TableCell>Expiry</TableCell>
                <TableCell align="center">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={8} align="center" sx={{ py: 6 }}>
                    <CircularProgress size={32} />
                  </TableCell>
                </TableRow>
              ) : cards.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} align="center" sx={{ py: 6, color: 'text.secondary' }}>
                    No cards found
                  </TableCell>
                </TableRow>
              ) : cards.map(card => (
                <TableRow key={card.id} hover>
                  <TableCell>
                    <Typography fontFamily="monospace" variant="body2" fontWeight={600}>
                      {card.cardNumber}
                    </Typography>
                  </TableCell>
                  <TableCell>{card.holderName}</TableCell>
                  <TableCell>
                    <Chip label={CARD_TYPE_LABEL[card.cardType] ?? card.cardType} size="small" variant="outlined" />
                  </TableCell>
                  <TableCell align="right">
                    <Typography fontWeight={600} color="primary.main">{formatCurrency(card.balance)}</Typography>
                  </TableCell>
                  <TableCell>
                    <Chip label={card.status} color={STATUS_COLOR[card.status]} size="small" />
                  </TableCell>
                  <TableCell>{formatDate(card.issueDate)}</TableCell>
                  <TableCell>{formatDate(card.expiryDate)}</TableCell>
                  <TableCell align="center">
                    <Box display="flex" gap={0.5} justifyContent="center">
                      <Tooltip title="Analyse card">
                        <IconButton size="small" onClick={() => navigate(`${ROUTES.CARD_ANALYSIS}?card=${card.cardNumber}`)}>
                          <ManageSearchIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Replace card">
                        <IconButton size="small" onClick={() => navigate(ROUTES.CARD_REPLACEMENT)}>
                          <SwapHorizIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Block card">
                        <IconButton size="small" onClick={() => navigate(ROUTES.CARD_BLOCK)} disabled={card.status !== 'ACTIVE'}>
                          <BlockIcon fontSize="small" color={card.status === 'ACTIVE' ? 'error' : 'disabled'} />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  </TableCell>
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

export default SmartCardsPage;
