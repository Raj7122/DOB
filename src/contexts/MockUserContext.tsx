/**
 * MockUserContext — provides the hardcoded "Madison" user
 * Auth is bypassed for this prototype (TRD Section 5.3)
 * Exists so components can reference user.name without hardcoding
 */

import { createContext, useContext, type ReactNode } from 'react';

import type { MockUser } from '../types/common';

const defaultUser: MockUser = { name: 'Madison', role: 'admin' };

const MockUserContext = createContext<MockUser | undefined>(undefined);

interface MockUserProviderProps {
  children: ReactNode;
}

export function MockUserProvider({ children }: MockUserProviderProps) {
  return (
    <MockUserContext.Provider value={defaultUser}>
      {children}
    </MockUserContext.Provider>
  );
}

/** Hook to access the mock user. Throws if used outside MockUserProvider. */
export function useUser(): MockUser {
  const context = useContext(MockUserContext);
  if (!context) {
    throw new Error('useUser must be used within a MockUserProvider');
  }
  return context;
}
