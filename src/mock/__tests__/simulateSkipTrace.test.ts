import { describe, it, expect, vi } from 'vitest';
import { simulateSkipTrace } from '../simulateSkipTrace';

vi.useFakeTimers();

describe('simulateSkipTrace', () => {
  it('returns a Promise', () => {
    const result = simulateSkipTrace();
    expect(result).toBeInstanceOf(Promise);
    vi.advanceTimersByTime(1600);
  });

  it('resolves after ~1.5 seconds', async () => {
    const promise = simulateSkipTrace();
    vi.advanceTimersByTime(1600);
    const result = await promise;
    expect(result).toBeDefined();
  });

  it('returns an object with email and phone strings', async () => {
    const promise = simulateSkipTrace();
    vi.advanceTimersByTime(1600);
    const result = await promise;
    expect(typeof result.email).toBe('string');
    expect(typeof result.phone).toBe('string');
  });

  it('email contains @ symbol', async () => {
    const promise = simulateSkipTrace();
    vi.advanceTimersByTime(1600);
    const { email } = await promise;
    expect(email).toContain('@');
  });

  it('phone is a non-empty string', async () => {
    const promise = simulateSkipTrace();
    vi.advanceTimersByTime(1600);
    const { phone } = await promise;
    expect(phone.length).toBeGreaterThan(0);
  });
});
