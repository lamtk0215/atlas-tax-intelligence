export type ComplianceDomain = 'TAX' | 'REGISTRY' | 'AUDIT';
export type TaskKind = 'BAU' | 'EVENT';
export type ResearchStatus =
  | 'Verified'
  | 'Partially Verified'
  | 'Unverified'
  | 'Outdated'
  | 'Not Applicable';

export type DomainImpactStatus =
  | 'Affected — Action Required'
  | 'Affected — Review Required'
  | 'No Action Required'
  | 'Not Applicable'
  | 'Pending Verification';

export interface UnifiedComplianceTask {
  id: string;
  activity: string;
  domain: ComplianceDomain;
  kind: TaskKind;
  frequency: 'Annual' | 'Monthly' | 'Quarterly' | 'Event-Driven';
  deadline: string;
  authority: string;
  form: string | null;
  documents: string[];
  responsibleTeam: string;
  status: 'Upcoming' | 'Overdue' | 'In Progress' | 'Completed' | 'Pending Verification';
  researchStatus: ResearchStatus;
  sourceUrl: string | null;
  originatingEventId?: string;
}

export interface EventDomainAssessment {
  status: DomainImpactStatus;
  summary: string;
  actions: string[];
  forms: string[];
  legalBasis: string;
  researchStatus: ResearchStatus;
}

export interface CorporateEvent {
  id: string;
  name: string;
  priority: 'Core Deep-Dive' | 'Standard';
  overallStatus: string;
  tax: EventDomainAssessment;
  registry: EventDomainAssessment;
  audit: EventDomainAssessment;
  integrationNote: string;
}

export interface AgentRole {
  id: string;
  name: string;
  scope: string;
  responsibilities: string;
  status: 'Active' | 'Monitoring';
}

export const HK_COMPANY_PROFILE = {
  companyName: 'Hong Kong Reference Entity (Template)',
  companyNumber: 'CR No. [To be configured]',
  financialYearEnd: '31 December (Configurable)',
  currentPeriod: '2026/27',
  nextTaxFiling: 'Per BIR51 / Block Extension Code',
  nextTaxPayment: 'Per Notice of Assessment (Separate from Filing)',
  nextRegistryDeadline: '42 days after Incorporation Anniversary (NAR1)',
  auditStatus: 'Required under Cap. 622 (unless dormant)',
  note: 'Reference template for a normal Hong Kong private company limited by shares. Replace with entity-specific dates before relying on deadlines.',
};

