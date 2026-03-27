import { describe, it, expect } from 'vitest';
import { seedMockData } from '../mockDataSeeder';
import { LS_SEEDED, LS_VIOLATIONS, LS_RESPONDENTS, LS_CHANGELOGS } from '../../utils/localStorageKeys';

describe('seedMockData', () => {
  it('generates 50-100 violations when not seeded', () => {
    const { violations } = seedMockData();
    expect(violations.length).toBeGreaterThanOrEqual(50);
    expect(violations.length).toBeLessThanOrEqual(100);
  });

  it('sets LS_SEEDED flag after seeding', () => {
    seedMockData();
    expect(localStorage.setItem).toHaveBeenCalledWith(LS_SEEDED, 'true');
  });

  it('returns existing data when already seeded', () => {
    const first = seedMockData();
    // Now localStorage has the seeded flag
    localStorage.setItem(LS_SEEDED, 'true');
    localStorage.setItem(LS_VIOLATIONS, JSON.stringify(first.violations));
    localStorage.setItem(LS_RESPONDENTS, JSON.stringify(first.respondents));
    localStorage.setItem(LS_CHANGELOGS, JSON.stringify(first.changeLogs));

    const second = seedMockData();
    expect(second.violations).toEqual(first.violations);
  });

  it('all violations have required fields', () => {
    const { violations } = seedMockData();
    for (const v of violations) {
      expect(v.id).toBeTruthy();
      expect(v.violationNumber).toBeTruthy();
      expect(v.address).toBeTruthy();
      expect(v.hearingDate).toBeTruthy();
      expect(v.status).toBeTruthy();
      expect(typeof v.penaltyAmount).toBe('number');
      expect(typeof v.hasSilentChange).toBe('boolean');
      expect(v.buildingBatchGroup).toBeTruthy();
      expect(v.respondentId).toBeTruthy();
      expect(v.violationDate).toBeTruthy();
      expect(v.sectionOfLaw).toBeTruthy();
    }
  });

  it('distributes violations across exactly 3 building addresses', () => {
    const { violations } = seedMockData();
    const addresses = new Set(violations.map((v) => v.buildingBatchGroup));
    expect(addresses.size).toBe(3);
  });

  it('creates 3 respondents (one per building)', () => {
    const { respondents } = seedMockData();
    expect(respondents).toHaveLength(3);
  });

  it('respondents have null email and phone initially', () => {
    const { respondents } = seedMockData();
    for (const r of respondents) {
      expect(r.email).toBeNull();
      expect(r.phone).toBeNull();
    }
  });

  it('~15% of records have hasSilentChange = true', () => {
    const { violations } = seedMockData();
    const silentCount = violations.filter((v) => v.hasSilentChange).length;
    const ratio = silentCount / violations.length;
    // Allow tolerance: 5% to 30% (randomness)
    expect(ratio).toBeGreaterThanOrEqual(0.05);
    expect(ratio).toBeLessThanOrEqual(0.35);
  });

  it('violation numbers match expected format', () => {
    const { violations } = seedMockData();
    for (const v of violations) {
      // 8 digits + 1 letter
      expect(v.violationNumber).toMatch(/^\d{8}[A-Z]$/);
    }
  });

  it('status values are valid ViolationStatus types', () => {
    const validStatuses = ['ACTIVE', 'IN VIOLATION', 'DISMISSED'];
    const { violations } = seedMockData();
    for (const v of violations) {
      expect(validStatuses).toContain(v.status);
    }
  });

  it('hearing dates are valid ISO strings', () => {
    const { violations } = seedMockData();
    for (const v of violations) {
      expect(new Date(v.hearingDate).toISOString()).toBeTruthy();
    }
  });

  it('silent change records have corresponding ChangeLogs', () => {
    const { violations, changeLogs } = seedMockData();
    const silentViolations = violations.filter((v) => v.hasSilentChange);
    for (const v of silentViolations) {
      expect(changeLogs[v.id]).toBeDefined();
      expect(changeLogs[v.id].length).toBeGreaterThan(0);
    }
  });

  it('persists all data to localStorage', () => {
    seedMockData();
    expect(localStorage.setItem).toHaveBeenCalledWith(LS_VIOLATIONS, expect.any(String));
    expect(localStorage.setItem).toHaveBeenCalledWith(LS_RESPONDENTS, expect.any(String));
    expect(localStorage.setItem).toHaveBeenCalledWith(LS_CHANGELOGS, expect.any(String));
  });
});
