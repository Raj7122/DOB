/**
 * Templates — answer generator template management
 * TRD Section 4.1 — /templates route
 * Placeholder — full implementation in next phase
 */

import { Box, Typography, Paper } from '@mui/material';

const Templates = () => {
  return (
    <Box>
      <Typography variant="h3" sx={{ mb: 3 }}>
        Templates
      </Typography>
      <Paper sx={{ p: 3, minHeight: 400 }}>
        <Typography variant="body2" color="text.disabled">
          Answer generator templates will render here.
        </Typography>
      </Paper>
    </Box>
  );
};

export default Templates;
