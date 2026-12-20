import {
  COUNTRY_PROFILES,
  HK_FYE_SIMULATIONS,
  type ComplianceCalendarRow,
  type CountryProfile,
  type VerificationLabel,
} from './countryIntelligence';
import {
  HK_BAU_TASKS,
  HK_CORPORATE_EVENTS,
  MASTER_AGENT_ROSTER,
  type CorporateEvent,
} from './hkComplianceModel';

export type NavId = 'agent0' | 'roadmap' | 'deadlines' | 'events' | 'comparison' | 'governance';
export type FyeCode = 'M' | 'D' | 'N';

export type Agent0EntityType =
  | 'private-limited'
  | 'public'
  | 'guarantee'
  | 'dormant'
  | 'partnership'
  | 'branch'
  | 'sole-proprietorship';

export type Agent0PurposeId =
  | 'hk-ptr-filing'
  | 'liquidation'
  | 'change-fye'
  | 'deregister-dormant'
  | 'corporate-change'
  | 'global-compare';

export type Agent0DateMode = 'fye' | 'incorporation' | 'cessation';

export interface Agent0Profile {
  jurisdictionId: string;
  fyeMonthPreset: string;
  fyeCode: FyeCode;
  taxYear: string;
  entityType: Agent0EntityType;
  hasTaxRep: boolean;
  dateMode?: Agent0DateMode;
  fyeDate?: string;
  incorporationDate?: string;
  cessationDate?: string;
}

export interface Agent0Answers {
  // Purpose 1: hk-ptr-filing
  isFirstPtr?: 'yes' | 'no';
  expectedProfitOrLoss?: 'profit' | 'loss' | 'unsure';
  wantsEFiling?: 'yes' | 'no' | 'mandatory-mne';
  inLiquidation?: 'yes' | 'no';
  hasEmployees?: 'yes' | 'no';
  isMne750m?: 'yes' | 'no';
  hasShareOrLeaseTx?: 'yes' | 'no';

  // Purpose 2: liquidation
  canPayDebts12m?: 'yes' | 'no' | 'court-demand';
  useS228a?: 'yes' | 'no';
  hasStaffOrMpf?: 'yes' | 'no';

  // Purpose 3: change-fye
  fyeScope?: 'single' | 'group';
  extendedOver18m?: 'yes' | 'no';
  extendedWithin5y?: 'yes' | 'no';
  newFyeCode?: FyeCode;

  // Purpose 4: deregister-dormant
  exitOption?: 'deregister' | 'dormant' | 'cessation-only';
  inactive3mNoLiabilities?: 'yes' | 'no';
  hasHkProperty?: 'yes' | 'no';

  // Purpose 5: corporate-change
  changeSubType?:
    | 'name'
    | 'reg-office'
    | 'biz-addr'
    | 'biz-nature'
    | 'directors'
    | 'shareholders'
    | 'share-cap'
    | 'commencement';
  sameRoAndBizAddr?: 'yes' | 'no';
  hasTaxLossesCarriedForward?: 'yes' | 'no';

  // Purpose 6: global-compare
  compareFocus?: 'deadlines' | 'rates-audit' | 'tp-beps';
  compareCountryIds?: string[];
}

export interface Agent0ChecklistItem {
  id: string;
  phase:
    | 'Tax (IRD)'
    | 'Company Registry (CR)'
    | 'Audit & FS'
    | 'Board / Liquidator'
    | 'Retain / Ongoing';
  title: string;
  deadlineWindow: string;
  formCode?: string;
  legalBasis?: string;
  sourceUrl: string;
  sourceName: string;
  verification: 'Verified' | 'Partially Verified' | 'Pending Verification';
  repoRef: string;
  jumpTab?: Exclude<NavId, 'agent0'>;
  jumpTargetId?: string;
}

export interface Agent0Highlights {
  active: boolean;
  summary: string;
  calendarRowIds: string[];
  primaryCalendarRowId?: string;
  autoExpandPanels: ('fyeRef' | 'filingMatrix' | 'paymentRules' | 'specialRules')[];
  checklistIds: string[];
  specialRuleTitles: string[];
  eventIds: string[];
  primaryEventId?: string;
  eventDomainFocus?: ('tax' | 'registry' | 'audit')[];
  comparisonRowKeys: (keyof CountryProfile['comparison'])[];
  comparisonCountryIds: string[];
  sourceNames: string[];
  updateCategories: string[];
  activeAgentIds: string[];
}

export interface Agent0DerivedOutput {
  headline: string;
  caveats: string[];
  checklist: Agent0ChecklistItem[];
  highlights: Agent0Highlights;
  badgeCounts: Record<Exclude<NavId, 'agent0'>, number>;
}

export interface Agent0Session {
  profile: Agent0Profile;
  purposeId: Agent0PurposeId | null;
  answers: Agent0Answers;
  checkedIds: Record<string, boolean>;
  appliedAt: string | null;
}

export interface FyeMonthPreset {
  id: string;
  label: string;
  fyeCode: FyeCode;
  rangeNote: string;
}

export const FYE_MONTH_PRESETS: FyeMonthPreset[] = [
  { id: 'mar-31', label: '31 March', fyeCode: 'M', rangeNote: 'Standard HK gov/corporate FYE' },
  { id: 'jan-mar', label: '1 Jan – 30 Mar (excl. 31 Mar)', fyeCode: 'M', rangeNote: 'M Code group' },
  { id: 'dec-31', label: '31 December', fyeCode: 'D', rangeNote: 'Calendar year end' },
  { id: 'dec-other', label: '1 Dec – 30 Dec', fyeCode: 'D', rangeNote: 'D Code group' },
  { id: 'apr-nov', label: '1 Apr – 30 Nov', fyeCode: 'N', rangeNote: 'No Block Extension' },
];

export interface Agent0PurposeMeta {
  id: Agent0PurposeId;
  title: string;
  shortTitle: string;
  description: string;
  tag: string;
  hkOnly?: boolean;
}

export const AGENT0_PURPOSES: Agent0PurposeMeta[] = [
  {
    id: 'hk-ptr-filing',
    title: 'When to file my HK Profits Tax Return?',
    shortTitle: 'HK Profits Tax (BIR51)',
    description: 'Block Extension deadlines, M/D/N codes, e-filing bonus, payment & MNE rules.',
    tag: 'BAU · IRD',
  },
  {
    id: 'liquidation',
    title: 'Wind up / liquidate a company — what must I do?',
    shortTitle: 'Liquidation / Winding Up',
    description: 'Solvent MVL (NW1), Insolvent CVL / s.228A (NW2), or Compulsory winding up.',
    tag: 'Exit · Cap. 32',
    hkOnly: true,
  },
  {
    id: 'change-fye',
    title: 'Change Financial Year End (Single vs. Group)',
    shortTitle: 'Change Year End (FYE)',
    description: 'Cap. 622 s. 371 ARD change, 18-mo cap, 5-yr limit & group holding alignment.',
    tag: 'Corporate · s. 371',
    hkOnly: true,
  },
  {
    id: 'deregister-dormant',
    title: 'Stop operating: Deregister vs. Dormant vs. Cessation',
    shortTitle: 'Deregister / Dormant',
    description: 'Defunct deregistration (IR1263 → NDR1), dormant shell (s. 5), or cessation (IRC 3113).',
    tag: 'Exit / Holding',
    hkOnly: true,
  },
  {
    id: 'corporate-change',
    title: 'Other Corporate Change',
    shortTitle: 'Corporate Change',
    description: 'Name, registered office, business address/nature, directors, shares, capital & commencement.',
    tag: 'CR & IRD Events',
    hkOnly: true,
  },
  {
    id: 'global-compare',
    title: 'Compare jurisdictions side-by-side',
    shortTitle: 'Global Comparison',
    description: 'Highlight deadlines, tax rates, audit/FS, TP & CbCR across HK, UAE, AU & UK.',
    tag: 'HK · UAE · AU · UK',
  },
];

export const DEFAULT_AGENT0_SESSION: Agent0Session = {
  profile: {
    jurisdictionId: 'hk',
    fyeMonthPreset: 'mar-31',
    fyeCode: 'M',
    taxYear: '2025/26',
    entityType: 'private-limited',
    hasTaxRep: true,
  },
  purposeId: null,
  answers: {
    isFirstPtr: 'no',
    expectedProfitOrLoss: 'profit',
    wantsEFiling: 'yes',
    inLiquidation: 'no',
    hasEmployees: 'no',
    isMne750m: 'no',
    hasShareOrLeaseTx: 'no',
    canPayDebts12m: 'yes',
    useS228a: 'no',
    hasStaffOrMpf: 'no',
    fyeScope: 'single',
    extendedOver18m: 'no',
    extendedWithin5y: 'no',
    newFyeCode: 'D',
    exitOption: 'deregister',
    inactive3mNoLiabilities: 'yes',
    hasHkProperty: 'no',
    changeSubType: 'name',
    sameRoAndBizAddr: 'yes',
    hasTaxLossesCarriedForward: 'no',
    compareFocus: 'deadlines',
    compareCountryIds: ['hk', 'ae', 'au', 'gb'],
  },
  checkedIds: {},
  appliedAt: null,
};

