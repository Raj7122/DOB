/**
 * simulateAnswerGenerator — generates narrative legal response text
 *
 * In production, this might use an LLM or more sophisticated templating.
 * In this prototype, it interpolates violation data into a hardcoded template.
 *
 * TRD Section 3.3:
 *   Trigger: "Generate Answer" button in the UI
 *   Action: Interpolates violationNumber and address into a template string
 *   Returns instantly (no simulated delay needed)
 */

import type { Violation } from '../types/violation';
import { fillTemplate } from './mockTemplates';

/**
 * Generates a legal answer document from violation data
 * Returns a Promise for consistent async patterns with other simulate functions
 */
export function simulateAnswerGenerator(violation: Violation): Promise<string> {
  const text = fillTemplate(violation.violationNumber, violation.address);
  return Promise.resolve(text);
}
