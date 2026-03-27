/**
 * ViolationDataGrid — right panel (70%) of the Dashboard split-view
 *
 * Features:
 *   - Filter tabs (Show All / Updated / New) with counts
 *   - Search bar for company name and summons number
 *   - MUI DataGrid with columns: Status, Client Name, Violation Date, Hearing Date, Action
 *   - Built-in toolbar (Columns, Filters, Density, Export)
 *   - Silent change detection: tinted rows
 *   - Filtering by selected date and horizon level from CalendarFilterContext
 *
 * TRD Section 4.2 — ViolationDataGrid component
 * CLAUDE.md Section 6 — MUI/Styling Guidelines
 */

import { useMemo, useState } from 'react';
import {
  Box,
  Chip,
  Typography,
  Tooltip,
  alpha,
  TextField,
  InputAdornment,
  IconButton,
} from '@mui/material';
import {
  DataGrid,
  GridToolbarContainer,
  GridToolbarColumnsButton,
  GridToolbarFilterButton,
  GridToolbarDensitySelector,
  GridToolbarExport,
  type GridColDef,
  type GridRenderCellParams,
} from '@mui/x-data-grid';
import SearchIcon from '@mui/icons-material/Search';
import FilterListIcon from '@mui/icons-material/FilterList';
import AutorenewIcon from '@mui/icons-material/Autorenew';
import FiberNewIcon from '@mui/icons-material/FiberNew';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import dayjs from 'dayjs';

import { useViolations } from '../contexts/ViolationContext';
import { useCalendarFilter } from '../contexts/CalendarFilterContext';
import { getHorizonLevel } from '../utils/horizonSystem';
import { formatDate } from '../utils/dateHelpers';
import { getStatusColor } from '../types/violation';
import type { Violation, ChangeLogEntry } from '../types/violation';
import { dataGridPremiumStyles } from '../theme';
import ViolationDetailModal from './ViolationDetailModal';

type FilterTab = 'all' | 'updated' | 'new';

/** Custom toolbar matching the screenshot's Columns/Filters/Density/Export layout */
function CustomToolbar() {
  return (
    <GridToolbarContainer sx={{ px: 0, pt: 1, pb: 0.5 }}>
      <GridToolbarColumnsButton />
      <GridToolbarFilterButton />
      <GridToolbarDensitySelector />
      <GridToolbarExport />
    </GridToolbarContainer>
  );
}

/** Builds a human-readable tooltip from a violation's change log entries */
function buildChangeTooltip(entries: ChangeLogEntry[]): string {
  if (!entries || entries.length === 0) return 'Record was recently updated';
  const summaries = entries
    .slice()
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 3)
    .map((e) => `${e.field}: ${e.oldValue} → ${e.newValue}`);
  return `Change Detected: ${summaries.join('; ')}`;
}