export const HK_TAX_YEAR_META: Record<
  string,
  {
    label: string;
    circularNote: string;
    isPending: boolean;
    mProfit: string;
    mLoss: string;
    dDate: string;
    nDate: string;
  }
> = {
  '2025/26': {
    label: '2025/26 (bel26e.pdf — Verified)',
    circularNote: 'Y/A 2025/26 (bel26e.pdf)',
    isPending: false,
    mProfit: '16 Nov 2026',
    mLoss: '1 Feb 2027',
    dDate: '17 Aug 2026',
    nDate: '1 mo from BIR51 issue (No Block Ext.)',
  },
  '2024/25': {
    label: '2024/25 (bel25e.pdf — Verified)',
    circularNote: 'Y/A 2024/25 (bel25e.pdf)',
    isPending: false,
    mProfit: '17 Nov 2025',
    mLoss: '2 Feb 2026',
    dDate: '15 Aug 2025',
    nDate: '1 mo from BIR51 issue (No Block Ext.)',
  },
  '2026/27': {
    label: '2026/27 (circular pending — ref. bel26e.pdf)',
    circularNote: '2026/27 circular pending · Ref: Y/A 2025/26 (bel26e.pdf)',
    isPending: true,
    mProfit: '16 Nov 2026 (Ref: 2025/26)',
    mLoss: '1 Feb 2027 (Ref: 2025/26)',
    dDate: '17 Aug 2026 (Ref: 2025/26)',
    nDate: '1 mo from BIR51 issue (No Block Ext.)',
  },
};

export const HK_SOURCE_BEL26 = 'IRD — 2025/26 Block Extension Scheme (bel26e.pdf)';
export const HK_SOURCE_BEPS = 'IRD — BEPS 2.0 Pillar Two (HKMTT / GloBE)';
export const HK_SOURCE_2TR = 'IRD — Profits Tax & Two-Tiered Rates FAQ';
export const HK_SOURCE_ERE = 'IRD — Employer’s Return Guide (ere.htm)';
export const HK_SOURCE_TP = 'IRD — Transfer Pricing & CbCR (bus_tp.htm)';
export const HK_SOURCE_BR = 'IRD — Business Registration Fee Table (2026–27)';
export const HK_SOURCE_NAR1 = 'CR — Annual Return (Private Company)';
export const HK_SOURCE_CR_FEES = 'CR — Major Fees Schedule';
export const HK_SOURCE_MPF = 'MPFA — Mandatory Contributions';

const normalizeVerification = (
  v: VerificationLabel | 'Verified' | 'Partially Verified' | string
): 'Verified' | 'Partially Verified' | 'Pending Verification' => {
  if (v === 'Verified') return 'Verified';
  if (v === 'Partially Verified') return 'Partially Verified';
  return 'Pending Verification';
};

const getEventPhaseDomain = (ev: CorporateEvent, phase: Agent0ChecklistItem['phase']) =>
  phase === 'Tax (IRD)'
    ? ev.tax
    : phase === 'Audit & FS'
      ? ev.audit
      : ev.registry;

const getCountry = (id: string): CountryProfile =>
  COUNTRY_PROFILES.find((c) => c.id === id) ?? COUNTRY_PROFILES[0];

const findCal = (country: CountryProfile, id: string): ComplianceCalendarRow | undefined =>
  country.calendar.find((r) => r.id === id);

const findEvent = (id: string): CorporateEvent | undefined =>
  HK_CORPORATE_EVENTS.find((e) => e.id === id);

const findBau = (id: string) => HK_BAU_TASKS.find((t) => t.id === id);

const findSourceUrl = (country: CountryProfile, name: string): string =>
  country.sources.find((s) => s.name === name)?.url ?? country.authorityUrl;

const unique = <T,>(items: T[]): T[] => Array.from(new Set(items));

const computeBadgeCounts = (
  h: Agent0Highlights
): Record<Exclude<NavId, 'agent0'>, number> => {
  if (!h.active) {
    return { roadmap: 0, deadlines: 0, events: 0, comparison: 0, governance: 0 };
  }
  return {
    roadmap: 0,
    deadlines: h.calendarRowIds.length + h.specialRuleTitles.length,
    events: h.eventIds.length,
    comparison: h.comparisonRowKeys.length,
    governance: h.sourceNames.length + h.updateCategories.length,
  };
};

const buildChecklistFromCal = (
  country: CountryProfile,
  row: ComplianceCalendarRow,
  phase: Agent0ChecklistItem['phase'],
  overrideDeadline?: string,
  overrideTitle?: string
): Agent0ChecklistItem => ({
  id: `chk-${row.id}`,
  phase,
  title: overrideTitle ?? row.obligation,
  deadlineWindow: overrideDeadline ?? row.deadlineWindowBadge ?? row.filingDeadline,
  formCode: row.formCode,
  legalBasis: row.agency ?? country.taxAuthority,
  sourceUrl: row.sourceUrl,
  sourceName: row.sourceName,
  verification: normalizeVerification(row.verification),
  repoRef: row.id,
  jumpTab: 'deadlines',
  jumpTargetId: row.id,
});

const buildChecklistFromEventDomain = (
  ev: CorporateEvent,
  domain: 'tax' | 'registry' | 'audit',
  phase: Agent0ChecklistItem['phase'],
  suffix?: string
): Agent0ChecklistItem => {
  const d = ev[domain];
  return {
    id: `chk-${ev.id}-${domain}`,
    phase,
    title: `${ev.name} — ${domain === 'tax' ? 'Tax (IRD)' : domain === 'registry' ? 'Company Registry (CR)' : 'Audit & FS'}${suffix ? ` (${suffix})` : ''}`,
    deadlineWindow: d.deadlineWindow ?? ev.headlineDeadline ?? 'Verify exact statutory window',
    formCode: d.forms.length > 0 ? d.forms.slice(0, 3).join(', ') : undefined,
    legalBasis: d.legalBasis,
    sourceUrl: d.sourceUrl ?? findSourceUrl(getCountry('hk'), HK_SOURCE_NAR1),
    sourceName: d.legalBasis,
    verification: normalizeVerification(d.researchStatus),
    repoRef: `${ev.id}.${domain}`,
    jumpTab: 'events',
    jumpTargetId: ev.id,
  };
};

const emptyHighlights = (): Agent0Highlights => ({
  active: false,
  summary: '',
  calendarRowIds: [],
  autoExpandPanels: [],
  checklistIds: [],
  specialRuleTitles: [],
  eventIds: [],
  comparisonRowKeys: [],
  comparisonCountryIds: [],
  sourceNames: [],
  updateCategories: [],
  activeAgentIds: ['orchestrator'],
});

