import { describe, it, expect } from 'vitest';
import { formatCurrency, formatViolationNumber } from '../formatters';

describe('formatCurrency', () => {
  it('formats 1500 as "$1,500.00"', () => {
    expect(formatCurrency(1500)).toBe('$1,500.00');
  });

  it('formats 0 as "$0.00"', () => {
    expect(formatCurrency(0)).toBe('$0.00');
  });

  it('handles decimal values', () => {
    expect(formatCurrency(99.5)).toBe('$99.50');
  });

  it('handles large amounts', () => {
    expect(formatCurrency(25000)).toBe('$25,000.00');
  });
});

describe('formatViolationNumber', () => {
  it('returns the same string (pass-through)', () => {
    expect(formatViolationNumber('39012345X')).toBe('39012345X');
  });

  it('works with any string', () => {
    expect(formatViolationNumber('ABC123')).toBe('ABC123');
  });
});
