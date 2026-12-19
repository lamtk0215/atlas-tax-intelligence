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
      citRate: 'Two-tiered / standard corporate Profits Tax (confirm current year rate & HK$2M threshold on IRD before filing)',
      taxYear: 'Year of Assessment: 1 April to 31 March',
      accountingPeriod: 'Basis period follows company accounting period ending within the year of assessment',
      residencyRule: 'Territorial source principle — profits arising in or derived from Hong Kong (not pure global residency)',
      registrationRule: 'Business Registration Certificate (BRC) required under Business Registration Ordinance (Cap. 310)',
      returnTypes: 'Profits Tax Return (BIR51 for corporations)',
      vatGst: 'No general VAT / GST / Sales Tax in Hong Kong',
      withholdingTax: 'Verify royalty / non-resident withholding provisions under IRO Cap. 112',
      transferPricing: 'Master File / Local File & CbCR thresholds apply under IRO — verify current revenue/asset thresholds',
      payrollEmployerTax: 'Employer’s Return (BIR56A + IR56B/E/F/G) — included here as corporate compliance context',
      otherMaterial: 'Companies Registry Annual Return (NAR1) & Stamp Duty on share/property transfers (separate from Profits Tax)',
    },
    summary: {
      headlineRate: 'Two-Tiered (Verify Cap. 112)',
      annualObligationsCount: '6+ Core Rows',
      nextFilingSummary: 'BIR51: 1 mo from issue (or Block Ext.)',
      nextPaymentSummary: 'Per Notice of Assessment (Separate)',
      keyAlert: 'Filing date ≠ Payment date. Audited FS attachment depends on gross income / statutory exemption rules.',
    },
    calendar: [
      {
        id: 'hk-cal-bir51',
        taxType: 'Profits Tax',
        obligation: 'Profits Tax Return (BIR51) — Annual',
        frequency: 'Annual',
        filingDeadline: 'Normally 1 month from issue date (Apr/May). Extended dates under IRD Block Extension Scheme depend on FYE code (D/M/N).',
        paymentDeadline: 'Not due on filing date — payable per Notice of Assessment',
        requiredDocuments: 'BIR51, Audited Financial Statements (conditional), Tax Computation & Supporting Schedules',
        category: 'Corporate Tax',
        verification: 'Partially Verified',
        sourceName: 'IRD — Profits Tax & Block Extension',
        sourceUrl: 'https://www.ird.gov.hk/eng/tax/bus_pft.htm',
        notes: 'Use the FYE Simulator below to see illustrative dates by year-end code.',
      },
      {
        id: 'hk-cal-prov',
        taxType: 'Provisional Profits Tax',
        obligation: 'Provisional Tax Assessment & Payment',
        frequency: 'Annual',
        filingDeadline: 'No separate return (assessed with prior year assessment)',
        paymentDeadline: 'Per Notice of Assessment (typically 2 instalments — verify exact dates on notice)',
        requiredDocuments: 'Notice of Assessment, Payment Voucher / e-payment reference (Holdover form IR1121 if applying)',
        category: 'Payment',
        verification: 'Pending Verification',
        sourceName: 'IRD — Provisional Profits Tax',
        sourceUrl: 'https://www.ird.gov.hk/eng/tax/bus_pft.htm',
      },
      {
        id: 'hk-cal-final',
        taxType: 'Final Profits Tax',
        obligation: 'Final Profits Tax Balance Payment / Refund',
        frequency: 'Annual',
        filingDeadline: 'No separate filing',
        paymentDeadline: 'Per Notice of Assessment (offsets prior year provisional tax paid)',
        requiredDocuments: 'Notice of Assessment',
        category: 'Payment',
        verification: 'Pending Verification',
        sourceName: 'IRD — Payment & Refund',
        sourceUrl: 'https://www.ird.gov.hk/eng/tax/bus_pft.htm',
      },
      {
        id: 'hk-cal-bir56a',
        taxType: 'Employer Obligations',
        obligation: 'Employer’s Return (BIR56A & IR56B)',
        frequency: 'Annual',
        filingDeadline: 'Normally 1 month from issue date (typically issued early April)',
        paymentDeadline: 'N/A (reporting obligation for employer)',
        requiredDocuments: 'BIR56A, IR56B for each reportable employee (paper or e-submission)',
        category: 'Employer',
        verification: 'Partially Verified',
        sourceName: 'IRD — Employer’s Return',
        sourceUrl: 'https://www.ird.gov.hk/eng/tax/bus_pft.htm',
      },
      {
        id: 'hk-cal-ir56efg',
        taxType: 'Employer Obligations',
        obligation: 'IR56E (Commence) / IR56F (Cease) / IR56G (Depart HK)',
        frequency: 'Event-Driven',
        filingDeadline: 'Event-triggered (verify statutory months/days on IRD before filing)',
        paymentDeadline: 'N/A (IR56G may trigger employer withholding pending clearance)',
        requiredDocuments: 'IR56E / IR56F / IR56G',
        category: 'Employer',
        verification: 'Pending Verification',
        sourceName: 'IRD — Tax Representative / Forms',
        sourceUrl: 'https://www.ird.gov.hk/eng/tax/bus_pft.htm',
      },
      {
        id: 'hk-cal-nar1',
        taxType: 'Company Registry',
        obligation: 'Annual Return (NAR1)',
        frequency: 'Annual',
        filingDeadline: 'Within 42 days after incorporation anniversary',
        paymentDeadline: 'Filing fee due upon submission (late filing increases fee)',
        requiredDocuments: 'Signed NAR1 (audited FS generally NOT attached for private companies)',
        category: 'Registry',
        verification: 'Partially Verified',
        sourceName: 'Companies Registry (CR)',
        sourceUrl: 'https://www.cr.gov.hk/',
      },
      {
        id: 'hk-cal-tp',
        taxType: 'Transfer Pricing / CbCR',
        obligation: 'Master File, Local File & Country-by-Country Report',
        frequency: 'Annual',
        filingDeadline: 'Prepare within statutory period after accounting period end (verify exact months)',
        paymentDeadline: 'N/A',
        requiredDocuments: 'Master File, Local File, CbCR XML notification/report (if above threshold)',
        category: 'International',
        verification: 'Pending Verification',
        sourceName: 'IRD — Double Taxation & TP',
        sourceUrl: 'https://www.ird.gov.hk/eng/tax/bus_pft.htm',
      },
      {
        id: 'hk-cal-br',
        taxType: 'Business Registration',
        obligation: 'Business Registration Certificate (BRC) Renewal',
        frequency: 'Annual',
        filingDeadline: 'Renewal notice issued ahead of expiry',
        paymentDeadline: 'Before expiry date on renewal notice (1-year or 3-year option)',
        requiredDocuments: 'Renewal Demand Note',
        category: 'Registration',
        verification: 'Pending Verification',
        sourceName: 'IRD — Business Registration',
        sourceUrl: 'https://www.ird.gov.hk/eng/tax/bus_pft.htm',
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
        eFiling: 'Available via BTP / TRP (check mandatory thresholds & iXBRL requirements)',
        explanation: 'Small corporations below IRD gross income threshold may not need to attach audited FS with BIR51, BUT must still prepare & retain audited accounts and tax computation for IRD review upon request.',
        verification: 'Partially Verified',
      },
      {
        id: 'hk-fm-bir56a',
        taxReturn: 'BIR56A + IR56B (Employer)',
        taxComputation: 'Not Required',
        financialStatements: 'Not Required',
        auditReport: 'Not Required',
        supportingSchedules: 'Depends on Taxpayer',
        eFiling: 'Available (eTAX / IR56B software upload)',
        explanation: 'Reports employee remuneration; no statutory audit report attached.',
        verification: 'Partially Verified',
      },
      {
        id: 'hk-fm-nar1',
        taxReturn: 'NAR1 (Companies Registry)',
        taxComputation: 'Not Required',
        financialStatements: 'Not Required',
        auditReport: 'Not Required',
        supportingSchedules: 'Not Required',
        eFiling: 'Available via CR e-Services Portal',
        explanation: 'Private companies in Hong Kong generally do NOT file audited financial statements with NAR1 at the Companies Registry.',
        verification: 'Partially Verified',
      },
    ],
    documentChecklist: [
      { id: 'hk-chk-1', label: 'Signed Profits Tax Return (BIR51)', bucket: 'Attach to Filing', required: 'Mandatory' },
      { id: 'hk-chk-2', label: 'Audited Financial Statements & Auditor’s Report', bucket: 'Attach to Filing', required: 'Conditional (Required if above IRD small-corp threshold)' },
      { id: 'hk-chk-3', label: 'Tax Computation with Add-backs & Allowances', bucket: 'Attach to Filing', required: 'Conditional (Always prepare)' },
      { id: 'hk-chk-4', label: 'Supplementary Forms (e.g., S1–S18 if applicable)', bucket: 'Attach to Filing', required: 'Conditional' },
      { id: 'hk-chk-5', label: 'Directors’ Report & Signed Statutory Accounts', bucket: 'Prepare Before Filing', required: 'Mandatory under Cap. 622 (unless dormant)' },
      { id: 'hk-chk-6', label: 'Trial Balance & General Ledger Reconciliation', bucket: 'Prepare Before Filing', required: 'Recommended' },
      { id: 'hk-chk-7', label: 'Books, Vouchers, Bank Statements & Contracts (7 years)', bucket: 'Retain for Audit', required: 'Mandatory under IRO s. 51C (verify period)' },
      { id: 'hk-chk-8', label: 'Transfer Pricing Master/Local File (if threshold met)', bucket: 'Retain for Audit', required: 'Conditional' },
    ],
    paymentAndAssessment: {
      whenPayable: 'Payable on the due date printed on the IRD Notice of Assessment — NOT on the BIR51 return filing deadline.',
      provisionalOrAdvance: 'Provisional Profits Tax is charged for the current year of assessment based on the preceding year’s assessable profits.',
      instalments: 'Commonly split into two instalments (verify exact split & dates printed on your Notice of Assessment).',
      finalTaxCalculation: 'Final tax for the year minus provisional tax previously paid for that year = balance payable or refund.',
      creditsAndHoldover: 'Taxpayers may apply to hold over provisional tax (e.g., estimated profits decrease >10%) within statutory deadline.',
      latePaymentConsequences: 'Late payment surcharges (verify statutory 5% / further 10% surcharge rules & timing on IRD).',
      paymentMethods: 'PPS, Internet Banking, Cheque, Shroff / Post Office, Faster Payment System (FPS) where enabled.',
      verification: 'Partially Verified',
    },
    specialRules: [
      { title: 'Territorial Source Principle', detail: 'Only profits arising in or derived from Hong Kong are generally chargeable to Profits Tax.', verification: 'Verified' },
      { title: 'Two-Tiered Profits Tax Regime', detail: 'Lower rate applies to the first HK$2M of assessable profits for eligible corporations (connected entity limitation applies — verify current statutory rate).', verification: 'Partially Verified' },
      { title: '5% IP Income Concession', detail: 'Concessionary 5% rate applies to eligible IP income from years of assessment beginning on or after 1 April 2023 (staged pending Cap. 112 direct statutory citation).', verification: 'Partially Verified' },
      { title: 'Tax Loss Carry-Forward', detail: 'Check current IRO rules on indefinite carry-forward and loss restriction / anti-avoidance provisions.', verification: 'Pending Verification' },
      { title: 'Audit Exemption for Dormant Companies', detail: 'Dormant companies under Companies Ordinance (Cap. 622) may be exempt from statutory audit (must still respond to IRD if BIR51 is issued).', verification: 'Partially Verified' },
    ],
    comparison: {
      citRate: 'Two-tiered / Standard (verify Cap. 112)',
      filingFrequency: 'Annual (BIR51)',
      filingDeadline: '1 mo from issue / Block Ext.',
      paymentDeadline: 'Per Notice of Assessment',
      auditRequired: 'Yes (Cap. 622, unless dormant)',
      fsSubmission: 'Conditional with BIR51 (No for CR NAR1)',
      vatGst: 'None',
      wht: 'Limited (verify royalties)',
      transferPricing: 'Threshold-based',
      cbcr: 'Threshold-based',
      incentives: '5% IP, Funds, Family Office, Shipping',
    },
    sources: [
      { name: 'IRD — Profits Tax Official Guide', tier: 'Tier 2 — Official Authority', url: 'https://www.ird.gov.hk/eng/tax/bus_pft.htm', lastChecked: '2026-12-19' },
      { name: 'IRD — Territorial Source Principle', tier: 'Tier 2 — Official Authority', url: 'https://www.ird.gov.hk/eng/paf/bus_pft_tsp.htm', lastChecked: '2026-12-19' },
      { name: 'Companies Registry (CR)', tier: 'Tier 2 — Official Authority', url: 'https://www.cr.gov.hk/', lastChecked: '2026-12-19' },
    ],
    regulatoryUpdates: [
      { date: '2026-12-19', category: 'IP Concession', title: '5% concessionary rate for eligible IP income (staged pending Cap. 112 statutory link)', status: 'Partially Verified', sourceUrl: 'https://www.ird.gov.hk/eng/tax/bus_pft.htm' },
      { date: '2026-12-19', category: 'E-Filing', title: 'BTP / TRP new tax portals — verify mandatory e-filing rollout scope', status: 'Pending Verification', sourceUrl: 'https://www.ird.gov.hk/eng/tax/bus_pft.htm' },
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
  { fyeLabel: '1 Apr – 30 Nov', code: 'N Code', illustrativeWindow: 'Verify exact IRD annual Block Extension date (typically ~mid-May / no extended N code beyond standard)', note: 'Illustrative only — confirm exact year’s IRD Block Extension circular.' },
  { fyeLabel: '1 Dec – 31 Dec', code: 'D Code', illustrativeWindow: 'Illustrative: Extended to mid-August of following year under typical IRD Block Extension Scheme', note: 'Confirm annual IRD circular & electronic filing bonus extension if applicable.' },
  { fyeLabel: '1 Jan – 31 Mar', code: 'M Code', illustrativeWindow: 'Illustrative: Extended to mid-November of following year under typical IRD Block Extension Scheme', note: 'Confirm annual IRD circular & loss-case exception.' },
];
