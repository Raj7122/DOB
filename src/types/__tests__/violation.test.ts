import { describe, it, expect } from 'vitest';
import { getStatusColor } from '../violation';

describe('getStatusColor', () => {
  it('returns "error" for IN VIOLATION', () => {
    expect(getStatusColor('IN VIOLATION')).toBe('error');
  });

  it('returns "info" for ACTIVE', () => {
    expect(getStatusColor('ACTIVE')).toBe('info');
  });

  it('returns "success" for DISMISSED', () => {
    expect(getStatusColor('DISMISSED')).toBe('success');
  });
});
