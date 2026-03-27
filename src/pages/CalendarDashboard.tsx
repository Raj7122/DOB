/**
 * CalendarDashboard — calendar-focused view
 * TRD Section 4.1 — /calendar route
 * Placeholder — full implementation in next phase
 */

import { Box, Typography, Paper } from '@mui/material';

const CalendarDashboard = () => {
  return (
    <Box>
      <Typography variant="h3" sx={{ mb: 3 }}>
        Calendar
      </Typography>
      <Paper sx={{ p: 3, minHeight: 400 }}>
        <Typography variant="body2" color="text.disabled">
          Full calendar view with horizon system dots will render here.
        </Typography>
      </Paper>
    </Box>
  );
};

export default CalendarDashboard;