const deriveNonHkFallback = (
  country: CountryProfile,
  purposeId: Agent0PurposeId,
  answers: Agent0Answers
): Agent0DerivedOutput => {
  const caveats: string[] = [
    `${country.name} coverage is currently "${country.coverageLabel}" (${country.calendar.length} verified core row${country.calendar.length === 1 ? '' : 's'}). Only verified repository rows are shown below — HK BIR51 rules and dates are never applied to ${country.name}.`,
  ];

  const checklist: Agent0ChecklistItem[] = country.calendar.map((row) =>
    buildChecklistFromCal(country, row, 'Tax (IRD)')
  );

  const isCompare = purposeId === 'global-compare';
  const compareCountryIds =
    isCompare && answers.compareCountryIds && answers.compareCountryIds.length > 0
      ? answers.compareCountryIds
      : unique(['hk', country.id]);

  const compareRowKeys: (keyof CountryProfile['comparison'])[] = isCompare
    ? answers.compareFocus === 'rates-audit'
      ? ['citRate', 'auditRequired', 'fsSubmission']
      : answers.compareFocus === 'tp-beps'
        ? ['transferPricing', 'cbcr', 'incentives', 'wht', 'vatGst']
        : ['filingFrequency', 'filingDeadline', 'paymentDeadline']
    : ['filingFrequency', 'filingDeadline', 'paymentDeadline'];

  const highlights: Agent0Highlights = {
    active: true,
    summary: isCompare
      ? `Global Comparison · ${compareCountryIds.map((id) => id.toUpperCase()).join(', ')}`
      : `${country.name} · Verified Core Deadlines (limited coverage)`,
    calendarRowIds: country.calendar.map((r) => r.id),
    primaryCalendarRowId: country.calendar[0]?.id,
    autoExpandPanels: ['filingMatrix', 'paymentRules', 'specialRules'],
    checklistIds: country.documentChecklist.map((c) => c.id),
    specialRuleTitles: country.specialRules.map((s) => s.title),
    eventIds: [],
    comparisonRowKeys: compareRowKeys,
    comparisonCountryIds: compareCountryIds,
    sourceNames: country.sources.map((s) => s.name),
    updateCategories: unique(country.regulatoryUpdates.map((u) => u.category)),
    activeAgentIds: ['orchestrator', 'agent-tax', 'agent-research'],
  };

  if (purposeId !== 'hk-ptr-filing' && purposeId !== 'global-compare') {
    caveats.push(
      `Cross-functional corporate event workflows (liquidation, FYE change, deregistration, corporate changes) are currently verified for Hong Kong only. Switch Jurisdiction to Hong Kong SAR for the full 15-event HK workflow engine.`
    );
  }

  return {
    headline: isCompare
      ? `Side-by-side comparison ready for ${compareCountryIds.map((c) => getCountry(c).name).join(', ')}`
      : `${country.name}: ${country.summary.nextFilingSummary} (Payment: ${country.summary.nextPaymentSummary})`,
    caveats,
    checklist,
    highlights,
    badgeCounts: computeBadgeCounts(highlights),
  };
};

