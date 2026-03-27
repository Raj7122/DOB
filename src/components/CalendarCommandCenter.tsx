/**
 * CalendarCommandCenter — left panel (35%) of the Dashboard split-view
 * Displays as "Hearing Docket" with horizon chips, calendar, and day breakdown
 *
 * Styled to match the OATH Summons Tracker's CalendarCommandCenter:
 *   - Paper wrapper with soft shadow
 *   - Horizon chips with hover-lift animations and glow shadows
 *   - Calendar in a bordered Card with enhanced day styling
 *   - Color legend for dot meanings
 *   - Today / Clear quick action buttons
 *   - Day Breakdown panel showing hearing count + client preview
 *
 * TRD Section 4.2 — CalendarDashboard component
 * CLAUDE.md Section 6 — Horizon System Colors
 */

import { useMemo } from 'react';
import {
  Box,
  Chip,
  Typography,
  Button,
  Paper,
  Card,
  CardContent,
  alpha,
} from '@mui/material';
import { DateCalendar } from '@mui/x-date-pickers/DateCalendar';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { PickersDay, type PickersDayProps } from '@mui/x-date-pickers/PickersDay';
import type { Dayjs } from 'dayjs';
import dayjs from 'dayjs';
import TodayIcon from '@mui/icons-material/Today';
import ClearIcon from '@mui/icons-material/Clear';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';

import { useViolations } from '../contexts/ViolationContext';
import { useCalendarFilter } from '../contexts/CalendarFilterContext';
import { getHorizonLevel } from '../utils/horizonSystem';
import { horizonColors } from '../theme';
import type { HorizonLevel, Violation } from '../types/violation';

/** Priority ranking for urgency levels — lower = more urgent */
const URGENCY_PRIORITY: Record<HorizonLevel, number> = {
  critical: 0,
  approaching: 1,
  future: 2,
};

/** Maps a HorizonLevel to its dot color from the theme */
function getDotColor(level: HorizonLevel): string {
  return horizonColors[level];
}

/** Props for the custom day renderer */
interface CustomDayProps extends PickersDayProps<Dayjs> {
  highlightedDays: Map<string, HorizonLevel>;
  activeFilter: HorizonLevel | null;
}

/**
 * ServerDay — custom day renderer that adds colored dots below dates
 * Dots indicate the most urgent hearing scheduled for that date.
 * When a horizon filter is active, non-matching dates are dimmed.
 */
function ServerDay(props: CustomDayProps) {
  const { highlightedDays, activeFilter, day, outsideCurrentMonth, ...other } = props;
  const dateKey = day.format('YYYY-MM-DD');
  const level = highlightedDays.get(dateKey);
  const dotColor = level ? getDotColor(level) : null;

  const matchesFilter = !activeFilter || level === activeFilter;
  const isDimmed = activeFilter && level && level !== activeFilter;

  return (
    <Box
      sx={{
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        opacity: isDimmed ? 0.3 : 1,
        transition: 'all 0.25s ease-in-out',
        transform: isDimmed ? 'scale(0.95)' : 'scale(1)',
      }}
    >
      <PickersDay
        {...other}
        day={day}
        outsideCurrentMonth={outsideCurrentMonth}
        sx={{
          transition: 'all 0.2s ease-in-out',
          ...(level && { fontWeight: 600 }),
          // Highlight ring when this date matches active filter
          ...(activeFilter && matchesFilter && level && !outsideCurrentMonth && {
            border: '2px solid',
            borderColor: dotColor,
            borderRadius: '50%',
            backgroundColor: alpha(dotColor || '#000', 0.08),
            boxShadow: `0 0 8px ${alpha(dotColor || '#000', 0.3)}`,
          }),
          '&:hover': {
            transform: 'scale(1.1)',
          },
        }}
      />
      {/* Colored dot indicator below the day */}
      {dotColor && !outsideCurrentMonth && (
        <Box
          sx={{
            width: 6,
            height: 6,
            borderRadius: '50%',
            backgroundColor: dotColor,
            position: 'absolute',
            bottom: 2,
            left: '50%',
            transform: 'translateX(-50%)',
            transition: 'all 0.2s ease',
            boxShadow: `0 0 4px ${alpha(dotColor, 0.5)}`,
          }}
        />
      )}
    </Box>
  );
}