export const HK_BAU_TASKS: UnifiedComplianceTask[] = [
  {
    id: 'hk-bau-bir51',
    activity: 'Profits Tax Return Filing (BIR51)',
    domain: 'TAX',
    kind: 'BAU',
    frequency: 'Annual',
    deadline: '1 month from issue date (or Block Extension Code date)',
    authority: 'Inland Revenue Department (IRD)',
    form: 'BIR51',
    documents: ['Completed BIR51', 'Audited Financial Statements (subject to size exemptions)', 'Tax Computation & Supporting Schedules'],
    responsibleTeam: 'Tax Specialist / Tax Representative',
    status: 'Upcoming',
    researchStatus: 'Partially Verified',
    sourceUrl: 'https://www.ird.gov.hk/eng/tax/bus_pft.htm',
  },
  {
    id: 'hk-bau-efiling',
    activity: 'Profits Tax E-Filing Readiness (BTP / TRP)',
    domain: 'TAX',
    kind: 'BAU',
    frequency: 'Annual',
    deadline: 'Same as BIR51 statutory / extended filing deadline',
    authority: 'Inland Revenue Department (IRD)',
    form: 'e-BIR51 / iXBRL (where applicable)',
    documents: ['eTAX / BTP / TRP credentials', 'Signed approval / electronic authentication', 'Supporting PDF/iXBRL schedules'],
    responsibleTeam: 'Tax Specialist',
    status: 'Pending Verification',
    researchStatus: 'Partially Verified',
    sourceUrl: 'https://www.ird.gov.hk/eng/tax/bus_pft.htm',
  },
  {
    id: 'hk-bau-payment',
    activity: 'Provisional & Final Profits Tax Payment',
    domain: 'TAX',
    kind: 'BAU',
    frequency: 'Annual',
    deadline: 'As stated on Notice of Assessment (separate from BIR51 filing date)',
    authority: 'Inland Revenue Department (IRD)',
    form: 'IRC 1001 / Notice of Assessment',
    documents: ['Notice of Assessment', 'Payment Voucher / Shroff / PPS / Bank reference'],
    responsibleTeam: 'Finance / Tax Team',
    status: 'Upcoming',
    researchStatus: 'Unverified',
    sourceUrl: 'https://www.ird.gov.hk/eng/tax/bus_pft.htm',
  },
  {
    id: 'hk-bau-nar1',
    activity: 'Annual Return Filing (NAR1)',
    domain: 'REGISTRY',
    kind: 'BAU',
    frequency: 'Annual',
    deadline: 'Within 42 days after incorporation anniversary',
    authority: 'Companies Registry (CR)',
    form: 'NAR1',
    documents: ['Signed NAR1', 'Annual filing fee (audited FS NOT generally attached to NAR1 for private companies)'],
    responsibleTeam: 'Company Secretary',
    status: 'Upcoming',
    researchStatus: 'Partially Verified',
    sourceUrl: 'https://www.cr.gov.hk/',
  },
  {
    id: 'hk-bau-scr',
    activity: 'Maintain Significant Controllers Register (SCR) & Statutory Registers',
    domain: 'REGISTRY',
    kind: 'BAU',
    frequency: 'Annual',
    deadline: 'Ongoing — kept at Registered Office or prescribed place',
    authority: 'Companies Registry (CR)',
    form: 'Internal Register (no annual CR filing)',
    documents: ['SCR', 'Register of Directors', 'Register of Members', 'Register of Company Secretaries'],
    responsibleTeam: 'Company Secretary',
    status: 'In Progress',
    researchStatus: 'Partially Verified',
    sourceUrl: 'https://www.cr.gov.hk/',
  },
  {
    id: 'hk-bau-audit',
    activity: 'Statutory Audit & Audited Financial Statements',
    domain: 'AUDIT',
    kind: 'BAU',
    frequency: 'Annual',
    deadline: 'Within 9 months after Accounting Reference Period end (Cap. 622 AGM/laying rule — verify exemption)',
    authority: 'Companies Ordinance (Cap. 622) / AFRC',
    form: 'Audited FS & Auditor’s Report',
    documents: ['Statement of Financial Position', 'Statement of Profit or Loss', 'Notes', 'Directors’ Report', 'Auditor’s Report'],
    responsibleTeam: 'Statutory Auditor / Finance',
    status: 'Upcoming',
    researchStatus: 'Partially Verified',
    sourceUrl: 'https://www.ird.gov.hk/eng/tax/bus_pft.htm',
  },
];