export function deriveAgent0Output(session: Agent0Session): Agent0DerivedOutput {
  const { profile, purposeId, answers } = session;
  const country = getCountry(profile.jurisdictionId);

  if (!purposeId) {
    const h = emptyHighlights();
    return {
      headline: 'Select a purpose above to generate a verified checklist and highlight matching answers across all tabs.',
      caveats: [],
      checklist: [],
      highlights: h,
      badgeCounts: computeBadgeCounts(h),
    };
  }

  // Purpose 6: Global Compare works across any jurisdiction
  if (purposeId === 'global-compare') {
    const selectedIds =
      answers.compareCountryIds && answers.compareCountryIds.length > 0
        ? answers.compareCountryIds
        : ['hk', 'ae', 'au', 'gb'];
    const focus = answers.compareFocus ?? 'deadlines';
    const comparisonRowKeys: (keyof CountryProfile['comparison'])[] =
      focus === 'rates-audit'
        ? ['citRate', 'auditRequired', 'fsSubmission']
        : focus === 'tp-beps'
          ? ['transferPricing', 'cbcr', 'incentives', 'wht', 'vatGst']
          : ['filingFrequency', 'filingDeadline', 'paymentDeadline'];

    const focusLabel =
      focus === 'rates-audit'
        ? 'Rates, Audit & FS'
        : focus === 'tp-beps'
          ? 'TP, CbCR & Incentives'
          : 'Deadlines & Frequency';

    const checklist: Agent0ChecklistItem[] = [];
    for (const cid of selectedIds) {
      const c = getCountry(cid);
      const firstCal = c.calendar[0];
      if (firstCal) {
        checklist.push({
          id: `chk-cmp-${c.id}`,
          phase: 'Retain / Ongoing',
          title: `${c.flag} ${c.name} — ${firstCal.formCode ?? firstCal.taxType}: ${c.comparison.filingDeadline}`,
          deadlineWindow:
            focus === 'rates-audit'
              ? c.comparison.citRate
              : focus === 'tp-beps'
                ? c.comparison.transferPricing
                : c.comparison.filingDeadline,
          formCode: firstCal.formCode,
          legalBasis: c.taxAuthority,
          sourceUrl: firstCal.sourceUrl,
          sourceName: firstCal.sourceName,
          verification: normalizeVerification(c.coverageLabel),
          repoRef: firstCal.id,
          jumpTab: 'comparison',
        });
      }
    }

    const caveats: string[] = [];
    if (selectedIds.some((id) => id !== 'hk')) {
      caveats.push(
        'Non-HK jurisdictions (UAE, AU, UK) are currently "Partially Verified" with core statutory anchors only — verify entity-specific dates with official authorities.'
      );
    }

    const highlights: Agent0Highlights = {
      active: true,
      summary: `Global Comparison · ${focusLabel} (${selectedIds.map((id) => id.toUpperCase()).join(', ')})`,
      calendarRowIds: country.calendar.map((r) => r.id).slice(0, 2),
      primaryCalendarRowId: country.calendar[0]?.id,
      autoExpandPanels: [],
      checklistIds: [],
      specialRuleTitles: [],
      eventIds: [],
      comparisonRowKeys,
      comparisonCountryIds: selectedIds,
      sourceNames: country.sources.slice(0, 2).map((s) => s.name),
      updateCategories: [],
      activeAgentIds: ['orchestrator', 'agent-tax', 'agent-research'],
    };

    return {
      headline: `Global Comparison: ${focusLabel} across ${selectedIds.length} jurisdiction${selectedIds.length === 1 ? '' : 's'}`,
      caveats,
      checklist,
      highlights,
      badgeCounts: computeBadgeCounts(highlights),
    };
  }

  // Non-HK safety gate: never leak HK BIR51 rules or invent dates for ae/au/gb
  if (country.id !== 'hk') {
    return deriveNonHkFallback(country, purposeId, answers);
  }

  const hk = getCountry('hk');
  const yr = HK_TAX_YEAR_META[profile.taxYear] ?? HK_TAX_YEAR_META['2025/26'];
  const caveats: string[] = [];
  if (yr.isPending) {
    caveats.push(yr.circularNote);
  }
  if (profile.entityType === 'partnership') {
    caveats.push(
      'Partnership: files Profits Tax Return BIR52 (not BIR51); unincorporated two-tiered rate 7.5% / 15%. Corporate NAR1 and s. 228A items do not apply.'
    );
  } else if (profile.entityType === 'branch') {
    caveats.push(
      'Branch (Registered Non-HK Company, Cap. 622 Part 16): files BIR51 under Block Extension; Branch BRC fee is 1-yr HK$230 / 3-yr HK$658. File annual return NN3 instead of NAR1.'
    );
  } else if (profile.entityType === 'sole-proprietorship') {
    caveats.push(
      'Sole Proprietorship: reports business profits on Individual Tax Return BIR60 (Part 5); unincorporated two-tiered rate 7.5% / 15%. Corporate NAR1 and statutory audit items do not apply.'
    );
  }

  // =========================================================================
  // PURPOSE 1: hk-ptr-filing
  // =========================================================================
  if (purposeId === 'hk-ptr-filing') {
    const fyeCode = profile.fyeCode;
    const isLoss = answers.expectedProfitOrLoss === 'loss';
    const isLiq = answers.inLiquidation === 'yes';
    const isFirst = answers.isFirstPtr === 'yes';
    const wantsEFile = answers.wantsEFiling === 'yes';
    const isMne = answers.isMne750m === 'yes' || answers.wantsEFiling === 'mandatory-mne';
    const hasEmp = answers.hasEmployees === 'yes';
    const hasStamp = answers.hasShareOrLeaseTx === 'yes';

    const fyeSim = HK_FYE_SIMULATIONS.find((s) => s.code.startsWith(fyeCode));
    let bir51Window = '';
    if (isLiq) {
      bir51Window = '1 mo from withdrawal notice (No Block Ext.)';
    } else if (isFirst) {
      bir51Window = '3 mos from issue date (~18 mos post-incorp.)';
    } else if (!profile.hasTaxRep) {
      bir51Window = '1 mo from BIR51 issue date (no tax rep)';
    } else if (fyeCode === 'M') {
      bir51Window = isLoss ? yr.mLoss : yr.mProfit;
    } else if (fyeCode === 'D') {
      bir51Window = yr.dDate;
    } else {
      bir51Window = yr.nDate;
    }

    const calendarRowIds: string[] = [
      'hk-cal-bir51',
      'hk-cal-prov',
      'hk-cal-final',
      'hk-cal-nar1',
      'hk-cal-br',
    ];
    const checklistIds: string[] = [
      'hk-chk-1',
      'hk-chk-2',
      'hk-chk-3',
      'hk-chk-4',
      'hk-chk-5',
      'hk-chk-7',
    ];
    const specialRuleTitles: string[] = [];
    const autoExpandPanels: Agent0Highlights['autoExpandPanels'] = [
      'fyeRef',
      'filingMatrix',
      'paymentRules',
    ];
    const sourceNames: string[] = [
      HK_SOURCE_BEL26,
      HK_SOURCE_2TR,
      HK_SOURCE_NAR1,
      HK_SOURCE_BR,
    ];
    const updateCategories: string[] = ['Block Extension', 'BR Fees'];
    const activeAgentIds: string[] = ['orchestrator', 'agent-tax', 'agent-cr', 'agent-research'];
    const eventIds: string[] = [];

    const checklist: Agent0ChecklistItem[] = [];

    const bir51Row = findCal(hk, 'hk-cal-bir51');
    if (bir51Row) {
      checklist.push(
        buildChecklistFromCal(
          hk,
          bir51Row,
          'Tax (IRD)',
          bir51Window,
          `File Profits Tax Return (BIR51) — ${fyeCode} Code (${profile.taxYear})`
        )
      );
    }

    if (isLiq) {
      caveats.push(
        'Block Extension Scheme automatically withdrawn upon liquidation (bel26e.pdf para 25). BIR51 is due within 1 month of the withdrawal notice.'
      );
      eventIds.push('evt-mvl', 'evt-cvl');
      activeAgentIds.push('agent-audit', 'agent-integration');
      const mvl = findEvent('evt-mvl');
      if (mvl) {
        checklist.push(buildChecklistFromEventDomain(mvl, 'tax', 'Board / Liquidator', 'Liquidation withdrawal'));
      }
    } else if (isFirst) {
      caveats.push(
        'First Profits Tax Return is generally issued ~18 months after incorporation with a 3-month filing window (verify exact due date on your BIR51).'
      );
    } else if (fyeCode === 'M' && isLoss && profile.hasTaxRep) {
      caveats.push(
        '+1 month voluntary e-filing bonus EXCLUDED for M-code loss cases (void ab initio if paper return filed or profit declared under loss code; bel26e.pdf para 7, 18–20).'
      );
    } else if (wantsEFile && !isFirst && !profile.hasTaxRep) {
      caveats.push(
        'Without a tax representative, the Block Extension Scheme +1 month voluntary e-filing bonus (bel26e.pdf para 7, 18) does not apply — file BIR51 within 1 month of the issue date.'
      );
    } else if (wantsEFile && !isFirst && !(fyeCode === 'M' && isLoss)) {
      const efileBau = findBau('hk-bau-efiling');
      checklist.push({
        id: 'chk-hk-vol-efile',
        phase: 'Tax (IRD)',
        title: 'Apply for +1 month voluntary e-filing extension (BTP / TRP)',
        deadlineWindow: 'Apply ≥ 7 working days prior to expiry',
        formCode: efileBau?.form ?? 'e-BIR51 / iXBRL / XML',
        legalBasis: fyeSim ? fyeSim.code : 'bel26e.pdf para 7, 18',
        sourceUrl: findSourceUrl(hk, HK_SOURCE_BEL26),
        sourceName: HK_SOURCE_BEL26,
        verification: normalizeVerification(efileBau?.researchStatus ?? 'Pending Verification'),
        repoRef: 'hk-bau-efiling',
        jumpTab: 'deadlines',
        jumpTargetId: 'hk-cal-bir51',
      });
    }

    if (isMne) {
      autoExpandPanels.push('specialRules');
      specialRuleTitles.push(
        'BEPS 2.0 Pillar Two (HKMTT / GloBE)',
        'Mandatory e-Filing (Phase 1 — Part 4AA Entities)'
      );
      calendarRowIds.push('hk-cal-tp', 'hk-cal-beps-notify', 'hk-cal-beps-return');
      checklistIds.push('hk-chk-8');
      sourceNames.push(HK_SOURCE_BEPS, HK_SOURCE_TP);
      updateCategories.push('BEPS 2.0 / Pillar Two');
      for (const id of ['hk-cal-tp', 'hk-cal-beps-notify', 'hk-cal-beps-return']) {
        const r = findCal(hk, id);
        if (r) checklist.push(buildChecklistFromCal(hk, r, 'Tax (IRD)'));
      }
      caveats.push(
        'Phase 1 mandatory e-filing (s. 51AAB & Sch. 65 IRO) applies to in-scope MNE groups (EUR 750M+) from Y/A 2025/26 ("once in, always in"; 6 statutory exceptions).'
      );
    }

    const provRow = findCal(hk, 'hk-cal-prov');
    if (provRow) checklist.push(buildChecklistFromCal(hk, provRow, 'Tax (IRD)'));

    const finalRow = findCal(hk, 'hk-cal-final');
    if (finalRow) checklist.push(buildChecklistFromCal(hk, finalRow, 'Tax (IRD)'));

    const nar1Row = findCal(hk, 'hk-cal-nar1');
    if (nar1Row) checklist.push(buildChecklistFromCal(hk, nar1Row, 'Company Registry (CR)'));

    const brRow = findCal(hk, 'hk-cal-br');
    if (brRow) checklist.push(buildChecklistFromCal(hk, brRow, 'Retain / Ongoing'));

    const auditBau = findBau('hk-bau-audit');
    if (auditBau) {
      checklist.push({
        id: 'chk-hk-audit-bau',
        phase: 'Audit & FS',
        title: auditBau.activity,
        deadlineWindow: auditBau.deadline,
        formCode: auditBau.form ?? undefined,
        legalBasis: auditBau.authority,
        sourceUrl: auditBau.sourceUrl ?? findSourceUrl(hk, HK_SOURCE_NAR1),
        sourceName: 'Cap. 622 Statutory Audit',
        verification: normalizeVerification(auditBau.researchStatus),
        repoRef: auditBau.id,
        jumpTab: 'deadlines',
        jumpTargetId: 'hk-cal-bir51',
      });
    }

    if (hasEmp) {
      calendarRowIds.push('hk-cal-bir56a', 'hk-cal-ir56efg', 'hk-cal-mpf');
      sourceNames.push(HK_SOURCE_ERE, HK_SOURCE_MPF);
      for (const id of ['hk-cal-bir56a', 'hk-cal-ir56efg', 'hk-cal-mpf']) {
        const r = findCal(hk, id);
        if (r) checklist.push(buildChecklistFromCal(hk, r, 'Retain / Ongoing'));
      }
    }

    if (hasStamp) {
      calendarRowIds.push('hk-cal-stamp-duty');
      const r = findCal(hk, 'hk-cal-stamp-duty');
      if (r) checklist.push(buildChecklistFromCal(hk, r, 'Tax (IRD)'));
    }

    const highlights: Agent0Highlights = {
      active: true,
      summary: `HK Profits Tax (BIR51) · ${fyeCode} Code · ${profile.taxYear}${isLoss && fyeCode === 'M' ? ' (Loss)' : ''}${isLiq ? ' · Liquidation' : ''}`,
      calendarRowIds: unique(calendarRowIds),
      primaryCalendarRowId: 'hk-cal-bir51',
      autoExpandPanels: unique(autoExpandPanels),
      checklistIds: unique(checklistIds),
      specialRuleTitles: unique(specialRuleTitles),
      eventIds: unique(eventIds),
      primaryEventId: eventIds[0],
      comparisonRowKeys: [
        'filingFrequency',
        'filingDeadline',
        'paymentDeadline',
        'auditRequired',
        'fsSubmission',
        ...(isMne ? (['transferPricing', 'cbcr'] as const) : []),
      ],
      comparisonCountryIds: ['hk'],
      sourceNames: unique(sourceNames),
      updateCategories: unique(updateCategories),
      activeAgentIds: unique(activeAgentIds),
    };

    return {
      headline: `HK BIR51 (${fyeCode} Code, ${profile.taxYear}): ${bir51Window}`,
      caveats,
      checklist,
      highlights,
      badgeCounts: computeBadgeCounts(highlights),
    };
  }

  // =========================================================================
  // PURPOSE 2: liquidation
  // =========================================================================
  if (purposeId === 'liquidation') {
    const solvency = answers.canPayDebts12m ?? 'yes';
    const useS228a = answers.useS228a === 'yes' && profile.entityType === 'private-limited';
    const hasStaff = answers.hasStaffOrMpf === 'yes';

    const primaryEventId =
      solvency === 'yes'
        ? 'evt-mvl'
        : solvency === 'court-demand'
          ? 'evt-compulsory-wu'
          : 'evt-cvl';

    const ev = findEvent(primaryEventId);
    const cessation = findEvent('evt-cessation');

    const checklist: Agent0ChecklistItem[] = [];
    if (ev?.sequence && ev.sequence.length > 0) {
      ev.sequence.forEach((step) => {
        const phase: Agent0ChecklistItem['phase'] =
          step.owner.toLowerCase().includes('ird') || step.owner.toLowerCase().includes('tax')
            ? 'Tax (IRD)'
            : step.owner.toLowerCase().includes('cr')
              ? 'Company Registry (CR)'
              : step.owner.toLowerCase().includes('audit')
                ? 'Audit & FS'
                : 'Board / Liquidator';
        const phaseDomain = getEventPhaseDomain(ev, phase);
        checklist.push({
          id: `chk-${ev.id}-step-${step.step}`,
          phase,
          title: `Step ${step.step}: ${step.label}`,
          deadlineWindow: step.timeframe,
          formCode: step.form,
          legalBasis: phaseDomain.legalBasis,
          sourceUrl: phaseDomain.sourceUrl ?? findSourceUrl(hk, HK_SOURCE_BEL26),
          sourceName: phaseDomain.legalBasis || HK_SOURCE_BEL26,
          verification: normalizeVerification(phaseDomain.researchStatus),
          repoRef: `${ev.id}.sequence.${step.step}`,
          jumpTab: 'events',
          jumpTargetId: ev.id,
        });
      });
    }
    if (ev) {
      checklist.push(buildChecklistFromEventDomain(ev, 'tax', 'Tax (IRD)'));
      checklist.push(buildChecklistFromEventDomain(ev, 'registry', 'Company Registry (CR)'));
      checklist.push(buildChecklistFromEventDomain(ev, 'audit', 'Audit & FS'));
    }

    const calendarRowIds: string[] = ['hk-cal-bir51', 'hk-cal-br'];
    const sourceNames: string[] = [HK_SOURCE_BEL26, HK_SOURCE_BR];

    if (hasStaff) {
      calendarRowIds.push('hk-cal-ir56efg', 'hk-cal-mpf');
      sourceNames.push(HK_SOURCE_ERE, HK_SOURCE_MPF);
      const ir56 = findCal(hk, 'hk-cal-ir56efg');
      if (ir56) checklist.push(buildChecklistFromCal(hk, ir56, 'Tax (IRD)'));
      const mpf = findCal(hk, 'hk-cal-mpf');
      if (mpf) checklist.push(buildChecklistFromCal(hk, mpf, 'Retain / Ongoing'));
      if (cessation) {
        checklist.push(
          buildChecklistFromEventDomain(cessation, 'tax', 'Tax (IRD)', 'Cessation & staff')
        );
      }
    }

    caveats.push(
      'Block Extension Scheme automatically withdrawn upon liquidation (bel26e.pdf para 25) — BIR51 due within 1 month of withdrawal notice. Exempt from Part 4AA mandatory e-filing.'
    );
    if (solvency === 'yes') {
      caveats.push(
        'Alternative: If the defunct solvent company has no liabilities, consider Company Deregistration (evt-deregistration, IR1263 + NDR1) instead of full MVL. Verify Cap. 32 s. 239 final-meeting notice directly.'
      );
    } else if (solvency === 'no') {
      caveats.push(
        useS228a
          ? 's. 228A Special Procedure selected: Directors file NW2 & appoint provisional liquidator; creditors’ meeting within 28 days (verify s. 248 final-meeting notice directly on Cap. 32).'
          : 'Standard CVL path: Creditors’ meeting held same/next day after SR (verify s. 248 final-meeting notice directly on Cap. 32).'
      );
    }

    const eventIds = unique([
      primaryEventId,
      'evt-cessation',
      ...(solvency === 'yes' ? ['evt-deregistration'] : []),
    ]);

    const highlights: Agent0Highlights = {
      active: true,
      summary: `Liquidation · ${ev?.name ?? primaryEventId}${useS228a ? ' (s. 228A)' : ''}`,
      calendarRowIds: unique(calendarRowIds),
      primaryCalendarRowId: 'hk-cal-bir51',
      autoExpandPanels: ['fyeRef'],
      checklistIds: ['hk-chk-1', 'hk-chk-3'],
      specialRuleTitles: [],
      eventIds,
      primaryEventId,
      eventDomainFocus: ['tax', 'registry', 'audit'],
      comparisonRowKeys: ['filingDeadline', 'paymentDeadline', 'auditRequired'],
      comparisonCountryIds: ['hk'],
      sourceNames: unique(sourceNames),
      updateCategories: ['Block Extension'],
      activeAgentIds: MASTER_AGENT_ROSTER.map((a) => a.id),
    };

    return {
      headline: `Recommended Path: ${ev?.name ?? primaryEventId} (${ev?.headlineDeadline ?? ''})`,
      caveats,
      checklist,
      highlights,
      badgeCounts: computeBadgeCounts(highlights),
    };
  }

  // =========================================================================
  // PURPOSE 3: change-fye
  // =========================================================================
  if (purposeId === 'change-fye') {
    const ev = findEvent('evt-fye-change');
    const scope = answers.fyeScope ?? 'single';
    const over18m = answers.extendedOver18m === 'yes';
    const within5y = answers.extendedWithin5y === 'yes';
    const newCode = answers.newFyeCode ?? profile.fyeCode;
    const isPrivate =
      profile.entityType === 'private-limited' || profile.entityType === 'dormant';

    const checklist: Agent0ChecklistItem[] = [];
    if (ev?.sequence) {
      ev.sequence.forEach((step) => {
        const phase: Agent0ChecklistItem['phase'] =
          step.step === 1
            ? 'Board / Liquidator'
            : step.step === 2
              ? 'Company Registry (CR)'
              : step.step === 3
                ? 'Audit & FS'
                : 'Tax (IRD)';
        const phaseDomain = getEventPhaseDomain(ev, phase);
        checklist.push({
          id: `chk-fye-step-${step.step}`,
          phase,
          title: `Step ${step.step}: ${step.label}`,
          deadlineWindow:
            step.step === 2 && isPrivate
              ? 'NO Form NAC4 (Private Co. — retain internally)'
              : step.timeframe,
          formCode: step.step === 2 && isPrivate ? 'Board Resolution' : step.form,
          legalBasis: phaseDomain.legalBasis,
          sourceUrl: phaseDomain.sourceUrl ?? findSourceUrl(hk, HK_SOURCE_BEL26),
          sourceName: phaseDomain.legalBasis || HK_SOURCE_BEL26,
          verification: normalizeVerification(phaseDomain.researchStatus),
          repoRef: `${ev.id}.sequence.${step.step}`,
          jumpTab: 'events',
          jumpTargetId: ev.id,
        });
      });
    }

    const oldDeadline =
      profile.fyeCode === 'M' ? yr.mProfit : profile.fyeCode === 'D' ? yr.dDate : yr.nDate;
    const newDeadline =
      newCode === 'M' ? yr.mProfit : newCode === 'D' ? yr.dDate : yr.nDate;

    const bir51Row = findCal(hk, 'hk-cal-bir51');
    if (bir51Row) {
      checklist.push(
        buildChecklistFromCal(
          hk,
          bir51Row,
          'Tax (IRD)',
          `Old ${profile.fyeCode}: ${oldDeadline} → New ${newCode}: ${newDeadline}`,
          `Update Basis Period & BIR51 Code (${profile.fyeCode} → ${newCode})`
        )
      );
    }

    if (isPrivate) {
      caveats.push(
        'Private company: NO Form NAC4 is filed with the Companies Registry (retain Directors’ Resolution internally).'
      );
    } else {
      caveats.push(
        'Public / Guarantee company: Form NAC4 must be filed with CR ≤ 15 days after the resolution (Cap. 622 s. 371).'
      );
    }

    if (over18m) {
      caveats.push(
        'Warning: Cap. 622 s. 371(5) caps the extended Accounting Reference Period (ARP) at an 18-month maximum.'
      );
    }

    if (within5y) {
      caveats.push(
        'Cap. 622 s. 371(6)–(7): 5-year repeat-extension limit applies, with a holding-company alignment exception (or members’ resolution).'
      );
    }

    if (scope === 'group') {
      caveats.push(
        'Group FYE change: Cap. 622 s. 371(6)–(7) allows repeat extension within 5 years for holding-company alignment. However, HK Profits Tax (BIR51) is filed entity-by-entity (no consolidated group return).'
      );
    }

    const calendarRowIds = [
      'hk-cal-bir51',
      ...(scope === 'group' ? ['hk-cal-tp', 'hk-cal-beps-notify'] : []),
    ];

    const highlights: Agent0Highlights = {
      active: true,
      summary: `Change FYE (${scope === 'group' ? 'Group' : 'Single'}) · ${profile.fyeCode} → ${newCode} Code`,
      calendarRowIds: unique(calendarRowIds),
      primaryCalendarRowId: 'hk-cal-bir51',
      autoExpandPanels: ['fyeRef'],
      checklistIds: ['hk-chk-1', 'hk-chk-2'],
      specialRuleTitles: [],
      eventIds: ['evt-fye-change'],
      primaryEventId: 'evt-fye-change',
      eventDomainFocus: ['tax', 'registry', 'audit'],
      comparisonRowKeys: ['filingFrequency', 'filingDeadline', 'fsSubmission'],
      comparisonCountryIds: ['hk'],
      sourceNames: unique([
        HK_SOURCE_BEL26,
        ...(scope === 'group' ? [HK_SOURCE_TP, HK_SOURCE_BEPS] : []),
      ]),
      updateCategories: ['Block Extension'],
      activeAgentIds: ['orchestrator', 'agent-tax', 'agent-cr', 'agent-audit', 'agent-integration'],
    };

    return {
      headline: `Change FYE (${scope === 'group' ? 'Group Alignment' : 'Single Company'}): ${profile.fyeCode} → ${newCode} · ${isPrivate ? 'No Form NAC4' : 'Form NAC4 ≤ 15 days'}`,
      caveats,
      checklist,
      highlights,
      badgeCounts: computeBadgeCounts(highlights),
    };
  }

  // =========================================================================
  // PURPOSE 4: deregister-dormant
  // =========================================================================
  if (purposeId === 'deregister-dormant') {
    const exitOpt = answers.exitOption ?? 'deregister';
    const primaryEventId =
      exitOpt === 'dormant'
        ? 'evt-dormant'
        : exitOpt === 'cessation-only'
          ? 'evt-cessation'
          : 'evt-deregistration';

    const ev = findEvent(primaryEventId);
    const checklist: Agent0ChecklistItem[] = [];

    if (ev?.sequence && ev.sequence.length > 0) {
      ev.sequence.forEach((step) => {
        const ownerLower = step.owner.toLowerCase();
        const phase: Agent0ChecklistItem['phase'] =
          ownerLower.includes('tax') || ownerLower.includes('ird')
            ? 'Tax (IRD)'
            : ownerLower.includes('audit')
              ? 'Audit & FS'
              : ownerLower.includes('cr') || ownerLower.includes('registry')
                ? 'Company Registry (CR)'
                : 'Board / Liquidator';
        const phaseDomain = getEventPhaseDomain(ev, phase);
        checklist.push({
          id: `chk-${ev.id}-step-${step.step}`,
          phase,
          title: `Step ${step.step}: ${step.label}`,
          deadlineWindow: step.timeframe,
          formCode: step.form,
          legalBasis: phaseDomain.legalBasis,
          sourceUrl: phaseDomain.sourceUrl ?? findSourceUrl(hk, HK_SOURCE_BR),
          sourceName: phaseDomain.legalBasis || HK_SOURCE_BR,
          verification: normalizeVerification(phaseDomain.researchStatus),
          repoRef: `${ev.id}.sequence.${step.step}`,
          jumpTab: 'events',
          jumpTargetId: ev.id,
        });
      });
    }
    if (ev) {
      checklist.push(buildChecklistFromEventDomain(ev, 'tax', 'Tax (IRD)'));
      checklist.push(buildChecklistFromEventDomain(ev, 'registry', 'Company Registry (CR)'));
    }

    const brRow = findCal(hk, 'hk-cal-br');
    if (brRow && exitOpt === 'dormant') {
      checklist.push(
        buildChecklistFromCal(
          hk,
          brRow,
          'Retain / Ongoing',
          brRow.deadlineWindowBadge,
          'Continue renewing Business Registration Certificate (BRC)'
        )
      );
    }

    if (exitOpt === 'deregister') {
      if (answers.inactive3mNoLiabilities === 'no') {
        caveats.push(
          'Cap. 622 s. 750(2) warning: Deregistration requires inactivity ≥ 3 months, zero outstanding liabilities, no ongoing legal proceedings, and unanimous members’ consent.'
        );
      }
      if (answers.hasHkProperty === 'yes') {
        caveats.push(
          'Warning: Company holds HK immovable property — deregistration is barred until disposed (any remaining property vests in HKSAR Government as bona vacantia under Cap. 622 s. 752).'
        );
      }
      caveats.push(
        'Deregistration (IR1263 + NDR1): IR1263 (+HK$270, ~21 work days SLA) → NDR1 (+HK$420, ≤3 mos of NNO). Note s. 752 bona vacantia warning and 7 yr / 6 yr record retention.'
      );
    } else if (exitOpt === 'dormant') {
      caveats.push(
        'Dormant companies (Cap. 622 s. 5) are exempt from NAR1, AGM, and statutory audit — but MUST still renew BRC and respond to IRD if a BIR51 is issued.'
      );
    }

    const specialRuleTitles =
      exitOpt === 'dormant' ? ['Audit Exemption for Dormant Companies'] : [];

    const highlights: Agent0Highlights = {
      active: true,
      summary: `${ev?.name ?? primaryEventId} (${ev?.headlineDeadline ?? ''})`,
      calendarRowIds: ['hk-cal-br', 'hk-cal-bir51'],
      primaryCalendarRowId: exitOpt === 'dormant' ? 'hk-cal-br' : 'hk-cal-bir51',
      autoExpandPanels: exitOpt === 'dormant' ? ['specialRules'] : [],
      checklistIds: ['hk-chk-1', 'hk-chk-3'],
      specialRuleTitles,
      eventIds: unique([primaryEventId, 'evt-cessation']),
      primaryEventId,
      eventDomainFocus: ['tax', 'registry', 'audit'],
      comparisonRowKeys: ['auditRequired', 'filingDeadline'],
      comparisonCountryIds: ['hk'],
      sourceNames: [HK_SOURCE_BR, HK_SOURCE_BEL26],
      updateCategories: ['BR Fees'],
      activeAgentIds: ['orchestrator', 'agent-tax', 'agent-cr', 'agent-audit'],
    };

    return {
      headline: `${ev?.name ?? primaryEventId}: ${ev?.headlineDeadline ?? ''}`,
      caveats,
      checklist,
      highlights,
      badgeCounts: computeBadgeCounts(highlights),
    };
  }

  // =========================================================================
  // PURPOSE 5: corporate-change
  // =========================================================================
  const subTypeMap: Record<NonNullable<Agent0Answers['changeSubType']>, string> = {
    name: 'evt-name-change',
    'reg-office': 'evt-reg-office',
    'biz-addr': 'evt-biz-addr',
    'biz-nature': 'evt-biz-nature',
    directors: 'evt-directors',
    shareholders: 'evt-shareholders',
    'share-cap': 'evt-share-cap',
    commencement: 'evt-commencement',
  };
  const changeSub = answers.changeSubType ?? 'name';
  const targetEventId = subTypeMap[changeSub];
  const ev = findEvent(targetEventId) ?? findEvent('evt-name-change')!;

  const checklist: Agent0ChecklistItem[] = [
    buildChecklistFromEventDomain(ev, 'registry', 'Company Registry (CR)'),
    buildChecklistFromEventDomain(ev, 'tax', 'Tax (IRD)'),
    buildChecklistFromEventDomain(ev, 'audit', 'Audit & FS'),
  ];

  const specialRuleTitles: string[] = [];
  const calendarRowIds: string[] = ['hk-cal-nar1'];
  const autoExpandPanels: Agent0Highlights['autoExpandPanels'] = [];

  if (changeSub === 'reg-office' && answers.sameRoAndBizAddr === 'no') {
    caveats.push(
      'Because Registered Office differs from Business Address, also file Form IRC 3111A with IRD Business Registration Office within 1 month.'
    );
  }
  if (changeSub === 'biz-addr' && answers.sameRoAndBizAddr === 'no') {
    caveats.push(
      'If Registered Office is also moving, file Form NR1 with CR within 15 days separately from IRC 3111A.'
    );
  }
  if (changeSub === 'biz-nature') {
    caveats.push('Change of Business Nature uses Form IRBR 193 (≤ 1 month) — NOT Form IRC 3111A.');
  }
  if (changeSub === 'shareholders') {
    calendarRowIds.push('hk-cal-stamp-duty');
    const stampRow = findCal(hk, 'hk-cal-stamp-duty');
    if (stampRow) checklist.push(buildChecklistFromCal(hk, stampRow, 'Tax (IRD)'));
    if (answers.hasTaxLossesCarriedForward === 'yes') {
      specialRuleTitles.push('Tax Loss Carry-Forward & Anti-Avoidance');
      autoExpandPanels.push('specialRules');
      caveats.push(
        'IRO s. 61B warning: Shareholding changes with carried-forward tax losses may be challenged if the sole/dominant purpose is obtaining a tax benefit.'
      );
    }
  }
  if (changeSub === 'commencement') {
    calendarRowIds.push('hk-cal-bir51', 'hk-cal-br');
    const bir51Row = findCal(hk, 'hk-cal-bir51');
    if (bir51Row) {
      checklist.push(
        buildChecklistFromCal(
          hk,
          bir51Row,
          'Tax (IRD)',
          '3 mos from issue date (~18 mos post-incorp.)',
          'First Profits Tax Return (BIR51)'
        )
      );
    }
  }

  const highlights: Agent0Highlights = {
    active: true,
    summary: `Corporate Change · ${ev.name} (${ev.headlineDeadline ?? ''})`,
    calendarRowIds: unique(calendarRowIds),
    primaryCalendarRowId: calendarRowIds[0],
    autoExpandPanels,
    checklistIds: ['hk-chk-7'],
    specialRuleTitles,
    eventIds: [ev.id],
    primaryEventId: ev.id,
    eventDomainFocus: ['tax', 'registry', 'audit'],
    comparisonRowKeys: ['auditRequired', 'fsSubmission'],
    comparisonCountryIds: ['hk'],
    sourceNames: [HK_SOURCE_NAR1, HK_SOURCE_CR_FEES],
    updateCategories: ['BR Fees'],
    activeAgentIds: ['orchestrator', 'agent-tax', 'agent-cr', 'agent-audit', 'agent-integration'],
  };

  return {
    headline: `${ev.name}: ${ev.headlineDeadline ?? 'See domain deadlines'}`,
    caveats,
    checklist,
    highlights,
    badgeCounts: computeBadgeCounts(highlights),
  };
}