/**
 * Counts violations by horizon level (only future/current hearings)
 * Also counts "new" (violationDate in last 30 days)
 */
function countByHorizon(violations: Violation[]): Record<HorizonLevel, number> & { new: number } {
  const counts = { critical: 0, approaching: 0, future: 0, new: 0 };
  const thirtyDaysAgo = dayjs().subtract(30, 'day');
  for (const v of violations) {
    const days = dayjs(v.hearingDate).diff(dayjs(), 'day');
    if (days >= 0) {
      const level = getHorizonLevel(v.hearingDate);
      counts[level]++;
    }
    if (dayjs(v.violationDate).isAfter(thirtyDaysAgo)) {
      counts.new++;
    }
  }
  return counts;
}

const CalendarCommandCenter = () => {
  const { violations } = useViolations();
  const { selectedDate, activeHorizonFilters, setSelectedDate, setActiveHorizonFilters, clearFilters } = useCalendarFilter();

  const now = dayjs();

  // The single active horizon filter (null if none or multiple)
  const activeFilter: HorizonLevel | null =
    activeHorizonFilters.length === 1 ? activeHorizonFilters[0] : null;

  // Build a map of date → most urgent horizon level for dot rendering
  const highlightedDays = useMemo(() => {
    const map = new Map<string, HorizonLevel>();

    for (const v of violations) {
      const days = dayjs(v.hearingDate).diff(dayjs(), 'day');
      if (days < 0) continue;

      const dateKey = dayjs(v.hearingDate).format('YYYY-MM-DD');
      const level = getHorizonLevel(v.hearingDate);
      const existing = map.get(dateKey);

      if (!existing || URGENCY_PRIORITY[level] < URGENCY_PRIORITY[existing]) {
        map.set(dateKey, level);
      }
    }

    return map;
  }, [violations]);

  // Count violations by horizon level for chip badges
  const horizonCounts = useMemo(() => countByHorizon(violations), [violations]);

  // Violations on the selected date
  const selectedDateViolations = useMemo(() => {
    if (!selectedDate) return [];
    const dateKey = selectedDate.format('YYYY-MM-DD');
    return violations.filter((v) => dayjs(v.hearingDate).format('YYYY-MM-DD') === dateKey);
  }, [violations, selectedDate]);

  // Critical count for selected date
  const selectedDateCriticalCount = useMemo(() => {
    return selectedDateViolations.filter((v) => {
      const status = v.status.toUpperCase();
      return status.includes('IN VIOLATION') || v.hearingResult?.toUpperCase().includes('DEFAULT');
    }).length;
  }, [selectedDateViolations]);

  // Total upcoming hearings
  const totalUpcomingHearings = useMemo(() => {
    return violations.filter((v) => dayjs(v.hearingDate).isAfter(now.subtract(1, 'day'))).length;
  }, [violations, now]);

  /** Toggle a horizon level filter on/off */
  const toggleHorizonFilter = (level: HorizonLevel) => {
    if (activeHorizonFilters.includes(level)) {
      setActiveHorizonFilters(activeHorizonFilters.filter((f) => f !== level));
    } else {
      setActiveHorizonFilters([level]);
    }
  };

  const hasActiveFilters = selectedDate !== null || activeHorizonFilters.length > 0;

  return (
    <Paper
      elevation={0}
      sx={{
        p: 3,
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: 'background.paper',
        borderRadius: 4,
        boxShadow: '0px 4px 20px rgba(145, 158, 171, 0.08)',
        border: (theme) => `1px solid ${alpha(theme.palette.grey[500], 0.08)}`,
      }}
    >
      {/* Header — icon box + title */}
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 2.5 }}>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 40,
            height: 40,
            borderRadius: 2.5,
            backgroundColor: (theme) => alpha(theme.palette.primary.main, 0.08),
            mr: 1.5,
          }}
        >
          <CalendarMonthIcon sx={{ color: 'primary.main', fontSize: 22 }} />
        </Box>
        <Typography variant="h5" sx={{ fontWeight: 600, color: 'text.primary' }}>
          Hearing Docket
        </Typography>
      </Box>

      {/* Horizon System Filter Chips — hover-lift with glow shadows */}
      <Box sx={{ display: 'flex', gap: 1, mb: 2.5, flexWrap: 'wrap' }}>
        {/* Critical */}
        {horizonCounts.critical > 0 && (
          <Chip
            label={`${horizonCounts.critical} Critical`}
            color="error"
            size="small"
            onClick={() => toggleHorizonFilter('critical')}
            variant={activeFilter === 'critical' ? 'filled' : 'outlined'}
            sx={{
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
              borderRadius: 2,
              px: 0.5,
              '&:hover': {
                transform: 'translateY(-2px)',
                boxShadow: `0 4px 12px ${alpha(horizonColors.critical, 0.35)}`,
              },
              ...(activeFilter === 'critical' && {
                boxShadow: `0 4px 14px ${alpha(horizonColors.critical, 0.4)}`,
                transform: 'translateY(-1px)',
              }),
            }}
          />
        )}
        {/* Approaching */}
        {horizonCounts.approaching > 0 && (
          <Chip
            label={`${horizonCounts.approaching} Approaching`}
            color="warning"
            size="small"
            onClick={() => toggleHorizonFilter('approaching')}
            variant={activeFilter === 'approaching' ? 'filled' : 'outlined'}
            sx={{
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
              borderRadius: 2,
              px: 0.5,
              '&:hover': {
                transform: 'translateY(-2px)',
                boxShadow: `0 4px 12px ${alpha(horizonColors.approaching, 0.35)}`,
              },
              ...(activeFilter === 'approaching' && {
                boxShadow: `0 4px 14px ${alpha(horizonColors.approaching, 0.4)}`,
                transform: 'translateY(-1px)',
              }),
            }}
          />
        )}
        {/* Future */}
        {horizonCounts.future > 0 && (
          <Chip
            label={`${horizonCounts.future} Future`}
            color="success"
            size="small"
            onClick={() => toggleHorizonFilter('future')}
            variant={activeFilter === 'future' ? 'filled' : 'outlined'}
            sx={{
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
              borderRadius: 2,
              px: 0.5,
              '&:hover': {
                transform: 'translateY(-2px)',
                boxShadow: `0 4px 12px ${alpha(horizonColors.future, 0.35)}`,
              },
              ...(activeFilter === 'future' && {
                boxShadow: `0 4px 14px ${alpha(horizonColors.future, 0.4)}`,
                transform: 'translateY(-1px)',
              }),
            }}
          />
        )}
        {/* New records */}
        {horizonCounts.new > 0 && (
          <Chip
            label={`${horizonCounts.new} New`}
            color="info"
            size="small"
            variant="outlined"
            sx={{
              fontWeight: 600,
              cursor: 'default',
              transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
              borderRadius: 2,
              px: 0.5,
            }}
          />
        )}
      </Box>

      {/* MUI DateCalendar with Horizon System Heatmap — in a bordered Card */}
      <Card
        elevation={0}
        sx={{
          mb: 2.5,
          borderRadius: 3,
          border: (theme) => `1px solid ${alpha(theme.palette.grey[300], 0.5)}`,
          overflow: 'hidden',
        }}
      >
        <LocalizationProvider dateAdapter={AdapterDayjs}>
          <DateCalendar
            value={selectedDate}
            onChange={(date) => setSelectedDate(date)}
            slots={{ day: ServerDay as React.ComponentType<PickersDayProps<Dayjs>> }}
            slotProps={{
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              day: { highlightedDays, activeFilter } as any,
            }}
            sx={{
              width: '100%',
              '& .MuiPickersCalendarHeader-root': {
                paddingLeft: 2,
                paddingRight: 2,
                marginTop: 1.5,
                marginBottom: 1,
                '& .MuiPickersCalendarHeader-label': {
                  fontWeight: 700,
                  fontSize: '1.25rem',
                  cursor: 'pointer',
                  '&:hover': { color: 'primary.main' },
                },
              },
              '& .MuiDayCalendar-weekDayLabel': {
                fontWeight: 600,
                color: 'text.secondary',
              },
              '& .MuiDayCalendar-weekContainer': {
                justifyContent: 'space-around',
              },
              '& .MuiPickersDay-root': {
                fontSize: '0.875rem',
                fontWeight: 500,
                transition: 'all 0.2s ease',
                '&:hover': {
                  backgroundColor: (theme) => alpha(theme.palette.primary.main, 0.08),
                },
              },
              '& .Mui-selected': {
                backgroundColor: 'primary.main',
                fontWeight: 600,
                boxShadow: '0 2px 8px rgba(25, 118, 210, 0.35)',
                '&:hover': { backgroundColor: 'primary.dark' },
              },
              '& .MuiPickersArrowSwitcher-button': {
                transition: 'all 0.2s ease',
                '&:hover': {
                  backgroundColor: (theme) => alpha(theme.palette.primary.main, 0.08),
                  transform: 'scale(1.1)',
                },
              },
            }}
          />
        </LocalizationProvider>
      </Card>

      {/* Calendar Legend — Horizon System dot meanings */}
      <Box
        sx={{
          display: 'flex',
          gap: 2.5,
          mb: 2.5,
          px: 1.5,
          py: 1,
          flexWrap: 'wrap',
          backgroundColor: (theme) => alpha(theme.palette.grey[500], 0.04),
          borderRadius: 2,
        }}
      >
        {([
          { color: horizonColors.critical, label: 'Critical (≤3 days)' },
          { color: horizonColors.approaching, label: 'Approaching (4-14 days)' },
          { color: horizonColors.future, label: 'Future (15+ days)' },
        ]).map(({ color, label }) => (
          <Box key={label} sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
            <Box
              sx={{
                width: 10,
                height: 10,
                borderRadius: '50%',
                backgroundColor: color,
                boxShadow: `0 0 6px ${alpha(color, 0.5)}`,
              }}
            />
            <Typography variant="caption" sx={{ fontWeight: 500, color: 'text.secondary' }}>
              {label}
            </Typography>
          </Box>
        ))}
      </Box>

      {/* Quick Actions — Today / Clear */}
      <Box sx={{ display: 'flex', gap: 1.5, mb: 2.5 }}>
        <Button
          variant="outlined"
          size="small"
          startIcon={<TodayIcon />}
          onClick={() => setSelectedDate(dayjs())}
          sx={{
            flex: 1,
            borderRadius: 2.5,
            py: 1,
            fontWeight: 600,
            borderWidth: 1.5,
            transition: 'all 0.2s ease',
            '&:hover': {
              borderWidth: 1.5,
              transform: 'translateY(-1px)',
              boxShadow: '0 4px 12px rgba(25, 118, 210, 0.2)',
            },
          }}
        >
          Today
        </Button>
        <Button
          variant="outlined"
          size="small"
          startIcon={<ClearIcon />}
          onClick={clearFilters}
          disabled={!hasActiveFilters}
          sx={{
            flex: 1,
            borderRadius: 2.5,
            py: 1,
            fontWeight: 600,
            borderWidth: 1.5,
            transition: 'all 0.2s ease',
            '&:hover': {
              borderWidth: 1.5,
              transform: 'translateY(-1px)',
              boxShadow: '0 4px 12px rgba(25, 118, 210, 0.2)',
            },
          }}
        >
          Clear
        </Button>
      </Box>

      {/* Day Breakdown Panel — shows hearing details for selected date */}
      <Card
        elevation={0}
        sx={{
          mt: 'auto',
          borderRadius: 3,
          backgroundColor: selectedDate
            ? (theme) => alpha(theme.palette.primary.main, 0.04)
            : 'transparent',
          border: selectedDate ? '1.5px solid' : '1.5px dashed',
          borderColor: selectedDate
            ? (theme) => alpha(theme.palette.primary.main, 0.3)
            : (theme) => alpha(theme.palette.grey[400], 0.5),
          transition: 'all 0.3s ease',
        }}
      >
        <CardContent sx={{ py: 2, px: 2.5, '&:last-child': { pb: 2 } }}>
          {selectedDate ? (
            <>
              <Typography
                variant="subtitle1"
                sx={{
                  color: 'primary.main',
                  fontWeight: 700,
                  mb: 1.5,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1,
                }}
              >
                {selectedDate.format('MMMM D, YYYY')}
                {selectedDate.isSame(now, 'day') && (
                  <Chip
                    label="TODAY"
                    size="small"
                    color="primary"
                    sx={{ height: 22, fontSize: '0.7rem', fontWeight: 700, borderRadius: 1.5 }}
                  />
                )}
              </Typography>

              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.75 }}>
                <Typography variant="body2" sx={{ fontWeight: 500 }}>
                  <Box component="span" sx={{ fontWeight: 700, color: 'primary.main' }}>
                    {selectedDateViolations.length}
                  </Box>{' '}
                  Hearing{selectedDateViolations.length !== 1 ? 's' : ''} Scheduled
                </Typography>
                {selectedDateCriticalCount > 0 && (
                  <Typography
                    variant="body2"
                    sx={{
                      color: 'error.main',
                      fontWeight: 600,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 0.5,
                    }}
                  >
                    <Box
                      sx={{
                        width: 8,
                        height: 8,
                        borderRadius: '50%',
                        backgroundColor: 'error.main',
                        animation: 'pulse 2s infinite',
                        '@keyframes pulse': {
                          '0%': { opacity: 1 },
                          '50%': { opacity: 0.5 },
                          '100%': { opacity: 1 },
                        },
                      }}
                    />
                    <strong>{selectedDateCriticalCount}</strong> Critical Status
                  </Typography>
                )}
                {selectedDateViolations.length === 0 && (
                  <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic' }}>
                    No hearings on this date
                  </Typography>
                )}
              </Box>

              {/* Preview of respondent names on this date */}
              {selectedDateViolations.length > 0 && (
                <Box sx={{ mt: 1.5, display: 'flex', flexWrap: 'wrap', gap: 0.75 }}>
                  {selectedDateViolations.slice(0, 3).map((v) => (
                    <Chip
                      key={v.id}
                      label={v.respondentName}
                      size="small"
                      variant="outlined"
                      sx={{
                        fontSize: '0.7rem',
                        height: 24,
                        fontWeight: 500,
                        borderRadius: 1.5,
                        borderColor: (theme) => alpha(theme.palette.primary.main, 0.3),
                        transition: 'all 0.2s ease',
                        '&:hover': {
                          backgroundColor: (theme) => alpha(theme.palette.primary.main, 0.08),
                        },
                      }}
                    />
                  ))}
                  {selectedDateViolations.length > 3 && (
                    <Chip
                      label={`+${selectedDateViolations.length - 3} more`}
                      size="small"
                      sx={{
                        fontSize: '0.7rem',
                        height: 24,
                        fontWeight: 500,
                        fontStyle: 'italic',
                        borderRadius: 1.5,
                        backgroundColor: (theme) => alpha(theme.palette.grey[500], 0.08),
                        color: 'text.secondary',
                      }}
                    />
                  )}
                </Box>
              )}
            </>
          ) : (
            <Box sx={{ textAlign: 'center', py: 2 }}>
              <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500, mb: 0.5 }}>
                Select a date to view day breakdown
              </Typography>
              <Typography variant="caption" color="text.disabled">
                or view all{' '}
                <Box component="span" sx={{ fontWeight: 600, color: 'primary.main' }}>
                  {totalUpcomingHearings}
                </Box>{' '}
                upcoming hearings
              </Typography>
            </Box>
          )}
        </CardContent>
      </Card>
    </Paper>
  );
};

export default CalendarCommandCenter;
