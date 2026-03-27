/**
 * Data Seeder — loads REAL DOB ECB violations from NYC Open Data into LocalStorage
 *
 * Sources actual violation records from dataset 6bgk-3dad (data.cityofnewyork.us)
 * for 3 distressed NYC properties, then maps them to the app's Violation interface.
 *
 * Real data properties:
 *   1. 199 Lee Ave, Brooklyn (Williamsburg) — facade failures, illegal occupancy, gas leaks
 *   2. 2533 Grand Ave, Bronx — illegal SRO conversions, vacate order violations
 *   3. 501 E 79th St, Manhattan — serial non-compliance, electrical work w/o permit
 *
 * TRD Section 1.2 — mockDataSeeder.ts
 */

import dayjs from 'dayjs';

import type { Violation, Respondent, ViolationStatus, ChangeLogEntry } from '../types/violation';
import { MOCK_BUILDINGS } from './mockAddresses';
import { generateMockChangeLogs } from './mockChangeLogs';
import { REAL_VIOLATIONS_BY_BUILDING, type RawNycViolation } from './realViolationData';
import { LS_VIOLATIONS, LS_RESPONDENTS, LS_CHANGELOGS, LS_SEEDED, LS_SEED_VERSION, CURRENT_SEED_VERSION } from '../utils/localStorageKeys';

/** Borough code to name mapping (NYC Open Data convention) */
const BORO_MAP: Record<string, string> = {
  '1': 'MANHATTAN',
  '2': 'BRONX',
  '3': 'BROOKLYN',
  '4': 'QUEENS',
  '5': 'STATEN ISLAND',
};

/**
 * Maps NYC Open Data ecb_violation_status to app ViolationStatus.
 * Real statuses: ACTIVE, RESOLVE, DEFAULT
 * App statuses: ACTIVE, IN VIOLATION, DISMISSED
 */
function mapStatus(raw: string): ViolationStatus {
  switch (raw.toUpperCase()) {
    case 'ACTIVE':
      return 'ACTIVE';
    case 'RESOLVE':
      return 'DISMISSED';
    case 'DEFAULT':
      return 'IN VIOLATION';
    default:
      return 'ACTIVE';
  }
}

/**
 * Parses NYC Open Data date format "YYYYMMDD" to ISO date string.
 * Falls back to current date if the format is unexpected.
 */
function parseNycDate(dateStr: string | undefined): string {
  if (!dateStr || dateStr.length < 8) return dayjs().toISOString();
  const parsed = dayjs(dateStr, 'YYYYMMDD');
  return parsed.isValid() ? parsed.toISOString() : dayjs().toISOString();
}

/**
 * Formats hearing time from NYC Open Data (e.g., "830" → "8:30 AM", "1030" → "10:30 AM")
 */
function formatHearingTime(raw: string | undefined): string {
  if (!raw) return '9:30 AM';
  const padded = raw.padStart(4, '0');
  const hours = parseInt(padded.slice(0, 2), 10);
  const minutes = padded.slice(2);
  const period = hours >= 12 ? 'PM' : 'AM';
  const displayHour = hours > 12 ? hours - 12 : hours || 12;
  return `${displayHour}:${minutes} ${period}`;
}

/**
 * Redistributes hearing dates across horizon levels for demo purposes.
 * Real data hearing dates may all be far in the future — this shifts some
 * closer to "today" so all three calendar dot colors appear:
 *   ~25% Critical (0-3 days from now)
 *   ~25% Approaching (4-14 days from now)
 *   ~20% Past (1-30 days ago — shows overdue state)
 *   ~30% Future (15-90 days from now)
 */
function redistributeHearingDate(index: number): string {
  const bucket = index % 4;
  switch (bucket) {
    case 0: // Critical — 0-3 days
      return dayjs().add(Math.floor(Math.random() * 4), 'day').toISOString();
    case 1: // Approaching — 4-14 days
      return dayjs().add(4 + Math.floor(Math.random() * 11), 'day').toISOString();
    case 2: // Past / Overdue — 1-30 days ago
      return dayjs().subtract(1 + Math.floor(Math.random() * 30), 'day').toISOString();
    default: // Future — 15-90 days
      return dayjs().add(15 + Math.floor(Math.random() * 76), 'day').toISOString();
  }
}

/**
 * Converts a raw NYC Open Data violation record into the app's Violation interface
 */
