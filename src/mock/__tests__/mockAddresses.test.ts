import { describe, it, expect } from 'vitest';
import { MOCK_BUILDINGS } from '../mockAddresses';

describe('mockAddresses', () => {
  it('has exactly 3 buildings', () => {
    expect(MOCK_BUILDINGS).toHaveLength(3);
  });

  it('each building has address and borough', () => {
    for (const building of MOCK_BUILDINGS) {
      expect(building.address).toBeTruthy();
      expect(building.borough).toBeTruthy();
    }
  });

  it('contains Queens, Brooklyn, and Manhattan', () => {
    const boroughs = MOCK_BUILDINGS.map((b) => b.borough);
    expect(boroughs).toContain('QUEENS');
    expect(boroughs).toContain('BROOKLYN');
    expect(boroughs).toContain('MANHATTAN');
  });

  it('addresses contain NYC-style formatting', () => {
    for (const building of MOCK_BUILDINGS) {
      expect(building.address).toMatch(/NY \d{5}/);
    }
  });
});
