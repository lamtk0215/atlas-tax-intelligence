export interface JurisdictionSummary {
  id: string;
  parent_id: string | null;
  level: 'COUNTRY' | 'TERRITORY' | 'STATE' | 'PROVINCE' | 'MUNICIPAL';
  iso_code: string;
  name: string;
  coverage_status: 'VERIFIED' | 'PARTIAL' | 'MISSING' | 'NOT_RESEARCHED';
  is_demo: boolean;
  note: string;
}

export const PILOT_JURISDICTIONS: JurisdictionSummary[] = [
  {
    id: 'ae',
    parent_id: null,
    level: 'COUNTRY',
    iso_code: 'AE',
    name: 'United Arab Emirates',
    coverage_status: 'NOT_RESEARCHED',
    is_demo: false,
    note: 'Pilot 1 — awaiting source registry and human-verified rules.',
  },
  {
    id: 'hk',
    parent_id: null,
    level: 'TERRITORY',
    iso_code: 'HK',
    name: 'Hong Kong SAR',
    coverage_status: 'NOT_RESEARCHED',
    is_demo: false,
    note: 'Pilot 2 — awaiting source registry and human-verified rules.',
  },
  {
    id: 'au',
    parent_id: null,
    level: 'COUNTRY',
    iso_code: 'AU',
    name: 'Australia',
    coverage_status: 'NOT_RESEARCHED',
    is_demo: false,
    note: 'Pilot 3 — awaiting source registry and human-verified rules.',
  },
  {
    id: 'gb',
    parent_id: null,
    level: 'COUNTRY',
    iso_code: 'GB',
    name: 'United Kingdom',
    coverage_status: 'NOT_RESEARCHED',
    is_demo: false,
    note: 'Pilot 4 — awaiting source registry and human-verified rules.',
  },
];

export const DEMO_JURISDICTIONS: JurisdictionSummary[] = [
  {
    id: 'demo-land',
    parent_id: null,
    level: 'COUNTRY',
    iso_code: 'XX',
    name: 'Demo-Land (Visual Test Fixture)',
    coverage_status: 'PARTIAL',
    is_demo: true,
    note: 'DEMO DATA ONLY — Not real legal information.',
  },
  {
    id: 'demo-state-a',
    parent_id: 'demo-land',
    level: 'STATE',
    iso_code: 'XX-A',
    name: 'Demo State Alpha',
    coverage_status: 'MISSING',
    is_demo: true,
    note: 'DEMO DATA ONLY — Sub-national state overlay test fixture.',
  },
];
