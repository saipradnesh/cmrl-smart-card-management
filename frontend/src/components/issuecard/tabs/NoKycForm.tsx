import React from 'react';
import {
  Grid,
  TextField,
  MenuItem,
  FormControl,
  InputLabel,
  Select,
  FormHelperText,
  Alert,
  Typography,
  Divider,
} from '@mui/material';
import { Controller, useFormContext } from 'react-hook-form';
import type { IssueCardFormValues } from '../IssueCardFormValues';
import CardReferenceField from '../CardReferenceField';

const CARD_TYPES = [
  { value: 'REGULAR',           label: 'Regular' },
  { value: 'TOURIST',           label: 'Tourist' },
];

interface NoKycFormProps {
  onReadCard: () => void;
  isReading: boolean;
}

/**
 * No-KYC form — minimal fields only (card ref + mobile + card type).
 * Used for anonymous or tourist cards where full KYC is not required.
 */
const NoKycForm: React.FC<NoKycFormProps> = ({ onReadCard, isReading }) => {
  const {
    control,
    setValue,
    watch,
    formState: { errors },
  } = useFormContext<IssueCardFormValues>();

  const cardRefValue = watch('cardReferenceNumber');

  return (
    <Grid container spacing={2.5}>
      <Grid item xs={12}>
        <Alert severity="info" variant="outlined">
          No-KYC cards are issued without identity verification. Concession benefits are not
          applicable. Maximum balance limit applies per RBI/Metro guidelines.
        </Alert>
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

      <Grid item xs={12}>
        <Divider>
          <Typography variant="overline" color="text.secondary">Card Details</Typography>
        </Divider>
      </Grid>

      <Grid item xs={12} sm={6}>
        <Controller
          name="cardType"
          control={control}
          render={({ field }) => (
            <FormControl fullWidth required error={!!errors.cardType}>
              <InputLabel>Card Type</InputLabel>
              <Select {...field} label="Card Type">
                {CARD_TYPES.map((t) => (
                  <MenuItem key={t.value} value={t.value}>{t.label}</MenuItem>
                ))}
              </Select>
              {errors.cardType && <FormHelperText>{errors.cardType.message}</FormHelperText>}
            </FormControl>
          )}
        />
      </Grid>

      <Grid item xs={12} sm={6}>
        <Controller
          name="mobileNumber"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              label="Mobile Number"
              fullWidth
              required
              error={!!errors.mobileNumber}
              helperText={errors.mobileNumber?.message ?? '10-digit Indian mobile number'}
              inputProps={{ maxLength: 10, 'aria-label': 'Mobile number' }}
            />
          )}
        />
      </Grid>

      <Grid item xs={12} sm={6}>
        <Controller
          name="firstName"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              label="Name / Alias"
              fullWidth
              required
              placeholder="e.g. Tourist, Walk-in"
              error={!!errors.firstName}
              helperText={errors.firstName?.message}
              inputProps={{ 'aria-label': 'Name or alias' }}
            />
          )}
        />
      </Grid>
    </Grid>
  );
};

export default NoKycForm;
