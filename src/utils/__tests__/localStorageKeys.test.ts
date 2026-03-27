import { describe, it, expect } from 'vitest';
import {
  LS_VIOLATIONS,
  LS_RESPONDENTS,
  LS_CHANGELOGS,
  LS_INVOICES,
  LS_NOTES,
  LS_SEEDED,
} from '../localStorageKeys';

describe('localStorageKeys', () => {
  const keys = [LS_VIOLATIONS, LS_RESPONDENTS, LS_CHANGELOGS, LS_INVOICES, LS_NOTES, LS_SEEDED];

  it('all keys are defined strings', () => {
    for (const key of keys) {
      expect(typeof key).toBe('string');
      expect(key.length).toBeGreaterThan(0);
    }
  });

  it('all keys have dob_ecb_ prefix', () => {
    for (const key of keys) {
      expect(key).toMatch(/^dob_ecb_/);
    }
  });

  it('all keys are unique', () => {
    const unique = new Set(keys);
    expect(unique.size).toBe(keys.length);
  });
});
