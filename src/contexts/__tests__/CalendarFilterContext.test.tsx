import { describe, it, expect, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import dayjs from 'dayjs';
import { CalendarFilterProvider, useCalendarFilter } from '../CalendarFilterContext';

describe('CalendarFilterContext', () => {
  it('starts with null selectedDate and empty activeHorizonFilters', () => {
    const { result } = renderHook(() => useCalendarFilter(), {
      wrapper: CalendarFilterProvider,
    });
    expect(result.current.selectedDate).toBeNull();
    expect(result.current.activeHorizonFilters).toEqual([]);
  });

  it('setSelectedDate updates state', () => {
    const { result } = renderHook(() => useCalendarFilter(), {
      wrapper: CalendarFilterProvider,
    });
    const date = dayjs('2026-04-01');
    act(() => {
      result.current.setSelectedDate(date);
    });
    expect(result.current.selectedDate?.format('YYYY-MM-DD')).toBe('2026-04-01');
  });

  it('setActiveHorizonFilters updates state', () => {
    const { result } = renderHook(() => useCalendarFilter(), {
      wrapper: CalendarFilterProvider,
    });
    act(() => {
      result.current.setActiveHorizonFilters(['critical', 'approaching']);
    });
    expect(result.current.activeHorizonFilters).toEqual(['critical', 'approaching']);
  });

  it('clearFilters resets both to initial values', () => {
    const { result } = renderHook(() => useCalendarFilter(), {
      wrapper: CalendarFilterProvider,
    });
    act(() => {
      result.current.setSelectedDate(dayjs('2026-04-01'));
      result.current.setActiveHorizonFilters(['critical']);
    });
    act(() => {
      result.current.clearFilters();
    });
    expect(result.current.selectedDate).toBeNull();
    expect(result.current.activeHorizonFilters).toEqual([]);
  });

  it('throws when used outside provider', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => {
      renderHook(() => useCalendarFilter());
    }).toThrow('useCalendarFilter must be used within a CalendarFilterProvider');
    spy.mockRestore();
  });
});
