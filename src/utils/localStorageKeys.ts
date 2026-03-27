/**
 * LocalStorage key constants
 * All keys are prefixed with "dob_ecb_" to avoid collisions
 * See CLAUDE.md Section 7 for the full key list
 */

export const LS_VIOLATIONS = 'dob_ecb_violations';
export const LS_RESPONDENTS = 'dob_ecb_respondents';
export const LS_CHANGELOGS = 'dob_ecb_changelogs';
export const LS_INVOICES = 'dob_ecb_invoices';
export const LS_NOTES = 'dob_ecb_notes';
export const LS_SEEDED = 'dob_ecb_seeded';
/** Bump this when the mock data schema changes to force a re-seed */
export const LS_SEED_VERSION = 'dob_ecb_seed_version';
export const CURRENT_SEED_VERSION = '4-real-data-horizon';
