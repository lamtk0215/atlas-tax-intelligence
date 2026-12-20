import {
  classifyHkClient,
  HK_TAX_YEAR_META,
  type Agent0Session,
  type HkTaxClassification,
} from './agent0Engine';

export type RoadmapCategory = 'IRD' | 'CR' | 'MPFA' | 'Corporate' | 'Internal';
export type RoadmapConfidence = 'confirmed' | 'estimated' | 'pending_input';

export type ComplianceGroup =
  | 'Statutory Reporting'
  | 'Company Registry'
  | 'Tax'
  | 'Employment & MPF'
  | 'Internal Close';

export interface AuditAfterTaxAlert {
  hasConflict: boolean;
  auditDueDate: string;
  taxReturnDueDate: string;
  daysGap: number;
  title: string;
  message: string;
  recommendations: string[];
}

export interface ReadinessItem {
  id: string;
  label: string;
  required: boolean;
  completed: boolean;
  detail: string;
}

export interface RoadmapMilestone {
  id: string;
  /** Exact ISO date (YYYY-MM-DD) when calculable from user input / official table, else null */
  dateIso: string | null;
  /** Display label for date or window (e.g. "2026-07-27" or "Est. Dec 2026 (18m post-incorp)") */
  dateLabel: string;
  /** Calendar year used for Year selector grouping */
  year: number;
  /** Calendar month 1–12 used for Month sorting/display */
  month: number;
  monthLabel: string;
  category: RoadmapCategory;
  complianceGroup: ComplianceGroup;
  title: string;
  actionRequired: string;
  filingOrForm: string;
  statutoryBasis: string;
  sourceName: string;
  sourceUrl: string;
  confidence: RoadmapConfidence;
  documentsRequired?: string[];
  penaltyNote?: string;
  notes?: string;
}

export interface ComplianceRoadmapResult {
  hasClientDate: boolean;
  dateMode: 'incorporation' | 'fye' | 'cessation' | 'none';
  anchorDateIso: string | null;
  derivedFromPreset: boolean;
  classification: HkTaxClassification | null;
  milestones: RoadmapMilestone[];
  years: number[];
  auditAfterTaxAlert: AuditAfterTaxAlert | null;
  readinessChecklist: ReadinessItem[];
}

const MONTH_NAMES = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

const IRD_BEL26_URL = 'https://www.ird.gov.hk/eng/pdf/bel26e.pdf';
const IRD_BRFEE_URL = 'https://www.ird.gov.hk/eng/pdf/brfee_table.pdf';
const IRD_EMPLOYER_URL = 'https://www.ird.gov.hk/eng/tax/ere.htm';
const IRD_TP_URL = 'https://www.ird.gov.hk/eng/tax/bus_tp.htm';
const IRD_BEPS_URL = 'https://www.ird.gov.hk/eng/tax/bus_beps.htm';
const CR_PRIVATE_URL = 'https://www.cr.gov.hk/en/compliance/annual-return/private-company.htm';
const MPFA_EMPLOYEES_URL = 'https://www.mpfa.org.hk/en/mpf-system/mandatory-contributions/employees';

function parseIsoDate(iso?: string): Date | null {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  if (
    dt.getUTCFullYear() !== y ||
    dt.getUTCMonth() !== m - 1 ||
    dt.getUTCDate() !== d
  ) {
    return null;
  }
  return dt;
}

