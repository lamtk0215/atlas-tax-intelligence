export type VerificationLabel =
  | 'Verified'
  | 'Partially Verified'
  | 'Pending Verification'
  | 'Illustrative'
  | 'Not Researched'
  | 'Not Applicable';

export type DocRequirementStatus =
  | 'Mandatory'
  | 'Conditional'
  | 'Not Required'
  | 'Not Applicable'
  | 'Depends on Taxpayer';

export interface ComplianceCalendarRow {
  id: string;
  taxType: string;
  obligation: string;
  frequency: 'Annual' | 'Quarterly' | 'Monthly' | 'Event-Driven';
  filingDeadline: string;
  paymentDeadline: string;
  requiredDocuments: string;
  category: string;
  verification: VerificationLabel;
  sourceName: string;
  sourceUrl: string;
  notes?: string;
  formCode?: string;
  agency?: string;
  deadlineWindowBadge?: string;
  extensionInfo?: string;
  deadlineByFyeCode?: {
    M?: string;
    D?: string;
    N?: string;
  };
}

export interface FilingMatrixRow {
  id: string;
  taxReturn: string;
  taxComputation: DocRequirementStatus;
  financialStatements: DocRequirementStatus;
  auditReport: DocRequirementStatus;
  supportingSchedules: DocRequirementStatus;
  eFiling: string;
  explanation: string;
  verification: VerificationLabel;
}

export interface ChecklistItem {
  id: string;
  label: string;
  bucket: 'Attach to Filing' | 'Prepare Before Filing' | 'Retain for Audit';
  required: string;
}

export interface CountryProfile {
  id: string;
  name: string;
  flag: string;
  lastUpdated: string;
  taxAuthority: string;
  authorityUrl: string;
  coverageLabel: VerificationLabel;
  overview: {
    citRate: string;
    taxYear: string;
    accountingPeriod: string;
    residencyRule: string;
    registrationRule: string;
    returnTypes: string;
    vatGst: string;
    withholdingTax: string;
    transferPricing: string;
    payrollEmployerTax: string;
    otherMaterial: string;
  };
  summary: {
    headlineRate: string;
    annualObligationsCount: string;
    nextFilingSummary: string;
    nextPaymentSummary: string;
    keyAlert: string;
  };
  calendar: ComplianceCalendarRow[];
  filingMatrix: FilingMatrixRow[];
  documentChecklist: ChecklistItem[];
  paymentAndAssessment: {
    whenPayable: string;
    provisionalOrAdvance: string;
    instalments: string;
    finalTaxCalculation: string;
    creditsAndHoldover: string;
    latePaymentConsequences: string;
    paymentMethods: string;
    verification: VerificationLabel;
  };
  specialRules: {
    title: string;
    detail: string;
    verification: VerificationLabel;
  }[];
  comparison: {
    citRate: string;
    filingFrequency: string;
    filingDeadline: string;
    paymentDeadline: string;
    auditRequired: string;
    fsSubmission: string;
    vatGst: string;
    wht: string;
    transferPricing: string;
    cbcr: string;
    incentives: string;
  };
  sources: {
    name: string;
    tier: 'Tier 1 — Legislation' | 'Tier 2 — Official Authority';
    url: string;
    lastChecked: string;
  }[];
  regulatoryUpdates: {
    date: string;
    category: string;
    title: string;
    status: VerificationLabel;
    sourceUrl: string;
  }[];
}