export const HK_CORPORATE_EVENTS: CorporateEvent[] = [
  {
    id: 'evt-fye-change',
    name: 'Change of Financial Year End',
    priority: 'Core Deep-Dive',
    overallStatus: 'Action Required — All 3 Domains',
    tax: {
      status: 'Affected — Action Required',
      summary: 'Impacts basis period under Inland Revenue Ordinance (Cap. 112), BIR51 filing deadlines, and Block Extension Scheme code.',
      actions: [
        'Assess basis period rules for transitional year of assessment.',
        'Confirm BIR51 filing deadline and Block Extension eligibility with IRD / tax representative.',
        'Prepare tax computation covering the shortened or extended accounting period.',
      ],
      forms: ['BIR51', 'Written notification to IRD (where required)'],
      legalBasis: 'Inland Revenue Ordinance (Cap. 112) — exact section verification pending',
      researchStatus: 'Partially Verified',
    },
    registry: {
      status: 'Affected — Action Required',
      summary: 'Governed by Accounting Reference Date (ARD) and Accounting Reference Period (ARP) rules under Companies Ordinance (Cap. 622).',
      actions: [
        'Pass directors’ resolution altering the Accounting Reference Date.',
        'Check statutory restriction that ARP cannot normally exceed 18 months and alteration frequency limits.',
        'Keep resolution in statutory records (verify whether separate CR filing applies).',
      ],
      forms: ['Directors’ Resolution (internal statutory record)'],
      legalBasis: 'Companies Ordinance (Cap. 622) — verify exact ss. 368–371 text',
      researchStatus: 'Partially Verified',
    },
    audit: {
      status: 'Affected — Action Required',
      summary: 'Requires shortened or extended financial statements, updated audit planning, and disclosure of non-comparability of comparative figures.',
      actions: [
        'Update audit engagement scope and materiality for the transitional period length.',
        'Disclose that comparative amounts may not be entirely comparable.',
        'Align audited financial statement period end with tax computation.',
      ],
      forms: ['Audited Financial Statements', 'Auditor’s Report'],
      legalBasis: 'HKFRS / SME-FRS & Cap. 622 — citation verification pending',
      researchStatus: 'Partially Verified',
    },
    integrationNote: 'Sequence: Board Resolution (CR/ARP) → Notify Auditor & Tax Rep → Close Transitional FS → Complete Audit → Tax Computation → File BIR51.',
  },
  {
    id: 'evt-name-change',
    name: 'Change of Company Name',
    priority: 'Core Deep-Dive',
    overallStatus: 'Action Required — All 3 Domains',
    tax: {
      status: 'Affected — Action Required',
      summary: 'Company identification on Business Registration (BR) Certificate and future IRD tax records/BIR51 returns must be updated.',
      actions: [
        'Verify one-stop notification / Business Registration Office update after CR issues Certificate of Change of Name.',
        'Ensure outstanding BIR51 filings and tax payments reference the correct legal name & BR number.',
      ],
      forms: ['Updated Business Registration Certificate (check one-stop procedure)'],
      legalBasis: 'Business Registration Ordinance (Cap. 310) — pending primary check',
      researchStatus: 'Partially Verified',
    },
    registry: {
      status: 'Affected — Action Required',
      summary: 'Requires name availability check, Special Resolution, and filing of NNC2 with Companies Registry within 15 days after passing the resolution.',
      actions: [
        'Check proposed name availability in CR Cyber Search.',
        'Pass Special Resolution of members.',
        'File Form NNC2 + fee within 15 days after passing the Special Resolution.',
        'Obtain Certificate of Change of Name (effective date of change).',
      ],
      forms: ['Special Resolution', 'NNC2'],
      legalBasis: 'Companies Ordinance (Cap. 622) s. 107',
      researchStatus: 'Partially Verified',
    },
    audit: {
      status: 'Affected — Review Required',
      summary: 'Audit engagement documentation, financial statements heading, and Auditor’s Report must reflect the legal name accurately (with former name disclosed where required).',
      actions: [
        'Update engagement letter and audit workpapers.',
        'Display new name and "formerly known as" disclosure in financial statements covering the change.',
      ],
      forms: ['Financial Statements', 'Auditor’s Report'],
      legalBasis: 'HKSA / HKFRS presentation requirements — pending verification',
      researchStatus: 'Partially Verified',
    },
    integrationNote: 'Effective date is the date on the CR Certificate of Change of Name — NOT the date of the Special Resolution.',
  },
  { id: 'evt-reg-office', name: 'Change of Registered Office', priority: 'Standard', overallStatus: 'Pending Verification', tax: { status: 'Pending Verification', summary: 'Verify whether BR business address is also changing.', actions: [], forms: [], legalBasis: 'Pending', researchStatus: 'Unverified' }, registry: { status: 'Affected — Action Required', summary: 'Form NR1 filing within 15 days (verify exact period).', actions: ['File NR1'], forms: ['NR1'], legalBasis: 'Cap. 622', researchStatus: 'Partially Verified' }, audit: { status: 'No Action Required', summary: 'Update permanent audit file address.', actions: [], forms: [], legalBasis: 'N/A', researchStatus: 'Unverified' }, integrationNote: 'Check if Registered Office = Business Address.' },
  { id: 'evt-biz-addr', name: 'Change of Business Address', priority: 'Standard', overallStatus: 'Pending Verification', tax: { status: 'Affected — Action Required', summary: 'Notify IRD Business Registration Office (IRC 3111A — verify).', actions: [], forms: ['IRC 3111A'], legalBasis: 'Cap. 310', researchStatus: 'Partially Verified' }, registry: { status: 'Pending Verification', summary: 'Verify if separate from Registered Office.', actions: [], forms: [], legalBasis: 'Pending', researchStatus: 'Unverified' }, audit: { status: 'No Action Required', summary: 'No separate audit filing.', actions: [], forms: [], legalBasis: 'N/A', researchStatus: 'Unverified' }, integrationNote: 'Distinguish Business Address (IRD/BR) from Registered Office (CR).' },
  { id: 'evt-biz-nature', name: 'Change of Business Nature', priority: 'Standard', overallStatus: 'Pending Verification', tax: { status: 'Affected — Action Required', summary: 'Notify BRO of change in nature of business.', actions: [], forms: ['IRC 3111A'], legalBasis: 'Cap. 310', researchStatus: 'Unverified' }, registry: { status: 'No Action Required', summary: 'Generally no CR filing unless objects clause restricted.', actions: [], forms: [], legalBasis: 'Pending', researchStatus: 'Unverified' }, audit: { status: 'Affected — Review Required', summary: 'Review revenue recognition & accounting policies.', actions: [], forms: [], legalBasis: 'Pending', researchStatus: 'Unverified' }, integrationNote: 'Update BR nature description and assess taxability.' },
  { id: 'evt-directors', name: 'Change of Directors', priority: 'Standard', overallStatus: 'Pending Verification', tax: { status: 'No Action Required', summary: 'Generally no separate IRD filing unless authorised signatory changes.', actions: [], forms: [], legalBasis: 'Pending', researchStatus: 'Unverified' }, registry: { status: 'Affected — Action Required', summary: 'File Form ND2A within 15 days + update Register of Directors.', actions: [], forms: ['ND2A'], legalBasis: 'Cap. 622', researchStatus: 'Partially Verified' }, audit: { status: 'Affected — Review Required', summary: 'Update related-party & directors’ emoluments disclosures.', actions: [], forms: [], legalBasis: 'Pending', researchStatus: 'Unverified' }, integrationNote: 'Check signing authority for BIR51 and FS.' },
  { id: 'evt-shareholders', name: 'Change of Shareholders', priority: 'Standard', overallStatus: 'Pending Verification', tax: { status: 'Pending Verification', summary: 'Check loss carry-forward continuity rules (if applicable) & stamp duty (out of Phase 1 tax module).', actions: [], forms: [], legalBasis: 'Pending', researchStatus: 'Unverified' }, registry: { status: 'Affected — Action Required', summary: 'Update Register of Members & SCR; reflect in next NAR1.', actions: [], forms: ['NAR1 (next)'], legalBasis: 'Cap. 622', researchStatus: 'Partially Verified' }, audit: { status: 'Affected — Review Required', summary: 'Update ultimate controlling party & related-party disclosures.', actions: [], forms: [], legalBasis: 'Pending', researchStatus: 'Unverified' }, integrationNote: 'Distinguish legal shareholder change from UBO/SCR change.' },
  { id: 'evt-share-cap', name: 'Change of Share Capital', priority: 'Standard', overallStatus: 'Pending Verification', tax: { status: 'Pending Verification', summary: 'Generally capital in nature — verify specific circumstances.', actions: [], forms: [], legalBasis: 'Pending', researchStatus: 'Unverified' }, registry: { status: 'Affected — Action Required', summary: 'File Form NSC1 (allotment) or relevant capital form with CR.', actions: [], forms: ['NSC1'], legalBasis: 'Cap. 622', researchStatus: 'Partially Verified' }, audit: { status: 'Affected — Action Required', summary: 'Audit equity movement & share capital note.', actions: [], forms: [], legalBasis: 'Pending', researchStatus: 'Unverified' }, integrationNote: 'Verify statutory filing deadline with CR.' },
  { id: 'evt-commencement', name: 'Commencement of Business', priority: 'Standard', overallStatus: 'Pending Verification', tax: { status: 'Affected — Action Required', summary: 'BR notification & first BIR51 preparation.', actions: [], forms: ['BIR51'], legalBasis: 'Cap. 112 / Cap. 310', researchStatus: 'Unverified' }, registry: { status: 'Pending Verification', summary: 'Verify first NAR1 / ARP obligations.', actions: [], forms: [], legalBasis: 'Pending', researchStatus: 'Unverified' }, audit: { status: 'Affected — Action Required', summary: 'Appoint auditor & set up accounting records.', actions: [], forms: [], legalBasis: 'Cap. 622', researchStatus: 'Unverified' }, integrationNote: 'Link incorporation date, BR date, and first FYE.' },
  { id: 'evt-cessation', name: 'Cessation of Business', priority: 'Standard', overallStatus: 'Pending Verification', tax: { status: 'Affected — Action Required', summary: 'Notify IRD/BRO & file final Profits Tax return.', actions: [], forms: ['BIR51 (final)'], legalBasis: 'Cap. 112 / Cap. 310', researchStatus: 'Unverified' }, registry: { status: 'Pending Verification', summary: 'Decide between keeping active, dormant, or deregistration.', actions: [], forms: [], legalBasis: 'Pending', researchStatus: 'Unverified' }, audit: { status: 'Affected — Action Required', summary: 'Assess going-concern basis of accounting.', actions: [], forms: [], legalBasis: 'Pending', researchStatus: 'Unverified' }, integrationNote: 'Do not assume cessation automatically dissolves the company.' },
  { id: 'evt-dormant', name: 'Dormant Company Status', priority: 'Standard', overallStatus: 'Pending Verification', tax: { status: 'Pending Verification', summary: 'IRD may still issue BIR51; respond even if dormant.', actions: [], forms: ['BIR51'], legalBasis: 'Pending', researchStatus: 'Unverified' }, registry: { status: 'Affected — Action Required', summary: 'Special resolution under Cap. 622 for dormant status.', actions: [], forms: ['Special Resolution'], legalBasis: 'Cap. 622', researchStatus: 'Unverified' }, audit: { status: 'Affected — Review Required', summary: 'Potential statutory audit exemption under Cap. 622 s. 447 (verify conditions).', actions: [], forms: [], legalBasis: 'Cap. 622', researchStatus: 'Unverified' }, integrationNote: 'Distinguish dormant under Cap. 622 from inactive for IRD.' },
  { id: 'evt-deregistration', name: 'Company Deregistration', priority: 'Standard', overallStatus: 'Pending Verification', tax: { status: 'Affected — Action Required', summary: 'Obtain Notice of No Objection to a Company Being Deregistered (IR1263) from IRD first.', actions: [], forms: ['IR1263'], legalBasis: 'Cap. 622 / IRD', researchStatus: 'Partially Verified' }, registry: { status: 'Affected — Action Required', summary: 'Submit Form NDR1 to CR within 3 months of Notice of No Objection.', actions: [], forms: ['NDR1'], legalBasis: 'Cap. 622', researchStatus: 'Partially Verified' }, audit: { status: 'Affected — Action Required', summary: 'Clear final accounts/audit requirements prior to IR1263 application.', actions: [], forms: [], legalBasis: 'Pending', researchStatus: 'Unverified' }, integrationNote: 'Sequence: Final Audit & Tax → Clear IRD Liabilities → IR1263 → CR NDR1 → Dissolution.' },
];