export interface HkTaxClassification {
  fyeCode: FyeCode;
  fyeMonthPreset: string;
  taxYear: string;
  taxYearEnd: string;
  ruleBasis: 'fye-date' | 'incorporation-date' | 'cessation-date';
  isFirstPtrEstimate: boolean;
  estimatedFirstPtrIssue?: string;
  blockExtEligible: boolean;
  eFilingBonusEligible: boolean;
  isPendingCircular: boolean;
  explanation: string;
  notes: string[];
}

export function fyeDateToPreset(dateStr: string): string {
  const d = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(d.getTime())) return 'mar-31';
  const month = d.getMonth() + 1;
  const day = d.getDate();
  if (month === 3 && day === 31) return 'mar-31';
  if (month <= 3) return 'jan-mar';
  if (month === 12 && day === 31) return 'dec-31';
  if (month === 12) return 'dec-other';
  return 'apr-nov';
}

export function classifyHkClient(input: {
  fyeDate?: string;
  incorporationDate?: string;
  cessationDate?: string;
  hasTaxRep: boolean;
  expectedProfitOrLoss?: 'profit' | 'loss' | 'unsure';
  inLiquidation?: boolean;
  isFirstPtr?: boolean;
}): HkTaxClassification | null {
  const refDateStr = input.cessationDate || input.fyeDate || input.incorporationDate;
  if (!refDateStr) return null;

  const d = new Date(`${refDateStr}T00:00:00`);
  if (Number.isNaN(d.getTime())) return null;

  const year = d.getFullYear();
  const month = d.getMonth() + 1; // 1..12
  const yaStartYear = month >= 4 ? year : year - 1;
  const yaEndYear = yaStartYear + 1;
  const taxYear = `${yaStartYear}/${String(yaEndYear).slice(-2)}`;
  const taxYearEnd = `${yaEndYear}-03-31`;

  const fyeCode: FyeCode = month === 12 ? 'D' : month <= 3 ? 'M' : 'N';
  const fyeMonthPreset = fyeDateToPreset(refDateStr);
  const isPendingCircular = HK_TAX_YEAR_META[taxYear]?.isPending ?? yaStartYear >= 2026;

  const notes: string[] = [];
  let ruleBasis: HkTaxClassification['ruleBasis'] = 'fye-date';
  let isFirstPtrEstimate = Boolean(input.isFirstPtr);
  let estimatedFirstPtrIssue: string | undefined;

  if (input.cessationDate) {
    ruleBasis = 'cessation-date';
    notes.push('Notify BRO of cessation via Form IRC 3113 within 1 month (Cap. 310 s. 8(2)).');
  } else if (!input.fyeDate && input.incorporationDate) {
    ruleBasis = 'incorporation-date';
    isFirstPtrEstimate = true;
    const est = new Date(d);
    est.setMonth(est.getMonth() + 18);
    estimatedFirstPtrIssue = est.toISOString().slice(0, 10);
    notes.push('First BIR51 is typically issued ~18 months after incorporation with a 3-month filing window (max first ARP 18 mos, Cap. 622 s. 371(5)).');
  }

  const isLoss = input.expectedProfitOrLoss === 'loss';
  const blockExtEligible =
    input.hasTaxRep && !input.inLiquidation && !isFirstPtrEstimate && fyeCode !== 'N';
  const eFilingBonusEligible =
    input.hasTaxRep && !input.inLiquidation && !isFirstPtrEstimate && !(fyeCode === 'M' && isLoss);

  if (input.inLiquidation) {
    notes.push('Block Extension Scheme withdrawn on liquidation (bel26e.pdf para 25).');
  } else if (fyeCode === 'M' && isLoss) {
    notes.push('+1 mo voluntary e-filing extension excluded for M-code loss cases (bel26e.pdf para 7, 18–20).');
  } else if (!input.hasTaxRep) {
    notes.push('Block Extension Scheme & +1 mo e-filing bonus require a tax representative.');
  }

  if (isPendingCircular) {
    notes.push('2026/27 circular pending · Ref: Y/A 2025/26 (bel26e.pdf).');
  }

  const codeRangeLabel =
    fyeCode === 'M' ? '1 Jan – 31 Mar' : fyeCode === 'D' ? '1 Dec – 31 Dec' : '1 Apr – 30 Nov';
  const explanation =
    ruleBasis === 'incorporation-date'
      ? `Based on incorporation date ${refDateStr}, first PTR is estimated around ${estimatedFirstPtrIssue ?? '18 months post-incorporation'} (no Block Extension on first PTR).`
      : `${refDateStr} falls in ${codeRangeLabel} → Y/A ${taxYear} (Tax Year End: ${taxYearEnd}) · IRD ${fyeCode} Code.`;

  return {
    fyeCode,
    fyeMonthPreset,
    taxYear,
    taxYearEnd,
    ruleBasis,
    isFirstPtrEstimate,
    estimatedFirstPtrIssue,
    blockExtEligible,
    eFilingBonusEligible,
    isPendingCircular,
    explanation,
    notes,
  };
}