export const COUNTRY_PROFILES: CountryProfile[] = [
  {
    id: 'hk',
    name: 'Hong Kong SAR',
    flag: '🇭🇰',
    lastUpdated: '2026-12-19',
    taxAuthority: 'Inland Revenue Department (IRD)',
    authorityUrl: 'https://www.ird.gov.hk/eng/tax/bus_pft.htm',
    coverageLabel: 'Partially Verified',
    overview: {
      citRate: 'Two-tiered (corporations): 8.25% on first HK$2M assessable profits; 16.5% above HK$2M (only 1 connected entity may elect). Unincorporated: 7.5% / 15%. 5% concession for eligible IP income (from Y/A 2023/24).',
      taxYear: 'Year of Assessment: 1 April to 31 March',
      accountingPeriod: 'Basis period follows company accounting period ending within the year of assessment',
      residencyRule: 'Territorial source principle — profits arising in or derived from Hong Kong (not pure global residency)',
      registrationRule: 'Business Registration Certificate (BRC) required under Business Registration Ordinance (Cap. 310)',
      returnTypes: 'Profits Tax Return (BIR51 for corporations; BIR52 for persons other than corporations)',
      vatGst: 'No general VAT / GST / Sales Tax in Hong Kong',
      withholdingTax: 'Verify specific royalty / non-resident withholding provisions directly under IRO Cap. 112',
      transferPricing: 'Master/Local File (s. 58C(2)(a)): prepare within 9 months of FYE (exempt if 2 of 3 met: rev ≤ HK$400M, assets ≤ HK$300M, avg employees threshold — check Cap. 112 directly; other tx ≤ HK$44M). CbCR (EUR 750M / HK$6.8B): notify within 3 months (s. 58H(1)), file XML return within 12 months.',
      payrollEmployerTax: 'Employer’s Return (BIR56A + IR56B within 1 mo of issue; IR56E 3 mos; IR56F 1 mo pre-cessation; IR56G ≥1 mo pre-departure + withhold) & MPF Mandatory Contributions (10th of each month, Cap. 485)',
      otherMaterial: 'Companies Registry Annual Return (NAR1), BEPS 2.0 Pillar Two (HKMTT / GloBE enacted 6 Jun 2025, FY ≥ 1 Jan 2025), and Stamp Duty (Cap. 117)',
    },
    summary: {
      headlineRate: '8.25% / 16.5%',
      annualObligationsCount: '12 Core Rows',
      nextFilingSummary: 'N: 1 mo | D: 17 Aug 2026 | M: 16 Nov 2026 (Loss: 1 Feb 2027)',
      nextPaymentSummary: 'Per Notice of Assessment (Separate)',
      keyAlert: '2025/26 Block Extension (bel26e.pdf): M-code 16 Nov 2026 (Loss: 1 Feb 2027); D-code 17 Aug 2026. Filing date ≠ Payment date. BEPS 2.0 Pillar Two effective FY ≥ 1 Jan 2025.',
    },
    calendar: [
      {
        id: 'hk-cal-bir51',
        taxType: 'Profits Tax',
        obligation: 'Profits Tax Return (BIR51) — Annual',
        frequency: 'Annual',
        formCode: 'BIR51',
        agency: 'IRD',
        deadlineWindowBadge: '1 mo from issue (or Block Ext.)',
        extensionInfo: 'Block Ext. 2025/26 (bel26e.pdf, w/ tax rep): +1 mo vol. e-filing (non-loss)',
        deadlineByFyeCode: {
          M: '16 Nov 2026 (Loss: 1 Feb 2027)',
          D: '17 Aug 2026',
          N: '1 mo from issue (No Block Ext.)',
        },
        filingDeadline: 'Statutory: 1 mo from issue date (3 mos for first PTR, typically issued ~18 mos after incorporation). 2025/26 Block Extension (bel26e.pdf, w/ tax rep): N-code (1 Apr–30 Nov) = no extension; D-code (1 Dec–31 Dec) = 17 Aug 2026 (2024/25: 15 Aug 2025); M-code (1 Jan–31 Mar) = 16 Nov 2026 (2024/25: 17 Nov 2025), Loss cases = 1 Feb 2027 (2024/25: 2 Feb 2026). +1 mo optional voluntary e-filing bonus (apply ≥7 working days prior; N, D & non-loss M codes — excludes M-code loss cases). Liquidation: Block Ext. withdrawn (1 mo from withdrawal notice).',
        paymentDeadline: 'Not due on filing date — payable per Notice of Assessment',
        requiredDocuments: 'BIR51, Audited Financial Statements (conditional), Tax Computation & Supporting Schedules (iXBRL / XML supp. forms for e-filing)',
        category: 'Corporate Tax',
        verification: 'Verified',
        sourceName: 'IRD — 2025/26 Block Extension Scheme (bel26e.pdf)',
        sourceUrl: 'https://www.ird.gov.hk/eng/pdf/bel26e.pdf',
        notes: 'Further extension beyond Block Extension requires written request ≥14 days before expiry (exceptional circumstances only). Mandatory e-filing (Phase 1) applies to Part 4AA MNE entities from Y/A 2025/26 (s. 51AAB & Sch. 65 IRO).',
      },
      {
        id: 'hk-cal-prov',
        taxType: 'Provisional Profits Tax',
        obligation: 'Provisional Tax Assessment & Payment',
        frequency: 'Annual',
        formCode: 'IR1121 (Holdover)',
        agency: 'IRD',
        deadlineWindowBadge: 'Per Notice of Assessment',
        extensionInfo: 'Holdover (IR1121): later of 28d pre-due or 14d post-issue',
        filingDeadline: 'No separate return (assessed together with prior year assessment). Holdover application (IR1121): later of 28 days before due date or 14 days after issue date of notice (signed draft accounts ≥8 mos for profit-drop ground).',
        paymentDeadline: 'Per Notice of Assessment (often split into 2 instalments; check notice for exact dates)',
        requiredDocuments: 'Notice of Assessment, Payment Voucher / e-payment reference (Form IR1121 + signed draft accounts if applying for holdover)',
        category: 'Payment',
        verification: 'Partially Verified',
        sourceName: 'IRD — Objection & Holdover Guide (ind_obje.pdf)',
        sourceUrl: 'https://www.ird.gov.hk/eng/pdf/ind_obje.pdf',
        notes: 'Caveat: 75%/25% instalment split and exact 28-day statutory limb (Cap. 112 s. 63J) should be cross-checked directly on elegislation.gov.hk / printed Notice of Assessment.',
      },
      {
        id: 'hk-cal-final',
        taxType: 'Final Profits Tax',
        obligation: 'Final Profits Tax Balance Payment / Refund',
        frequency: 'Annual',
        formCode: 'Notice of Assessment',
        agency: 'IRD',
        deadlineWindowBadge: 'Per Notice of Assessment',
        extensionInfo: 'Late: 5% surcharge + 10% after 6 mos',
        filingDeadline: 'No separate filing (issued following BIR51 assessment)',
        paymentDeadline: 'Per Notice of Assessment (offsets prior year provisional tax paid). Late payment: 5% surcharge + further 10% after 6 months on unpaid tax & 5% surcharge.',
        requiredDocuments: 'Notice of Assessment',
        category: 'Payment',
        verification: 'Verified',
        sourceName: 'IRD — Payment & Late Surcharges (cws.htm)',
        sourceUrl: 'https://www.ird.gov.hk/eng/tax/cws.htm',
      },
      {
        id: 'hk-cal-bir56a',
        taxType: 'Employer Obligations',
        obligation: 'Employer’s Return (BIR56A & IR56B)',
        frequency: 'Annual',
        formCode: 'BIR56A / IR56B',
        agency: 'IRD',
        deadlineWindowBadge: '1 mo from issue',
        extensionInfo: 'No Block Extension',
        filingDeadline: 'Within 1 month from date of issue of BIR56A (bulk issue typically early April; nil return required by ticking "NO" even if no employees). Block Extension does NOT apply (bel26e.pdf para 49).',
        paymentDeadline: 'No direct tax payment (employer reporting obligation)',
        requiredDocuments: 'BIR56A, IR56B for each reportable employee (paper or e-submission)',
        category: 'Employer',
        verification: 'Verified',
        sourceName: 'IRD — Employer’s Return Guide (ere.htm)',
        sourceUrl: 'https://www.ird.gov.hk/eng/tax/ere.htm',
      },
      {
        id: 'hk-cal-ir56efg',
        taxType: 'Employer Obligations',
        obligation: 'IR56E (Commence) / IR56F (Cease) / IR56G (Depart HK)',
        frequency: 'Event-Driven',
        formCode: 'IR56E / F / G',
        agency: 'IRD',
        deadlineWindowBadge: '3 mo / 1 mo prior',
        extensionInfo: 'No Block Extension',
        filingDeadline: 'IR56E (commencement): within 3 months of employment start. IR56F (cessation): 1 month prior to cessation. IR56G (departing HK): at least 1 month before expected departure date (2 copies paper or e-file).',
        paymentDeadline: 'IR56G triggers mandatory withholding of all sums due until IRD issues Letter of Release',
        requiredDocuments: 'IR56E / IR56F / IR56G (2 copies for paper IR56G)',
        category: 'Employer',
        verification: 'Verified',
        sourceName: 'IRD — Employer’s Obligations (ere.htm)',
        sourceUrl: 'https://www.ird.gov.hk/eng/tax/ere.htm',
      },
      {
        id: 'hk-cal-nar1',
        taxType: 'Company Registry',
        obligation: 'Annual Return (NAR1)',
        frequency: 'Annual',
        formCode: 'NAR1',
        agency: 'CR',
        deadlineWindowBadge: '≤ 42 days post-anniv.',
        extensionInfo: 'No extension — escalating late fee',
        filingDeadline: 'Private Co.: within 42 days after incorporation anniversary (Cap. 622 ss. 662 & 664). Public Co.: within 42 days after 6 mos post-ARP. Guarantee Co.: within 42 days after 9 mos post-ARP. Dormant co. exempt (s. 663).',
        paymentDeadline: 'On-time fee HK$105 (private) due upon submission. Late fees: HK$870 (>42d–3m), HK$1,740 (3–6m), HK$2,610 (6–9m), HK$3,480 (>9m). Max prosecution fine HK$50,000 + HK$1,000/day.',
        requiredDocuments: 'Signed NAR1 (private companies do NOT attach audited FS; public/guarantee companies MUST attach FS)',
        category: 'Registry',
        verification: 'Verified',
        sourceName: 'CR — Annual Return (Private Company)',
        sourceUrl: 'https://www.cr.gov.hk/en/compliance/annual-return/private-company.htm',
        notes: 'Registrar has no power to waive statutory late filing fees under Cap. 622K. Fee table: https://www.cr.gov.hk/en/services/fees.htm',
      },
      {
        id: 'hk-cal-tp',
        taxType: 'Transfer Pricing / CbCR',
        obligation: 'Master File, Local File & Country-by-Country Report',
        frequency: 'Annual',
        formCode: 'S2 / IR1475 / CbCR',
        agency: 'IRD',
        deadlineWindowBadge: '3 mo / 9 mo / 12 mo',
        extensionInfo: 'Fixed statutory window',
        filingDeadline: 'CbCR Notification (s. 58H(1), EUR 750M / HK$6.8B): within 3 months after FYE (via CbCR Portal). Master & Local File (s. 58C(2)(a)): prepare within 9 months after FYE (retain; disclose on Form S2). CbCR Return (XML): within 12 months after FYE (or assessor notice date, if earlier).',
        paymentDeadline: 'No separate tax payment',
        requiredDocuments: 'Master File, Local File (size exemption: meet 2 of 3 — rev ≤ HK$400M, assets ≤ HK$300M, avg employees threshold; other tx ≤ HK$44M), CbCR XML notification/return',
        category: 'International',
        verification: 'Verified',
        sourceName: 'IRD — Transfer Pricing & CbCR',
        sourceUrl: 'https://www.ird.gov.hk/eng/tax/bus_tp.htm',
        notes: 'Caveat: verify exact 3rd size-exemption limb (avg employees ≤ 100) and property/financial transaction sub-thresholds directly in Cap. 112 s. 58C / Sch. 17I.',
      },
      {
        id: 'hk-cal-br',
        taxType: 'Business Registration',
        obligation: 'Business Registration Certificate (BRC) Renewal',
        frequency: 'Annual',
        formCode: 'BRC Demand Note',
        agency: 'IRD (BRO)',
        deadlineWindowBadge: 'Before BRC expiry',
        extensionInfo: 'Non-receipt: notify ≤ 1 mo post-expiry',
        filingDeadline: 'Renewal demand note issued ahead of expiry (1-year or 3-year certificate). Non-receipt must be reported in writing within 1 month after expiry (Cap. 310 s. 7(2)).',
        paymentDeadline: 'On or before expiry date on demand note. 2026–27 fees (1 Apr 2026–31 Mar 2027): 1-yr HK$2,350 (HK$2,200 fee + HK$150 levy); 3-yr HK$6,170 (HK$5,720 fee + HK$450 levy). Branch: 1-yr HK$230, 3-yr HK$658. Late penalty: HK$300.',
        requiredDocuments: 'Renewal Demand Note (valid BRC must be displayed conspicuously at business address)',
        category: 'Registration',
        verification: 'Verified',
        sourceName: 'IRD — Business Registration Fee Table (2026–27)',
        sourceUrl: 'https://www.ird.gov.hk/eng/pdf/brfee_table.pdf',
      },
      {
        id: 'hk-cal-mpf',
        taxType: 'Payroll & MPF',
        obligation: 'MPF Mandatory Contributions (eMPF Platform)',
        frequency: 'Monthly',
        formCode: 'eMPF Remittance',
        agency: 'MPFA',
        deadlineWindowBadge: '10th of each month',
        extensionInfo: 'Next working day if holiday/storm',
        filingDeadline: 'On or before the 10th day of each calendar month following the wage period (monthly-paid employees) via eMPF Platform. Issue monthly pay-record to employee within 7 working days after remittance.',
        paymentDeadline: 'On or before the 10th day of each calendar month (5% ER + 5% EE, capped HK$1,500 each for relevant income > HK$30,000; EE exempt if < HK$7,100).',
        requiredDocuments: 'Remittance statement & employee pay-record (Cap. 485)',
        category: 'Employer',
        verification: 'Verified',
        sourceName: 'MPFA — Mandatory Contributions',
        sourceUrl: 'https://www.mpfa.org.hk/en/mpf-system/mandatory-contributions/employees',
      },
      {
        id: 'hk-cal-beps-notify',
        taxType: 'BEPS 2.0 / Pillar Two',
        obligation: 'Top-up Tax Notification (Part 4AA MNE Entities)',
        frequency: 'Annual',
        formCode: 'IR1485',
        agency: 'IRD',
        deadlineWindowBadge: '≤ 6 mos post-FYE',
        extensionInfo: 'Fixed statutory (Pillar Two Portal)',
        filingDeadline: 'Within 6 months after last day of reporting fiscal year via Pillar Two Portal (e-Cert w/ AEOI required). Enacted 6 Jun 2025 (Ord. 2025); effective for FYs beginning on or after 1 Jan 2025 (EUR 750M+ MNE groups).',
        paymentDeadline: 'No payment on notification',
        requiredDocuments: 'Top-up Tax Notification (IR1485) via Pillar Two Portal',
        category: 'International',
        verification: 'Verified',
        sourceName: 'IRD — BEPS 2.0 Pillar Two (HKMTT / GloBE)',
        sourceUrl: 'https://www.ird.gov.hk/eng/tax/bus_beps.htm',
      },
      {
        id: 'hk-cal-beps-return',
        taxType: 'BEPS 2.0 / Pillar Two',
        obligation: 'Top-up Tax Return (incl. GIR XML) & Payment',
        frequency: 'Annual',
        formCode: 'GloBE / HKMTT Return',
        agency: 'IRD',
        deadlineWindowBadge: '15 mos (18 mos transition)',
        extensionInfo: '1st transition year: 18 mos post-FYE',
        filingDeadline: '15 months after last day of reporting fiscal year (18 months for the first transition year) via Pillar Two Portal (Sch. 63 IRO).',
        paymentDeadline: '1 month after the later of (a) expiry of Return filing deadline, or (b) date of notice of assessment (Pillar Two Portal FAQ #49).',
        requiredDocuments: 'Top-up Tax Return, GloBE Information Return (GIR XML)',
        category: 'International',
        verification: 'Verified',
        sourceName: 'IRD — Pillar Two Portal FAQ',
        sourceUrl: 'https://www.ird.gov.hk/eng/p2portal/faq.htm',
      },
      {
        id: 'hk-cal-stamp-duty',
        taxType: 'Stamp Duty',
        obligation: 'Tenancy / Property Sale Agreement / Share Transfer',
        frequency: 'Event-Driven',
        formCode: 'e-Stamping (Cap. 117)',
        agency: 'IRD (Stamp Office)',
        deadlineWindowBadge: '30 days (Lease / Property)',
        extensionInfo: 'Share contract notes: verify Cap. 117',
        filingDeadline: 'Tenancy Agreement / Lease: within 30 days after execution (irsd119.pdf). Agreement for Sale of Property: within 30 days after relevant date (Cap. 117 First Sch. Head 1(1A)(B)). Share Transfer / Contract Notes: e-Stamping via gov.hk/estamping (verify 2-day HK / 30-day outside HK statutory wording on Cap. 117 Head 2(1)).',
        paymentDeadline: 'Due upon stamping within statutory window',
        requiredDocuments: 'Executed tenancy/lease, property sale agreement, or bought & sold contract notes + instrument of transfer',
        category: 'Transactional',
        verification: 'Partially Verified',
        sourceName: 'IRD — Stamp Duty Guides (irsd119.pdf)',
        sourceUrl: 'https://www.ird.gov.hk/eng/pdf/irsd119.pdf',
      },
    ],
    filingMatrix: [
      {
        id: 'hk-fm-bir51',
        taxReturn: 'BIR51 (Profits Tax Return)',
        taxComputation: 'Conditional',
        financialStatements: 'Conditional',
        auditReport: 'Conditional',
        supportingSchedules: 'Conditional',
        eFiling: 'Mandatory for Part 4AA MNE groups (Y/A 2025/26+); voluntary via BTP / TRP (+1 mo bonus ext.)',
        explanation: 'Small corporations below the IRD gross income threshold (verify exact Cap. 112/BIR51 notes threshold for corporations) may not need to attach audited FS with BIR51, BUT must still prepare & retain audited accounts and tax computation for IRD review upon request.',
        verification: 'Verified',
      },
      {
        id: 'hk-fm-bir56a',
        taxReturn: 'BIR56A + IR56B (Employer)',
        taxComputation: 'Not Required',
        financialStatements: 'Not Required',
        auditReport: 'Not Required',
        supportingSchedules: 'Depends on Taxpayer',
        eFiling: 'Available (eTAX / IR56B software upload)',
        explanation: 'Reports employee remuneration; no statutory audit report attached. Must file nil return (tick "NO") within 1 mo even if no employees.',
        verification: 'Verified',
      },
      {
        id: 'hk-fm-nar1',
        taxReturn: 'NAR1 (Companies Registry)',
        taxComputation: 'Not Required',
        financialStatements: 'Conditional',
        auditReport: 'Conditional',
        supportingSchedules: 'Not Required',
        eFiling: 'Available via CR e-Services Portal',
        explanation: 'Private companies in Hong Kong do NOT attach audited financial statements with NAR1. Public companies and companies limited by guarantee MUST attach FS with NAR1.',
        verification: 'Verified',
      },
    ],
    documentChecklist: [
      { id: 'hk-chk-1', label: 'Signed Profits Tax Return (BIR51)', bucket: 'Attach to Filing', required: 'Mandatory' },
      { id: 'hk-chk-2', label: 'Audited Financial Statements & Auditor’s Report', bucket: 'Attach to Filing', required: 'Conditional (verify BIR51 Notes small-corp threshold)' },
      { id: 'hk-chk-3', label: 'Tax Computation with Add-backs & Allowances', bucket: 'Attach to Filing', required: 'Conditional (Always prepare)' },
      { id: 'hk-chk-4', label: 'Supplementary Forms (e.g., S1–S18, S2 for TP)', bucket: 'Attach to Filing', required: 'Conditional' },
      { id: 'hk-chk-5', label: 'Directors’ Report & Signed Statutory Accounts', bucket: 'Prepare Before Filing', required: 'Mandatory under Cap. 622 (unless dormant)' },
      { id: 'hk-chk-6', label: 'Trial Balance & General Ledger Reconciliation', bucket: 'Prepare Before Filing', required: 'Recommended' },
      { id: 'hk-chk-7', label: 'Books, Vouchers, Bank Statements & Contracts (7 years)', bucket: 'Retain for Audit', required: 'Mandatory under IRO s. 51C (6 yrs under Cap. 622 s. 758 on deregistration)' },
      { id: 'hk-chk-8', label: 'Transfer Pricing Master/Local File (if threshold met)', bucket: 'Retain for Audit', required: 'Conditional (9 mos post-FYE; do not attach to S2)' },
    ],
    paymentAndAssessment: {
      whenPayable: 'Payable on the due date printed on the IRD Notice of Assessment — NOT on the BIR51 return filing deadline. (Pillar Two Top-up Tax: 1 mo after later of return deadline or notice.)',
      provisionalOrAdvance: 'Provisional Profits Tax is charged for the current year of assessment based on the preceding year’s assessable profits.',
      instalments: 'Often split into two instalments (exact split & dates printed on your Notice of Assessment; 75%/25% split not retrieved verbatim from PDF snippet).',
      finalTaxCalculation: 'Final tax for the year minus provisional tax previously paid for that year = balance payable or refund.',
      creditsAndHoldover: 'Apply in writing (Form IR1121) by the later of 28 days before due date or 14 days after issue of notice (attach signed draft accounts covering ≥8 months where applicable). Cross-check 28-day limb on elegislation.gov.hk s. 63J.',
      latePaymentConsequences: '5% surcharge on overdue tax; further 10% surcharge on overdue tax + 5% surcharge remaining unpaid 6 months after due date/imposition.',
      paymentMethods: 'PPS, Internet Banking, Cheque, Shroff / Post Office, Faster Payment System (FPS) where enabled.',
      verification: 'Verified',
    },
    specialRules: [
      { title: 'Territorial Source Principle', detail: 'Only profits arising in or derived from Hong Kong are generally chargeable to Profits Tax.', verification: 'Verified' },
      { title: 'Two-Tiered Profits Tax Regime', detail: '8.25% on first HK$2M assessable profits (16.5% above) for corporations; 7.5%/15% unincorporated. Only 1 connected entity may elect (incorrect claim triggers penalties).', verification: 'Verified' },
      { title: 'BEPS 2.0 Pillar Two (HKMTT / GloBE)', detail: 'Enacted 6 June 2025 (Ord. 2025), effective FY ≥ 1 Jan 2025 (HKMTT & IIR; EUR 750M+ MNE groups; UTPR deferred). Notification: 6 mos after FYE (IR1485). Return (incl. GIR): 15 mos (18 mos first transition year).', verification: 'Verified' },
      { title: 'Mandatory e-Filing (Phase 1 — Part 4AA Entities)', detail: 'From Y/A 2025/26 onwards, in-scope MNE groups (EUR 750M+) must e-file BIR51/BIR52 under s. 51AAB & Sch. 65 IRO ("once in, always in"). 6 statutory exceptions allow paper filing.', verification: 'Verified' },
      { title: '5% IP Income Concession ("Patent Box")', detail: 'Concessionary 5% rate applies to eligible IP income for Y/A beginning on or after 1 April 2023 (direct Cap. 112 statutory citation pending).', verification: 'Partially Verified' },
      { title: 'Tax Loss Carry-Forward & Anti-Avoidance', detail: 'Losses carry forward indefinitely to offset future profits of the same trade (or other trades for corporations). IRO s. 61A (GAAR) & s. 61B (restricts bringing forward losses after shareholding change for sole/dominant purpose of tax benefit).', verification: 'Verified' },
      { title: 'Audit Exemption for Dormant Companies', detail: 'Dormant companies under Cap. 622 s. 5 (SR filed within 15 days) are exempt from NAR1 (s. 663), AGM (s. 611), and statutory audit (s. 447), but MUST still renew BR and respond to IRD if BIR51 is issued.', verification: 'Verified' },
    ],
    comparison: {
      citRate: '8.25% (≤HK$2M) / 16.5%',
      filingFrequency: 'Annual (BIR51)',
      filingDeadline: 'N: 1 mo | D: 17 Aug 2026 | M: 16 Nov 2026 (Loss: 1 Feb 2027)',
      paymentDeadline: 'Per Notice of Assessment',
      auditRequired: 'Yes (Cap. 622, unless dormant)',
      fsSubmission: 'Conditional w/ BIR51 (No for private NAR1)',
      vatGst: 'None',
      wht: 'Limited (verify royalties)',
      transferPricing: '9 mos post-FYE (s. 58C)',
      cbcr: 'Notice 3 mos / Return 12 mos',
      incentives: '5% IP, Funds, Family Office, Shipping',
    },
    sources: [
      { name: 'IRD — 2025/26 Block Extension Scheme (bel26e.pdf)', tier: 'Tier 2 — Official Authority', url: 'https://www.ird.gov.hk/eng/pdf/bel26e.pdf', lastChecked: '2026-12-19' },
      { name: 'IRD — BEPS 2.0 Pillar Two (HKMTT / GloBE)', tier: 'Tier 2 — Official Authority', url: 'https://www.ird.gov.hk/eng/tax/bus_beps.htm', lastChecked: '2026-12-19' },
      { name: 'IRD — Profits Tax & Two-Tiered Rates FAQ', tier: 'Tier 2 — Official Authority', url: 'https://www.ird.gov.hk/eng/faq/2tr.htm', lastChecked: '2026-12-19' },
      { name: 'IRD — Employer’s Return Guide (ere.htm)', tier: 'Tier 2 — Official Authority', url: 'https://www.ird.gov.hk/eng/tax/ere.htm', lastChecked: '2026-12-19' },
      { name: 'IRD — Transfer Pricing & CbCR (bus_tp.htm)', tier: 'Tier 2 — Official Authority', url: 'https://www.ird.gov.hk/eng/tax/bus_tp.htm', lastChecked: '2026-12-19' },
      { name: 'IRD — Business Registration Fee Table (2026–27)', tier: 'Tier 2 — Official Authority', url: 'https://www.ird.gov.hk/eng/pdf/brfee_table.pdf', lastChecked: '2026-12-19' },
      { name: 'CR — Annual Return (Private Company)', tier: 'Tier 2 — Official Authority', url: 'https://www.cr.gov.hk/en/compliance/annual-return/private-company.htm', lastChecked: '2026-12-19' },
      { name: 'CR — Major Fees Schedule', tier: 'Tier 2 — Official Authority', url: 'https://www.cr.gov.hk/en/services/fees.htm', lastChecked: '2026-12-19' },
      { name: 'MPFA — Mandatory Contributions', tier: 'Tier 2 — Official Authority', url: 'https://www.mpfa.org.hk/en/mpf-system/mandatory-contributions/employees', lastChecked: '2026-12-19' },
    ],
    regulatoryUpdates: [
      { date: '2026-04-01', category: 'Block Extension', title: 'Y/A 2025/26 Block Extension Scheme (bel26e.pdf) published: D-code 17 Aug 2026; M-code 16 Nov 2026 (Loss: 1 Feb 2027).', status: 'Verified', sourceUrl: 'https://www.ird.gov.hk/eng/pdf/bel26e.pdf' },
      { date: '2026-04-01', category: 'BR Fees', title: '2026–27 Business Registration fees: 1-yr HK$2,350 (HK$2,200 fee + HK$150 levy); 3-yr HK$6,170 (HK$5,720 fee + HK$450 levy).', status: 'Verified', sourceUrl: 'https://www.ird.gov.hk/eng/pdf/brfee_table.pdf' },
      { date: '2025-06-06', category: 'BEPS 2.0 / Pillar Two', title: 'Minimum Tax for MNE Groups Ordinance 2025 enacted — effective FY ≥ 1 Jan 2025 (HKMTT & IIR; mandatory BIR51/52 e-filing for Part 4AA entities).', status: 'Verified', sourceUrl: 'https://www.ird.gov.hk/eng/tax/bus_beps.htm' },
      { date: '2023-04-01', category: 'IP Concession', title: '5% concessionary rate for eligible IP income (direct Cap. 112 statutory citation pending).', status: 'Partially Verified', sourceUrl: 'https://www.ird.gov.hk/eng/tax/bus_pft.htm' },
    ],
  },
  {
    id: 'ae',
    name: 'United Arab Emirates',
    flag: '🇦🇪',
    lastUpdated: '2026-12-19',
    taxAuthority: 'Federal Tax Authority (FTA)',
    authorityUrl: 'https://tax.gov.ae/en/legislation/corporate.tax.aspx',
    coverageLabel: 'Partially Verified',
    overview: {
      citRate: '0% up to AED 375,000; 9% above AED 375,000 (standard — verify QFZP & exceptions)',
      taxYear: 'Financial year used for preparing financial statements',
      accountingPeriod: 'Follows statutory financial year',
      residencyRule: 'Incorporated/managed in UAE or foreign entity effectively managed & controlled in UAE',
      registrationRule: 'Mandatory registration via EmaraTax',
      returnTypes: 'Corporate Tax Return (or simplified return for Small Business Relief)',
      vatGst: 'Separate VAT regime (out of Phase 1 scope)',
      withholdingTax: 'Verify current rate / applicability',
      transferPricing: 'TP disclosure & documentation rules apply (pending detailed research)',
      payrollEmployerTax: 'Not researched in Phase 1',
      otherMaterial: '7-year record retention required',
    },
    summary: {
      headlineRate: '0% / 9%',
      annualObligationsCount: '2 Verified Core',
      nextFilingSummary: '9 months after Tax Period end',
      nextPaymentSummary: '9 months after Tax Period end',
      keyAlert: 'Cross-check FTA Bulletin V5 against Articles 53 & 56 of Federal Decree-Law No. 47 of 2022.',
    },
    calendar: [
      {
        id: 'ae-cal-ct',
        taxType: 'Corporate Tax',
        obligation: 'Corporate Tax Return Filing & Payment',
        frequency: 'Annual',
        formCode: 'CT Return',
        agency: 'FTA',
        deadlineWindowBadge: '≤ 9 mos post-period',
        extensionInfo: 'EmaraTax self-assessment',
        filingDeadline: 'No later than 9 months from the end of the relevant Tax Period (via EmaraTax)',
        paymentDeadline: 'Same 9-month statutory window (verify Art. 48)',
        requiredDocuments: 'Tax Return, Financial Statements (audited if required), Tax Computation',
        category: 'Corporate Tax',
        verification: 'Verified',
        sourceName: 'FTA Basic Tax Information Bulletin V5',
        sourceUrl: 'https://tax.gov.ae/datafolder/Files/Pdf/2026/CT_TaxB_ulletin_EN_V5.pdf',
      },
      {
        id: 'ae-cal-rec',
        taxType: 'Record Keeping',
        obligation: 'Maintain Tax & Accounting Records',
        frequency: 'Annual',
        formCode: 'Internal Records',
        agency: 'FTA',
        deadlineWindowBadge: 'Ongoing (7 yrs)',
        extensionInfo: 'Statutory retention',
        filingDeadline: 'Ongoing retention',
        paymentDeadline: 'N/A',
        requiredDocuments: 'Financial Statements, ledgers, invoices, bank statements (7 years)',
        category: 'Compliance',
        verification: 'Verified',
        sourceName: 'FTA Basic Tax Information Bulletin V5',
        sourceUrl: 'https://tax.gov.ae/datafolder/Files/Pdf/2026/CT_TaxB_ulletin_EN_V5.pdf',
      },
    ],
    filingMatrix: [
      {
        id: 'ae-fm-ct',
        taxReturn: 'Corporate Tax Return (EmaraTax)',
        taxComputation: 'Mandatory',
        financialStatements: 'Conditional',
        auditReport: 'Conditional',
        supportingSchedules: 'Depends on Taxpayer',
        eFiling: 'Mandatory via EmaraTax',
        explanation: 'Audited FS requirements apply to specific categories (e.g., QFZP / revenue above threshold — verify Ministerial Decision).',
        verification: 'Partially Verified',
      },
    ],
    documentChecklist: [
      { id: 'ae-chk-1', label: 'EmaraTax Corporate Tax Return', bucket: 'Attach to Filing', required: 'Mandatory' },
      { id: 'ae-chk-2', label: 'Financial Statements (audited where required)', bucket: 'Prepare Before Filing', required: 'Conditional' },
      { id: 'ae-chk-3', label: 'Supporting Records (7 years)', bucket: 'Retain for Audit', required: 'Mandatory' },
    ],
    paymentAndAssessment: {
      whenPayable: 'Within 9 months after the end of the relevant Tax Period.',
      provisionalOrAdvance: 'Not applicable under standard UAE CT (verify future amendments).',
      instalments: 'Not Researched',
      finalTaxCalculation: 'Self-assessment via EmaraTax.',
      creditsAndHoldover: 'Not Researched',
      latePaymentConsequences: 'Administrative penalties apply under Cabinet Decisions (pending detailed table).',
      paymentMethods: 'EmaraTax electronic payment channels.',
      verification: 'Partially Verified',
    },
    specialRules: [
      { title: 'Small Business Relief', detail: 'Revenue ≤ AED 3M for relevant & previous periods ending on or before 31 Dec 2026 (election required in Tax Return).', verification: 'Partially Verified' },
    ],
    comparison: {
      citRate: '0% (≤AED 375k) / 9%',
      filingFrequency: 'Annual',
      filingDeadline: '9 mo after period end',
      paymentDeadline: '9 mo after period end',
      auditRequired: 'Conditional',
      fsSubmission: 'Conditional',
      vatGst: 'Out of Phase 1 scope',
      wht: 'Pending',
      transferPricing: 'Pending',
      cbcr: 'Pending',
      incentives: 'Small Business Relief / QFZP',
    },
    sources: [
      { name: 'Federal Decree-Law No. 47 of 2022', tier: 'Tier 1 — Legislation', url: 'https://tax.gov.ae/Datafolder/Files/Legislation/Federal%20Decree-Law%20No.%2047%20of%202022%20on%20the%20Taxation%20of%20Corporations%20and%20Businesses%20-%20EN%20-%20FINAL.pdf', lastChecked: '2026-12-19' },
      { name: 'FTA Basic Tax Information Bulletin V5', tier: 'Tier 2 — Official Authority', url: 'https://tax.gov.ae/datafolder/Files/Pdf/2026/CT_TaxB_ulletin_EN_V5.pdf', lastChecked: '2026-12-19' },
    ],
    regulatoryUpdates: [
      { date: '2026-12-19', category: 'Legislation', title: 'FTA Decisions updated in 2026 portal — monitor post-2026 Small Business Relief', status: 'Pending Verification', sourceUrl: 'https://tax.gov.ae/en/legislation/corporate.tax.aspx' },
    ],
  },
  {
    id: 'au',
    name: 'Australia',
    flag: '🇦🇺',
    lastUpdated: '2026-12-19',
    taxAuthority: 'Australian Taxation Office (ATO)',
    authorityUrl: 'https://www.ato.gov.au/',
    coverageLabel: 'Partially Verified',
    overview: {
      citRate: 'Not yet verified in ATLAS (standard vs base rate entity threshold pending)',
      taxYear: '1 July to 30 June (unless approved Substituted Accounting Period)',
      accountingPeriod: 'Standard June balancer or approved SAP',
      residencyRule: 'Incorporated in Australia or carrying on business + central management & control (ITAA 1936)',
      registrationRule: 'TFN / ABN registration',
      returnTypes: 'Company Tax Return',
      vatGst: 'Out of Phase 1 scope',
      withholdingTax: 'Not Researched',
      transferPricing: 'Not Researched',
      payrollEmployerTax: 'Not Researched',
      otherMaterial: 'Approved SAP has separate lodgment and payment dates',
    },
    summary: {
      headlineRate: 'Pending Verification',
      annualObligationsCount: '1 Verified Core',
      nextFilingSummary: 'SAP: 15th day of 7th month',
      nextPaymentSummary: 'SAP: 1st day of 6th month',
      keyAlert: 'For approved SAP entities, payment date (1st of 6th month) precedes lodgment date (15th of 7th month).',
    },
    calendar: [
      {
        id: 'au-cal-sap',
        taxType: 'Company Tax (SAP)',
        obligation: 'Company Tax Return — Approved Substituted Accounting Period',
        frequency: 'Annual',
        formCode: 'Company Tax Return',
        agency: 'ATO',
        deadlineWindowBadge: '15th day of 7th mo',
        extensionInfo: 'Payment precedes filing (1st of 6th mo)',
        filingDeadline: '15th day of the 7th month after the end of the income year',
        paymentDeadline: '1st day of the 6th month after the end of the income year',
        requiredDocuments: 'Company Tax Return & applicable schedules',
        category: 'Corporate Tax',
        verification: 'Verified',
        sourceName: 'ATO — Companies & Super Funds Due Dates',
        sourceUrl: 'https://www.ato.gov.au/tax-and-super-professionals/for-tax-professionals/prepare-and-lodge/registered-agent-lodgment-program/due-dates-for-tax-returns-by-client-type/companies-and-super-funds',
      },
    ],
    filingMatrix: [
      {
        id: 'au-fm-ctr',
        taxReturn: 'Company Tax Return',
        taxComputation: 'Depends on Taxpayer',
        financialStatements: 'Depends on Taxpayer',
        auditReport: 'Depends on Taxpayer',
        supportingSchedules: 'Depends on Taxpayer',
        eFiling: 'Available via ATO / Registered Tax Agent',
        explanation: 'Detailed schedules depend on entity size and status — pending full research.',
        verification: 'Pending Verification',
      },
    ],
    documentChecklist: [
      { id: 'au-chk-1', label: 'Company Tax Return', bucket: 'Attach to Filing', required: 'Mandatory' },
    ],
    paymentAndAssessment: {
      whenPayable: 'For approved SAP: 1st day of 6th month after income year end. Standard June balancer dates vary by client size/tax agent.',
      provisionalOrAdvance: 'PAYG instalments apply (pending detailed research).',
      instalments: 'Not Researched',
      finalTaxCalculation: 'Full self-assessment.',
      creditsAndHoldover: 'Not Researched',
      latePaymentConsequences: 'Not Researched',
      paymentMethods: 'ATO electronic payment options.',
      verification: 'Partially Verified',
    },
    specialRules: [
      { title: 'Substituted Accounting Period (SAP)', detail: 'Payment deadline precedes lodgment deadline for full self-assessment SAP companies.', verification: 'Verified' },
    ],
    comparison: {
      citRate: 'Pending',
      filingFrequency: 'Annual',
      filingDeadline: 'SAP: 15th of 7th mo',
      paymentDeadline: 'SAP: 1st of 6th mo',
      auditRequired: 'Pending',
      fsSubmission: 'Pending',
      vatGst: 'Out of Phase 1 scope',
      wht: 'Pending',
      transferPricing: 'Pending',
      cbcr: 'Pending',
      incentives: 'Pending',
    },
    sources: [
      { name: 'Income Tax Assessment Act 1997', tier: 'Tier 1 — Legislation', url: 'https://www.legislation.gov.au/Series/C2004A05138', lastChecked: '2026-12-19' },
      { name: 'ATO — Companies & Super Funds Due Dates', tier: 'Tier 2 — Official Authority', url: 'https://www.ato.gov.au/tax-and-super-professionals/for-tax-professionals/prepare-and-lodge/registered-agent-lodgment-program/due-dates-for-tax-returns-by-client-type/companies-and-super-funds', lastChecked: '2026-12-19' },
    ],
    regulatoryUpdates: [],
  },
  {
    id: 'gb',
    name: 'United Kingdom',
    flag: '🇬🇧',
    lastUpdated: '2026-12-19',
    taxAuthority: 'HM Revenue & Customs (HMRC)',
    authorityUrl: 'https://www.gov.uk/guidance/the-company-tax-return-guide',
    coverageLabel: 'Partially Verified',
    overview: {
      citRate: 'Not yet verified in ATLAS (main/small profits rate pending)',
      taxYear: 'Financial Year runs 1 April to 31 March',
      accountingPeriod: 'Cannot exceed 12 months for Corporation Tax (split rule applies — pending citation)',
      residencyRule: 'Not Researched',
      registrationRule: 'HMRC Corporation Tax registration',
      returnTypes: 'CT600 Company Tax Return',
      vatGst: 'Out of Phase 1 scope',
      withholdingTax: 'Not Researched',
      transferPricing: 'Not Researched',
      payrollEmployerTax: 'Not Researched',
      otherMaterial: 'Companies House CS01 & statutory accounts filing separate from HMRC',
    },
    summary: {
      headlineRate: 'Pending Verification',
      annualObligationsCount: '1 Verified Core',
      nextFilingSummary: 'CT600 (pending statutory citation)',
      nextPaymentSummary: 'Separate from CT600 filing',
      keyAlert: 'Terminal Loss Relief claims must be made within 2 years of period end.',
    },
    calendar: [
      {
        id: 'gb-cal-loss',
        taxType: 'Corporation Tax',
        obligation: 'Terminal Loss Relief Claim',
        frequency: 'Event-Driven',
        formCode: 'CT600 / Claim',
        agency: 'HMRC',
        deadlineWindowBadge: '≤ 2 yrs post-period',
        extensionInfo: 'Statutory claim limit',
        filingDeadline: 'Within 2 years of the end of the accounting period when the loss was made / trading stopped',
        paymentDeadline: 'N/A (relief claim)',
        requiredDocuments: 'CT600 / written claim & supporting loss computation',
        category: 'Relief',
        verification: 'Verified',
        sourceName: 'HMRC — Terminal, Capital and Property Income Losses',
        sourceUrl: 'https://www.gov.uk/guidance/corporation-tax-terminal-capital-and-property-income-losses',
      },
    ],
    filingMatrix: [
      {
        id: 'gb-fm-ct600',
        taxReturn: 'CT600 (Company Tax Return)',
        taxComputation: 'Mandatory',
        financialStatements: 'Mandatory',
        auditReport: 'Depends on Taxpayer',
        supportingSchedules: 'Conditional',
        eFiling: 'Mandatory online iXBRL (verify exceptions)',
        explanation: 'Detailed UK CT600 rules and iXBRL tagging requirements pending complete verification.',
        verification: 'Pending Verification',
      },
    ],
    documentChecklist: [
      { id: 'gb-chk-1', label: 'CT600 Company Tax Return', bucket: 'Attach to Filing', required: 'Mandatory' },
      { id: 'gb-chk-2', label: 'iXBRL Accounts & Tax Computation', bucket: 'Attach to Filing', required: 'Mandatory (verify exemptions)' },
    ],
    paymentAndAssessment: {
      whenPayable: 'Pending full verification (typically separate from CT600 filing date).',
      provisionalOrAdvance: 'Quarterly instalment payments (QIPs) apply for large companies (pending citation).',
      instalments: 'Pending Verification',
      finalTaxCalculation: 'Self-assessment via CT600.',
      creditsAndHoldover: 'Not Researched',
      latePaymentConsequences: 'Interest and penalties apply (pending citation).',
      paymentMethods: 'HMRC electronic payment options.',
      verification: 'Pending Verification',
    },
    specialRules: [
      { title: 'Terminal Loss Relief (2-Year Claim Limit)', detail: 'Claim within 2 years of the end of the accounting period when trading stopped / loss made.', verification: 'Verified' },
    ],
    comparison: {
      citRate: 'Pending',
      filingFrequency: 'Annual (CT600)',
      filingDeadline: 'Pending',
      paymentDeadline: 'Pending',
      auditRequired: 'Conditional',
      fsSubmission: 'iXBRL with CT600',
      vatGst: 'Out of Phase 1 scope',
      wht: 'Pending',
      transferPricing: 'Pending',
      cbcr: 'Pending',
      incentives: 'Pending',
    },
    sources: [
      { name: 'Corporation Tax Act 2009', tier: 'Tier 1 — Legislation', url: 'https://www.legislation.gov.uk/ukpga/2009/4/part/3/chapter/15', lastChecked: '2026-12-19' },
      { name: 'HMRC — Completing your Company Tax Return (CT600)', tier: 'Tier 2 — Official Authority', url: 'https://www.gov.uk/guidance/the-company-tax-return-guide', lastChecked: '2026-12-19' },
    ],
    regulatoryUpdates: [],
  },
];

