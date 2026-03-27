import { describe, it, expect, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { ViolationProvider, useViolations } from '../ViolationContext';
import type { Violation, Respondent, ChangeLogEntry } from '../../types/violation';

const mockViolation: Violation = {
  id: 'v1',
  violationNumber: '12345678A',
  address: '123 Test St',
  hearingDate: '2026-04-01T00:00:00.000Z',
  status: 'ACTIVE',
  penaltyAmount: 1000,
  hasSilentChange: false,
  buildingBatchGroup: '123 Test St',
  respondentId: 'r1',
  decisionMailDate: null,
  violationDate: '2026-01-01T00:00:00.000Z',
  sectionOfLaw: '28-105.1',
  bin: '1234567',
  borough: 'MANHATTAN',
  communityBoard: '101',
  block: '00100',
  lot: '0001',
  violationType: 'FAILURE TO MAINTAIN',
  respondentName: 'Test Corp LLC',
  hearingResult: 'PENDING',
  amountPaid: 0,
  amountBalanceDue: 1000,
  infractionCodes: '123',
  issuingOffice: 'DOB',
  hearingTime: '10:00 AM',
  latePenaltyAmount: 0,
  certificationStatus: null,
};

const mockRespondent: Respondent = {
  id: 'r1',
  name: 'Test Corp LLC',
  email: null,
  phone: null,
};

describe('ViolationContext', () => {
  it('starts with empty arrays when localStorage is empty', () => {
    const { result } = renderHook(() => useViolations(), {
      wrapper: ViolationProvider,
    });
    expect(result.current.violations).toEqual([]);
    expect(result.current.respondents).toEqual([]);
    expect(result.current.changeLogs).toEqual({});
  });

  it('setViolations persists to localStorage', () => {
    const { result } = renderHook(() => useViolations(), {
      wrapper: ViolationProvider,
    });
    act(() => {
      result.current.setViolations([mockViolation]);
    });
    expect(result.current.violations).toHaveLength(1);
    expect(localStorage.setItem).toHaveBeenCalled();
  });

  it('getViolationById returns correct violation', () => {
    const { result } = renderHook(() => useViolations(), {
      wrapper: ViolationProvider,
    });
    act(() => {
      result.current.setViolations([mockViolation]);
    });
    expect(result.current.getViolationById('v1')).toEqual(mockViolation);
    expect(result.current.getViolationById('nonexistent')).toBeUndefined();
  });

  it('updateViolation updates a single record and persists', () => {
    const { result } = renderHook(() => useViolations(), {
      wrapper: ViolationProvider,
    });
    act(() => {
      result.current.setViolations([mockViolation]);
    });
    act(() => {
      result.current.updateViolation('v1', { penaltyAmount: 2000 });
    });
    expect(result.current.violations[0].penaltyAmount).toBe(2000);
  });

  it('setRespondents and getRespondentById work', () => {
    const { result } = renderHook(() => useViolations(), {
      wrapper: ViolationProvider,
    });
    act(() => {
      result.current.setRespondents([mockRespondent]);
    });
    expect(result.current.getRespondentById('r1')).toEqual(mockRespondent);
  });

  it('updateRespondent updates a record', () => {
    const { result } = renderHook(() => useViolations(), {
      wrapper: ViolationProvider,
    });
    act(() => {
      result.current.setRespondents([mockRespondent]);
    });
    act(() => {
      result.current.updateRespondent('r1', { email: 'test@example.com' });
    });
    expect(result.current.respondents[0].email).toBe('test@example.com');
  });

  it('addChangeLogEntry appends an entry', () => {
    const entry: ChangeLogEntry = {
      date: '2026-03-23T00:00:00.000Z',
      field: 'status',
      oldValue: 'ACTIVE',
      newValue: 'DISMISSED',
    };
    const { result } = renderHook(() => useViolations(), {
      wrapper: ViolationProvider,
    });
    act(() => {
      result.current.addChangeLogEntry('v1', entry);
    });
    expect(result.current.changeLogs['v1']).toHaveLength(1);
    expect(result.current.changeLogs['v1'][0]).toEqual(entry);
  });

  it('setChangeLogs sets the full changeLogs map', () => {
    const logs = { v1: [{ date: '2026-01-01', field: 'status', oldValue: 'A', newValue: 'B' }] };
    const { result } = renderHook(() => useViolations(), {
      wrapper: ViolationProvider,
    });
    act(() => {
      result.current.setChangeLogs(logs);
    });
    expect(result.current.changeLogs).toEqual(logs);
  });

  it('throws when used outside provider', () => {
    // Suppress React error boundary console output
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => {
      renderHook(() => useViolations());
    }).toThrow('useViolations must be used within a ViolationProvider');
    spy.mockRestore();
  });

  it('loads initial state from localStorage', () => {
    localStorage.setItem('dob_ecb_violations', JSON.stringify([mockViolation]));
    const { result } = renderHook(() => useViolations(), {
      wrapper: ViolationProvider,
    });
    expect(result.current.violations).toHaveLength(1);
    expect(result.current.violations[0].id).toBe('v1');
  });

  it('handles invalid JSON in localStorage gracefully', () => {
    localStorage.setItem('dob_ecb_violations', 'not valid json');
    const { result } = renderHook(() => useViolations(), {
      wrapper: ViolationProvider,
    });
    expect(result.current.violations).toEqual([]);
  });
});
