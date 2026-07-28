import React, { useState } from 'react';
import {
  Box,
  Typography,
  Paper,
  Button,
  TextField,
  Grid,
} from '@mui/material';
import { useSnackbar } from 'notistack';
import { useNavigate } from 'react-router-dom';
import { useStock } from '../../context/StockContext';

/**
 * Authentic CMRL TOM — Stock Management Module
 * Matches exact reference screenshot:
 * 1. Page Title: Stock Management
 * 2. Label: Select Stock Type :
 * 3. Card Box:
 *    - Blue Header: CARD / 800 (Total Stock)
 *    - CARD AVAILABLE: current counter stock
 *    - CARD ADDED: input field for adding new cards to counter
 *    - EMPTY & UPDATE black pill buttons
 * 4. Bottom Right: CONFIRM black pill button
 */
const StockManagementPage: React.FC = () => {
  const navigate = useNavigate();
  const { totalStock, availableCards, updateStock, emptyStock } = useStock();

  const [cardAddedInput, setCardAddedInput] = useState<string>('');

  const handleUpdate = () => {
    const amount = parseInt(cardAddedInput, 10);
    if (isNaN(amount) || amount <= 0) {
      return;
    }
    updateStock(amount);
    setCardAddedInput('');
  };

  const handleEmpty = () => {
    emptyStock();
  };

  const handleConfirm = () => {
    navigate('/dashboard');
  };

  return (
    <Box sx={{ width: '100%', minHeight: '80vh', bgcolor: '#FFFFFF', p: 3, borderRadius: 1, position: 'relative' }}>
      {/* Title */}
      <Typography variant="h6" fontWeight={700} sx={{ color: '#333333', mb: 3 }}>
        Stock Management
      </Typography>

      <Box sx={{ maxWidth: 800, pt: 1 }}>
        <Typography variant="subtitle1" fontWeight={700} sx={{ color: '#333333', mb: 3 }}>
          Select Stock Type :
        </Typography>

        {/* Stock Card Container */}
        <Box sx={{ maxWidth: 360, borderRadius: 3, overflow: 'hidden', border: '1px solid #E0E0E0', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
          
          {/* Blue Top Header Box */}
          <Box sx={{ bgcolor: '#0B2082', color: '#FFFFFF', py: 2.5, px: 3, textAlign: 'center' }}>
            <Typography variant="subtitle1" fontWeight={800} sx={{ letterSpacing: 1.5, fontSize: '1.1rem' }}>
              CARD
            </Typography>
            <Typography variant="h4" fontWeight={800} sx={{ mt: 0.5 }}>
              {totalStock}
            </Typography>
          </Box>

          {/* White Body Box */}
          <Paper elevation={0} sx={{ p: 3, bgcolor: '#FFFFFF' }}>
            <Grid container spacing={2.5} alignItems="center" mb={3}>
              <Grid item xs={7}>
                <Typography variant="body2" fontWeight={800} color="#333333">
                  CARD AVAILABLE
                </Typography>
              </Grid>
              <Grid item xs={5} textAlign="right">
                <Typography variant="h6" fontWeight={800} color="#111111">
                  {availableCards}
                </Typography>
              </Grid>

              <Grid item xs={7}>
                <Typography variant="body2" fontWeight={800} color="#333333">
                  CARD ADDED
                </Typography>
              </Grid>
              <Grid item xs={5}>
                <TextField
                  size="small"
                  value={cardAddedInput}
                  onChange={(e) => setCardAddedInput(e.target.value.replace(/\D/g, ''))}
                  inputProps={{
                    style: { textAlign: 'center', fontWeight: 700, fontSize: '0.95rem' },
                  }}
                  sx={{
                    bgcolor: '#FFFFFF',
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 1,
                      borderColor: '#1565C0',
                    },
                  }}
                />
              </Grid>
            </Grid>

            {/* Action Buttons: EMPTY & UPDATE */}
            <Box display="flex" justifyContent="space-between" gap={2} mt={1}>
              <Button
                variant="contained"
                onClick={handleEmpty}
                sx={{
                  flex: 1,
                  bgcolor: '#000000',
                  color: '#FFFFFF',
                  borderRadius: 6,
                  py: 0.8,
                  fontWeight: 700,
                  fontSize: '0.75rem',
                  '&:hover': { bgcolor: '#222222' },
                }}
              >
                EMPTY
              </Button>
              <Button
                variant="contained"
                onClick={handleUpdate}
                sx={{
                  flex: 1,
                  bgcolor: '#000000',
                  color: '#FFFFFF',
                  borderRadius: 6,
                  py: 0.8,
                  fontWeight: 700,
                  fontSize: '0.75rem',
                  '&:hover': { bgcolor: '#222222' },
                }}
              >
                UPDATE
              </Button>
            </Box>
          </Paper>
        </Box>

        {/* Bottom Right CONFIRM Button */}
        <Box display="flex" justifyContent="flex-end" mt={8}>
          <Button
            variant="contained"
            onClick={handleConfirm}
            sx={{
              bgcolor: '#000000',
              color: '#FFFFFF',
              borderRadius: 6,
              px: 6,
              py: 1.2,
              fontSize: '0.85rem',
              fontWeight: 800,
              letterSpacing: 0.5,
              '&:hover': { bgcolor: '#222222' },
            }}
          >
            CONFIRM
          </Button>
        </Box>
      </Box>
    </Box>
  );
};

export default StockManagementPage;
