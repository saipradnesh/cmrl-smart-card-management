import React from 'react';
import { Dialog, DialogContent, DialogActions, Button, Box, Typography, Divider } from '@mui/material';

interface ReceiptDialogProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  receiptNumber: string;
  stationName: string;
  operatorName: string;
  date: string;
  details: { label: string; value: string | number }[];
}

export const ReceiptDialog: React.FC<ReceiptDialogProps> = ({
  open,
  onClose,
  title = 'CMRL TOM RECEIPT',
  receiptNumber,
  stationName,
  operatorName,
  date,
  details,
}) => {
  const handlePrint = () => {
    window.print();
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogContent sx={{ p: 4 }}>
        <Box sx={{ textAlign: 'center', mb: 3 }} id="printable-receipt">
          <Typography variant="h6" sx={{ fontWeight: 700, letterSpacing: 1 }} color="primary">
            CHENNAI METRO RAIL LTD
          </Typography>
          <Typography variant="caption" color="text.secondary" display="block">
            {title}
          </Typography>
          <Divider sx={{ my: 2 }} />
          <Box sx={{ textAlign: 'left', mb: 2 }}>
            <Typography variant="body2"><strong>Receipt No:</strong> {receiptNumber}</Typography>
            <Typography variant="body2"><strong>Date:</strong> {date}</Typography>
            <Typography variant="body2"><strong>Station:</strong> {stationName}</Typography>
            <Typography variant="body2"><strong>Operator:</strong> {operatorName}</Typography>
          </Box>
          <Divider sx={{ my: 2 }} />
          <Box sx={{ textAlign: 'left' }}>
            {details.map((item, idx) => (
              <Box key={idx} sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                <Typography variant="body2" color="text.secondary">{item.label}</Typography>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>{item.value}</Typography>
              </Box>
            ))}
          </Box>
          <Divider sx={{ my: 2 }} />
          <Typography variant="caption" color="text.secondary" align="center" display="block">
            Thank you for traveling with Chennai Metro!
          </Typography>
        </Box>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 3, justifyContent: 'space-between' }}>
        <Button onClick={handlePrint} variant="outlined" color="primary">
          Print Receipt
        </Button>
        <Button onClick={onClose} variant="contained" color="primary">
          Done
        </Button>
      </DialogActions>
    </Dialog>
  );
};
