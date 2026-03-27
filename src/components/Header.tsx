/**
 * Header — top navigation bar with branding, nav links, sync status, and user display
 * Adapted from OATH Summons Tracker Header.tsx
 *
 * Features:
 *   - "DOB ECB Tracker" branding with Gavel icon
 *   - Desktop nav: Dashboard, Calendar, Invoices, Templates
 *   - Sync Status badge showing last cron job (daily sweep) details
 *   - Active route highlighting via useLocation()
 *   - "Madison" user avatar display
 *   - Mobile hamburger menu
 */

import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Box,
  IconButton,
  Avatar,
  Menu,
  MenuItem,
  Chip,
  Popover,
  Divider,
  alpha,
} from '@mui/material';
import GavelIcon from '@mui/icons-material/Gavel';
import MenuIcon from '@mui/icons-material/Menu';
import DashboardIcon from '@mui/icons-material/Dashboard';
import DescriptionIcon from '@mui/icons-material/Description';
import SyncIcon from '@mui/icons-material/Sync';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import StorageIcon from '@mui/icons-material/Storage';
import PersonSearchIcon from '@mui/icons-material/PersonSearch';
import ScheduleIcon from '@mui/icons-material/Schedule';

import { useUser } from '../contexts/MockUserContext';

/** Navigation items with their routes and icons */
const NAV_ITEMS = [
  { label: 'Dashboard', path: '/dashboard', icon: <DashboardIcon sx={{ mr: 0.5 }} fontSize="small" /> },
  { label: 'Templates', path: '/templates', icon: <DescriptionIcon sx={{ mr: 0.5 }} fontSize="small" /> },
];

/**
 * Mock sync status data — simulates the last daily sweep cron job
 * In production, this would come from the backend (Lambda + EventBridge)
 */
const MOCK_SYNC_STATUS = {
  lastSweep: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // 2 hours ago
  nextSweep: '3:00 AM EST',
  cronSchedule: 'Daily at 3:00 AM EST',
  recordsScanned: 1247,
  recordsUpdated: 3,
  newViolations: 1,
  skipTraceQueue: 5,
  skipTraceCompleted: 42,
  dataSource: 'NYC Open Data — DOB ECB Violations (Socrata API)',
  apiEndpoint: 'data.cityofnewyork.us/resource/6bgk-3dad.json',
  status: 'success' as const,
};

/** Formats a relative time string like "2 hours ago" */
function timeAgo(isoDate: string): string {
  const diff = Date.now() - new Date(isoDate).getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

/** A labeled row inside the sync popover */
function SyncRow({ label, value, icon }: { label: string; value: React.ReactNode; icon?: React.ReactNode }) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', py: 0.5 }}>
      {icon && <Box sx={{ mr: 1, color: 'text.secondary', display: 'flex' }}>{icon}</Box>}
      <Typography variant="caption" color="text.secondary" sx={{ minWidth: 120 }}>
        {label}
      </Typography>
      <Typography variant="caption" sx={{ fontWeight: 500 }}>
        {value}
      </Typography>
    </Box>
  );
}

