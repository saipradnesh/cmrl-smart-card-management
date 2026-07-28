import React from 'react';
import {
  Box,
  Alert,
  Typography,
  Button,
  TextField,
  InputAdornment,
  CircularProgress,
  Grid,
  Paper,
  Chip,
  Divider,
} from '@mui/material';
import SearchIcon      from '@mui/icons-material/Search';
import PersonIcon      from '@mui/icons-material/Person';
import PhoneIcon       from '@mui/icons-material/Phone';
import CardReferenceField from '../CardReferenceField';
import { useFormContext }  from 'react-hook-form';
import type { IssueCardFormValues } from '../IssueCardFormValues';

interface EFormTabProps {
  onReadCard: () => void;
  isReading: boolean;
}

/**
 * E-Form tab — looks up a pre-registered customer application by mobile number
 * and auto-fills the form. Placeholder for future pre-application integration.
 */
const EFormTab: React.FC<EFormTabProps> = ({ onReadCard, isReading }) => {
  const [mobileQuery,  setMobileQuery]  = React.useState('');
  const [isSearching,  setIsSearching]  = React.useState(false);
  const [searchResult, setSearchResult] = React.useState<null | 'found' | 'not_found'>(null);

  const { setValue, watch, formState: { errors } } = useFormContext<IssueCardFormValues>();
  const cardRefValue = watch('cardReferenceNumber');

  const handleSearch = async () => {
    if (!mobileQuery || mobileQuery.length < 10) return;
    setIsSearching(true);
    // Simulate search delay — replace with real API call
    await new Promise((r) => setTimeout(r, 1000));
    setIsSearching(false);
    setSearchResult('not_found');   // Demo: always not found
  };

  return (
    <Grid container spacing={2.5}>
      <Grid item xs={12}>
        <Alert severity="info" variant="outlined">
          E-Form allows issuing a card to a customer who has pre-registered online.
          Search by mobile number to retrieve their application.
        </Alert>
      </Grid>

      {/* Mobile lookup */}
      <Grid item xs={12}>
        <Box display="flex" gap={1.5} alignItems="flex-start">
          <TextField
            label="Search by Mobile Number"
            value={mobileQuery}
            onChange={(e) => setMobileQuery(e.target.value.replace(/\D/g, '').slice(0, 10))}
            fullWidth
            InputProps={{
              startAdornment: (
                <InputAdornment position="start"><PhoneIcon color="action" /></InputAdornment>
              ),
            }}
            inputProps={{ maxLength: 10, 'aria-label': 'Search mobile number' }}
            helperText="Enter the 10-digit mobile number used during online registration"
          />
          <Button
            variant="outlined"
            onClick={handleSearch}
            disabled={isSearching || mobileQuery.length < 10}
            startIcon={isSearching ? <CircularProgress size={16} /> : <SearchIcon />}
            sx={{ minWidth: 110, height: 56 }}
          >
            {isSearching ? 'Searching…' : 'Search'}
          </Button>
        </Box>
      </Grid>

      {/* Search result */}
      {searchResult === 'not_found' && (
        <Grid item xs={12}>
          <Alert severity="warning">
            No pre-registration found for mobile <strong>{mobileQuery}</strong>.
            Please use the <strong>New Customer</strong> tab to issue a fresh card.
          </Alert>
        </Grid>
      )}

      {searchResult === 'found' && (
        <>
          <Grid item xs={12}>
            <Alert severity="success">Pre-registration found — details loaded below.</Alert>
          </Grid>
          <Grid item xs={12}>
            <CardReferenceField
              value={cardRefValue}
              onChange={(v) => setValue('cardReferenceNumber', v, { shouldValidate: true })}
              onReadCard={onReadCard}
              isReading={isReading}
              error={errors.cardReferenceNumber?.message}
            />
          </Grid>
          {/* Auto-filled fields would render here */}
        </>
      )}

      {searchResult === null && (
        <Grid item xs={12}>
          <Paper
            variant="outlined"
            sx={{
              p: 4,
              textAlign: 'center',
              borderStyle: 'dashed',
              borderRadius: 2,
              bgcolor: 'action.hover',
            }}
          >
            <PersonIcon sx={{ fontSize: 48, color: 'text.disabled', mb: 1 }} />
            <Typography color="text.secondary">
              Search for a pre-registered customer to continue
            </Typography>
          </Paper>
        </Grid>
      )}
    </Grid>
  );
};

export default EFormTab;
