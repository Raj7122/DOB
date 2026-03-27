import { describe, it, expect } from 'vitest';
import { simulateAnswerGenerator } from '../simulateAnswerGenerator';
import type { Violation } from '../../types/violation';

const mockViolation: Violation = {
  id: 'v1',
  violationNumber: '12345678X',
  address: '142-15 Rockaway Blvd, Jamaica, NY 11436',
  hearingDate: '2026-04-01T00:00:00.000Z',
  status: 'ACTIVE',
  penaltyAmount: 1500,
  hasSilentChange: false,
  buildingBatchGroup: '142-15 Rockaway Blvd, Jamaica, NY 11436',
  respondentId: 'r1',
  decisionMailDate: null,
  violationDate: '2026-01-01T00:00:00.000Z',
  sectionOfLaw: '28-105.1',
  bin: '4210345', borough: 'QUEENS', communityBoard: '412', block: '10234', lot: '0045',
  violationType: 'FAILURE TO MAINTAIN', respondentName: 'Test LLC', hearingResult: 'PENDING',
  amountPaid: 0, amountBalanceDue: 1500, infractionCodes: '123', issuingOffice: 'DOB',
  hearingTime: '10:00 AM', latePenaltyAmount: 0, certificationStatus: null,
};

describe('simulateAnswerGenerator', () => {
  it('returns a Promise', () => {
    const result = simulateAnswerGenerator(mockViolation);
    expect(result).toBeInstanceOf(Promise);
  });

  it('resolves with string containing the violation number', async () => {
    const text = await simulateAnswerGenerator(mockViolation);
    expect(text).toContain('12345678X');
  });

  it('resolves with string containing the address', async () => {
    const text = await simulateAnswerGenerator(mockViolation);
    expect(text).toContain('142-15 Rockaway Blvd, Jamaica, NY 11436');
  });

  it('resolves immediately (no artificial delay)', async () => {
    const start = Date.now();
    await simulateAnswerGenerator(mockViolation);
    const elapsed = Date.now() - start;
    expect(elapsed).toBeLessThan(50);
  });
});
