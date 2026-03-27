import { describe, it, expect } from 'vitest';
import { generateMockChangeLogs } from '../mockChangeLogs';

describe('generateMockChangeLogs', () => {
  it('returns an array of ChangeLogEntry objects', () => {
    const entries = generateMockChangeLogs();
    expect(Array.isArray(entries)).toBe(true);
    expect(entries.length).toBeGreaterThanOrEqual(2);
  });

  it('each entry has required fields', () => {
    const entries = generateMockChangeLogs();
    for (const entry of entries) {
      expect(entry).toHaveProperty('date');
      expect(entry).toHaveProperty('field');
      expect(entry).toHaveProperty('oldValue');
      expect(entry).toHaveProperty('newValue');
    }
  });

  it('returns 2 or 3 entries (hearing reschedule is conditional)', () => {
    // Run multiple times to cover the random branch
    const lengths = new Set<number>();
    for (let i = 0; i < 50; i++) {
      lengths.add(generateMockChangeLogs().length);
    }
    expect(lengths.has(2) || lengths.has(3)).toBe(true);
  });

  it('includes a penalty change entry', () => {
    const entries = generateMockChangeLogs();
    const penaltyEntry = entries.find((e) => e.field === 'penaltyAmount');
    expect(penaltyEntry).toBeDefined();
  });

  it('includes a status change entry', () => {
    const entries = generateMockChangeLogs();
    const statusEntry = entries.find((e) => e.field === 'status');
    expect(statusEntry).toBeDefined();
  });
});
