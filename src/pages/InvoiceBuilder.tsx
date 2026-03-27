/**
 * InvoiceBuilder — invoice creation from violation data
 * TRD Section 4.2 — /invoices route
 * Placeholder — full implementation in next phase
 */

import { Box, Typography, Paper } from '@mui/material';

const InvoiceBuilder = () => {
  return (
    <Box>
      <Typography variant="h3" sx={{ mb: 3 }}>
        Invoice Builder
      </Typography>
      <Paper sx={{ p: 3, minHeight: 400 }}>
        <Typography variant="body2" color="text.disabled">
          Invoice editor with auto-populated line items from violation data will render here.
        </Typography>
      </Paper>
    </Box>
  );
};

export default InvoiceBuilder;
