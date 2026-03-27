/**
 * Dashboard — main entry point with split-view layout
 * TRD Section 1.3 — pre-populated with mock violations grouped by 3 addresses
 *
 * Layout: 30% Hearing Docket (left) | 70% ViolationDataGrid (right)
 * Mobile: stacks vertically (full width each)
 */

import { Box, Typography, Paper, Button } from '@mui/material';
import HistoryIcon from '@mui/icons-material/History';
import SyncIcon from '@mui/icons-material/Sync';

import CalendarCommandCenter from '../components/CalendarCommandCenter';
import ViolationDataGrid from '../components/ViolationDataGrid';

const Dashboard = () => {
  return (
    <Box>
      {/* Page header bar */}
      <Paper
        sx={{
          p: 2,
          px: 3,
          mb: 3,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <Typography variant="h4" sx={{ fontWeight: 700 }}>
          Dashboard
        </Typography>
        <Box sx={{ display: 'flex', gap: 1.5 }}>
          <Button
            variant="outlined"
            startIcon={<HistoryIcon />}
            sx={{ borderRadius: 10, textTransform: 'none' }}
          >
            Audit Trail
          </Button>
          <Button
            variant="contained"
            startIcon={<SyncIcon />}
            sx={{
              borderRadius: 10,
              textTransform: 'none',
              bgcolor: 'grey.800',
              '&:hover': { bgcolor: 'grey.900' },
            }}
          >
            Refresh
          </Button>
        </Box>
      </Paper>

      {/* Split-view layout */}
      <Box
        sx={{
          display: 'flex',
          gap: 3,
          flexDirection: { xs: 'column', md: 'row' },
        }}
      >
        {/* Left panel — Hearing Docket (30%) */}
        <Paper
          sx={{
            width: { xs: '100%', md: '30%' },
            p: 3,
            flexShrink: 0,
          }}
        >
          <CalendarCommandCenter />
        </Paper>

        {/* Right panel — Violation DataGrid (70%) */}
        <Paper
          sx={{
            width: { xs: '100%', md: '70%' },
            p: 3,
            flexGrow: 1,
          }}
        >
          <ViolationDataGrid />
        </Paper>
      </Box>
    </Box>
  );
};

export default Dashboard;
