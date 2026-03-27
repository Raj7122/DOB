/**
 * Generates pre-seeded ChangeLog entries for demonstration
 * These entries appear in the Change History Timeline within the Violation Detail Modal
 * TRD Section 2.3
 */

import dayjs from 'dayjs';

import type { ChangeLogEntry } from '../types/violation';

/**
 * Generates 1-3 realistic mock ChangeLog entries for a violation
 * Examples: penalty increases, status changes
 */
export function generateMockChangeLogs(): ChangeLogEntry[] {
  const entries: ChangeLogEntry[] = [];

  // Penalty increase (most common silent change)
  entries.push({
    date: dayjs().subtract(2, 'day').toISOString(),
    field: 'penaltyAmount',
    oldValue: '$0',
    newValue: '$1,500',
  });

  // Status change
  entries.push({
    date: dayjs().subtract(1, 'day').toISOString(),
    field: 'status',
    oldValue: 'ACTIVE',
    newValue: 'IN VIOLATION',
  });

  // Occasionally add a hearing date reschedule
  if (Math.random() > 0.5) {
    entries.push({
      date: dayjs().subtract(5, 'day').toISOString(),
      field: 'hearingDate',
      oldValue: dayjs().subtract(10, 'day').format('MMM D, YYYY'),
      newValue: dayjs().add(7, 'day').format('MMM D, YYYY'),
    });
  }

  return entries;
}
