import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  Box, Typography, Grid, Paper, Chip, CircularProgress, Alert, Button,
  Divider, Card, CardContent, Table, TableHead, TableRow, TableCell,
  TableBody, TableContainer,
} from '@mui/material';
import ArrowBackIcon    from '@mui/icons-material/ArrowBack';
import CreditCardIcon   from '@mui/icons-material/CreditCard';
import ManageSearchIcon from '@mui/icons-material/ManageSearch';
import SwapHorizIcon    from '@mui/icons-material/SwapHoriz';
import BlockIcon        from '@mui/icons-material/Block';
import SyncIcon         from '@mui/icons-material/Sync';

import { cardApi }     from '../../api/cardApi';
import { analysisApi } from '../../api/analysisApi';
import { extractErrorMessage } from '../../utils/errorUtils';
import { formatCurrency, formatDate, formatDateTime } from '../../utils/formatUtils';
import { CMRL_COLORS } from '../../theme/theme';
import { ROUTES }      from '../../router/routes';
import type {
  CardDetailResponse, CardAnalysisTransactionItem,
  TransactionType, CardStatus,
} from '../../types';

const STATUS_COLOR: Record<CardStatus, 'success'|'error'|'warning'|'default'> = {
  ACTIVE: 'success', BLOCKED: 'error', EXPIRED: 'warning',
  INACTIVE: 'default', LOST: 'error', DAMAGED: 'warning',
};

const TYPE_COLOR: Partial<Record<TransactionType, 'success'|'primary'|'warning'|'error'|'default'>> = {
  RECHARGE: 'success', TRIP_DEBIT: 'primary', CARD_BLOCK: 'error',
  CARD_ISSUANCE: 'default', CARD_REPLACEMENT: 'warning', BALANCE_SYNC: 'primary',
};

const InfoRow: React.FC<{ label: string; value: React.ReactNode }> = ({ label, value }) => (
  <Grid item xs={12} sm={6} md={4}>
    <Typography variant="caption" color="text.secondary" display="block">{label}</Typography>
    <Typography variant="body2" fontWeight={500}>{value ?? '—'}</Typography>
  </Grid>
);

const CardDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [card,      setCard]      = useState<CardDetailResponse | null>(null);
  const [txns,      setTxns]      = useState<CardAnalysisTransactionItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error,     setError]     = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    (async () => {
      setIsLoading(true);
      try {
        // The :id route param is a UUID — look up card first, then analysis
        // Try fetching by cardNumber via analysis endpoint
        const analysisResp = await analysisApi.getAnalysis(id);
        const analysis = analysisResp.data.data;
        // Map analysis card info to CardDetailResponse shape
        const mapped: CardDetailResponse = {
          cardId: analysis.card.cardId,
          cardNumber: analysis.card.cardNumber,
          cardType: analysis.card.cardType,
          cardStatus: analysis.card.cardStatus,
          balance: analysis.balance.chipBalance,
          issueDate: analysis.card.issueDate,
          expiryDate: analysis.card.expiryDate,
          tripCount: analysis.card.tripCount,
          totalRecharged: analysis.card.totalRecharged,
          customerId: analysis.customer?.customerId ?? null,
          holderName: analysis.card.holderName,
          mobileNumber: analysis.card.mobileNumber,
          email: analysis.card.email,
          customerCategory: analysis.customer?.customerCategory ?? null,
          ovdType: analysis.customer?.idType ?? null,
          ovdNumber: analysis.customer?.idNumber ?? null,
          createdAt: analysis.card.createdAt,
          updatedAt: analysis.card.updatedAt,
        };
        setCard(mapped);
        setTxns(analysis.recentTransactions);
      } catch {
        // Fallback: try treating :id as a card number via cardApi
        try {
          const { data } = await cardApi.getCard(id);
          setCard(data.data);
        } catch (err2) {
          setError(extractErrorMessage(err2));
        }
      } finally { setIsLoading(false); }
    })();
  }, [id]);

  if (isLoading) return (
    <Box display="flex" justifyContent="center" pt={8}><CircularProgress size={48} /></Box>
  );
  if (error) return (
    <Box><Alert severity="error">{error}</Alert>
      <Button startIcon={<ArrowBackIcon />} onClick={() => navigate(-1)} sx={{ mt: 2 }}>Go Back</Button>
    </Box>
  );
  if (!card) return null;

  return (
    <Box>
      {/* Header */}
      <Box display="flex" alignItems="center" gap={2} mb={3}>
        <Button startIcon={<ArrowBackIcon />} onClick={() => navigate(-1)} variant="outlined" size="small">Back</Button>
        <Box flex={1}>
          <Typography variant="h5" fontWeight={700}>Card Detail</Typography>
          <Typography variant="body2" color="text.secondary" fontFamily="monospace">{card.cardNumber}</Typography>
        </Box>
        <Chip label={card.cardStatus} color={STATUS_COLOR[card.cardStatus]} sx={{ fontWeight: 600 }} />
      </Box>

      <Grid container spacing={3}>
        {/* Visual card + details */}
        <Grid item xs={12} md={5}>
          <Card>
            <CardContent>
              {/* Gradient card visual */}
              <Box sx={{
                background: card.cardStatus === 'ACTIVE'
                  ? `linear-gradient(135deg, ${CMRL_COLORS.metroBlue} 0%, #1976D2 100%)`
                  : 'linear-gradient(135deg, #616161 0%, #9E9E9E 100%)',
                borderRadius: 2, p: 2.5, mb: 2.5, color: 'white',
                position: 'relative', overflow: 'hidden',
                '&::after': { content:'""', position:'absolute', top:-30, right:-30,
                  width:120, height:120, borderRadius:'50%', bgcolor:'rgba(255,255,255,0.08)' },
              }}>
                <Typography variant="caption" sx={{ opacity: 0.7, display: 'block', letterSpacing: 2 }}>
                  CHENNAI METRO RAIL LIMITED
                </Typography>
                <Typography variant="h6" fontFamily="monospace" fontWeight={700} mt={1} letterSpacing={1.5}>
                  {card.cardNumber.replace(/(.{4})/g, '$1 ').trim()}
                </Typography>
                <Box display="flex" justifyContent="space-between" mt={1.5}>
                  <Box>
                    <Typography variant="caption" sx={{ opacity: 0.7 }}>HOLDER</Typography>
                    <Typography variant="body2" fontWeight={600}>{card.holderName}</Typography>
                  </Box>
                  <Box textAlign="right">
                    <Typography variant="caption" sx={{ opacity: 0.7 }}>VALID THRU</Typography>
                    <Typography variant="body2" fontWeight={600}>{formatDate(card.expiryDate)}</Typography>
                  </Box>
                </Box>
              </Box>

              {/* Balance */}
              <Box sx={{ p: 2, bgcolor: 'primary.50', borderRadius: 2, mb: 2, textAlign: 'center' }}>
                <Typography variant="caption" color="text.secondary">Current Balance</Typography>
                <Typography variant="h4" fontWeight={700} color="primary.dark">
                  {formatCurrency(card.balance)}
                </Typography>
              </Box>

              {/* Quick actions */}
              <Box display="flex" flexDirection="column" gap={1}>
                <Button variant="outlined" fullWidth startIcon={<ManageSearchIcon />}
                  component={Link} to={`${ROUTES.CARD_ANALYSIS}?card=${card.cardNumber}`}>
                  Full Card Analysis
                </Button>
                <Button variant="outlined" fullWidth startIcon={<SyncIcon />}
                  component={Link} to={`${ROUTES.BALANCE_SYNC}?card=${card.cardNumber}`}>
                  Balance Sync
                </Button>
                <Button variant="outlined" color="warning" fullWidth startIcon={<SwapHorizIcon />}
                  component={Link} to={ROUTES.CARD_REPLACEMENT}>
                  Replace Card
                </Button>
                <Button variant="outlined" color="error" fullWidth startIcon={<BlockIcon />}
                  disabled={card.cardStatus !== 'ACTIVE'}
                  component={Link} to={ROUTES.CARD_BLOCK}>
                  Block Card
                </Button>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Info panels */}
        <Grid item xs={12} md={7}>
          <Card sx={{ mb: 2 }}>
            <CardContent>
              <Typography variant="subtitle1" fontWeight={700} mb={2}>Card Information</Typography>
              <Divider sx={{ mb: 2 }} />
              <Grid container spacing={2}>
                <InfoRow label="Card Number"    value={<Box fontFamily="monospace">{card.cardNumber}</Box>} />
                <InfoRow label="Card Type"      value={card.cardType} />
                <InfoRow label="Status"         value={<Chip label={card.cardStatus} color={STATUS_COLOR[card.cardStatus]} size="small" />} />
                <InfoRow label="Issue Date"     value={formatDate(card.issueDate)} />
                <InfoRow label="Expiry Date"    value={formatDate(card.expiryDate)} />
                <InfoRow label="Total Trips"    value={card.tripCount?.toLocaleString('en-IN')} />
                <InfoRow label="Total Recharged" value={formatCurrency(card.totalRecharged)} />
                <InfoRow label="Mobile"         value={card.mobileNumber} />
                <InfoRow label="Last Updated"   value={formatDateTime(card.updatedAt)} />
              </Grid>
            </CardContent>
          </Card>

          {card.customerId && (
            <Card sx={{ mb: 2 }}>
              <CardContent>
                <Typography variant="subtitle1" fontWeight={700} mb={2}>Customer Information</Typography>
                <Divider sx={{ mb: 2 }} />
                <Grid container spacing={2}>
                  <InfoRow label="Category"  value={card.customerCategory} />
                  <InfoRow label="OVD Type"  value={card.ovdType} />
                  <InfoRow label="OVD Number" value={card.ovdNumber} />
                </Grid>
              </CardContent>
            </Card>
          )}

          {/* Recent transactions */}
          {txns.length > 0 && (
            <Card>
              <CardContent sx={{ pb: '8px !important' }}>
                <Typography variant="subtitle1" fontWeight={700} mb={1}>Recent Transactions</Typography>
              </CardContent>
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Type</TableCell>
                      <TableCell align="right">Amount</TableCell>
                      <TableCell align="right">Balance After</TableCell>
                      <TableCell>Date & Time</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {txns.map(t => (
                      <TableRow key={t.id} hover>
                        <TableCell>
                          <Chip label={t.transactionType.replace('_', ' ')} size="small"
                            color={TYPE_COLOR[t.transactionType] ?? 'default'}
                            sx={{ fontSize: '0.65rem' }} />
                        </TableCell>
                        <TableCell align="right">
                          <Typography variant="body2" fontWeight={600}
                            color={t.transactionType === 'RECHARGE' ? 'success.main' : 'error.main'}>
                            {formatCurrency(t.amount)}
                          </Typography>
                        </TableCell>
                        <TableCell align="right">
                          <Typography variant="body2">{formatCurrency(t.balanceAfter)}</Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2">{formatDateTime(t.transactionTime)}</Typography>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Card>
          )}
        </Grid>
      </Grid>
    </Box>
  );
};

export default CardDetailPage;
