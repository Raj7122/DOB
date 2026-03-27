/**
 * Date utility functions using dayjs
 * Used throughout the app for deadline calculations and display formatting
 */

import dayjs from 'dayjs';

/** Returns the number of calendar days from today until the given date */
export function daysUntil(date: string): number {
  return dayjs(date).diff(dayjs(), 'day');
}

/** Formats an ISO date string for display (e.g., "Mar 23, 2026") */
export function formatDate(date: string): string {
  return dayjs(date).format('MMM D, YYYY');
}

/** Returns true if the given date is in the past */
export function isOverdue(date: string): boolean {
  return dayjs(date).isBefore(dayjs(), 'day');
}
