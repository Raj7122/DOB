import { describe, it, expect } from 'vitest';
import dayjs from 'dayjs';
import { daysUntil, formatDate, isOverdue } from '../dateHelpers';

describe('daysUntil', () => {
  it('returns positive number for future date', () => {
    const future = dayjs().add(10, 'day').toISOString();
    expect(daysUntil(future)).toBeGreaterThanOrEqual(9);
  });

  it('returns negative number for past date', () => {
    const past = dayjs().subtract(5, 'day').toISOString();
    expect(daysUntil(past)).toBeLessThan(0);
  });
});

describe('formatDate', () => {
  it('formats an ISO date string to "MMM D, YYYY"', () => {
    expect(formatDate('2026-03-23')).toBe('Mar 23, 2026');
  });

  it('formats another date correctly', () => {
    expect(formatDate('2026-01-05')).toBe('Jan 5, 2026');
  });
});

describe('isOverdue', () => {
  it('returns true for past date', () => {
    const past = dayjs().subtract(3, 'day').toISOString();
    expect(isOverdue(past)).toBe(true);
  });

  it('returns false for future date', () => {
    const future = dayjs().add(3, 'day').toISOString();
    expect(isOverdue(future)).toBe(false);
  });

  it('returns false for today', () => {
    const today = dayjs().startOf('day').toISOString();
    expect(isOverdue(today)).toBe(false);
  });
});
