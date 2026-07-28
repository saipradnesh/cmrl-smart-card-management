import React from 'react';
import {
  Grid,
  TextField,
  MenuItem,
  FormControl,
  InputLabel,
  Select,
  FormHelperText,
  Typography,
  Box,
  Divider,
} from '@mui/material';
import { Controller, useFormContext } from 'react-hook-form';
import type { IssueCardFormValues } from '../IssueCardFormValues';
import CardReferenceField from '../CardReferenceField';

const TITLES   = ['Mr', 'Mrs', 'Ms', 'Dr', 'Prof'];
const GENDERS  = [
  { value: 'MALE',            label: 'Male' },
  { value: 'FEMALE',          label: 'Female' },
  { value: 'OTHER',           label: 'Other' },
  { value: 'PREFER_NOT_TO_SAY', label: 'Prefer not to say' },
];
const CARD_TYPES = [
  { value: 'REGULAR',           label: 'Regular' },
  { value: 'STUDENT',           label: 'Student' },
  { value: 'SENIOR_CITIZEN',    label: 'Senior Citizen' },
  { value: 'DIFFERENTLY_ABLED', label: 'Differently Abled' },
  { value: 'CORPORATE',         label: 'Corporate' },
  { value: 'TOURIST',           label: 'Tourist' },
];
const CATEGORIES = [
  { value: 'GENERAL',           label: 'General' },
  { value: 'STUDENT',           label: 'Student' },
  { value: 'SENIOR_CITIZEN',    label: 'Senior Citizen' },
  { value: 'DIFFERENTLY_ABLED', label: 'Differently Abled' },
  { value: 'DEFENCE_PERSONNEL', label: 'Defence Personnel' },
  { value: 'CORPORATE',         label: 'Corporate' },
  { value: 'TOURIST',           label: 'Tourist' },
];
const OVD_TYPES = [
  { value: 'AADHAAR',          label: 'Aadhaar Card' },
  { value: 'PAN_CARD',         label: 'PAN Card' },
  { value: 'PASSPORT',         label: 'Passport' },
  { value: 'VOTER_ID',         label: 'Voter ID' },
  { value: 'DRIVING_LICENSE',  label: 'Driving Licence' },
  { value: 'EMPLOYEE_ID',      label: 'Employee ID' },
];

interface NewCustomerFormProps {
  onReadCard: () => void;
  isReading: boolean;
}

/**
 * Full New Customer (KYC) form — all personal + card + OVD fields.
 * Uses react-hook-form context from the parent IssueCardPage.
 */
