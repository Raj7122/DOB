/**
 * Horizon System — calculates urgency level based on days to hearing
 *
 * Color mapping (CLAUDE.md Section 6):
 *   Red / Critical:    0-3 calendar days to hearing, or past due
 *   Orange / Approaching: 4-14 calendar days to hearing
 *   Green / Future:    15+ calendar days to hearing
 *
 * Accepts an optional reference date for testability
 */

import dayjs, { Dayjs } from 'dayjs';

import type { HorizonLevel } from '../types/violation';

/**
 * Determines the horizon urgency level for a given hearing date
 * @param hearingDate - ISO date string of the hearing
 * @param referenceDate - Optional reference date (defaults to today)
 * @returns The horizon level: 'critical', 'approaching', or 'future'
 */
export function getHorizonLevel(hearingDate: string, referenceDate?: Dayjs): HorizonLevel {
  const ref = referenceDate || dayjs();
  const hearing = dayjs(hearingDate);
  const daysRemaining = hearing.diff(ref, 'day');

  // Past due or within 3 days = critical (red)
  if (daysRemaining <= 3) {
    return 'critical';
  }

  // 4-14 days = approaching (orange)
  if (daysRemaining <= 14) {
    return 'approaching';
  }

  // 15+ days = future (green)
  return 'future';
}