export interface ParsedIntakePreview {
  rawInput: string;
  jurisdictionId: string;
  purposeId: Agent0PurposeId;
  entityType?: Agent0EntityType;
  eventType: 'ongoing' | 'new-incorporation' | 'cessation' | 'liquidation' | 'change-fye' | 'compare';
  dateMode: Agent0DateMode;
  detectedDate?: string;
  detectedDateLabel?: string;
  classification: HkTaxClassification | null;
  extractedFlags: {
    isFirstPtr?: 'yes' | 'no';
    expectedProfitOrLoss?: 'profit' | 'loss' | 'unsure';
    wantsEFiling?: 'yes' | 'no' | 'mandatory-mne';
    hasEmployees?: 'yes' | 'no';
    isMne750m?: 'yes' | 'no';
    inLiquidation?: 'yes' | 'no';
  };
  missingQuestions: {
    id: string;
    label: string;
    options: { label: string; apply: Partial<Agent0Answers> & { hasTaxRep?: boolean } }[];
  }[];
  caveat?: string;
}

const MONTH_NAME_MAP: Record<string, number> = {
  jan: 1, january: 1,
  feb: 2, february: 2,
  mar: 3, march: 3,
  apr: 4, april: 4,
  may: 5,
  jun: 6, june: 6,
  jul: 7, july: 7,
  aug: 8, august: 8,
  sep: 9, sept: 9, september: 9,
  oct: 10, october: 10,
  nov: 11, november: 11,
  dec: 12, december: 12,
};

