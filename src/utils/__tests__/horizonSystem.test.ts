import { describe, it, expect } from 'vitest';
import dayjs from 'dayjs';
import { getHorizonLevel } from '../horizonSystem';

describe('getHorizonLevel', () => {
  // Use a fixed reference date to avoid flaky tests
  const ref = dayjs('2026-03-23');

  it('returns "critical" for past due dates', () => {
    expect(getHorizonLevel('2026-03-20', ref)).toBe('critical');
  });

  it('returns "critical" for today', () => {
    expect(getHorizonLevel('2026-03-23', ref)).toBe('critical');
  });

  it('returns "critical" for 1 day away', () => {
    expect(getHorizonLevel('2026-03-24', ref)).toBe('critical');
  });

  it('returns "critical" for 3 days away', () => {
    expect(getHorizonLevel('2026-03-26', ref)).toBe('critical');
  });

  it('returns "approaching" for 4 days away', () => {
    expect(getHorizonLevel('2026-03-27', ref)).toBe('approaching');
  });

  it('returns "approaching" for 14 days away', () => {
    expect(getHorizonLevel('2026-04-06', ref)).toBe('approaching');
  });

  it('returns "future" for 15 days away', () => {
    expect(getHorizonLevel('2026-04-07', ref)).toBe('future');
  });

  it('returns "future" for 90 days away', () => {
    expect(getHorizonLevel('2026-06-21', ref)).toBe('future');
  });

  it('uses today as default reference date when none provided', () => {
    // A date far in the future should always be "future"
    const farFuture = dayjs().add(100, 'day').toISOString();
    expect(getHorizonLevel(farFuture)).toBe('future');
  });
});
