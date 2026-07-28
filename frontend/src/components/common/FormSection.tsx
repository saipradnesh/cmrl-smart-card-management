import React from 'react';
import { Card, CardContent, Typography, Box, Divider } from '@mui/material';

interface FormSectionProps {
  title: string;
  children: React.ReactNode;
}

export const FormSection: React.FC<FormSectionProps> = ({ title, children }) => {
  return (
    <Card sx={{ mb: 3 }}>
      <Box sx={{ px: 3, py: 2 }}>
        <Typography variant="h6" color="primary" sx={{ fontWeight: 600 }}>
          {title}
        </Typography>
      </Box>
      <Divider />
      <CardContent sx={{ px: 3, py: 3 }}>
        {children}
      </CardContent>
    </Card>
  );
};
