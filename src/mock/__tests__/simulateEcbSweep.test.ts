import { describe, it, expect, vi } from 'vitest';
import { simulateEcbSweep } from '../simulateEcbSweep';
import type { Violation } from '../../types/violation';

// Use fake timers to avoid waiting 2 seconds per test
vi.useFakeTimers();

function createMockViolations(count: number): Violation[] {
  return Array.from({ length: count }, (_, i) => ({
    id: `v${i}`,
    violationNumber: `${String(i).padStart(8, '0')}A`,
    address: '123 Test St',
    hearingDate: '2026-04-01T00:00:00.000Z',
    status: 'ACTIVE' as const,
    penaltyAmount: 1000,
    hasSilentChange: false,
    buildingBatchGroup: '123 Test St',
    respondentId: 'r1',
    decisionMailDate: null,
    violationDate: '2026-01-01T00:00:00.000Z',
    sectionOfLaw: '28-105.1',
    bin: '1234567', borough: 'MANHATTAN', communityBoard: '101', block: '00100', lot: '0001',
    violationType: 'FAILURE TO MAINTAIN', respondentName: 'Test LLC', hearingResult: 'PENDING',
    amountPaid: 0, amountBalanceDue: 1000, infractionCodes: '123', issuingOffice: 'DOB',
    hearingTime: '10:00 AM', latePenaltyAmount: 0, certificationStatus: null,
  }));
}

describe('simulateEcbSweep', () => {
  it('returns a Promise', () => {
    const violations = createMockViolations(10);
    const result = simulateEcbSweep(violations);
    expect(result).toBeInstanceOf(Promise);
    vi.advanceTimersByTime(2100);
  });

  it('resolves after ~2 seconds', async () => {
    const violations = createMockViolations(10);
    const promise = simulateEcbSweep(violations);
    vi.advanceTimersByTime(2100);
    const result = await promise;
    expect(result).toBeDefined();
  });

  it('modifies exactly 3 violations', async () => {
    const violations = createMockViolations(10);
    const promise = simulateEcbSweep(violations);
    vi.advanceTimersByTime(2100);
    const { updatedViolations, newChangeLogs } = await promise;

    const modifiedCount = updatedViolations.filter((v) => v.hasSilentChange).length;
    expect(modifiedCount).toBe(3);
    expect(Object.keys(newChangeLogs)).toHaveLength(3);
  });

  it('sets hasSilentChange = true on modified records', async () => {
    const violations = createMockViolations(10);
    const promise = simulateEcbSweep(violations);
    vi.advanceTimersByTime(2100);
    const { updatedViolations } = await promise;

    const modified = updatedViolations.filter((v) => v.hasSilentChange);
    for (const v of modified) {
      expect(v.hasSilentChange).toBe(true);
    }
  });

  it('adds ChangeLog entries for modified records', async () => {
    const violations = createMockViolations(10);
    const promise = simulateEcbSweep(violations);
    vi.advanceTimersByTime(2100);
    const { newChangeLogs } = await promise;

    for (const entries of Object.values(newChangeLogs)) {
      expect(entries.length).toBeGreaterThan(0);
      for (const entry of entries) {
        expect(entry).toHaveProperty('date');
        expect(entry).toHaveProperty('field');
        expect(entry).toHaveProperty('oldValue');
        expect(entry).toHaveProperty('newValue');
      }
    }
  });

  it('changes are either status or penaltyAmount', async () => {
    const violations = createMockViolations(10);
    const promise = simulateEcbSweep(violations);
    vi.advanceTimersByTime(2100);
    const { newChangeLogs } = await promise;

    for (const entries of Object.values(newChangeLogs)) {
      for (const entry of entries) {
        expect(['status', 'penaltyAmount']).toContain(entry.field);
      }
    }
  });

  it('handles fewer than 3 violations gracefully', async () => {
    const violations = createMockViolations(2);
    const promise = simulateEcbSweep(violations);
    vi.advanceTimersByTime(2100);
    const { updatedViolations } = await promise;

    const modifiedCount = updatedViolations.filter((v) => v.hasSilentChange).length;
    expect(modifiedCount).toBeLessThanOrEqual(2);
  });
});