function mapRawToViolation(raw: RawNycViolation, building: typeof MOCK_BUILDINGS[0], respondentId: string, index: number): Violation {
  const penaltyAmount = parseFloat(raw.penality_imposed) || 0;
  const amountPaid = parseFloat(raw.amount_paid) || 0;
  const balanceDue = parseFloat(raw.balance_due) || 0;

  return {
    id: crypto.randomUUID(),
    violationNumber: raw.ecb_violation_number,
    address: building.address,
    hearingDate: redistributeHearingDate(index),
    status: mapStatus(raw.ecb_violation_status),
    penaltyAmount,
    hasSilentChange: false, // Will be set on ~15% of records below
    buildingBatchGroup: building.address,
    respondentId,
    decisionMailDate: null, // Not available in raw data; populated by sweep simulation
    violationDate: parseNycDate(raw.issue_date || raw.served_date),
    sectionOfLaw: raw.violation_description.match(/\d+RCNY\s[\d-]+|BC\s+\d+|28-\d+/)?.[0] || 'NYC Building Code',
    bin: raw.bin || building.bin,
    borough: BORO_MAP[raw.boro] || building.borough,
    communityBoard: building.communityBoard,
    block: raw.block || building.block,
    lot: raw.lot || building.lot,
    violationType: raw.violation_type || 'Construction',
    respondentName: raw.respondent_name,
    hearingResult: raw.hearing_status || 'PENDING',
    amountPaid,
    amountBalanceDue: balanceDue,
    infractionCodes: raw.severity?.replace('CLASS - ', '') || '1',
    issuingOffice: 'DOB',
    hearingTime: formatHearingTime(raw.hearing_time),
    latePenaltyAmount: balanceDue > penaltyAmount ? balanceDue - penaltyAmount : 0,
    certificationStatus: raw.certification_status || null,
  };
}

/**
 * Seeds real NYC Open Data violation records into LocalStorage
 * Called once on app mount if data hasn't been seeded yet
 */
export function seedMockData(): { violations: Violation[]; respondents: Respondent[]; changeLogs: Record<string, ChangeLogEntry[]> } {
  // Check if already seeded with current version
  const storedVersion = localStorage.getItem(LS_SEED_VERSION);
  if (localStorage.getItem(LS_SEEDED) === 'true' && storedVersion === CURRENT_SEED_VERSION) {
    return {
      violations: JSON.parse(localStorage.getItem(LS_VIOLATIONS) || '[]'),
      respondents: JSON.parse(localStorage.getItem(LS_RESPONDENTS) || '[]'),
      changeLogs: JSON.parse(localStorage.getItem(LS_CHANGELOGS) || '{}'),
    };
  }

  const violations: Violation[] = [];
  const respondents: Respondent[] = [];
  const changeLogs: Record<string, ChangeLogEntry[]> = {};

  // Generate one respondent per building using real respondent names
  for (const building of MOCK_BUILDINGS) {
    respondents.push({
      id: crypto.randomUUID(),
      name: building.respondentName,
      email: null, // Populated only via simulateSkipTrace
      phone: null,
    });
  }

  // Map real violations from each building
  let globalIndex = 0;
  for (let buildingIndex = 0; buildingIndex < MOCK_BUILDINGS.length; buildingIndex++) {
    const building = MOCK_BUILDINGS[buildingIndex];
    const respondent = respondents[buildingIndex];
    const rawRecords = REAL_VIOLATIONS_BY_BUILDING[buildingIndex] || [];

    for (const raw of rawRecords) {
      const violation = mapRawToViolation(raw, building, respondent.id, globalIndex++);


      // Mark ~15% of records with silent changes for badge demo
      if (Math.random() < 0.15) {
        violation.hasSilentChange = true;
        changeLogs[violation.id] = generateMockChangeLogs();
      }

      violations.push(violation);
    }
  }

  // Persist to LocalStorage
  localStorage.setItem(LS_VIOLATIONS, JSON.stringify(violations));
  localStorage.setItem(LS_RESPONDENTS, JSON.stringify(respondents));
  localStorage.setItem(LS_CHANGELOGS, JSON.stringify(changeLogs));
  localStorage.setItem(LS_SEEDED, 'true');
  localStorage.setItem(LS_SEED_VERSION, CURRENT_SEED_VERSION);

  console.log(`[DataSeeder] Loaded ${violations.length} REAL violations across ${MOCK_BUILDINGS.length} properties from NYC Open Data`);

  return { violations, respondents, changeLogs };
}
