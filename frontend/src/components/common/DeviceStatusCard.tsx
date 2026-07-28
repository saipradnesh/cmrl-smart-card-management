import React from 'react';
import { Card, CardContent, Typography, Box } from '@mui/material';
import { StatusChip } from './StatusChip';

interface DeviceStatusCardProps {
  deviceCode: string;
  serialNumber: string;
  deviceType: string;
  deviceStatus: string;
  locationDescription?: string | null;
}

export const DeviceStatusCard: React.FC<DeviceStatusCardProps> = ({
  deviceCode,
  serialNumber,
  deviceType,
  deviceStatus,
  locationDescription,
}) => {
  return (
    <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h6" sx={{ fontWeight: 700 }} color="primary">
            {deviceCode}
          </Typography>
          <StatusChip status={deviceStatus} />
        </Box>
        <Box sx={{ mb: 1 }}>
          <Typography variant="caption" color="text.secondary" display="block">
            Device Type
          </Typography>
          <Typography variant="body2" sx={{ fontWeight: 500, textTransform: 'capitalize' }}>
            {deviceType.replace('_', ' ')}
          </Typography>
        </Box>
        <Box sx={{ mb: 1 }}>
          <Typography variant="caption" color="text.secondary" display="block">
            Serial Number
          </Typography>
          <Typography variant="body2" sx={{ fontFamily: 'monospace' }}>
            {serialNumber}
          </Typography>
        </Box>
        {locationDescription && (
          <Box>
            <Typography variant="caption" color="text.secondary" display="block">
              Location
            </Typography>
            <Typography variant="body2" noWrap>
              {locationDescription}
            </Typography>
          </Box>
        )}
      </CardContent>
    </Card>
  );
};