function toIso(d: Date): string {
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function addDays(d: Date, days: number): Date {
  const next = new Date(d.getTime());
  next.setUTCDate(next.getUTCDate() + days);
  return next;
}

function addMonths(d: Date, months: number): Date {
  const next = new Date(d.getTime());
  const targetMonth = next.getUTCMonth() + months;
  const day = next.getUTCDate();
  next.setUTCDate(1);
  next.setUTCMonth(targetMonth);
  const maxDay = new Date(
    Date.UTC(next.getUTCFullYear(), next.getUTCMonth() + 1, 0),
  ).getUTCDate();
  next.setUTCDate(Math.min(day, maxDay));
  return next;
}

function addYears(d: Date, years: number): Date {
  return addMonths(d, years * 12);
}

function parseReadableDateToIso(label?: string): string | null {
  if (!label) return null;
  // Matches e.g. "16 Nov 2026" or "1 Feb 2027"
  const m = label.match(/(\d{1,2})\s+([A-Za-z]{3})\s+(\d{4})/);
  if (!m) return null;
  const day = Number(m[1]);
  const monIdx = MONTH_NAMES.findIndex(
    (name) => name.toLowerCase() === m[2].toLowerCase(),
  );
  const year = Number(m[3]);
  if (monIdx < 0 || Number.isNaN(day) || Number.isNaN(year)) return null;
  return `${year}-${String(monIdx + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

function categoryToGroup(category: RoadmapCategory): ComplianceGroup {
  if (category === 'CR') return 'Company Registry';
  if (category === 'IRD') return 'Tax';
  if (category === 'MPFA') return 'Employment & MPF';
  if (category === 'Corporate') return 'Statutory Reporting';
  return 'Internal Close';
}

function makeMilestone(
  partial: Omit<RoadmapMilestone, 'monthLabel' | 'complianceGroup'> & {
    complianceGroup?: ComplianceGroup;
  },
): RoadmapMilestone {
  return {
    ...partial,
    complianceGroup: partial.complianceGroup ?? categoryToGroup(partial.category),
    monthLabel: MONTH_NAMES[Math.max(0, Math.min(11, partial.month - 1))],
  };
}

/**
 * Pure deterministic builder translating an Agent 0 session into a personalized,
 * chronological Year -> Month -> Exact Date compliance roadmap for Hong Kong entities.
 *
 * Strictly adheres to "No Evidence, No Conclusion":
 * - Every milestone cites an official IRD / CR / MPFA / statutory source.
 * - Dates that depend on IRD issue/assessment notices are explicitly labeled as
 *   `estimated` or `pending_input` instead of fabricating deadlines.
 */
export function buildComplianceRoadmap(
  session: Agent0Session,
): ComplianceRoadmapResult {
  const { profile, answers } = session;
  const dateMode = profile.dateMode ?? (profile.incorporationDate ? 'incorporation' : profile.fyeDate ? 'fye' : 'none');
  const incorpDate = parseIsoDate(profile.incorporationDate);
  let fyeDate = parseIsoDate(profile.fyeDate);
  const cessationDate = parseIsoDate(profile.cessationDate);

  let derivedFromPreset = false;
  if (!fyeDate && !incorpDate && !cessationDate && profile.jurisdictionId === 'hk') {
    const startYear = Number(profile.taxYear?.split('/')[0]) || 2025;
    if (profile.fyeCode === 'D') {
      fyeDate = parseIsoDate(`${startYear}-12-31`);
      derivedFromPreset = true;
    } else if (profile.fyeCode === 'M') {
      fyeDate = parseIsoDate(`${startYear + 1}-03-31`);
      derivedFromPreset = true;
    } else {
      fyeDate = parseIsoDate(`${startYear}-06-30`);
      derivedFromPreset = true;
    }
  }

  const readinessChecklist: ReadinessItem[] = [
    {
      id: 'jurisdiction',
      label: 'Jurisdiction selected',
      required: true,
      completed: Boolean(profile.jurisdictionId),
      detail: 'Determines statutory reporting, company registry, and tax rules.',
    },
    {
      id: 'fye-date',
      label: 'Financial Year-End Date (or Incorporation/Cessation Date)',
      required: true,
      completed: Boolean(parseIsoDate(profile.fyeDate) || parseIsoDate(profile.incorporationDate) || parseIsoDate(profile.cessationDate)),
      detail: derivedFromPreset
        ? 'Using preset FYE estimate. Enter your exact Year-End Date in Background Info for precision.'
        : 'Critical anchor for tax filing code, statutory audit due date, and annual filings.',
    },
    {
      id: 'entity-type',
      label: 'Entity / Company Type',
      required: true,
      completed: Boolean(profile.entityType),
      detail: 'Controls audit deadline (9m private vs 6m non-private) and NAR1 exemption.',
    },
    {
      id: 'tax-rep',
      label: 'Tax Representative status',
      required: false,
      completed: profile.hasTaxRep !== undefined,
      detail: 'Needed to confirm Block Extension eligibility vs standard 1-month due date.',
    },
    {
      id: 'employees',
      label: 'Employees / Payroll status',
      required: false,
      completed: answers.hasEmployees !== undefined,
      detail: "Includes Employer's Return (BIR56A/IR56B) and monthly MPF reminders.",
    },
    {
      id: 'profit-loss',
      label: 'Expected Profit or Loss (for M Code)',
      required: false,
      completed: answers.expectedProfitOrLoss !== undefined,
      detail: 'Determines M Code filing date (Aug vs Nov vs Jan for loss cases).',
    },
  ];

  const anchorDate =
    dateMode === 'incorporation'
      ? incorpDate ?? fyeDate
      : dateMode === 'fye'
        ? fyeDate ?? incorpDate
        : dateMode === 'cessation'
          ? cessationDate ?? fyeDate
          : fyeDate ?? incorpDate ?? cessationDate;

  if (!anchorDate || profile.jurisdictionId !== 'hk') {
    return {
      hasClientDate: false,
      dateMode: anchorDate ? dateMode : 'none',
      anchorDateIso: anchorDate ? toIso(anchorDate) : null,
      derivedFromPreset: false,
      classification: null,
      milestones: [],
      years: [],
      auditAfterTaxAlert: null,
      readinessChecklist,
    };
  }

  const classification = classifyHkClient({
    fyeDate: fyeDate ? toIso(fyeDate) : profile.fyeDate,
    incorporationDate: profile.incorporationDate,
    cessationDate: profile.cessationDate,
    hasTaxRep: profile.hasTaxRep,
    expectedProfitOrLoss: answers.expectedProfitOrLoss,
    isFirstPtr: answers.isFirstPtr === 'yes' ? true : answers.isFirstPtr === 'no' ? false : undefined,
  });

  const milestones: RoadmapMilestone[] = [];
  const isDormant = profile.entityType === 'dormant';
  const isPrivate = profile.entityType === 'private-limited';

  // 1) Incorporation-anchored milestones (exact calendar math from incorporation date)
  if (incorpDate) {
    milestones.push(
      makeMilestone({
        id: 'incorp-day',
        dateIso: toIso(incorpDate),
        dateLabel: toIso(incorpDate),
        year: incorpDate.getUTCFullYear(),
        month: incorpDate.getUTCMonth() + 1,
        category: 'Corporate',
        title: 'Company Incorporation Date',
        actionRequired:
          'Anchor date for CR Annual Return (NAR1) anniversaries, Business Registration renewal, and estimated 1st Profits Tax Return issue.',
        filingOrForm: 'CI / BR Certificate',
        statutoryBasis: 'Companies Ordinance (Cap. 622)',
        sourceName: 'Companies Registry — Private Company Compliance',
        sourceUrl: CR_PRIVATE_URL,
        confidence: 'confirmed',
      }),
    );

    if (!isDormant && isPrivate) {
      for (const yrOffset of [1, 2]) {
        const anniv = addYears(incorpDate, yrOffset);
        const nar1Due = addDays(anniv, 42);
        milestones.push(
          makeMilestone({
            id: `nar1-y${yrOffset}`,
            dateIso: toIso(nar1Due),
            dateLabel: `${toIso(nar1Due)} (42d after ${toIso(anniv)})`,
            year: nar1Due.getUTCFullYear(),
            month: nar1Due.getUTCMonth() + 1,
            category: 'CR',
            title: yrOffset === 1 ? 'First Annual Return (NAR1)' : `Year ${yrOffset} Annual Return (NAR1)`,
            actionRequired:
              'File Annual Return with Companies Registry within 42 days after the incorporation anniversary to avoid escalating late penalties.',
            filingOrForm: 'Form NAR1',
            statutoryBasis: 'Companies Ordinance (Cap. 622) ss. 662 & 664',
            sourceName: 'Companies Registry — Private Company Compliance',
            sourceUrl: CR_PRIVATE_URL,
            confidence: 'confirmed',
            notes: yrOffset === 1 ? 'Dormant companies are exempt under s. 663.' : undefined,
          }),
        );
      }
    }

    // Estimated 1st Profits Tax Return (18 months post-incorporation)
    const firstPtrEst = addMonths(incorpDate, 18);
    milestones.push(
      makeMilestone({
        id: 'first-ptr-est',
        dateIso: toIso(firstPtrEst),
        dateLabel: `Est. ${MONTH_NAMES[firstPtrEst.getUTCMonth()]} ${firstPtrEst.getUTCFullYear()} (~18m post-incorp.)`,
        year: firstPtrEst.getUTCFullYear(),
        month: firstPtrEst.getUTCMonth() + 1,
        category: 'IRD',
        title: 'Estimated 1st Profits Tax Return (BIR51) Issue',
        actionRequired:
          'Monitor registered address for IRD’s first BIR51 issue. Once issued, the statutory 3-month filing window applies (first PTR is excluded from Block Extension).',
        filingOrForm: 'Form BIR51',
        statutoryBasis: 'Inland Revenue Ordinance (Cap. 112); IRD Block Extension Letter',
        sourceName: 'IRD — Block Extension Scheme (bel26e.pdf)',
        sourceUrl: IRD_BEL26_URL,
        confidence: 'estimated',
        notes: 'Actual issue date is determined by the IRD; do not rely on Block Extension for a 1st PTR.',
      }),
    );

    // Business Registration renewal reminder (1-year vs 3-year certificate)
    const brcAnniv = addYears(incorpDate, 1);
    milestones.push(
      makeMilestone({
        id: 'brc-renewal-y1',
        dateIso: toIso(brcAnniv),
        dateLabel: `Check Demand Note (~${toIso(brcAnniv)})`,
        year: brcAnniv.getUTCFullYear(),
        month: brcAnniv.getUTCMonth() + 1,
        category: 'IRD',
        title: 'Business Registration Certificate (BRC) Renewal',
        actionRequired:
          'Verify whether your entity holds a 1-year or 3-year BRC and settle the IRD demand note before the expiry date printed on the certificate.',
        filingOrForm: 'BRC Demand Note',
        statutoryBasis: 'Business Registration Ordinance (Cap. 310)',
        sourceName: 'IRD — Business Registration Fee Table',
        sourceUrl: IRD_BRFEE_URL,
        confidence: 'pending_input',
        notes: 'Exact renewal year depends on 1-year vs 3-year certificate election.',
      }),
    );
  }

  // 2) FYE-anchored milestones (filtered strictly to client's single FYE code!)
  const meta = HK_TAX_YEAR_META[profile.taxYear] ?? HK_TAX_YEAR_META['2025/26'];
  const effectiveCode = classification?.fyeCode ?? profile.fyeCode;
  if (fyeDate) {
    milestones.push(
      makeMilestone({
        id: 'fye-close',
        dateIso: toIso(fyeDate),
        dateLabel: toIso(fyeDate),
        year: fyeDate.getUTCFullYear(),
        month: fyeDate.getUTCMonth() + 1,
        category: 'Internal',
        title: `Financial Year End (${effectiveCode} Code)`,
        actionRequired:
          'Close management accounts, reconcile bank/intercompany balances, and kick off statutory audit preparation.',
        filingOrForm: 'Trial Balance & Schedules',
        statutoryBasis: 'Companies Ordinance (Cap. 622) s. 367',
        sourceName: 'Companies Registry — Private Company Compliance',
        sourceUrl: CR_PRIVATE_URL,
        confidence: 'confirmed',
      }),
    );

    // Statutory Audit & Financial Statements (9 months private, 6 months non-private)
    const auditMonths = isPrivate ? 9 : 6;
    const auditDue = addMonths(fyeDate, auditMonths);
    milestones.push(
      makeMilestone({
        id: 'statutory-audit',
        dateIso: toIso(auditDue),
        dateLabel: `${toIso(auditDue)} (${auditMonths}m after FYE)`,
        year: auditDue.getUTCFullYear(),
        month: auditDue.getUTCMonth() + 1,
        category: 'Corporate',
        title: 'Statutory Audit & Annual Financial Statements',
        actionRequired: `Complete audited financial statements and lay them before members / AGM within ${auditMonths} months after the accounting reference date.`,
        filingOrForm: 'Audited Financial Statements',
        statutoryBasis: 'Companies Ordinance (Cap. 622) ss. 429, 431 & 610',
        sourceName: 'Companies Registry — Private Company Compliance',
        sourceUrl: CR_PRIVATE_URL,
        confidence: isDormant ? 'pending_input' : 'confirmed',
        notes: isDormant ? 'Dormant companies may qualify for audit exemption.' : undefined,
      }),
    );

    // Ongoing BIR51 — ONLY the client's applicable FYE code (never dump M/D/N together!)
    if (answers.isFirstPtr !== 'yes') {
      const code = effectiveCode;
      const rawDate =
        code === 'M'
          ? answers.expectedProfitOrLoss === 'loss'
            ? meta.mLoss
            : meta.mProfit
          : code === 'D'
            ? meta.dDate
            : meta.nDate;
      const parsedIso = parseReadableDateToIso(rawDate);
      const fallbackDate = addMonths(fyeDate, 4);
      const targetIso = parsedIso ?? toIso(fallbackDate);
      const [ty, tm] = targetIso.split('-').map(Number);

      milestones.push(
        makeMilestone({
          id: `bir51-${code.toLowerCase()}`,
          dateIso: parsedIso,
          dateLabel: meta.isPending ? `${rawDate} (Pending IRD circular)` : rawDate,
          year: ty,
          month: tm,
          category: 'IRD',
          title: `Profits Tax Return — ${code} Code Only (${profile.taxYear})`,
          actionRequired: profile.hasTaxRep
            ? `File BIR51 with audited accounts & tax computation under the ${code} Code Block Extension window.`
            : `Without a tax representative, file BIR51 within 1 month of IRD issue date (Block Extension requires a tax rep).`,
          filingOrForm: 'Form BIR51 + Tax Computation',
          statutoryBasis: 'Inland Revenue Ordinance (Cap. 112); IRD Block Extension Scheme',
          sourceName: `IRD — Block Extension (${meta.circularNote})`,
          sourceUrl: IRD_BEL26_URL,
          confidence: meta.isPending ? 'estimated' : 'confirmed',
          notes: classification?.eFilingBonusEligible
            ? 'Eligible for +1 month e-filing extension when filed electronically.'
            : undefined,
        }),
      );
    }

    // MNE >= EUR 750M (TP / CbCR / BEPS 2.0 Pillar Two)
    if (answers.isMne750m === 'yes') {
      const cbcrNotif = addMonths(fyeDate, 3);
      milestones.push(
        makeMilestone({
          id: 'cbcr-notif',
          dateIso: toIso(cbcrNotif),
          dateLabel: `${toIso(cbcrNotif)} (3m after FYE)`,
          year: cbcrNotif.getUTCFullYear(),
          month: cbcrNotif.getUTCMonth() + 1,
          category: 'IRD',
          title: 'CbCR Notification (MNE ≥ EUR 750m)',
          actionRequired: 'Submit Country-by-Country Reporting notification via the IRD CbC Reporting Portal.',
          filingOrForm: 'CbCR Notification',
          statutoryBasis: 'IRO (Cap. 112) s. 58H(1)',
          sourceName: 'IRD — Transfer Pricing & CbCR',
          sourceUrl: IRD_TP_URL,
          confidence: 'confirmed',
        }),
      );

      const bepsNotif = addMonths(fyeDate, 6);
      milestones.push(
        makeMilestone({
          id: 'beps-ir1485',
          dateIso: toIso(bepsNotif),
          dateLabel: `${toIso(bepsNotif)} (6m after FYE)`,
          year: bepsNotif.getUTCFullYear(),
          month: bepsNotif.getUTCMonth() + 1,
          category: 'IRD',
          title: 'BEPS 2.0 Pillar Two Notification',
          actionRequired: 'Submit Pillar Two top-up tax notification for in-scope MNE groups.',
          filingOrForm: 'Form IR1485',
          statutoryBasis: 'IRO (Cap. 112) Pillar Two rules',
          sourceName: 'IRD — BEPS 2.0',
          sourceUrl: IRD_BEPS_URL,
          confidence: 'confirmed',
        }),
      );

      const mfLf = addMonths(fyeDate, 9);
      milestones.push(
        makeMilestone({
          id: 'tp-mflf',
          dateIso: toIso(mfLf),
          dateLabel: `${toIso(mfLf)} (9m after FYE)`,
          year: mfLf.getUTCFullYear(),
          month: mfLf.getUTCMonth() + 1,
          category: 'IRD',
          title: 'Transfer Pricing Master & Local File',
          actionRequired: 'Prepare Master File and Local File documentation unless exempted under IRO thresholds.',
          filingOrForm: 'Master File / Local File',
          statutoryBasis: 'IRO (Cap. 112) s. 58C(2)(a)',
          sourceName: 'IRD — Transfer Pricing',
          sourceUrl: IRD_TP_URL,
          confidence: 'confirmed',
        }),
      );

      const cbcrReturn = addMonths(fyeDate, 12);
      milestones.push(
        makeMilestone({
          id: 'cbcr-return',
          dateIso: toIso(cbcrReturn),
          dateLabel: `${toIso(cbcrReturn)} (12m after FYE)`,
          year: cbcrReturn.getUTCFullYear(),
          month: cbcrReturn.getUTCMonth() + 1,
          category: 'IRD',
          title: 'Country-by-Country Report (CbCR) Filing',
          actionRequired: 'File CbCR return if Hong Kong entity is the reporting entity.',
          filingOrForm: 'CbCR XML Return',
          statutoryBasis: 'IRO (Cap. 112) s. 58E',
          sourceName: 'IRD — Transfer Pricing & CbCR',
          sourceUrl: IRD_TP_URL,
          confidence: 'confirmed',
        }),
      );
    }
  }

  // 3) Employer / MPF milestones (only if user indicated they have employees)
  if (answers.hasEmployees === 'yes') {
    const baseYear = anchorDate.getUTCFullYear();
    const bir56aMonth = 4; // Bulk issue typically early April
    milestones.push(
      makeMilestone({
        id: 'employer-bir56a',
        dateIso: null,
        dateLabel: `Apr ${baseYear + 1} (1m from IRD issue)`,
        year: baseYear + 1,
        month: bir56aMonth,
        category: 'IRD',
        title: "Employer's Return (BIR56A / IR56B)",
        actionRequired: 'Report employee remuneration within 1 month from the bulk issue date printed on BIR56A.',
        filingOrForm: 'Forms BIR56A / IR56B',
        statutoryBasis: 'Inland Revenue Ordinance (Cap. 112) s. 52(2)',
        sourceName: 'IRD — Employer Obligations',
        sourceUrl: IRD_EMPLOYER_URL,
        confidence: 'estimated',
      }),
    );

    const nextMpfMonth = anchorDate.getUTCMonth() + 2; // 1-based next month
    const mpfYear = nextMpfMonth > 12 ? baseYear + 1 : baseYear;
    const mpfMon = nextMpfMonth > 12 ? nextMpfMonth - 12 : nextMpfMonth;
    const mpfIso = `${mpfYear}-${String(mpfMon).padStart(2, '0')}-10`;
    milestones.push(
      makeMilestone({
        id: 'mpf-monthly',
        dateIso: mpfIso,
        dateLabel: `${mpfIso} (10th of each month)`,
        year: mpfYear,
        month: mpfMon,
        category: 'MPFA',
        title: 'Monthly MPF Contribution',
        actionRequired: 'Remit mandatory employer & employee MPF contributions by the 10th day of the following month.',
        filingOrForm: 'MPF Remittance Statement',
        statutoryBasis: 'Mandatory Provident Fund Schemes Ordinance (Cap. 485)',
        sourceName: 'MPFA — Mandatory Contributions',
        sourceUrl: MPFA_EMPLOYEES_URL,
        confidence: 'confirmed',
      }),
    );
  }

  // Sort chronologically by ISO date (or year/month when un-dated)
  milestones.sort((a, b) => {
    const aKey = a.dateIso ?? `${a.year}-${String(a.month).padStart(2, '0')}-99`;
    const bKey = b.dateIso ?? `${b.year}-${String(b.month).padStart(2, '0')}-99`;
    return aKey.localeCompare(bKey);
  });

  const years = Array.from(new Set(milestones.map((m) => m.year))).sort((a, b) => a - b);

  // Detect Audit Report due AFTER Tax Return conflict
  const auditMilestone = milestones.find((m) => m.id === 'statutory-audit');
  const taxMilestone = milestones.find((m) => m.id.startsWith('bir51-'));
  let auditAfterTaxAlert: AuditAfterTaxAlert | null = null;
  if (auditMilestone?.dateIso && taxMilestone?.dateIso && !isDormant) {
    const auditDt = parseIsoDate(auditMilestone.dateIso);
    const taxDt = parseIsoDate(taxMilestone.dateIso);
    if (auditDt && taxDt && auditDt.getTime() > taxDt.getTime()) {
      const daysGap = Math.round(
        (auditDt.getTime() - taxDt.getTime()) / (1000 * 60 * 60 * 24),
      );
      auditAfterTaxAlert = {
        hasConflict: true,
        auditDueDate: auditMilestone.dateIso,
        taxReturnDueDate: taxMilestone.dateIso,
        daysGap,
        title: 'Sequencing Alert: Statutory Audit Due After Tax Return',
        message: `Your statutory audit report is due on ${auditMilestone.dateIso}, which is ${daysGap} day${daysGap === 1 ? '' : 's'} AFTER your Profits Tax Return (${taxMilestone.dateIso}). Because IRD requires audited financial statements to accompany Form BIR51, waiting until the Companies Ordinance audit deadline will cause a late tax filing.`,
        recommendations: [
          `Set an internal audit sign-off target at least 2–3 weeks before ${taxMilestone.dateIso}.`,
          'Confirm Block Extension eligibility and whether +1 month voluntary e-filing extension applies.',
          'If audited accounts cannot be finalized in time, discuss an extension request or estimated filing strategy with your tax representative before the due date.',
        ],
      };
    }
  }

  return {
    hasClientDate: true,
    dateMode: dateMode === 'none' ? 'fye' : dateMode,
    anchorDateIso: toIso(anchorDate),
    derivedFromPreset,
    classification,
    milestones,
    years,
    auditAfterTaxAlert,
    readinessChecklist,
  };
}
