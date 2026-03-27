/**
 * Shared types used across the application
 */

/** The mock authenticated user (auth is bypassed for this prototype) */
export interface MockUser {
  name: string;
  role: string;
}

// Re-export domain types for convenience
export type { ViolationStatus, HorizonLevel, Violation, Respondent, ChangeLogEntry } from './violation';
export type { Invoice, LineItem } from './invoice';
