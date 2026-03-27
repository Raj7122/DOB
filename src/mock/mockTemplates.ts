/**
 * Answer generator template strings
 * Used by simulateAnswerGenerator to produce narrative legal response text
 * TRD Section 3.3
 *
 * Placeholders: {{violationNumber}}, {{address}}
 */

export const ANSWER_TEMPLATES = [
  `To Whom It May Concern,

This letter is submitted in response to DOB ECB Violation No. {{violationNumber}} issued at the premises located at {{address}}.

The respondent respectfully denies the allegations set forth in the above-referenced violation and requests a hearing to present their defense. The respondent maintains that all work at the premises has been performed in accordance with applicable building codes and regulations.

The respondent reserves the right to present additional evidence and testimony at the scheduled hearing.

Respectfully submitted,
[Attorney Name]
[Firm Name]`,

  `RE: DOB ECB Violation No. {{violationNumber}}
Premises: {{address}}

Dear Administrative Law Judge,

We write on behalf of the respondent in connection with the above-referenced violation. Upon inspection and review of the cited conditions, the respondent has taken immediate corrective action to address the alleged violations.

We respectfully request that the penalty be reduced or dismissed in light of the prompt remediation efforts undertaken by the respondent.

Thank you for your consideration.

Sincerely,
[Attorney Name]`,
];

/**
 * Interpolates violation data into a randomly selected template
 */
export function fillTemplate(violationNumber: string, address: string): string {
  const template = ANSWER_TEMPLATES[Math.floor(Math.random() * ANSWER_TEMPLATES.length)];
  return template
    .replace(/\{\{violationNumber\}\}/g, violationNumber)
    .replace(/\{\{address\}\}/g, address);
}
