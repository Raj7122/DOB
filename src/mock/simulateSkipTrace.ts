/**
 * simulateSkipTrace — simulates looking up contact info for a respondent
 *
 * In production, this would call a third-party skip tracing API.
 * In this prototype, it generates fake contact data after a 1.5-second delay.
 *
 * TRD Section 3.2:
 *   Trigger: "Run Skip Trace" button in ViolationDetailModal
 *   Action: 1.5s loading delay, then reveals fake email and phone
 */

import { faker } from '@faker-js/faker';

interface SkipTraceResult {
  email: string;
  phone: string;
}

/**
 * Simulates a skip trace lookup for a respondent
 * Returns a Promise that resolves after 1.5 seconds with fake contact info
 */
export function simulateSkipTrace(): Promise<SkipTraceResult> {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        email: faker.internet.email().toLowerCase(),
        phone: faker.phone.number({ style: 'national' }),
      });
    }, 1500); // 1.5-second simulated API latency
  });
}