export const MASTER_AGENT_ROSTER: AgentRole[] = [
  { id: 'orchestrator', name: 'Master Orchestrator', scope: 'Central Governance', responsibilities: 'Coordinates workflows, understands company context, assigns specialist research tasks, and integrates the unified view.', status: 'Active' },
  { id: 'agent-tax', name: 'Agent 1 — Tax Specialist', scope: 'Hong Kong Profits Tax (IRD)', responsibilities: 'IRO Cap. 112, BIR51, Block Extension Scheme, e-filing, tax computations, assessments, and payments.', status: 'Active' },
  { id: 'agent-cr', name: 'Agent 2 — Company Registry Specialist', scope: 'Companies Registry (CR)', responsibilities: 'Companies Ordinance Cap. 622, NAR1, NNC2, NR1, ND2A, ARP, statutory registers, and SCR.', status: 'Active' },
  { id: 'agent-audit', name: 'Agent 3 — Audit Specialist', scope: 'Statutory Audit & FS', responsibilities: 'HKFRS / SME-FRS financial statements, auditor appointment, reporting periods, and auditor’s report.', status: 'Active' },
  { id: 'agent-research', name: 'Agent 4 — Regulatory Research Specialist', scope: 'Sources & Verification', responsibilities: 'Source hierarchy (legislation → IRD/CR guidance → professional bodies), effective dates, and gap reporting.', status: 'Monitoring' },
  { id: 'agent-integration', name: 'Agent 5 — Compliance Integration Specialist', scope: 'Cross-Domain Synthesis', responsibilities: 'Connects Tax, CR, and Audit findings, detects dependencies, and maintains the unified compliance timeline.', status: 'Active' },
];
