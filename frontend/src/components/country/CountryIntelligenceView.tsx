import React, { useEffect, useMemo, useState } from 'react';
import {
  Building2,
  CheckSquare,
  ChevronDown,
  ChevronRight,
  Clock,
  Download,
  ExternalLink,
  Landmark,
  RotateCcw,
  Search,
  Sparkles,
  Square,
} from 'lucide-react';
import {
  HK_FYE_SIMULATIONS,
  type ComplianceCalendarRow,
  type CountryProfile,
  type DocRequirementStatus,
  type VerificationLabel,
} from '../../data/countryIntelligence';
import type { Agent0Highlights } from '../../data/agent0Engine';

export type FyeCode = 'M' | 'D' | 'N';
type DomainFilter = 'ALL' | 'TAX' | 'REGISTRY' | 'AUDIT' | 'EMPLOYER' | 'MPF';
type FreqFilter = 'ALL' | 'Annual' | 'Monthly' | 'Quarterly' | 'Event-Driven';

interface Props {
  country: CountryProfile;
  allCountries: CountryProfile[];
  onSelectCountry: (id: string) => void;
  selectedFyeCode?: FyeCode;
  onSelectFyeCode?: (code: FyeCode) => void;
  taxYear?: string;
  focusSection?: 'all' | 'calendar' | 'filing' | 'payment' | 'updates' | 'sources';
  agent0Highlights?: Agent0Highlights;
  focusRowId?: string;
  onReturnToAgent0?: () => void;
  onOpenRoadmap?: () => void;
  onResetAgent0?: () => void;
}

const verificationDot = (status: VerificationLabel) => {
  switch (status) {
    case 'Verified':
      return { color: 'bg-emerald-400', title: 'Verified — direct official source / circular' };
    case 'Partially Verified':
    case 'Pending Verification':
      return { color: 'bg-amber-400', title: `${status} — verify entity-specific / annual notice` };
    case 'Illustrative':
      return { color: 'bg-sky-400', title: 'Illustrative — reference only' };
    default:
      return { color: 'bg-slate-500', title: status };
  }
};

const docStatusBadge = (status: DocRequirementStatus) => {
  switch (status) {
    case 'Mandatory':
      return 'bg-rose-500/15 text-rose-300 border-rose-500/30';
    case 'Conditional':
      return 'bg-amber-500/15 text-amber-300 border-amber-500/30';
    case 'Depends on Taxpayer':
      return 'bg-sky-500/15 text-sky-300 border-sky-500/30';
    case 'Not Required':
    case 'Not Applicable':
      return 'bg-slate-800 text-slate-400 border-slate-700';
  }
};

const matchesDomain = (row: ComplianceCalendarRow, domain: DomainFilter): boolean => {
  if (domain === 'ALL') return true;
  const hay = `${row.category} ${row.taxType} ${row.obligation} ${row.agency ?? ''}`.toLowerCase();
  switch (domain) {
    case 'TAX':
      return (
        hay.includes('tax') ||
        hay.includes('payment') ||
        hay.includes('beps') ||
        hay.includes('transfer pricing') ||
        hay.includes('stamp duty') ||
        hay.includes('registration')
      );
    case 'REGISTRY':
      return (
        hay.includes('registry') ||
        hay.includes('nar1') ||
        row.agency?.toUpperCase() === 'CR' ||
        /\bcr\b/.test(hay)
      );
    case 'AUDIT':
      return hay.includes('audit') || hay.includes('financial statements') || hay.includes('record');
    case 'EMPLOYER':
      return hay.includes('employer') || hay.includes('payroll') || hay.includes('ir56') || hay.includes('bir56');
    case 'MPF':
      return hay.includes('mpf') || hay.includes('empf');
  }
};

const HK_BIR51_BY_YEAR: Record<
  string,
  { circularLabel: string; shortCircular: string; deadlines: Record<FyeCode, string> }
