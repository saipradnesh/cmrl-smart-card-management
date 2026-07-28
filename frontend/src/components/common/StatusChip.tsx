import React from 'react';
import { Chip } from '@mui/material';

interface StatusChipProps {
  status: string;
}

export const StatusChip: React.FC<StatusChipProps> = ({ status }) => {
  const norm = status.toUpperCase();

  let color: 'success' | 'error' | 'warning' | 'info' | 'default' = 'default';
  if (['ACTIVE', 'SUCCESS', 'ONLINE', 'APPROVED'].includes(norm)) {
    color = 'success';
  } else if (['INACTIVE', 'BLOCKED', 'LOST', 'DAMAGED', 'EXPIRED', 'FAILED', 'REJECTED', 'OFFLINE'].includes(norm)) {
    color = 'error';
  } else if (['PENDING_APPROVAL', 'PENDING', 'UNDER_REVIEW'].includes(norm)) {
    color = 'warning';
  } else if (['IN_JOURNEY'].includes(norm)) {
    color = 'info';
  }

  return (
    <Chip
      label={status}
      color={color}
      size="small"
      sx={{ fontWeight: 600, textTransform: 'uppercase', borderRadius: 1.5 }}
    />
  );
};