export interface HkFyeSimulation {
  fyeLabel: string;
  code: string;
  illustrativeWindow: string;
  note: string;
}

export const HK_FYE_SIMULATIONS: HkFyeSimulation[] = [
  {
    fyeLabel: '1 Apr – 30 Nov',
    code: 'N Code',
    illustrativeWindow: 'No Block Extension — 1 month from BIR51 issue date (bulk issue early Apr)',
    note: 'Source: 2025/26 bel26e.pdf para 7, 18. Optional +1 month voluntary e-filing bonus applies (apply ≥7 working days prior; N, D & non-loss M codes).',
  },
  {
    fyeLabel: '1 Dec – 31 Dec',
    code: 'D Code',
    illustrativeWindow: '17 August 2026 (2024/25: 15 Aug 2025)',
    note: 'Source: 2025/26 bel26e.pdf para 7, 18 (w/ tax rep). Optional +1 month voluntary e-filing bonus applies (apply ≥7 working days prior; N, D & non-loss M codes).',
  },
  {
    fyeLabel: '1 Jan – 31 Mar',
    code: 'M Code',
    illustrativeWindow: '16 November 2026 (2024/25: 17 Nov 2025) — Loss cases: 1 February 2027 (2024/25: 2 Feb 2026)',
    note: 'Source: 2025/26 bel26e.pdf para 7, 18–20 (w/ tax rep). Optional +1 month voluntary e-filing bonus for non-loss M-code cases only (excludes M-code loss cases; void ab initio if paper return filed or profit declared under loss code).',
  },
];
