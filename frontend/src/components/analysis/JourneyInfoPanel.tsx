import React from 'react';
import {
  Box, Grid, Typography, Paper, Divider, Chip, Alert,
} from '@mui/material';
import TrainIcon            from '@mui/icons-material/Train';
import DirectionsSubwayIcon from '@mui/icons-material/DirectionsSubway';
import ArrowForwardIcon     from '@mui/icons-material/ArrowForward';
import CheckCircleIcon      from '@mui/icons-material/CheckCircle';
import ErrorOutlineIcon     from '@mui/icons-material/ErrorOutline';
import HourglassEmptyIcon   from '@mui/icons-material/HourglassEmpty';
import BlockIcon            from '@mui/icons-material/Block';
import type { CardAnalysisJourneyInfo, JourneyStatus } from '../../types';
import { formatCurrency, formatDateTime } from '../../utils/formatUtils';

// ── Journey status config ─────────────────────────────────────
const JOURNEY_CONFIG: Record<
  JourneyStatus,
  { label: string; color: 'success' | 'error' | 'warning' | 'info' | 'default'; icon: React.ReactNode; severity: 'success' | 'error' | 'warning' | 'info' }
> = {
  COMPLETED:   { label: 'Completed',   color: 'success', icon: <CheckCircleIcon />,   severity: 'success' },
  IN_JOURNEY:  { label: 'In Journey',  color: 'info',    icon: <HourglassEmptyIcon />, severity: 'info' },
  INCOMPLETE:  { label: 'Incomplete',  color: 'warning', icon: <ErrorOutlineIcon />,  severity: 'warning' },
  NO_JOURNEY:  { label: 'No Journey',  color: 'default', icon: <BlockIcon />,         severity: 'info' },
};

interface Props { journey: CardAnalysisJourneyInfo }

const JourneyInfoPanel: React.FC<Props> = ({ journey }) => {
  const cfg = JOURNEY_CONFIG[journey.journeyStatus];

  return (
    <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 2 }}>
      <Box display="flex" alignItems="center" gap={1} mb={2}>
        <DirectionsSubwayIcon color="primary" />
        <Typography variant="subtitle1" fontWeight={700}>Journey Information</Typography>
        <Box flex={1} />
        <Chip
          icon={cfg.icon as React.ReactElement}
          label={cfg.label}
          color={cfg.color}
          size="small"
          sx={{ fontWeight: 600 }}
        />
      </Box>

      <Divider sx={{ mb: 2 }} />

      {journey.journeyStatus === 'NO_JOURNEY' ? (
        <Alert severity="info" variant="outlined">
          This card has no journey history. The card has not been used at any AFC gate.
        </Alert>
      ) : (
        <>
          {/* Status alert */}
          {journey.journeyStatus === 'IN_JOURNEY' && (
            <Alert severity="info" sx={{ mb: 2 }}>
              Passenger is currently inside the metro system. Entry recorded — exit pending.
            </Alert>
          )}
          {journey.journeyStatus === 'INCOMPLETE' && (
            <Alert severity="warning" sx={{ mb: 2 }}>
              Incomplete journey detected — entry recorded but no exit. A penalty may apply.
            </Alert>
          )}

          {/* Journey visualization */}
          <Box
            display="flex"
            alignItems="center"
            gap={2}
            p={2}
            sx={{
              bgcolor: 'grey.50',
              borderRadius: 2,
              border: '1px solid',
              borderColor: 'grey.200',
              mb: 2,
              flexWrap: 'wrap',
            }}
          >
            {/* Entry station */}
            <Box textAlign="center" minWidth={120}>
              <TrainIcon color="primary" />
              <Typography variant="caption" color="text.secondary" display="block">Entry Station</Typography>
              <Typography variant="body2" fontWeight={700}>
                {journey.entryStationName ?? '—'}
              </Typography>
              {journey.entryStationCode && (
                <Chip label={journey.entryStationCode} size="small" sx={{ mt: 0.5, fontSize: '0.65rem' }} />
              )}
              {journey.entryTime && (
                <Typography variant="caption" color="text.secondary" display="block" mt={0.5}>
                  {formatDateTime(journey.entryTime)}
                </Typography>
              )}
            </Box>

            <ArrowForwardIcon
              sx={{
                color: journey.journeyStatus === 'IN_JOURNEY' ? 'info.main' : 'success.main',
                fontSize: 32,
                flexShrink: 0,
              }}
            />

            {/* Exit station */}
            <Box textAlign="center" minWidth={120}>
              <TrainIcon color={journey.exitStationName ? 'success' : 'disabled'} />
              <Typography variant="caption" color="text.secondary" display="block">Exit Station</Typography>
              <Typography
                variant="body2"
                fontWeight={700}
                color={journey.exitStationName ? 'text.primary' : 'text.disabled'}
              >
                {journey.exitStationName ?? 'Not exited yet'}
              </Typography>
              {journey.exitStationCode && (
                <Chip label={journey.exitStationCode} size="small" sx={{ mt: 0.5, fontSize: '0.65rem' }} />
              )}
              {journey.exitTime && (
                <Typography variant="caption" color="text.secondary" display="block" mt={0.5}>
                  {formatDateTime(journey.exitTime)}
                </Typography>
              )}
            </Box>

            {/* Fare */}
            {journey.fareCharged != null && (
              <>
                <Box flex={1} />
                <Box textAlign="center" minWidth={90}>
                  <Typography variant="caption" color="text.secondary" display="block">Fare</Typography>
                  <Typography variant="h6" fontWeight={700} color="primary.dark">
                    {formatCurrency(journey.fareCharged)}
                  </Typography>
                </Box>
              </>
            )}
          </Box>

          {/* Journey reference */}
          {journey.journeyReference && (
            <Grid container spacing={1}>
              <Grid item xs={12} sm={6}>
                <Typography variant="caption" color="text.secondary">Journey Reference</Typography>
                <Typography variant="body2" fontFamily="monospace" fontWeight={500}>
                  {journey.journeyReference}
                </Typography>
              </Grid>
            </Grid>
          )}
        </>
      )}
    </Paper>
  );
};

export default JourneyInfoPanel;