const ViolationDataGrid = () => {
  const { violations, changeLogs } = useViolations();

  /** Column definitions — inside component to access changeLogs from context */
  const columns: GridColDef<Violation>[] = useMemo(() => [
    {
      field: 'status',
      headerName: 'Status',
      width: 180,
      renderCell: (params: GridRenderCellParams<Violation>) => {
        const status = params.row.status;
        const isUpdated = params.row.hasSilentChange;
        const entries = changeLogs[params.row.id] || [];
        return (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
            <Chip label={status} size="small" color={getStatusColor(status)} />
            {isUpdated && (
              <Tooltip title={buildChangeTooltip(entries)} arrow placement="top">
                <Chip
                  label="UPDATED"
                  color="warning"
                  size="small"
                  sx={{ fontWeight: 'bold', fontSize: '0.7rem', cursor: 'help' }}
                />
              </Tooltip>
            )}
          </Box>
        );
      },
    },
    {
      field: 'respondentName',
      headerName: 'Client Name',
      flex: 1,
      minWidth: 200,
    },
    {
      field: 'violationDate',
      headerName: 'Violation Date',
      width: 150,
      renderCell: (params: GridRenderCellParams<Violation>) => (
        <Typography variant="body2">
          {formatDate(params.row.violationDate)}
        </Typography>
      ),
      sortComparator: (a: string, b: string) => dayjs(a).valueOf() - dayjs(b).valueOf(),
    },
    {
      field: 'hearingDate',
      headerName: 'Hearing Date',
      width: 150,
      renderCell: (params: GridRenderCellParams<Violation>) => (
        <Typography variant="body2">
          {formatDate(params.row.hearingDate)}
        </Typography>
      ),
      sortComparator: (a: string, b: string) => dayjs(a).valueOf() - dayjs(b).valueOf(),
    },
    {
      field: 'actions',
      headerName: '',
      width: 60,
      sortable: false,
      filterable: false,
      disableColumnMenu: true,
      renderCell: () => (
        <IconButton size="small" color="primary">
          <OpenInNewIcon sx={{ fontSize: 18 }} />
        </IconButton>
      ),
    },
  ], [changeLogs]);
  const { selectedDate, activeHorizonFilters } = useCalendarFilter();
  const [selectedViolationId, setSelectedViolationId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<FilterTab>('all');
  const [searchText, setSearchText] = useState('');

  // Count violations by tab category
  const tabCounts = useMemo(() => {
    const thirtyDaysAgo = dayjs().subtract(30, 'day');
    return {
      all: violations.length,
      updated: violations.filter((v) => v.hasSilentChange).length,
      new: violations.filter((v) => dayjs(v.violationDate).isAfter(thirtyDaysAgo)).length,
    };
  }, [violations]);

  // Filter violations based on all active filters
  const filteredViolations = useMemo(() => {
    let result = violations;

    // Filter by tab
    if (activeTab === 'updated') {
      result = result.filter((v) => v.hasSilentChange);
    } else if (activeTab === 'new') {
      const thirtyDaysAgo = dayjs().subtract(30, 'day');
      result = result.filter((v) => dayjs(v.violationDate).isAfter(thirtyDaysAgo));
    }

    // Filter by search text
    if (searchText.trim()) {
      const query = searchText.toLowerCase().trim();
      result = result.filter(
        (v) =>
          v.violationNumber.toLowerCase().includes(query) ||
          v.respondentName.toLowerCase().includes(query) ||
          v.address.toLowerCase().includes(query)
      );
    }

    // Filter by selected date
    if (selectedDate) {
      const dateKey = selectedDate.format('YYYY-MM-DD');
      result = result.filter((v) => dayjs(v.hearingDate).format('YYYY-MM-DD') === dateKey);
    }

    // Filter by horizon level
    if (activeHorizonFilters.length > 0) {
      result = result.filter((v) => {
        const level = getHorizonLevel(v.hearingDate);
        return activeHorizonFilters.includes(level);
      });
    }

    return result;
  }, [violations, activeTab, searchText, selectedDate, activeHorizonFilters]);

  return (
    <Box>
      {/* Row 1: Filter tabs + Search + Record count */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2, flexWrap: 'wrap' }}>
        {/* Filter icon */}
        <FilterListIcon sx={{ color: 'text.secondary', fontSize: 20 }} />

        {/* Tab chips */}
        <Chip
          label={
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              Show All
              <Chip
                label={tabCounts.all}
                size="small"
                sx={{
                  height: 20,
                  fontSize: '0.7rem',
                  fontWeight: 600,
                  bgcolor: activeTab === 'all' ? 'rgba(255,255,255,0.3)' : 'grey.200',
                  color: activeTab === 'all' ? '#fff' : 'text.primary',
                }}
              />
            </Box>
          }
          onClick={() => setActiveTab('all')}
          sx={{
            bgcolor: activeTab === 'all' ? 'grey.800' : 'transparent',
            color: activeTab === 'all' ? '#fff' : 'text.primary',
            border: activeTab === 'all' ? 'none' : '1px solid',
            borderColor: 'grey.300',
            fontWeight: 500,
            '&:hover': {
              bgcolor: activeTab === 'all' ? 'grey.700' : 'grey.100',
            },
          }}
        />
        <Chip
          icon={<AutorenewIcon sx={{ fontSize: 16 }} />}
          label={
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              Updated
              <Chip
                label={tabCounts.updated}
                size="small"
                sx={{
                  height: 20,
                  fontSize: '0.7rem',
                  fontWeight: 600,
                  bgcolor: activeTab === 'updated' ? 'rgba(255,255,255,0.3)' : 'info.lighter',
                  color: activeTab === 'updated' ? '#fff' : 'info.dark',
                }}
              />
            </Box>
          }
          onClick={() => setActiveTab('updated')}
          sx={{
            bgcolor: activeTab === 'updated' ? 'grey.800' : 'transparent',
            color: activeTab === 'updated' ? '#fff' : 'text.primary',
            border: activeTab === 'updated' ? 'none' : '1px solid',
            borderColor: 'grey.300',
            fontWeight: 500,
            '& .MuiChip-icon': { color: activeTab === 'updated' ? '#fff' : 'text.secondary' },
            '&:hover': {
              bgcolor: activeTab === 'updated' ? 'grey.700' : 'grey.100',
            },
          }}
        />
        <Chip
          icon={<FiberNewIcon sx={{ fontSize: 16 }} />}
          label={
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              New
              <Chip
                label={tabCounts.new}
                size="small"
                sx={{
                  height: 20,
                  fontSize: '0.7rem',
                  fontWeight: 600,
                  bgcolor: activeTab === 'new' ? 'rgba(255,255,255,0.3)' : 'info.lighter',
                  color: activeTab === 'new' ? '#fff' : 'info.dark',
                }}
              />
            </Box>
          }
          onClick={() => setActiveTab('new')}
          sx={{
            bgcolor: activeTab === 'new' ? 'grey.800' : 'transparent',
            color: activeTab === 'new' ? '#fff' : 'text.primary',
            border: activeTab === 'new' ? 'none' : '1px solid',
            borderColor: 'grey.300',
            fontWeight: 500,
            '& .MuiChip-icon': { color: activeTab === 'new' ? '#fff' : 'text.secondary' },
            '&:hover': {
              bgcolor: activeTab === 'new' ? 'grey.700' : 'grey.100',
            },
          }}
        />

        {/* Search bar */}
        <TextField
          size="small"
          placeholder="Search company, summons #..."
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon sx={{ fontSize: 20, color: 'text.disabled' }} />
              </InputAdornment>
            ),
          }}
          sx={{
            flex: 1,
            minWidth: 180,
            '& .MuiOutlinedInput-root': {
              borderRadius: 10,
              bgcolor: 'grey.50',
            },
          }}
        />

        {/* Record count */}
        <Typography variant="body2" sx={{ fontWeight: 600, color: 'error.main', whiteSpace: 'nowrap' }}>
          {filteredViolations.length} records
        </Typography>
      </Box>

      {/* MUI DataGrid with toolbar */}
      <DataGrid
        rows={filteredViolations}
        columns={columns}
        slots={{ toolbar: CustomToolbar }}
        initialState={{
          sorting: {
            sortModel: [{ field: 'hearingDate', sort: 'asc' }],
          },
          pagination: {
            paginationModel: { pageSize: 25 },
          },
        }}
        pageSizeOptions={[10, 25, 50]}
        disableRowSelectionOnClick
        onRowClick={(params) => setSelectedViolationId(params.row.id)}
        getRowClassName={(params) =>
          params.row.hasSilentChange ? 'silent-change-row' : ''
        }
        sx={{
          ...dataGridPremiumStyles,
          height: 600,
          '& .silent-change-row': {
            backgroundColor: (theme) => alpha(theme.palette.error.main, 0.04),
            '&:hover': {
              backgroundColor: (theme) => alpha(theme.palette.error.main, 0.08),
            },
          },
        }}
      />

      {/* Violation Detail Modal — opens on row click */}
      <ViolationDetailModal
        violationId={selectedViolationId}
        onClose={() => setSelectedViolationId(null)}
      />
    </Box>
  );
};

export default ViolationDataGrid;