const Header = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const user = useUser();

  // Mobile menu anchor
  const [mobileAnchor, setMobileAnchor] = useState<null | HTMLElement>(null);
  // Sync status popover anchor
  const [syncAnchor, setSyncAnchor] = useState<null | HTMLElement>(null);

  /** Check if a nav item is the currently active route */
  const isActive = (path: string) => location.pathname === path;

  const sync = MOCK_SYNC_STATUS;

  return (
    <AppBar position="sticky">
      <Toolbar>
        {/* Brand — clickable logo */}
        <Box
          sx={{ display: 'flex', alignItems: 'center', cursor: 'pointer', mr: 4 }}
          onClick={() => navigate('/dashboard')}
        >
          <GavelIcon sx={{ mr: 1, fontSize: 28 }} />
          <Typography variant="h6" sx={{ fontWeight: 700, letterSpacing: '-0.01em' }}>
            DOB ECB Tracker
          </Typography>
        </Box>

        {/* Desktop navigation */}
        <Box sx={{ display: { xs: 'none', md: 'flex' }, gap: 1, flexGrow: 1 }}>
          {NAV_ITEMS.map((item) => (
            <Button
              key={item.path}
              color="inherit"
              onClick={() => navigate(item.path)}
              sx={{
                opacity: isActive(item.path) ? 1 : 0.7,
                borderBottom: isActive(item.path) ? '2px solid white' : '2px solid transparent',
                borderRadius: 0,
                px: 2,
                '&:hover': { opacity: 1, backgroundColor: 'rgba(255,255,255,0.1)' },
              }}
            >
              {item.icon}
              {item.label}
            </Button>
          ))}
        </Box>

        {/* Sync Status Badge — clickable to show details popover */}
        <Chip
          icon={<CheckCircleIcon sx={{ fontSize: 16 }} />}
          label={`Synced ${timeAgo(sync.lastSweep)}`}
          size="small"
          onClick={(e) => setSyncAnchor(e.currentTarget)}
          sx={{
            mr: 2,
            display: { xs: 'none', sm: 'flex' },
            backgroundColor: alpha('#4CAF50', 0.2),
            color: '#fff',
            border: '1px solid rgba(255,255,255,0.2)',
            fontWeight: 500,
            cursor: 'pointer',
            '& .MuiChip-icon': { color: '#81C784' },
            '&:hover': { backgroundColor: alpha('#4CAF50', 0.3) },
          }}
        />

        {/* Sync Status Popover */}
        <Popover
          open={Boolean(syncAnchor)}
          anchorEl={syncAnchor}
          onClose={() => setSyncAnchor(null)}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
          transformOrigin={{ vertical: 'top', horizontal: 'right' }}
          slotProps={{ paper: { sx: { p: 2.5, minWidth: 360, borderRadius: 2 } } }}
        >
          {/* Popover Header */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
            <SyncIcon color="primary" fontSize="small" />
            <Typography variant="subtitle2">Sync Status Details</Typography>
            <Chip label="Healthy" size="small" color="success" sx={{ ml: 'auto', fontWeight: 600 }} />
          </Box>

          <Divider sx={{ mb: 1.5 }} />

          {/* Daily Sweep Section */}
          <Typography variant="overline" color="text.secondary" sx={{ fontSize: '0.65rem' }}>
            Daily Sweep (NYC Open Data)
          </Typography>
          <Box sx={{ mb: 1.5 }}>
            <SyncRow
              label="Last Run"
              value={new Date(sync.lastSweep).toLocaleString()}
              icon={<ScheduleIcon sx={{ fontSize: 14 }} />}
            />
            <SyncRow
              label="Next Run"
              value={sync.nextSweep}
              icon={<ScheduleIcon sx={{ fontSize: 14 }} />}
            />
            <SyncRow
              label="Schedule"
              value={sync.cronSchedule}
            />
            <SyncRow
              label="Records Scanned"
              value={sync.recordsScanned.toLocaleString()}
              icon={<StorageIcon sx={{ fontSize: 14 }} />}
            />
            <SyncRow
              label="Records Updated"
              value={
                <Chip label={sync.recordsUpdated} size="small" color="warning" sx={{ height: 20, fontSize: '0.7rem' }} />
              }
            />
            <SyncRow
              label="New Violations"
              value={
                <Chip label={sync.newViolations} size="small" color="info" sx={{ height: 20, fontSize: '0.7rem' }} />
              }
            />
          </Box>

          <Divider sx={{ mb: 1.5 }} />

          {/* Skip Tracing Section */}
          <Typography variant="overline" color="text.secondary" sx={{ fontSize: '0.65rem' }}>
            Skip Tracing (Auto-triggered by Sweep)
          </Typography>
          <Box sx={{ mb: 1.5 }}>
            <SyncRow
              label="Queued"
              value={`${sync.skipTraceQueue} respondents`}
              icon={<PersonSearchIcon sx={{ fontSize: 14 }} />}
            />
            <SyncRow
              label="Completed"
              value={`${sync.skipTraceCompleted} total lookups`}
              icon={<CheckCircleIcon sx={{ fontSize: 14, color: 'success.main' }} />}
            />
          </Box>

          <Divider sx={{ mb: 1.5 }} />

          {/* Data Source */}
          <Typography variant="overline" color="text.secondary" sx={{ fontSize: '0.65rem' }}>
            Data Source
          </Typography>
          <Box>
            <SyncRow label="Source" value={sync.dataSource} />
            <SyncRow label="API" value={
              <Typography variant="caption" sx={{ fontFamily: 'monospace', fontSize: '0.7rem' }}>
                {sync.apiEndpoint}
              </Typography>
            } />
          </Box>

          <Divider sx={{ mt: 1.5, mb: 1 }} />

          <Typography variant="caption" color="text.disabled" sx={{ display: 'block', textAlign: 'center' }}>
            Mock data — cron job simulated for prototype demo
          </Typography>
        </Popover>

        {/* User display */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, ml: { xs: 'auto', sm: 0 } }}>
          <Typography variant="body2" sx={{ display: { xs: 'none', sm: 'block' }, opacity: 0.9 }}>
            {user.name}
          </Typography>
          <Avatar sx={{ width: 32, height: 32, bgcolor: 'secondary.main', fontSize: '0.875rem' }}>
            {user.name.charAt(0)}
          </Avatar>
        </Box>

        {/* Mobile hamburger menu */}
        <Box sx={{ display: { xs: 'flex', md: 'none' }, ml: 1 }}>
          <IconButton color="inherit" onClick={(e) => setMobileAnchor(e.currentTarget)}>
            <MenuIcon />
          </IconButton>
          <Menu
            anchorEl={mobileAnchor}
            open={Boolean(mobileAnchor)}
            onClose={() => setMobileAnchor(null)}
          >
            {NAV_ITEMS.map((item) => (
              <MenuItem
                key={item.path}
                selected={isActive(item.path)}
                onClick={() => { navigate(item.path); setMobileAnchor(null); }}
              >
                {item.icon}
                {item.label}
              </MenuItem>
            ))}
          </Menu>
        </Box>
      </Toolbar>
    </AppBar>
  );
};

export default Header;