const NewCustomerForm: React.FC<NewCustomerFormProps> = ({ onReadCard, isReading }) => {
  const {
    control,
    setValue,
    watch,
    formState: { errors },
  } = useFormContext<IssueCardFormValues>();

  const cardRefValue = watch('cardReferenceNumber');

  return (
    <Grid container spacing={2.5}>

      {/* ── Card Reference ─────────────────────── */}
      <Grid item xs={12}>
        <CardReferenceField
          value={cardRefValue}
          onChange={(v) => setValue('cardReferenceNumber', v, { shouldValidate: true })}
          onReadCard={onReadCard}
          isReading={isReading}
          error={errors.cardReferenceNumber?.message}
        />
      </Grid>

      {/* ── Card type + Category ───────────────── */}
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
          name="customerCategory"
          control={control}
          render={({ field }) => (
            <FormControl fullWidth required error={!!errors.customerCategory}>
              <InputLabel>Customer Category</InputLabel>
              <Select {...field} label="Customer Category">
                {CATEGORIES.map((c) => (
                  <MenuItem key={c.value} value={c.value}>{c.label}</MenuItem>
                ))}
              </Select>
              {errors.customerCategory && (
                <FormHelperText>{errors.customerCategory.message}</FormHelperText>
              )}
            </FormControl>
          )}
        />
      </Grid>

      {/* ── Personal Details ────────────────────── */}
      <Grid item xs={12}>
        <Divider>
          <Typography variant="overline" color="text.secondary">Personal Details</Typography>
        </Divider>
      </Grid>

      <Grid item xs={12} sm={3}>
        <Controller
          name="title"
          control={control}
          render={({ field }) => (
            <FormControl fullWidth required error={!!errors.title}>
              <InputLabel>Title</InputLabel>
              <Select {...field} label="Title">
                {TITLES.map((t) => (
                  <MenuItem key={t} value={t}>{t}</MenuItem>
                ))}
              </Select>
              {errors.title && <FormHelperText>{errors.title.message}</FormHelperText>}
            </FormControl>
          )}
        />
      </Grid>

      <Grid item xs={12} sm={4.5}>
        <Controller
          name="firstName"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              label="First Name"
              fullWidth
              required
              error={!!errors.firstName}
              helperText={errors.firstName?.message}
              inputProps={{ 'aria-label': 'First name' }}
            />
          )}
        />
      </Grid>

      <Grid item xs={12} sm={4.5}>
        <Controller
          name="lastName"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              label="Last Name"
              fullWidth
              error={!!errors.lastName}
              helperText={errors.lastName?.message}
              inputProps={{ 'aria-label': 'Last name' }}
            />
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
          name="gender"
          control={control}
          render={({ field }) => (
            <FormControl fullWidth required error={!!errors.gender}>
              <InputLabel>Gender</InputLabel>
              <Select {...field} label="Gender">
                {GENDERS.map((g) => (
                  <MenuItem key={g.value} value={g.value}>{g.label}</MenuItem>
                ))}
              </Select>
              {errors.gender && <FormHelperText>{errors.gender.message}</FormHelperText>}
            </FormControl>
          )}
        />
      </Grid>

      <Grid item xs={12} sm={6}>
        <Controller
          name="dateOfBirth"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              label="Date of Birth"
              type="date"
              fullWidth
              required
              InputLabelProps={{ shrink: true }}
              error={!!errors.dateOfBirth}
              helperText={errors.dateOfBirth?.message}
              inputProps={{ max: new Date().toISOString().split('T')[0], 'aria-label': 'Date of birth' }}
            />
          )}
        />
      </Grid>

      {/* ── KYC / OVD ──────────────────────────── */}
      <Grid item xs={12}>
        <Divider>
          <Typography variant="overline" color="text.secondary">KYC / OVD Details</Typography>
        </Divider>
      </Grid>

      <Grid item xs={12} sm={6}>
        <Controller
          name="pan"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              label="PAN Number"
              fullWidth
              error={!!errors.pan}
              helperText={errors.pan?.message ?? 'Optional — e.g. ABCDE1234F'}
              inputProps={{
                maxLength: 10,
                style: { textTransform: 'uppercase' },
                'aria-label': 'PAN number',
              }}
              onChange={(e) => field.onChange(e.target.value.toUpperCase())}
            />
          )}
        />
      </Grid>

      <Grid item xs={12} sm={6}>
        <Controller
          name="ovdType"
          control={control}
          render={({ field }) => (
            <FormControl fullWidth required error={!!errors.ovdType}>
              <InputLabel>OVD Type</InputLabel>
              <Select {...field} label="OVD Type">
                {OVD_TYPES.map((o) => (
                  <MenuItem key={o.value} value={o.value}>{o.label}</MenuItem>
                ))}
              </Select>
              {errors.ovdType && <FormHelperText>{errors.ovdType.message}</FormHelperText>}
            </FormControl>
          )}
        />
      </Grid>

      <Grid item xs={12} sm={6}>
        <Controller
          name="ovdNumber"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              label="OVD Number"
              fullWidth
              required
              error={!!errors.ovdNumber}
              helperText={errors.ovdNumber?.message}
              inputProps={{ 'aria-label': 'OVD number' }}
            />
          )}
        />
      </Grid>

    </Grid>
  );
};

export default NewCustomerForm;
