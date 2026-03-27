/**
 * Three REAL distressed NYC building addresses sourced from NYC Open Data
 * Dataset: DOB ECB Violations (6bgk-3dad)
 * These are actual properties with significant outstanding violation balances
 * TRD Section 1.3 — Dashboard pre-populated with 3 building addresses
 */

export interface MockBuilding {
  address: string;
  borough: string;
  bin: string;
  block: string;
  lot: string;
  communityBoard: string;
  /** Primary respondent name from NYC Open Data */
  respondentName: string;
  /** Respondent mailing address city */
  respondentCity: string;
  /** Respondent mailing address zip */
  respondentZip: string;
}

export const MOCK_BUILDINGS: MockBuilding[] = [
  {
    address: '199 Lee Ave, Brooklyn, NY 11211',
    borough: 'BROOKLYN',
    bin: '3055443',
    block: '01942',
    lot: '0038',
    communityBoard: '301',
    respondentName: 'HHK BEDFORD LLC',
    respondentCity: 'BROOKLYN',
    respondentZip: '11211',
  },
  {
    address: '2533 Grand Ave, Bronx, NY 10468',
    borough: 'BRONX',
    bin: '2014658',
    block: '03214',
    lot: '0046',
    communityBoard: '207',
    respondentName: '2533 GRAND REALTY CORP',
    respondentCity: 'BRONX',
    respondentZip: '10468',
  },
  {
    address: '501 E 79th St, New York, NY 10075',
    borough: 'MANHATTAN',
    bin: '1008973',
    block: '00556',
    lot: '0024',
    communityBoard: '108',
    respondentName: 'HYUN CHULWON',
    respondentCity: 'NEW YORK',
    respondentZip: '10075',
  },
];
