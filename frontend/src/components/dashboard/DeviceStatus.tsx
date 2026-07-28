import React from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Chip,
  Divider,
  Tooltip,
} from '@mui/material';
import ComputerIcon        from '@mui/icons-material/Computer';
import PrintIcon           from '@mui/icons-material/Print';
import WifiIcon            from '@mui/icons-material/Wifi';
import CreditCardIcon      from '@mui/icons-material/CreditCard';
import FiberManualRecordIcon from '@mui/icons-material/FiberManualRecord';

// ── Types ─────────────────────────────────────────────────────
type DeviceState = 'ONLINE' | 'OFFLINE' | 'FAULT' | 'UNDER_MAINTENANCE';

interface DeviceItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  status: DeviceState;
  detail?: string;
}

// ── Status helpers ────────────────────────────────────────────
const STATUS_CONFIG: Record<DeviceState, { color: string; label: string; chipColor: 'success' | 'error' | 'warning' | 'default' }> = {
  ONLINE:             { color: '#2E7D32', label: 'Online',       chipColor: 'success'  },
  OFFLINE:            { color: '#D32F2F', label: 'Offline',      chipColor: 'error'    },
  FAULT:              { color: '#E65100', label: 'Fault',        chipColor: 'warning'  },
  UNDER_MAINTENANCE:  { color: '#1565C0', label: 'Maintenance',  chipColor: 'default'  },
};

// ── Sub-components ────────────────────────────────────────────
const StatusDot: React.FC<{ status: DeviceState }> = ({ status }) => {
  const cfg = STATUS_CONFIG[status];
  return (
    <FiberManualRecordIcon
      sx={{
        fontSize: 12,
        color: cfg.color,
        animation: status === 'ONLINE' ? 'pulse 2s infinite' : 'none',
        '@keyframes pulse': {
          '0%, 100%': { opacity: 1 },
          '50%':       { opacity: 0.4 },
        },
      }}
    />
  );
};

const DeviceRow: React.FC<{ device: DeviceItem }> = ({ device }) => {
  const cfg = STATUS_CONFIG[device.status];
  return (
    <Tooltip title={device.detail ?? cfg.label} placement="right" arrow>
      <Box
        display="flex"
        alignItems="center"
        justifyContent="space-between"
        py={1}
        px={0.5}
        sx={{
          borderRadius: 1,
          '&:hover': { bgcolor: 'action.hover' },
          cursor: 'default',
        }}
      >
        <Box display="flex" alignItems="center" gap={1.5}>
          <Box sx={{ color: 'text.secondary', display: 'flex' }}>{device.icon}</Box>
          <Typography variant="body2" fontWeight={500}>
            {device.label}
          </Typography>
        </Box>
        <Box display="flex" alignItems="center" gap={0.75}>
          <StatusDot status={device.status} />
          <Chip
            label={cfg.label}
            color={cfg.chipColor}
            size="small"
            sx={{ fontSize: '0.7rem', height: 20 }}
          />
        </Box>
      </Box>
    </Tooltip>
  );
};

// ── Main component ────────────────────────────────────────────
interface DeviceStatusProps {
  /** TOM terminal device code, e.g. "TOM-HMS-01" */
  tomDeviceCode?: string;
  /** Whether the card reader peripheral is responsive */
  cardReaderOnline?: boolean;
  /** Whether the receipt printer is responsive */
  printerOnline?: boolean;
  /** Whether network connectivity is available */
  networkOnline?: boolean;
}

const DeviceStatus: React.FC<DeviceStatusProps> = ({
  tomDeviceCode     = 'TOM-001',
  cardReaderOnline  = true,
  printerOnline     = true,
  networkOnline     = true,
}) => {
  const devices: DeviceItem[] = [
    {
      id: 'tom',
      label: tomDeviceCode,
      icon: <ComputerIcon fontSize="small" />,
      status: 'ONLINE',
      detail: 'Ticket Office Machine terminal',
    },
    {
      id: 'card-reader',
      label: 'Card Reader',
      icon: <CreditCardIcon fontSize="small" />,
      status: cardReaderOnline ? 'ONLINE' : 'FAULT',
      detail: cardReaderOnline ? 'NFC/RFID reader operational' : 'Card reader not responding',
    },
    {
      id: 'printer',
      label: 'Receipt Printer',
      icon: <PrintIcon fontSize="small" />,
      status: printerOnline ? 'ONLINE' : 'FAULT',
      detail: printerOnline ? 'Thermal printer ready' : 'Printer not responding',
    },
    {
      id: 'network',
      label: 'Network',
      icon: <WifiIcon fontSize="small" />,
      status: networkOnline ? 'ONLINE' : 'OFFLINE',
      detail: networkOnline ? 'Connected to CMRL network' : 'No network connection',
    },
  ];

  const allOnline    = devices.every((d) => d.status === 'ONLINE');
  const anyFault     = devices.some((d) => d.status === 'FAULT' || d.status === 'OFFLINE');
  const summaryColor = allOnline ? 'success' : anyFault ? 'error' : 'warning';
  const summaryLabel = allOnline ? 'All Systems Operational' : anyFault ? 'System Issue Detected' : 'Partial';

  return (
    <Card>
      <CardContent sx={{ pb: '12px !important' }}>
        <Box display="flex" alignItems="center" justifyContent="space-between" mb={1}>
          <Typography variant="h6" fontWeight={600}>
            Device Status
          </Typography>
          <Chip label={summaryLabel} color={summaryColor} size="small" variant="outlined" />
        </Box>

        <Divider sx={{ mb: 1 }} />

        {devices.map((device, idx) => (
          <React.Fragment key={device.id}>
            <DeviceRow device={device} />
            {idx < devices.length - 1 && <Divider sx={{ opacity: 0.4 }} />}
          </React.Fragment>
        ))}
      </CardContent>
    </Card>
  );
};

export default DeviceStatus;