function extractDateFromPrompt(text: string): { date: string; label: string } | null {
  // ISO: YYYY-MM-DD
  const isoMatch = text.match(/\b(20\d{2})-(0?[1-9]|1[0-2])-(0?[1-9]|[12]\d|3[01])\b/);
  if (isoMatch) {
    const y = isoMatch[1];
    const m = isoMatch[2].padStart(2, '0');
    const d = isoMatch[3].padStart(2, '0');
    return { date: `${y}-${m}-${d}`, label: `${y}-${m}-${d}` };
  }

  // Chinese: 2025年6月 or 2025年6月15日 or 12月31日
  const zhFull = text.match(/(20\d{2})\s*年\s*(\d{1,2})\s*月(?:\s*(\d{1,2})\s*[日號])?/);
  if (zhFull) {
    const y = zhFull[1];
    const m = zhFull[2].padStart(2, '0');
    const d = (zhFull[3] ?? '01').padStart(2, '0');
    return { date: `${y}-${m}-${d}`, label: zhFull[0].trim() };
  }
  const zhMonthDay = text.match(/(\d{1,2})\s*月\s*(\d{1,2})\s*[日號]/);
  if (zhMonthDay) {
    const mNum = Number(zhMonthDay[1]);
    const y = mNum <= 3 ? 2026 : 2025;
    const m = String(mNum).padStart(2, '0');
    const d = zhMonthDay[2].padStart(2, '0');
    return { date: `${y}-${m}-${d}`, label: zhMonthDay[0].trim() };
  }

  // English: 31 March 2026 / 31 Mar / May 2025
  const enDayMonth = text.match(
    /\b(\d{1,2})\s+(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t|tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)(?:\s+(20\d{2}))?\b/i
  );
  if (enDayMonth) {
    const d = enDayMonth[1].padStart(2, '0');
    const mNum = MONTH_NAME_MAP[enDayMonth[2].toLowerCase()];
    const y = enDayMonth[3] ? Number(enDayMonth[3]) : mNum <= 3 ? 2026 : 2025;
    return {
      date: `${y}-${String(mNum).padStart(2, '0')}-${d}`,
      label: enDayMonth[0].trim(),
    };
  }

  const enMonthYear = text.match(
    /\b(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t|tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\s+(20\d{2})\b/i
  );
  if (enMonthYear) {
    const mNum = MONTH_NAME_MAP[enMonthYear[1].toLowerCase()];
    const y = Number(enMonthYear[2]);
    return {
      date: `${y}-${String(mNum).padStart(2, '0')}-01`,
      label: enMonthYear[0].trim(),
    };
  }

  return null;
}

export function parseClientPrompt(input: string): ParsedIntakePreview {
  const raw = input.trim();
  const lower = raw.toLowerCase();

  // Jurisdiction detection
  let jurisdictionId = 'hk';
  if (/(uae|dubai|abu dhabi|emirates|阿聯酋|迪拜|杜拜|\bae\b)/i.test(raw)) {
    jurisdictionId = 'ae';
  } else if (/(australia|sydney|melbourne|澳洲|澳大利亞|\bau\b)/i.test(raw)) {
    jurisdictionId = 'au';
  } else if (/(united kingdom|\buk\b|britain|london|英國|\bgb\b)/i.test(raw)) {
    jurisdictionId = 'gb';
  } else if (/(hong kong|\bhk\b|香港)/i.test(raw)) {
    jurisdictionId = 'hk';
  }

  // Purpose & eventType detection
  let purposeId: Agent0PurposeId = 'hk-ptr-filing';
  let eventType: ParsedIntakePreview['eventType'] = 'ongoing';
  let dateMode: Agent0DateMode = 'fye';

  if (/(compare|comparison|versus|\bvs\b|比較|對比)/i.test(raw) || ((lower.includes('hk') || lower.includes('香港')) && /(\buae\b|\bau\b|\buk\b|australia|英國|澳洲|阿聯酋)/i.test(raw))) {
    purposeId = 'global-compare';
    eventType = 'compare';
  } else if (/(change.*(?:fye|year\s*end)|改年結|更改年結|轉年結)/i.test(raw)) {
    purposeId = 'change-fye';
    eventType = 'change-fye';
  } else if (/(deregister|de-register|dormant|close.*company|stop operating|停業|不營運|撤銷註冊|休眠|註銷)/i.test(raw)) {
    purposeId = 'deregister-dormant';
    eventType = 'cessation';
    dateMode = 'cessation';
  } else if (/(liquidat|wind(?:ing)?\s*up|insolven|s\.?\s*228a|清盤|破產)/i.test(raw)) {
    purposeId = 'liquidation';
    eventType = 'liquidation';
    dateMode = 'cessation';
  } else if (/(change.*(director|address|name|shareholder)|rename|relocat|轉董事|改名|改地址)/i.test(raw)) {
    purposeId = 'corporate-change';
    eventType = 'ongoing';
  }

  // Entity type hint
  let entityType: Agent0EntityType | undefined;
  if (/(partnership|合夥|合伙)/i.test(raw)) {
    entityType = 'partnership';
  } else if (/(sole\s*proprietor|獨資)/i.test(raw)) {
    entityType = 'sole-proprietorship';
  } else if (/(branch|non-hk company|part 16|分行|非香港公司)/i.test(raw)) {
    entityType = 'branch';
  } else if (/(dormant|休眠|不營運)/i.test(raw)) {
    entityType = 'dormant';
  } else if (/(guarantee|擔保)/i.test(raw)) {
    entityType = 'guarantee';
  }

  // New incorporation detection
  const isNewCorp = /(new company|incorporat|first (?:ptr|return|tax)|新公司|成立|第一次報稅|首次報稅)/i.test(raw);
  if (isNewCorp && purposeId === 'hk-ptr-filing') {
    eventType = 'new-incorporation';
    dateMode = 'incorporation';
  }

  // Flags
  const extractedFlags: ParsedIntakePreview['extractedFlags'] = {};
  if (isNewCorp) extractedFlags.isFirstPtr = 'yes';
  if (/(loss|虧損|蝕錢|蝕本)/i.test(raw)) extractedFlags.expectedProfitOrLoss = 'loss';
  else if (/(profit|賺錢|盈利|有利潤)/i.test(raw)) extractedFlags.expectedProfitOrLoss = 'profit';
  if (/(e-?fil|電子報稅|網上報稅)/i.test(raw)) extractedFlags.wantsEFiling = 'yes';
  if (/(staff|employee|mpf|員工|強積金)/i.test(raw)) extractedFlags.hasEmployees = 'yes';
  if (/(750m|beps|pillar\s*two|hkmtt|globe)/i.test(raw)) extractedFlags.isMne750m = 'yes';
  if (purposeId === 'liquidation') extractedFlags.inLiquidation = 'yes';

  const dateInfo = extractDateFromPrompt(raw);
  const classification =
    jurisdictionId === 'hk' && dateInfo
      ? classifyHkClient({
          fyeDate: dateMode === 'fye' ? dateInfo.date : undefined,
          incorporationDate: dateMode === 'incorporation' ? dateInfo.date : undefined,
          cessationDate: dateMode === 'cessation' ? dateInfo.date : undefined,
          hasTaxRep: true,
          expectedProfitOrLoss: extractedFlags.expectedProfitOrLoss,
          inLiquidation: extractedFlags.inLiquidation === 'yes',
          isFirstPtr: extractedFlags.isFirstPtr === 'yes',
        })
      : null;

  const missingQuestions: ParsedIntakePreview['missingQuestions'] = [];
  if (jurisdictionId === 'hk' && purposeId === 'hk-ptr-filing') {
    missingQuestions.push({
      id: 'tax-rep',
      label: 'Do you have a Tax Representative appointed?',
      options: [
        { label: 'Yes (Block Ext. eligible)', apply: { hasTaxRep: true } },
        { label: 'No (self-filing)', apply: { hasTaxRep: false } },
      ],
    });
    if (!extractedFlags.expectedProfitOrLoss && !isNewCorp) {
      missingQuestions.push({
        id: 'profit-loss',
        label: 'Expecting a profit or tax loss?',
        options: [
          { label: 'Profit', apply: { expectedProfitOrLoss: 'profit' } },
          { label: 'Tax Loss', apply: { expectedProfitOrLoss: 'loss' } },
        ],
      });
    }
  }

  let caveat: string | undefined;
  if (entityType === 'partnership') {
    caveat = 'Partnership uses Form BIR52 (two-tiered 7.5% / 15%); corporate NAR1 / s. 228A rules do not apply.';
  } else if (entityType === 'sole-proprietorship') {
    caveat = 'Sole Proprietorship reports on BIR60 Part 5 (two-tiered 7.5% / 15%); corporate NAR1 / audit rules do not apply.';
  } else if (entityType === 'branch') {
    caveat = 'Branch (Registered Non-HK Company, Cap. 622 Part 16) uses BIR51 + NN3 annual return (not NAR1).';
  } else if (jurisdictionId !== 'hk') {
    caveat = 'Rule-based match routed to verified multi-jurisdiction profile. Confirm exact dates against local tax authority notices.';
  }

  return {
    rawInput: raw,
    jurisdictionId,
    purposeId,
    entityType,
    eventType,
    dateMode,
    detectedDate: dateInfo?.date,
    detectedDateLabel: dateInfo?.label,
    classification,
    extractedFlags,
    missingQuestions,
    caveat,
  };
}

