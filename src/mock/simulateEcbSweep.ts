/**
 * simulateEcbSweep — simulates the daily ECB data sweep
 *
 * In production, this would poll the NYC Open Data API for changes.
 * In this prototype, it randomly alters 3 existing records to demonstrate
 * the "Silent Status Change" detection feature.
 *
 * TRD Section 3.1:
 *   Trigger: "Run Mock Sweep" button in hidden dev menu
 *   Action: 2-second loading state, alters 3 records, appends ChangeLogs,
 *           sets hasSilentChange = true on affected records
 */

import dayjs from 'dayjs';

import type { Violation, ChangeLogEntry, ViolationStatus } from '../types/violation';
import { formatCurrency } from '../utils/formatters';

interface SweepResult {
  updatedViolations: Violation[];
  newChangeLogs: Record<string, ChangeLogEntry[]>;
}

/**
 * Simulates an ECB sweep by modifying 3 random violations
 * Returns a Promise that resolves after a 2-second delay (simulating API latency)
 */
export function simulateEcbSweep(violations: Violation[]): Promise<SweepResult> {
  return new Promise((resolve) => {
    setTimeout(() => {
      const updatedViolations = [...violations];
      const newChangeLogs: Record<string, ChangeLogEntry[]> = {};

      // Pick 3 random violations to modify
      const indices = new Set<number>();
      while (indices.size < Math.min(3, violations.length)) {
        indices.add(Math.floor(Math.random() * violations.length));
      }

      for (const idx of indices) {
        const violation = { ...updatedViolations[idx] };
        const entries: ChangeLogEntry[] = [];

        // Randomly alter status or penalty
        if (Math.random() > 0.5) {
          // Change penalty amount
          const oldAmount = violation.penaltyAmount;
          const newAmount = oldAmount + Math.floor(Math.random() * 1000) + 500;
          entries.push({
            date: dayjs().toISOString(),
            field: 'penaltyAmount',
            oldValue: formatCurrency(oldAmount),
            newValue: formatCurrency(newAmount),
          });
          violation.penaltyAmount = newAmount;
        } else {
          // Change status
          const oldStatus = violation.status;
          const statuses: ViolationStatus[] = ['ACTIVE', 'IN VIOLATION', 'DISMISSED'];
          const newStatus = statuses.filter((s) => s !== oldStatus)[Math.floor(Math.random() * 2)];
          entries.push({
            date: dayjs().toISOString(),
            field: 'status',
            oldValue: oldStatus,
            newValue: newStatus,
          });
          violation.status = newStatus;
        }

        // Mark as having a silent change
        violation.hasSilentChange = true;
        updatedViolations[idx] = violation;
        newChangeLogs[violation.id] = entries;
      }

      resolve({ updatedViolations, newChangeLogs });
    }, 2000); // 2-second simulated delay
  });
}
