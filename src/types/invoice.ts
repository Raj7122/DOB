/**
 * Invoice types for the Invoice Builder feature
 * TRD Section 4.2 — InvoiceBuilder component
 */

/** A single line item on an invoice */
export interface LineItem {
  id: string;
  /** Description, e.g. "Representation for DOB ECB violation 39012345X at 123 Flatbush Ave" */
  description: string;
  /** Dollar amount for this line item */
  amount: number;
  /** The violation this line item relates to */
  violationId: string;
}

/** A complete invoice document */
export interface Invoice {
  id: string;
  /** Line items comprising the invoice */
  lineItems: LineItem[];
  /** ISO date string of when the invoice was created */
  createdAt: string;
  /** Computed total of all line item amounts */
  total: number;
}