> = {
  '2025/26': {
    circularLabel: 'Y/A 2025/26 (bel26e.pdf)',
    shortCircular: 'Block Ext. 2025/26',
    deadlines: {
      M: '16 Nov 2026 (Loss: 1 Feb 2027)',
      D: '17 Aug 2026',
      N: '1 mo from issue (No Block Ext.)',
    },
  },
  '2024/25': {
    circularLabel: 'Y/A 2024/25 (bel25e.pdf)',
    shortCircular: 'Block Ext. 2024/25',
    deadlines: {
      M: '17 Nov 2025 (Loss: 2 Feb 2026)',
      D: '15 Aug 2025',
      N: '1 mo from issue (No Block Ext.)',
    },
  },
  '2026/27': {
    circularLabel: '2026/27 circular pending · Ref: Y/A 2025/26 (bel26e.pdf)',
    shortCircular: '2026/27 pending · Ref: bel26e',
    deadlines: {
      M: '16 Nov 2026 (Loss: 1 Feb 2027)',
      D: '17 Aug 2026',
      N: '1 mo from issue (No Block Ext.)',
    },
  },
};

const shortPaymentBadge = (paymentDeadline: string) => {
  if (/no direct|no separate|no payment|n\/a/i.test(paymentDeadline)) {
    return { text: '— N/A', muted: true };
  }
  const firstClause = paymentDeadline.split('.')[0].trim();
  const compact = firstClause.length > 48 ? `${firstClause.slice(0, 45)}…` : firstClause;
  return { text: compact, muted: false };
};

