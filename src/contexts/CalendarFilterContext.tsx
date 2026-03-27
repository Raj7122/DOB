/**
 * CalendarFilterContext — shared state between CalendarCommandCenter and ViolationDataGrid
 * Holds the selected date and active status filters (CLAUDE.md Section 8)
 */

import { createContext, useContext, useState, useCallback, type ReactNode } from 'react';
import type { Dayjs } from 'dayjs';

import type { HorizonLevel } from '../types/violation';

interface CalendarFilterContextType {
  /** Currently selected date on the calendar (null = no date filter) */
  selectedDate: Dayjs | null;
  /** Active horizon level filters (critical, approaching, future) */
  activeHorizonFilters: HorizonLevel[];
  setSelectedDate: (date: Dayjs | null) => void;
  setActiveHorizonFilters: (filters: HorizonLevel[]) => void;
  clearFilters: () => void;
}

const CalendarFilterContext = createContext<CalendarFilterContextType | undefined>(undefined);

interface CalendarFilterProviderProps {
  children: ReactNode;
}

export function CalendarFilterProvider({ children }: CalendarFilterProviderProps) {
  const [selectedDate, setSelectedDate] = useState<Dayjs | null>(null);
  const [activeHorizonFilters, setActiveHorizonFilters] = useState<HorizonLevel[]>([]);

  const clearFilters = useCallback(() => {
    setSelectedDate(null);
    setActiveHorizonFilters([]);
  }, []);

  return (
    <CalendarFilterContext.Provider
      value={{ selectedDate, activeHorizonFilters, setSelectedDate, setActiveHorizonFilters, clearFilters }}
    >
      {children}
    </CalendarFilterContext.Provider>
  );
}

/** Hook to access calendar filter state. Throws if used outside CalendarFilterProvider. */
export function useCalendarFilter(): CalendarFilterContextType {
  const context = useContext(CalendarFilterContext);
  if (!context) {
    throw new Error('useCalendarFilter must be used within a CalendarFilterProvider');
  }
  return context;
}
