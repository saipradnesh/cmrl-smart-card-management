import React from 'react';
import {
  Card,
  CardContent,
  Box,
  Typography,
  Avatar,
  Chip,
  Divider,
  Grid,
} from '@mui/material';
import BadgeIcon        from '@mui/icons-material/Badge';
import LocationOnIcon   from '@mui/icons-material/LocationOn';
import AccessTimeIcon   from '@mui/icons-material/AccessTime';
import { useAuth } from '../../context/AuthContext';
import { CMRL_COLORS } from '../../theme/theme';

const ROLE_LABEL: Record<string, string> = {
  STATION_OPERATOR:   'Station Operator',
  STATION_SUPERVISOR: 'Station Supervisor',
  ADMIN:              'Administrator',
};

const ROLE_COLOR: Record<string, 'primary' | 'secondary' | 'error'> = {
  STATION_OPERATOR:   'primary',
  STATION_SUPERVISOR: 'secondary',
  ADMIN:              'error',
};

interface InfoRowProps {
  icon: React.ReactNode;
  label: string;
  value: string;
}

const InfoRow: React.FC<InfoRowProps> = ({ icon, label, value }) => (
  <Box display="flex" alignItems="center" gap={1.5} py={0.75}>
    <Box sx={{ color: 'text.secondary', display: 'flex', flexShrink: 0 }}>{icon}</Box>
    <Box>
      <Typography variant="caption" color="text.secondary" display="block" lineHeight={1.2}>
        {label}
      </Typography>
      <Typography variant="body2" fontWeight={500}>
        {value}
      </Typography>
    </Box>
  </Box>
);

const OperatorInfoCard: React.FC = () => {
  const { operator } = useAuth();

  if (!operator) return null;

  // Derive initials from full name
  const initials = operator.fullName
    .split(' ')
    .map((n) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const loginTime = new Date().toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <Card>
      <CardContent>
        {/* Avatar + Name */}
        <Box display="flex" alignItems="center" gap={2} mb={2}>
          <Avatar
            sx={{
              width: 52,
              height: 52,
              bgcolor: CMRL_COLORS.metroBlue,
              fontSize: '1.2rem',
              fontWeight: 700,
            }}
          >
            {initials}
          </Avatar>
          <Box>
            <Typography variant="subtitle1" fontWeight={700} lineHeight={1.2}>
              {operator.fullName}
            </Typography>
            <Chip
              label={ROLE_LABEL[operator.role] ?? operator.role}
              color={ROLE_COLOR[operator.role] ?? 'primary'}
              size="small"
              sx={{ mt: 0.5, fontSize: '0.7rem', height: 20 }}
            />
          </Box>
        </Box>

        <Divider sx={{ mb: 1.5 }} />

        <Grid container spacing={0}>
          <Grid item xs={12}>
            <InfoRow
              icon={<BadgeIcon fontSize="small" />}
              label="Employee ID"
              value={operator.employeeId}
            />
          </Grid>
          <Grid item xs={12}>
            <InfoRow
              icon={<BadgeIcon fontSize="small" />}
              label="Username"
              value={`@${operator.username}`}
            />
          </Grid>
          <Grid item xs={12}>
            <InfoRow
              icon={<LocationOnIcon fontSize="small" />}
              label="Assigned Station"
              value={
                operator.assignedStation
                  ? `${operator.assignedStation.stationName} (${operator.assignedStation.stationCode})`
                  : 'Not Assigned'
              }
            />
          </Grid>
          <Grid item xs={12}>
            <InfoRow
              icon={<AccessTimeIcon fontSize="small" />}
              label="Session Started"
              value={loginTime}
            />
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  );
};

export default OperatorInfoCard;