export const CountryIntelligenceView: React.FC<Props> = ({
  country,
  selectedFyeCode = 'M',
  onSelectFyeCode,
  taxYear = '2025/26',
  agent0Highlights,
  focusRowId,
  onReturnToAgent0,
  onOpenRoadmap,
  onResetAgent0,
}) => {
  const [domainFilter, setDomainFilter] = useState<DomainFilter>('ALL');
  const [freqFilter, setFreqFilter] = useState<FreqFilter>('ALL');
  const [search, setSearch] = useState('');
  const [expandedRowId, setExpandedRowId] = useState<string | null>(null);
  const [checkedIds, setCheckedIds] = useState<Record<string, boolean>>({});
  const [openPanel, setOpenPanel] = useState<Record<string, boolean>>({
    fyeRef: false,
    filingMatrix: false,
    paymentRules: false,
    specialRules: false,
  });

  const isAgent0Active = Boolean(agent0Highlights?.active);
  const highlightedRowIds = agent0Highlights?.active ? agent0Highlights.calendarRowIds : [];
  const highlightedChecklistIds = agent0Highlights?.active ? agent0Highlights.checklistIds : [];
  const highlightedSpecialRules = agent0Highlights?.active ? agent0Highlights.specialRuleTitles : [];

  const highlightSignature = agent0Highlights?.active
    ? `${agent0Highlights.summary}|${agent0Highlights.primaryCalendarRowId ?? ''}|${agent0Highlights.autoExpandPanels.join(',')}`
    : '';

  useEffect(() => {
    if (!agent0Highlights?.active && !focusRowId) return;
    setDomainFilter('ALL');
    setFreqFilter('ALL');
    setSearch('');
    const targetRow = focusRowId ?? agent0Highlights?.primaryCalendarRowId;
    if (targetRow) {
      setExpandedRowId(targetRow);
    }
    if (agent0Highlights?.active && agent0Highlights.autoExpandPanels.length > 0) {
      setOpenPanel((prev) => {
        const next = { ...prev };
        for (const p of agent0Highlights.autoExpandPanels) {
          next[p] = true;
        }
        return next;
      });
    }
  }, [highlightSignature, focusRowId]);

  const availableDomains = useMemo<DomainFilter[]>(() => {
    const candidates: DomainFilter[] = ['TAX', 'REGISTRY', 'AUDIT', 'EMPLOYER', 'MPF'];
    return ['ALL', ...candidates.filter((d) => country.calendar.some((r) => matchesDomain(r, d)))];
  }, [country.calendar]);

  const effectiveDomain: DomainFilter = availableDomains.includes(domainFilter)
    ? domainFilter
    : 'ALL';

  const availableFrequencies = useMemo<FreqFilter[]>(() => {
    const candidates: FreqFilter[] = ['Annual', 'Monthly', 'Quarterly', 'Event-Driven'];
    return ['ALL', ...candidates.filter((f) => country.calendar.some((r) => r.frequency === f))];
  }, [country.calendar]);

  const effectiveFreq: FreqFilter = availableFrequencies.includes(freqFilter)
    ? freqFilter
    : 'ALL';

  const hkBir51YearData = HK_BIR51_BY_YEAR[taxYear] ?? HK_BIR51_BY_YEAR['2025/26'];

  const getPrimaryDeadline = (row: ComplianceCalendarRow): string => {
    if (country.id === 'hk' && row.deadlineByFyeCode?.[selectedFyeCode]) {
      return hkBir51YearData.deadlines[selectedFyeCode] ?? row.deadlineByFyeCode[selectedFyeCode]!;
    }
    return row.deadlineWindowBadge ?? row.filingDeadline;
  };

  const getExtensionChip = (row: ComplianceCalendarRow): string | null => {
    if (country.id === 'hk' && row.deadlineByFyeCode?.[selectedFyeCode]) {
      if (selectedFyeCode === 'N') return 'N Code · No Block Ext.';
      if (selectedFyeCode === 'D') return `D Code · ${hkBir51YearData.shortCircular}`;
      return `M Code · ${hkBir51YearData.shortCircular} · +1 mo vol. e-file (non-loss)`;
    }
    return row.extensionInfo ?? null;
  };

  const filteredCalendar = useMemo(() => {
    const q = search.trim().toLowerCase();
    return country.calendar.filter((row) => {
      if (!matchesDomain(row, effectiveDomain)) return false;
      if (effectiveFreq !== 'ALL' && row.frequency !== effectiveFreq) return false;
      if (!q) return true;
      return (
        row.taxType.toLowerCase().includes(q) ||
        row.obligation.toLowerCase().includes(q) ||
        (row.formCode ?? '').toLowerCase().includes(q) ||
        (row.agency ?? '').toLowerCase().includes(q) ||
        row.requiredDocuments.toLowerCase().includes(q) ||
        row.filingDeadline.toLowerCase().includes(q)
      );
    });
  }, [country.calendar, effectiveDomain, effectiveFreq, search]);

  // Action Horizon cards (strictly date-first!)
  const taxFilingRow = useMemo(
    () =>
      country.calendar.find((r) => r.id === 'hk-cal-bir51') ??
      country.calendar.find((r) => matchesDomain(r, 'TAX')),
    [country.calendar]
  );

  const registryRow = useMemo(
    () => country.calendar.find((r) => matchesDomain(r, 'REGISTRY')),
    [country.calendar]
  );

  const nextTaxFilingDate = taxFilingRow
    ? getPrimaryDeadline(taxFilingRow)
    : country.summary.nextFilingSummary;

  const nextTaxFilingSub = taxFilingRow
    ? country.id === 'hk' && taxFilingRow.deadlineByFyeCode?.[selectedFyeCode]
      ? `${taxFilingRow.formCode ?? 'BIR51'} · ${selectedFyeCode} Code · ${hkBir51YearData.circularLabel}`
      : `${taxFilingRow.formCode ?? taxFilingRow.taxType} · ${taxFilingRow.extensionInfo ?? taxFilingRow.frequency}`
    : country.taxAuthority;

  const nextRegistryDate = registryRow
    ? registryRow.deadlineWindowBadge ?? registryRow.filingDeadline
    : country.id === 'hk'
      ? 'Within 42 days of anniv.'
      : 'See local company registry';

  const nextRegistrySub = registryRow
    ? `${registryRow.formCode ?? registryRow.taxType} · ${registryRow.agency ?? 'Registry'}`
    : 'Statutory annual filing';

  const exportCalendarCsv = () => {
    const headers = [
      'Filing Date / Window',
      'Payment Deadline',
      'Form Code',
      'Agency',
      'Tax / Compliance',
      'Obligation',
      'Frequency',
      'Required Documents',
      'Verification',
      'Source URL',
    ];
    const escape = (v: string) => `"${v.replace(/"/g, '""')}"`;
    const rows = filteredCalendar.map((r) => [
      escape(getPrimaryDeadline(r)),
      escape(r.paymentDeadline),
      escape(r.formCode ?? ''),
      escape(r.agency ?? ''),
      escape(r.taxType),
      escape(r.obligation),
      escape(r.frequency),
      escape(r.requiredDocuments),
      escape(r.verification),
      escape(r.sourceUrl),
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `atlas-${country.id}-deadlines-${taxYear.replace('/', '-')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const togglePanel = (key: string) => {
    setOpenPanel((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const toggleCheck = (id: string) => {
    setCheckedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 px-3.5 py-2.5 text-xs">
        <div className="text-slate-700 dark:text-slate-300">
          <strong className="text-slate-900 dark:text-slate-100">Complete Reference Database:</strong>{' '}
          Showing all statutory M / D / N code deadlines and citations for audit completeness.
        </div>
        {onOpenRoadmap && (
          <button
            type="button"
            onClick={onOpenRoadmap}
            className="inline-flex items-center gap-1.5 rounded-md bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-500 transition-colors cursor-pointer shrink-0"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Open My Personalized Roadmap
          </button>
        )}
      </div>

      {isAgent0Active && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-indigo-400/40 bg-indigo-500/10 px-3 py-2 text-xs text-indigo-100">
          <div className="flex items-center gap-2 min-w-0">
            <Sparkles className="w-3.5 h-3.5 text-indigo-300 shrink-0" />
            <span className="truncate">
              <strong className="text-indigo-200">Highlighted by Agent 0:</strong>{' '}
              {agent0Highlights?.summary}
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {onReturnToAgent0 && (
              <button
                type="button"
                onClick={onReturnToAgent0}
                className="text-[11px] text-indigo-200 hover:text-white hover:underline font-medium"
              >
                Back to Agent 0
              </button>
            )}
            {onResetAgent0 && (
              <button
                type="button"
                onClick={onResetAgent0}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded border border-indigo-400/40 bg-indigo-500/15 text-[11px] text-indigo-200 hover:bg-indigo-500/25 transition"
              >
                <RotateCcw className="w-3 h-3" /> Reset
              </button>
            )}
          </div>
        </div>
      )}

      {/* 1. 3-Card Date-First Action Horizon Strip */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
        <div className="rounded-lg border border-sky-500/35 bg-sky-500/10 p-3.5 space-y-1">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-sky-300">
              <Landmark className="w-3.5 h-3.5" />
              Next Tax Filing
            </span>
            {taxFilingRow?.formCode && (
              <span className="px-1.5 py-0.5 rounded bg-sky-500/20 border border-sky-500/35 text-sky-200 font-mono text-[10px]">
                {taxFilingRow.formCode}
              </span>
            )}
          </div>
          <div className="text-sm font-bold text-white tabular-nums leading-snug">
            {nextTaxFilingDate}
          </div>
          <div className="text-[11px] text-sky-200/80">{nextTaxFilingSub}</div>
        </div>

        <div className="rounded-lg border border-amber-500/35 bg-amber-500/10 p-3.5 space-y-1">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-amber-300">
              <Clock className="w-3.5 h-3.5" />
              Next Tax Payment
            </span>
            <span className="text-[10px] text-amber-200/80 font-medium">
              Separate from Filing
            </span>
          </div>
          <div className="text-sm font-bold text-amber-100 tabular-nums leading-snug">
            {country.summary.nextPaymentSummary}
          </div>
          <div className="text-[11px] text-amber-200/80">
            CIT Headline: {country.summary.headlineRate}
          </div>
        </div>

        <div className="rounded-lg border border-emerald-500/35 bg-emerald-500/10 p-3.5 space-y-1">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-emerald-300">
              <Building2 className="w-3.5 h-3.5" />
              Next Registry / Statutory
            </span>
            {registryRow?.formCode && (
              <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 border border-emerald-500/35 text-emerald-200 font-mono text-[10px]">
                {registryRow.formCode}
              </span>
            )}
          </div>
          <div className="text-sm font-bold text-emerald-100 tabular-nums leading-snug">
            {nextRegistryDate}
          </div>
          <div className="text-[11px] text-emerald-200/80">{nextRegistrySub}</div>
        </div>
      </section>

      {/* 2. Deadline-First Master Table + Clean Filter Bar */}
      <section className="rounded-lg border border-slate-800 bg-slate-900/50 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-white">
              Normal Deadlines (BAU) — {country.flag} {country.name}
            </h2>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Filing Date / Window is shown first for every obligation. Click any row to expand full checklist, statutory notes, and source details.
            </p>
          </div>
          <button
            onClick={exportCalendarCsv}
            className="inline-flex items-center gap-1.5 rounded-md border border-sky-500/40 bg-sky-500/15 px-2.5 py-1.5 text-xs font-medium text-sky-300 hover:bg-sky-500/25 transition"
          >
            <Download className="w-3.5 h-3.5" /> Export CSV
          </button>
        </div>

        {/* Filter Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1 border-t border-slate-800/80">
          <div className="flex flex-wrap items-center gap-1.5">
            {availableDomains.map((d) => (
              <button
                key={d}
                onClick={() => setDomainFilter(d)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-medium border transition ${
                  effectiveDomain === d
                    ? 'bg-sky-500/20 text-sky-200 border-sky-500/45'
                    : 'bg-slate-950/60 text-slate-300 border-slate-700 hover:bg-slate-800'
                }`}
              >
                {d}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {availableFrequencies.map((f) => (
              <button
                key={f}
                onClick={() => setFreqFilter(f)}
                className={`px-2 py-1 rounded-md text-[11px] border transition ${
                  effectiveFreq === f
                    ? 'bg-slate-700 text-white border-slate-500'
                    : 'bg-slate-950/50 text-slate-400 border-slate-800 hover:bg-slate-800/70 hover:text-slate-200'
                }`}
              >
                {f === 'ALL' ? 'All Freq' : f}
              </button>
            ))}
          </div>

          <div className="relative min-w-[200px] flex-1 max-w-xs">
            <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search form, obligation, agency..."
              className="w-full rounded-md border border-slate-700 bg-slate-950 pl-8 pr-2.5 py-1 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-sky-500"
            />
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-700 text-slate-400 text-[11px] uppercase tracking-wider">
                <th className="py-2.5 pr-3 font-semibold min-w-[220px]">Filing Date / Window</th>
                <th className="py-2.5 pr-3 font-semibold min-w-[170px]">Payment Deadline</th>
                <th className="py-2.5 pr-3 font-semibold min-w-[140px]">Form / Filing</th>
                <th className="py-2.5 pr-3 font-semibold min-w-[200px]">Obligation &amp; Owner</th>
                <th className="py-2.5 font-semibold min-w-[115px] text-right">Docs &amp; Source</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {filteredCalendar.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-6 text-center text-slate-400">
                    No obligations match your current filters.
                  </td>
                </tr>
              ) : (
                filteredCalendar.map((row) => {
                  const isExpanded = expandedRowId === row.id;
                  const isHighlighted = highlightedRowIds.includes(row.id);
                  const primaryDate = getPrimaryDeadline(row);
                  const extChip = getExtensionChip(row);
                  const pay = shortPaymentBadge(row.paymentDeadline);
                  const dot = verificationDot(row.verification);

                  return (
                    <React.Fragment key={row.id}>
                      <tr
                        tabIndex={0}
                        aria-expanded={isExpanded}
                        onClick={() => setExpandedRowId(isExpanded ? null : row.id)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setExpandedRowId(isExpanded ? null : row.id);
                          }
                        }}
                        className={`cursor-pointer align-top transition-colors focus:outline-none focus:bg-slate-800/45 ${
                          isHighlighted
                            ? 'border-l-2 border-l-indigo-400 bg-indigo-500/10 hover:bg-indigo-500/15'
                            : isExpanded
                              ? 'bg-slate-800/45'
                              : 'hover:bg-slate-800/30'
                        }`}
                      >
                        {/* Col 1: Filing Date / Window */}
                        <td className="py-3 pl-2 pr-3">
                          <div className="inline-block rounded-md border border-sky-500/35 bg-sky-500/10 px-2 py-1 font-mono text-[11px] font-semibold text-sky-200 tabular-nums leading-snug">
                            {primaryDate}
                          </div>
                          {extChip && (
                            <div className="mt-1">
                              <span className="inline-block px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 text-[10px] text-slate-300">
                                {extChip}
                              </span>
                            </div>
                          )}
                        </td>

                        {/* Col 2: Payment Deadline */}
                        <td className="py-3 pr-3">
                          {pay.muted ? (
                            <span className="text-slate-500 text-[11px]">{pay.text}</span>
                          ) : (
                            <span className="inline-block rounded-md border border-amber-500/30 bg-amber-500/10 px-2 py-1 text-[11px] font-medium text-amber-200 tabular-nums leading-snug">
                              {pay.text}
                            </span>
                          )}
                        </td>

                        {/* Col 3: Form / Filing */}
                        <td className="py-3 pr-3">
                          <div className="inline-block px-2 py-0.5 rounded bg-slate-800 border border-slate-700 font-mono text-[11px] font-semibold text-white">
                            {row.formCode ?? row.taxType}
                          </div>
                          <div className="text-[10px] text-slate-400 mt-1">{row.frequency}</div>
                        </td>

                        {/* Col 4: Obligation & Owner */}
                        <td className="py-3 pr-3">
                          <div className="font-medium text-slate-100 leading-snug flex flex-wrap items-center gap-1.5">
                            <span>{row.obligation}</span>
                            {isHighlighted && (
                              <span className="inline-flex items-center gap-0.5 px-1.5 py-0.2 rounded border border-indigo-400/40 bg-indigo-500/20 text-[9px] font-semibold text-indigo-200">
                                Agent 0
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-700/80 text-[10px] font-medium text-slate-300">
                              {row.agency ?? country.taxAuthority}
                            </span>
                            <span className="text-[10px] text-slate-500">{row.taxType}</span>
                            <span
                              className={`w-1.5 h-1.5 rounded-full shrink-0 ${dot.color}`}
                              title={dot.title}
                              aria-label={dot.title}
                            />
                          </div>
                        </td>

                        {/* Col 5: Docs & Source */}
                        <td className="py-3 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-2">
                            <a
                              href={row.sourceUrl}
                              target="_blank"
                              rel="noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              className="inline-flex items-center gap-0.5 text-[11px] text-sky-400 hover:underline"
                            >
                              Source <ExternalLink className="w-2.5 h-2.5" />
                            </a>
                            <span className="text-slate-400">
                              {isExpanded ? (
                                <ChevronDown className="w-4 h-4" />
                              ) : (
                                <ChevronRight className="w-4 h-4" />
                              )}
                            </span>
                          </div>
                        </td>
                      </tr>

                      {/* Expanded Row Detail Drawer */}
                      {isExpanded && (
                        <tr className="bg-slate-950/70">
                          <td colSpan={5} className="p-4 border-t border-slate-800/80">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                              <div className="space-y-1">
                                <div className="text-[10px] uppercase tracking-wider text-sky-400 font-semibold">
                                  Full Filing Rule &amp; Deadlines
                                </div>
                                <p className="text-slate-200 leading-relaxed">{row.filingDeadline}</p>
                                {row.deadlineByFyeCode && (
                                  <div className="mt-2 space-y-1 text-[11px]">
                                    <div className="text-slate-400">Block Extension by FYE Code:</div>
                                    <div className="grid grid-cols-1 gap-1 font-mono text-sky-200">
                                      <span>M Code (31 Mar): {row.deadlineByFyeCode.M}</span>
                                      <span>D Code (31 Dec): {row.deadlineByFyeCode.D}</span>
                                      <span>N Code (1 Apr–30 Nov): {row.deadlineByFyeCode.N}</span>
                                    </div>
                                  </div>
                                )}
                              </div>
                              <div className="space-y-1">
                                <div className="text-[10px] uppercase tracking-wider text-amber-400 font-semibold">
                                  Payment Rule &amp; Required Documents
                                </div>
                                <p className="text-amber-100/90 leading-relaxed">{row.paymentDeadline}</p>
                                <div className="text-[11px] text-slate-300 pt-1">
                                  <span className="text-slate-500">Docs:</span> {row.requiredDocuments}
                                </div>
                              </div>
                              <div className="space-y-1.5">
                                <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
                                  Citation &amp; Notes
                                </div>
                                {row.notes && (
                                  <p className="text-[11px] text-slate-300 leading-relaxed">{row.notes}</p>
                                )}
                                <div className="flex items-center gap-2 pt-1 text-[11px] text-slate-400">
                                  <span className={`w-1.5 h-1.5 rounded-full ${dot.color}`} />
                                  <span>{row.verification}</span>
                                  <span>·</span>
                                  <a
                                    href={row.sourceUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="text-sky-400 hover:underline inline-flex items-center gap-1"
                                  >
                                    {row.sourceName} <ExternalLink className="w-3 h-3" />
                                  </a>
                                </div>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* 3. Collapsible Secondary Reference Panels */}
      <div className="space-y-2.5">
        {/* HK FYE Quick Reference Cards */}
        {country.id === 'hk' && (
          <section className="rounded-lg border border-slate-800 bg-slate-900/50 overflow-hidden">
            <button
              onClick={() => togglePanel('fyeRef')}
              aria-expanded={!!openPanel.fyeRef}
              className="w-full flex items-center justify-between px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-200 hover:bg-slate-800/40 transition"
            >
              <span>HK FYE Block Extension Quick Reference (bel26e.pdf — M / D / N Codes)</span>
              {openPanel.fyeRef ? (
                <ChevronDown className="w-4 h-4 text-slate-400" />
              ) : (
                <ChevronRight className="w-4 h-4 text-slate-400" />
              )}
            </button>
            {openPanel.fyeRef && (
              <div className="px-4 pb-4 grid grid-cols-1 md:grid-cols-3 gap-3 text-xs border-t border-slate-800/70 pt-3">
                {HK_FYE_SIMULATIONS.map((sim) => {
                  const codeChar = sim.code.charAt(0) as FyeCode;
                  const active = selectedFyeCode === codeChar;
                  return (
                    <button
                      key={sim.code}
                      onClick={() => onSelectFyeCode?.(codeChar)}
                      className={`text-left rounded-md border p-3 space-y-1.5 transition ${
                        active
                          ? 'border-sky-500/60 bg-sky-500/10'
                          : 'border-slate-800 bg-slate-950/60 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-white">{sim.code}</span>
                        <span className="text-[10px] text-slate-400">FYE {sim.fyeLabel}</span>
                      </div>
                      <div className="text-sky-200 font-semibold font-mono text-[11px] tabular-nums leading-snug">
                        {sim.illustrativeWindow}
                      </div>
                      <div className="text-[10px] text-slate-400 leading-snug">{sim.note}</div>
                    </button>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* Filing Documents Matrix & Interactive Checklist */}
        <section className="rounded-lg border border-slate-800 bg-slate-900/50 overflow-hidden">
          <button
            onClick={() => togglePanel('filingMatrix')}
            aria-expanded={!!openPanel.filingMatrix}
            className="w-full flex items-center justify-between px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-200 hover:bg-slate-800/40 transition"
          >
            <span>Filing Documents Matrix &amp; Interactive Checklist</span>
            {openPanel.filingMatrix ? (
              <ChevronDown className="w-4 h-4 text-slate-400" />
            ) : (
              <ChevronRight className="w-4 h-4 text-slate-400" />
            )}
          </button>
          {openPanel.filingMatrix && (
            <div className="px-4 pb-4 space-y-4 border-t border-slate-800/70 pt-3">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-700 text-slate-400">
                      <th className="py-2 pr-3 font-medium">Tax Return</th>
                      <th className="py-2 pr-3 font-medium">Tax Comp.</th>
                      <th className="py-2 pr-3 font-medium">Fin. Stmts</th>
                      <th className="py-2 pr-3 font-medium">Audit Report</th>
                      <th className="py-2 pr-3 font-medium">Schedules</th>
                      <th className="py-2 font-medium">e-Filing</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {country.filingMatrix.map((row) => (
                      <React.Fragment key={row.id}>
                        <tr className="hover:bg-slate-800/30">
                          <td className="py-2 pr-3 font-semibold text-white">{row.taxReturn}</td>
                          {([
                            row.taxComputation,
                            row.financialStatements,
                            row.auditReport,
                            row.supportingSchedules,
                          ] as const).map((st, idx) => (
                            <td key={idx} className="py-2 pr-3 whitespace-nowrap">
                              <span className={`px-2 py-0.5 rounded border text-[10px] font-medium ${docStatusBadge(st)}`}>
                                {st}
                              </span>
                            </td>
                          ))}
                          <td className="py-2 text-slate-300">{row.eFiling}</td>
                        </tr>
                        <tr className="bg-slate-950/40">
                          <td colSpan={6} className="py-1.5 px-3 text-[11px] text-slate-400">
                            {row.explanation}
                          </td>
                        </tr>
                      </React.Fragment>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                {(['Attach to Filing', 'Prepare Before Filing', 'Retain for Audit'] as const).map((bucket) => (
                  <div key={bucket} className="rounded border border-slate-800 bg-slate-950/50 p-3 space-y-1.5">
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-sky-400">
                      {bucket}
                    </div>
                    {country.documentChecklist
                      .filter((item) => item.bucket === bucket)
                      .map((item) => {
                        const done = !!checkedIds[item.id];
                        const isItemHighlighted = highlightedChecklistIds.includes(item.id);
                        return (
                          <button
                            key={item.id}
                            onClick={() => toggleCheck(item.id)}
                            className={`w-full flex items-start gap-2 text-left text-[11px] hover:text-white rounded px-1.5 py-1 transition ${
                              isItemHighlighted
                                ? 'border-l-2 border-l-indigo-400 bg-indigo-500/10 ring-1 ring-indigo-400/40'
                                : ''
                            }`}
                          >
                            {done ? (
                              <CheckSquare className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                            ) : (
                              <Square className="w-3.5 h-3.5 text-slate-500 shrink-0 mt-0.5" />
                            )}
                            <span className={done ? 'line-through text-slate-500' : 'text-slate-200'}>
                              {item.label} <span className="text-slate-500">({item.required})</span>
                              {isItemHighlighted && (
                                <span className="ml-1.5 inline-block px-1 py-0.2 rounded border border-indigo-400/40 bg-indigo-500/20 text-[9px] font-semibold text-indigo-200">
                                  Agent 0
                                </span>
                              )}
                            </span>
                          </button>
                        );
                      })}
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* Payment & Assessment Rules */}
        <section className="rounded-lg border border-slate-800 bg-slate-900/50 overflow-hidden">
          <button
            onClick={() => togglePanel('paymentRules')}
            aria-expanded={!!openPanel.paymentRules}
            className="w-full flex items-center justify-between px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-200 hover:bg-slate-800/40 transition"
          >
            <span>Payment &amp; Assessment Rules</span>
            {openPanel.paymentRules ? (
              <ChevronDown className="w-4 h-4 text-slate-400" />
            ) : (
              <ChevronRight className="w-4 h-4 text-slate-400" />
            )}
          </button>
          {openPanel.paymentRules && (
            <div className="px-4 pb-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 text-xs border-t border-slate-800/70 pt-3">
              {[
                ['When Tax Becomes Payable', country.paymentAndAssessment.whenPayable],
                ['Provisional / Advance Tax', country.paymentAndAssessment.provisionalOrAdvance],
                ['Instalments', country.paymentAndAssessment.instalments],
                ['Final Tax Calculation', country.paymentAndAssessment.finalTaxCalculation],
                ['Credits & Holdover', country.paymentAndAssessment.creditsAndHoldover],
                ['Late Payment Consequences', country.paymentAndAssessment.latePaymentConsequences],
                ['Payment Methods', country.paymentAndAssessment.paymentMethods],
              ].map(([label, val]) => (
                <div key={label} className="rounded border border-slate-800 bg-slate-950/50 p-3">
                  <div className="text-[11px] font-medium text-slate-400">{label}</div>
                  <div className="text-slate-200 mt-1 leading-snug">{val}</div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Special Tax Rules */}
        <section className="rounded-lg border border-slate-800 bg-slate-900/50 overflow-hidden">
          <button
            onClick={() => togglePanel('specialRules')}
            aria-expanded={!!openPanel.specialRules}
            className="w-full flex items-center justify-between px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-200 hover:bg-slate-800/40 transition"
          >
            <span>Special Tax Rules &amp; Regime Overview — {country.name}</span>
            {openPanel.specialRules ? (
              <ChevronDown className="w-4 h-4 text-slate-400" />
            ) : (
              <ChevronRight className="w-4 h-4 text-slate-400" />
            )}
          </button>
          {openPanel.specialRules && (
            <div className="px-4 pb-4 space-y-3 border-t border-slate-800/70 pt-3">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                {country.specialRules.map((sr) => {
                  const dot = verificationDot(sr.verification);
                  const isRuleHighlighted = highlightedSpecialRules.includes(sr.title);
                  return (
                    <div
                      key={sr.title}
                      className={`rounded border p-3 space-y-1 transition-colors ${
                        isRuleHighlighted
                          ? 'border-indigo-400/60 border-l-2 border-l-indigo-400 bg-indigo-500/10 ring-1 ring-indigo-400/40'
                          : 'border-slate-800 bg-slate-950/50'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-white flex items-center gap-1.5 flex-wrap">
                          <span>{sr.title}</span>
                          {isRuleHighlighted && (
                            <span className="px-1.5 py-0.2 rounded border border-indigo-400/40 bg-indigo-500/20 text-[9px] font-semibold text-indigo-200">
                              Agent 0
                            </span>
                          )}
                        </span>
                        <span
                          className={`w-1.5 h-1.5 rounded-full shrink-0 ${dot.color}`}
                          title={dot.title}
                        />
                      </div>
                      <p className="text-slate-300 leading-snug">{sr.detail}</p>
                    </div>
                  );
                })}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-2 text-xs pt-2 border-t border-slate-800/70">
                {[
                  ['Tax Year', country.overview.taxYear],
                  ['Residency / Source', country.overview.residencyRule],
                  ['VAT / GST', country.overview.vatGst],
                  ['Withholding Tax', country.overview.withholdingTax],
                  ['Transfer Pricing', country.overview.transferPricing],
                  ['Payroll / Employer', country.overview.payrollEmployerTax],
                ].map(([label, val]) => (
                  <div key={label} className="pb-1.5">
                    <div className="text-[10px] uppercase tracking-wider text-slate-500">{label}</div>
                    <div className="text-slate-200 mt-0.5 leading-snug">{val}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
