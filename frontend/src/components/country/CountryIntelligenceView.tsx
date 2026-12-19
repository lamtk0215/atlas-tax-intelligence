import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  CheckSquare,
  Download,
  ExternalLink,
  Square,
} from 'lucide-react';
import {
  HK_FYE_SIMULATIONS,
  type CountryProfile,
  type DocRequirementStatus,
  type VerificationLabel,
} from '../../data/countryIntelligence';

interface Props {
  country: CountryProfile;
  allCountries: CountryProfile[];
  onSelectCountry: (id: string) => void;
  focusSection?: 'all' | 'calendar' | 'filing' | 'payment' | 'updates' | 'sources';
}

const verificationBadge = (status: VerificationLabel) => {
  switch (status) {
    case 'Verified':
      return 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300';
    case 'Partially Verified':
      return 'border-amber-500/40 bg-amber-500/10 text-amber-300';
    case 'Illustrative':
      return 'border-sky-500/40 bg-sky-500/10 text-sky-300';
    default:
      return 'border-slate-700 bg-slate-800 text-slate-300';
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

export const CountryIntelligenceView: React.FC<Props> = ({
  country,
  allCountries,
  onSelectCountry,
  focusSection = 'all',
}) => {
  const [taxYear, setTaxYear] = useState('2026/27');
  const [calFilter, setCalFilter] = useState<'ALL' | 'Annual' | 'Event-Driven' | 'Quarterly' | 'Monthly'>('ALL');
  const [calSearch, setCalSearch] = useState('');
  const [selectedFyeIdx, setSelectedFyeIdx] = useState(1); // D Code default
  const [checkedIds, setCheckedIds] = useState<Record<string, boolean>>({});

  const filteredCalendar = useMemo(() => {
    return country.calendar.filter((row) => {
      const matchesFreq = calFilter === 'ALL' || row.frequency === calFilter;
      const q = calSearch.trim().toLowerCase();
      const matchesSearch =
        !q ||
        row.taxType.toLowerCase().includes(q) ||
        row.obligation.toLowerCase().includes(q) ||
        row.requiredDocuments.toLowerCase().includes(q);
      return matchesFreq && matchesSearch;
    });
  }, [country.calendar, calFilter, calSearch]);

  const exportCalendarCsv = () => {
    const headers = [
      'Tax / Compliance',
      'Obligation',
      'Frequency',
      'Filing Deadline',
      'Payment Deadline',
      'Required Documents',
      'Verification',
      'Source URL',
    ];
    const escape = (v: string) => `"${v.replace(/"/g, '""')}"`;
    const rows = filteredCalendar.map((r) => [
      escape(r.taxType),
      escape(r.obligation),
      escape(r.frequency),
      escape(r.filingDeadline),
      escape(r.paymentDeadline),
      escape(r.requiredDocuments),
      escape(r.verification),
      escape(r.sourceUrl),
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `atlas-${country.id}-compliance-calendar.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const toggleCheck = (id: string) => {
    setCheckedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const show = (sec: 'overview' | 'calendar' | 'filing' | 'payment' | 'special' | 'updates' | 'sources') => {
    if (focusSection === 'all') {
      return sec !== 'updates' && sec !== 'sources';
    }
    return focusSection === sec;
  };

  return (
    <div className="space-y-5">
      {/* TOP BAR: Country Selector + Context */}
      <section className="rounded-lg border border-slate-800 bg-slate-900/70 p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div>
            <label className="block text-[10px] uppercase tracking-wider text-slate-400 mb-1">
              Selected Country / Jurisdiction
            </label>
            <select
              value={country.id}
              onChange={(e) => onSelectCountry(e.target.value)}
              className="rounded-md border border-slate-700 bg-slate-950 px-3 py-1.5 text-sm font-semibold text-white focus:outline-none focus:border-sky-500"
            >
              {allCountries.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.flag} {c.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[10px] uppercase tracking-wider text-slate-400 mb-1">
              Tax Year / Period
            </label>
            <select
              value={taxYear}
              onChange={(e) => setTaxYear(e.target.value)}
              className="rounded-md border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-sm text-slate-200 focus:outline-none focus:border-sky-500"
            >
              <option value="2026/27">2026/27</option>
              <option value="2025/26">2025/26</option>
              <option value="2024/25">2024/25</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs">
          <a
            href={country.authorityUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-sky-400 hover:underline"
          >
            {country.taxAuthority}
            <ExternalLink className="w-3 h-3" />
          </a>
          <span className="text-slate-500">·</span>
          <span className="text-slate-400">Updated: {country.lastUpdated}</span>
          <span className={`px-2 py-0.5 rounded border font-medium ${verificationBadge(country.coverageLabel)}`}>
            {country.coverageLabel}
          </span>
        </div>
      </section>

      {/* SUMMARY STRIP */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
        <div className="rounded-md border border-slate-800 bg-slate-900/50 p-3">
          <div className="text-[10px] uppercase tracking-wider text-slate-400">Corporate Tax Rate</div>
          <div className="text-sm font-semibold text-white mt-1">{country.summary.headlineRate}</div>
        </div>
        <div className="rounded-md border border-slate-800 bg-slate-900/50 p-3">
          <div className="text-[10px] uppercase tracking-wider text-slate-400">Annual Obligations</div>
          <div className="text-sm font-semibold text-white mt-1">{country.summary.annualObligationsCount}</div>
        </div>
        <div className="rounded-md border border-slate-800 bg-slate-900/50 p-3">
          <div className="text-[10px] uppercase tracking-wider text-slate-400">Next Filing Deadline</div>
          <div className="text-sm font-semibold text-sky-300 mt-1">{country.summary.nextFilingSummary}</div>
        </div>
        <div className="rounded-md border border-slate-800 bg-slate-900/50 p-3">
          <div className="text-[10px] uppercase tracking-wider text-slate-400">Next Payment Deadline</div>
          <div className="text-sm font-semibold text-amber-300 mt-1">{country.summary.nextPaymentSummary}</div>
        </div>
        <div className="rounded-md border border-amber-500/30 bg-amber-500/10 p-3">
          <div className="flex items-center gap-1 text-[10px] uppercase tracking-wider text-amber-300 font-semibold">
            <AlertTriangle className="w-3 h-3" /> Key Alert
          </div>
          <div className="text-[11px] text-amber-100 mt-1 leading-snug">{country.summary.keyAlert}</div>
        </div>
      </section>

      {/* A. COUNTRY TAX OVERVIEW */}
      {show('overview') && (
        <section className="rounded-lg border border-slate-800 bg-slate-900/50 p-4 space-y-3">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-white">
            A. Country Tax Overview — {country.name}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-2.5 text-xs">
            {[
              ['Corporate Income Tax Rate', country.overview.citRate],
              ['Tax Year / Financial Year', country.overview.taxYear],
              ['Tax Accounting Period', country.overview.accountingPeriod],
              ['Residency / Source Rule', country.overview.residencyRule],
              ['Registration Requirement', country.overview.registrationRule],
              ['Corporate Return Types', country.overview.returnTypes],
              ['VAT / GST / Sales Tax', country.overview.vatGst],
              ['Withholding Tax', country.overview.withholdingTax],
              ['Transfer Pricing', country.overview.transferPricing],
              ['Employer / Payroll Taxes', country.overview.payrollEmployerTax],
              ['Other Material Obligations', country.overview.otherMaterial],
            ].map(([label, val]) => (
              <div key={label} className="border-b border-slate-800/70 pb-2">
                <div className="text-[11px] font-medium text-slate-400">{label}</div>
                <div className="text-slate-100 mt-0.5 leading-snug">{val}</div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* B. MASTER TAX COMPLIANCE CALENDAR */}
      {show('calendar') && (
        <section className="rounded-lg border border-slate-800 bg-slate-900/50 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold uppercase tracking-wider text-white">
                B. Master Tax Compliance Calendar (ONE Consolidated Table)
              </h2>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Filing deadlines and payment deadlines are kept strictly separate.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                value={calSearch}
                onChange={(e) => setCalSearch(e.target.value)}
                placeholder="Filter obligations..."
                className="rounded border border-slate-700 bg-slate-950 px-2.5 py-1 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-sky-500"
              />
              <select
                value={calFilter}
                onChange={(e) => setCalFilter(e.target.value as typeof calFilter)}
                className="rounded border border-slate-700 bg-slate-950 px-2 py-1 text-xs text-slate-200"
              >
                <option value="ALL">All Frequencies</option>
                <option value="Annual">Annual</option>
                <option value="Quarterly">Quarterly</option>
                <option value="Monthly">Monthly</option>
                <option value="Event-Driven">Event-Driven</option>
              </select>
              <button
                onClick={exportCalendarCsv}
                className="inline-flex items-center gap-1.5 rounded border border-sky-500/40 bg-sky-500/15 px-2.5 py-1 text-xs font-medium text-sky-300 hover:bg-sky-500/25"
              >
                <Download className="w-3.5 h-3.5" /> Export CSV
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-700 text-slate-400">
                  <th className="py-2 pr-3 font-medium">Tax / Compliance</th>
                  <th className="py-2 pr-3 font-medium">Obligation</th>
                  <th className="py-2 pr-3 font-medium">Filing Deadline</th>
                  <th className="py-2 pr-3 font-medium">Payment Deadline</th>
                  <th className="py-2 pr-3 font-medium">Required Documents</th>
                  <th className="py-2 pr-3 font-medium">Freq.</th>
                  <th className="py-2 font-medium">Status / Source</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {filteredCalendar.map((row) => (
                  <tr key={row.id} className="hover:bg-slate-800/30 align-top">
                    <td className="py-2.5 pr-3 font-semibold text-white whitespace-nowrap">{row.taxType}</td>
                    <td className="py-2.5 pr-3 text-slate-200">
                      <div>{row.obligation}</div>
                      {row.notes && <div className="text-[10px] text-slate-400 mt-0.5">{row.notes}</div>}
                    </td>
                    <td className="py-2.5 pr-3 text-sky-200">{row.filingDeadline}</td>
                    <td className="py-2.5 pr-3 text-amber-200">{row.paymentDeadline}</td>
                    <td className="py-2.5 pr-3 text-slate-300">{row.requiredDocuments}</td>
                    <td className="py-2.5 pr-3 whitespace-nowrap text-slate-400">{row.frequency}</td>
                    <td className="py-2.5 whitespace-nowrap">
                      <div className="space-y-1">
                        <span className={`inline-block px-1.5 py-0.5 rounded border text-[10px] ${verificationBadge(row.verification)}`}>
                          {row.verification}
                        </span>
                        <div>
                          <a
                            href={row.sourceUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-0.5 text-[10px] text-sky-400 hover:underline"
                          >
                            Source <ExternalLink className="w-2.5 h-2.5" />
                          </a>
                        </div>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Financial Year-End Simulator (Hong Kong) */}
          {country.id === 'hk' && (
            <div className="mt-3 rounded-md border border-sky-500/30 bg-sky-500/5 p-3.5 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs font-semibold text-sky-300">
                  Financial Year-End (FYE) Simulator — IRD Block Extension (Illustrative)
                </div>
                <span className={`px-1.5 py-0.5 rounded border text-[10px] ${verificationBadge('Illustrative')}`}>
                  Illustrative Only
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {HK_FYE_SIMULATIONS.map((sim, idx) => (
                  <button
                    key={sim.code}
                    onClick={() => setSelectedFyeIdx(idx)}
                    className={`px-2.5 py-1 rounded text-xs border transition ${
                      selectedFyeIdx === idx
                        ? 'bg-sky-500/20 text-white border-sky-400/60'
                        : 'bg-slate-900 text-slate-300 border-slate-700 hover:bg-slate-800'
                    }`}
                  >
                    FYE {sim.fyeLabel} ({sim.code})
                  </button>
                ))}
              </div>
              <div className="text-xs text-slate-200 pt-1">
                <strong>{HK_FYE_SIMULATIONS[selectedFyeIdx].code}:</strong>{' '}
                {HK_FYE_SIMULATIONS[selectedFyeIdx].illustrativeWindow}
              </div>
              <div className="text-[11px] text-slate-400">{HK_FYE_SIMULATIONS[selectedFyeIdx].note}</div>
            </div>
          )}
        </section>
      )}

      {/* C. FILING REQUIREMENTS & SUPPORTING DOCUMENTS */}
      {show('filing') && (
        <section className="rounded-lg border border-slate-800 bg-slate-900/50 p-4 space-y-4">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-white">
            C. Filing Requirements & Supporting Documents Matrix
          </h2>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-700 text-slate-400">
                  <th className="py-2 pr-3 font-medium">Tax Return</th>
                  <th className="py-2 pr-3 font-medium">Tax Computation</th>
                  <th className="py-2 pr-3 font-medium">Financial Statements</th>
                  <th className="py-2 pr-3 font-medium">Audit Report</th>
                  <th className="py-2 pr-3 font-medium">Supporting Schedules</th>
                  <th className="py-2 font-medium">Electronic Filing</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {country.filingMatrix.map((row) => (
                  <React.Fragment key={row.id}>
                    <tr className="hover:bg-slate-800/30">
                      <td className="py-2.5 pr-3 font-semibold text-white">{row.taxReturn}</td>
                      {([
                        row.taxComputation,
                        row.financialStatements,
                        row.auditReport,
                        row.supportingSchedules,
                      ] as const).map((st, idx) => (
                        <td key={idx} className="py-2.5 pr-3 whitespace-nowrap">
                          <span className={`px-2 py-0.5 rounded border text-[10px] font-medium ${docStatusBadge(st)}`}>
                            {st}
                          </span>
                        </td>
                      ))}
                      <td className="py-2.5 text-slate-300">{row.eFiling}</td>
                    </tr>
                    <tr className="bg-slate-950/40">
                      <td colSpan={6} className="py-2 px-3 text-[11px] text-slate-400">
                        {row.explanation}{' '}
                        <span className={`ml-2 px-1.5 py-0.5 rounded border text-[10px] ${verificationBadge(row.verification)}`}>
                          {row.verification}
                        </span>
                      </td>
                    </tr>
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>

          {/* Interactive Filing Document Checklist */}
          <div className="rounded-md border border-slate-800 bg-slate-950/50 p-3.5 space-y-2">
            <div className="text-xs font-semibold text-white">
              Filing Document Checklist (Attach vs Prepare vs Retain)
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
              {(['Attach to Filing', 'Prepare Before Filing', 'Retain for Audit'] as const).map((bucket) => (
                <div key={bucket} className="rounded border border-slate-800 bg-slate-900/50 p-2.5 space-y-1.5">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-sky-400">
                    {bucket}
                  </div>
                  {country.documentChecklist
                    .filter((item) => item.bucket === bucket)
                    .map((item) => {
                      const done = !!checkedIds[item.id];
                      return (
                        <button
                          key={item.id}
                          onClick={() => toggleCheck(item.id)}
                          className="w-full flex items-start gap-2 text-left text-[11px] hover:text-white"
                        >
                          {done ? (
                            <CheckSquare className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                          ) : (
                            <Square className="w-3.5 h-3.5 text-slate-500 shrink-0 mt-0.5" />
                          )}
                          <span className={done ? 'line-through text-slate-500' : 'text-slate-200'}>
                            {item.label} <span className="text-slate-500">({item.required})</span>
                          </span>
                        </button>
                      );
                    })}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* D. TAX PAYMENT & ASSESSMENT */}
      {show('payment') && (
        <section className="rounded-lg border border-slate-800 bg-slate-900/50 p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-white">
              D. Tax Payment & Assessment
            </h2>
            <span className={`px-2 py-0.5 rounded border text-[10px] ${verificationBadge(country.paymentAndAssessment.verification)}`}>
              {country.paymentAndAssessment.verification}
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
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
        </section>
      )}

      {/* E. SPECIAL TAX RULES */}
      {show('special') && (
        <section className="rounded-lg border border-slate-800 bg-slate-900/50 p-4 space-y-3">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-white">
            E. Special Tax Rules — {country.name}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            {country.specialRules.map((sr) => (
              <div key={sr.title} className="rounded border border-slate-800 bg-slate-950/50 p-3 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-white">{sr.title}</span>
                  <span className={`px-1.5 py-0.5 rounded border text-[10px] ${verificationBadge(sr.verification)}`}>
                    {sr.verification}
                  </span>
                </div>
                <p className="text-slate-300 leading-snug">{sr.detail}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* REGULATORY CHANGE TRACKER */}
      {show('updates') && (
        <section className="rounded-lg border border-slate-800 bg-slate-900/50 p-4 space-y-3">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-white">
            Regulatory Change Tracker — {country.name}
          </h2>
          {country.regulatoryUpdates.length === 0 ? (
            <p className="text-xs text-slate-400 italic">No recent tracked updates recorded yet for {country.name}.</p>
          ) : (
            <div className="space-y-2 text-xs">
              {country.regulatoryUpdates.map((u, i) => (
                <div key={i} className="flex flex-wrap items-center justify-between gap-2 rounded border border-slate-800 bg-slate-950/50 p-3">
                  <div>
                    <span className="text-slate-500 mr-2">{u.date}</span>
                    <span className="px-1.5 py-0.5 rounded bg-slate-800 text-sky-300 mr-2 text-[10px]">{u.category}</span>
                    <span className="text-slate-200">{u.title}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`px-1.5 py-0.5 rounded border text-[10px] ${verificationBadge(u.status)}`}>{u.status}</span>
                    <a href={u.sourceUrl} target="_blank" rel="noreferrer" className="text-sky-400 hover:underline inline-flex items-center gap-0.5">
                      Source <ExternalLink className="w-2.5 h-2.5" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* SOURCES & REFERENCES */}
      {show('sources') && (
        <section className="rounded-lg border border-slate-800 bg-slate-900/50 p-4 space-y-3">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-white">
            Official Sources & References — {country.name}
          </h2>
          <div className="space-y-2 text-xs">
            {country.sources.map((s) => (
              <div key={s.url} className="flex flex-wrap items-center justify-between gap-2 rounded border border-slate-800 bg-slate-950/50 p-3">
                <div>
                  <div className="font-medium text-white flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    {s.name}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">{s.tier} · Last checked: {s.lastChecked}</div>
                </div>
                <a
                  href={s.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-sky-400 hover:underline"
                >
                  Open Official Source <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
