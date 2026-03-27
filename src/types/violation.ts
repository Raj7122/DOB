/**
 * Core domain types for DOB ECB Violations
 * Matches the mock database schema from TRD.md Section 2
 */

/** Possible violation statuses (TRD Section 2.2) */
export type ViolationStatus = 'ACTIVE' | 'IN VIOLATION' | 'DISMISSED';

/** Horizon System urgency levels (CLAUDE.md Section 6) */
export type HorizonLevel = 'critical' | 'approaching' | 'future';

/**
 * Respondent — the property owner/entity responsible for a violation
 * TRD Section 2.1
 */
export interface Respondent {
  id: string;
  /** Company or individual name, generated via faker */
  name: string;
  /** Populated only after simulateSkipTrace() is triggered */
  email: string | null;
  /** Populated only after simulateSkipTrace() is triggered */
  phone: string | null;
}

/**
 * Violation — a DOB ECB citation for a building code infraction
 * TRD Section 2.2
 */
export interface Violation {
  id: string;
  /** Format: "39012345X" (8 digits + letter suffix) */
  violationNumber: string;
  /** NYC address, e.g. "123 Flatbush Ave" */
  address: string;
  /** ISO date string for when the case is heard before ECB/OATH */
  hearingDate: string;
  /** Current violation status */
  status: ViolationStatus;
  /** Dollar amount assessed ($500-$2500 in mock data) */
  penaltyAmount: number;
  /** True on 15% of mock records to trigger red alert badges */
  hasSilentChange: boolean;
  /** Groups violations by building address (one of 3 fictional addresses) */
  buildingBatchGroup: string;
  /** ID linking to the responsible Respondent */
  respondentId: string;
  /** ISO date string for when the hearing decision was mailed */
  decisionMailDate: string | null;
  /** ISO date string for when the violation was issued */
  violationDate: string;
  /** The law section that was violated */
  sectionOfLaw: string;

  // --- NYC Open Data fields (DOB ECB) ---
  /** BIN (Building Identification Number) */
  bin: string;
  /** NYC borough code: MANHATTAN, BROOKLYN, QUEENS, BRONX, STATEN ISLAND */
  borough: string;
  /** Community board number */
  communityBoard: string;
  /** Block number */
  block: string;
  /** Lot number */
  lot: string;
  /** Violation type description, e.g. "FAILURE TO MAINTAIN" */
  violationType: string;
  /** Name of the respondent on the violation (may differ from Respondent entity) */
  respondentName: string;
  /** Hearing result, e.g. "DEFAULT", "IN VIOLATION", "DISMISSED" */
  hearingResult: string;
  /** Amount already paid toward the penalty */
  amountPaid: number;
  /** Amount currently balancing/due */
  amountBalanceDue: number;
  /** Infraction codes from DOB */
  infractionCodes: string;
  /** Issuing office, e.g. "DOB" */
  issuingOffice: string;
  /** Scheduled hearing time, e.g. "10:00 AM" */
  hearingTime: string;
  /** Additional penalty from late fees */
  latePenaltyAmount: number;
  /** Certification status */
  certificationStatus: string | null;
}

/**
 * ChangeLogEntry — a timestamped record of a field change on a violation
 * TRD Section 2.3
 */
export interface ChangeLogEntry {
  /** ISO date string of when the change occurred */
  date: string;
  /** The field that changed (e.g., "penaltyAmount", "status") */
  field: string;
  /** Previous value as display string */
  oldValue: string;
  /** New value as display string */
  newValue: string;
}

/**
 * Maps a ViolationStatus to a MUI Chip color prop value
 * Used for consistent color coding across the UI
 */
export function getStatusColor(status: ViolationStatus): 'error' | 'info' | 'success' {
  switch (status) {
    case 'IN VIOLATION':
      return 'error';
    case 'ACTIVE':
      return 'info';
    case 'DISMISSED':
      return 'success';
  }
}
