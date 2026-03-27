/**
 * ViolationContext — global state for violations, respondents, and change logs
 * Reads from / writes to LocalStorage on every mutation (CLAUDE.md Section 8)
 */

import { createContext, useContext, useState, useCallback, type ReactNode } from 'react';

import type { Violation, Respondent, ChangeLogEntry } from '../types/violation';
import { LS_VIOLATIONS, LS_RESPONDENTS, LS_CHANGELOGS } from '../utils/localStorageKeys';

/** Read a JSON array from LocalStorage, or return fallback */
function readLS<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

/** Write a value to LocalStorage as JSON */
function writeLS<T>(key: string, value: T): void {
  localStorage.setItem(key, JSON.stringify(value));
}

interface ViolationContextType {
  violations: Violation[];
  respondents: Respondent[];
  changeLogs: Record<string, ChangeLogEntry[]>;
  getViolationById: (id: string) => Violation | undefined;
  getRespondentById: (id: string) => Respondent | undefined;
  updateViolation: (id: string, partial: Partial<Violation>) => void;
  updateRespondent: (id: string, partial: Partial<Respondent>) => void;
  addChangeLogEntry: (violationId: string, entry: ChangeLogEntry) => void;
  setViolations: (violations: Violation[]) => void;
  setRespondents: (respondents: Respondent[]) => void;
  setChangeLogs: (changeLogs: Record<string, ChangeLogEntry[]>) => void;
}

const ViolationContext = createContext<ViolationContextType | undefined>(undefined);

interface ViolationProviderProps {
  children: ReactNode;
}

export function ViolationProvider({ children }: ViolationProviderProps) {
  const [violations, setViolationsState] = useState<Violation[]>(() => readLS(LS_VIOLATIONS, []));
  const [respondents, setRespondentsState] = useState<Respondent[]>(() => readLS(LS_RESPONDENTS, []));
  const [changeLogs, setChangeLogsState] = useState<Record<string, ChangeLogEntry[]>>(() => readLS(LS_CHANGELOGS, {}));

  const setViolations = useCallback((v: Violation[]) => {
    setViolationsState(v);
    writeLS(LS_VIOLATIONS, v);
  }, []);

  const setRespondents = useCallback((r: Respondent[]) => {
    setRespondentsState(r);
    writeLS(LS_RESPONDENTS, r);
  }, []);

  const setChangeLogs = useCallback((c: Record<string, ChangeLogEntry[]>) => {
    setChangeLogsState(c);
    writeLS(LS_CHANGELOGS, c);
  }, []);

  const getViolationById = useCallback((id: string) => {
    return violations.find((v) => v.id === id);
  }, [violations]);

  const getRespondentById = useCallback((id: string) => {
    return respondents.find((r) => r.id === id);
  }, [respondents]);

  const updateViolation = useCallback((id: string, partial: Partial<Violation>) => {
    setViolationsState((prev) => {
      const next = prev.map((v) => (v.id === id ? { ...v, ...partial } : v));
      writeLS(LS_VIOLATIONS, next);
      return next;
    });
  }, []);

  const updateRespondent = useCallback((id: string, partial: Partial<Respondent>) => {
    setRespondentsState((prev) => {
      const next = prev.map((r) => (r.id === id ? { ...r, ...partial } : r));
      writeLS(LS_RESPONDENTS, next);
      return next;
    });
  }, []);

  const addChangeLogEntry = useCallback((violationId: string, entry: ChangeLogEntry) => {
    setChangeLogsState((prev) => {
      const existing = prev[violationId] || [];
      const next = { ...prev, [violationId]: [...existing, entry] };
      writeLS(LS_CHANGELOGS, next);
      return next;
    });
  }, []);

  return (
    <ViolationContext.Provider
      value={{
        violations,
        respondents,
        changeLogs,
        getViolationById,
        getRespondentById,
        updateViolation,
        updateRespondent,
        addChangeLogEntry,
        setViolations,
        setRespondents,
        setChangeLogs,
      }}
    >
      {children}
    </ViolationContext.Provider>
  );
}

/** Hook to access violation data. Throws if used outside ViolationProvider. */
export function useViolations(): ViolationContextType {
  const context = useContext(ViolationContext);
  if (!context) {
    throw new Error('useViolations must be used within a ViolationProvider');
  }
  return context;
}
