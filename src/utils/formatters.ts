/**
 * Display formatting utilities
 * Currency, violation numbers, and other display concerns
 */

/** Formats a number as USD currency (e.g., "$1,500.00") */
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount);
}

/** Formats a violation number for display (pass-through, already formatted as "39012345X") */
export function formatViolationNumber(num: string): string {
  return num;
}
