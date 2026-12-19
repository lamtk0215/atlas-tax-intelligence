import React from 'react';
import { RotateCcw, Sparkles } from 'lucide-react';
import type { CountryProfile } from '../../data/countryIntelligence';

export const GlobalComparisonView: React.FC<{
  countries: CountryProfile[];
  onSelectCountry: (id: string) => void;
  highlightedRowKeys?: (keyof CountryProfile['comparison'])[];
  highlightedCountryIds?: string[];
  agent0Summary?: string;
  onReturnToAgent0?: () => void;
  onResetAgent0?: () => void;
}> = ({
  countries,
  onSelectCountry,
  highlightedRowKeys = [],
  highlightedCountryIds = [],
  agent0Summary,
  onReturnToAgent0,
  onResetAgent0,
}) => {
  const rows: { label: string; key: keyof CountryProfile['comparison'] }[] = [
    { label: 'Corporate Income Tax Rate', key: 'citRate' },
    { label: 'Filing Frequency', key: 'filingFrequency' },
    { label: 'Filing Deadline', key: 'filingDeadline' },
    { label: 'Payment Deadline', key: 'paymentDeadline' },
    { label: 'Audit Requirements', key: 'auditRequired' },
    { label: 'Financial Statements Submission', key: 'fsSubmission' },
    { label: 'VAT / GST', key: 'vatGst' },
    { label: 'Withholding Tax', key: 'wht' },
    { label: 'Transfer Pricing', key: 'transferPricing' },
    { label: 'CbCR', key: 'cbcr' },
    { label: 'Tax Incentives', key: 'incentives' },
  ];

  const hasHighlights = Boolean(
    agent0Summary || highlightedRowKeys.length > 0 || highlightedCountryIds.length > 0
  );

  return (
    <section className="rounded-lg border border-slate-800 bg-slate-900/50 p-4 space-y-3">
      {hasHighlights && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-indigo-400/40 bg-indigo-500/10 px-3 py-2 text-xs text-indigo-100">
          <div className="flex items-center gap-2 min-w-0">
            <Sparkles className="w-3.5 h-3.5 text-indigo-300 shrink-0" />
            <span className="truncate">
              <strong className="text-indigo-200">Highlighted by Agent 0:</strong>{' '}
              {agent0Summary ?? 'Matching dimensions & jurisdictions'}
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

      <div>
        <h2 className="text-sm font-semibold uppercase tracking-wider text-white">
          Global Tax Comparison Matrix
        </h2>
        <p className="text-xs text-slate-400 mt-0.5">
          Side-by-side comparison across supported jurisdictions. Click a country name to open its full Country Intelligence dashboard.
        </p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="border-b border-slate-700 text-slate-300">
              <th className="py-2 pr-4 font-semibold min-w-[180px]">Dimension</th>
              {countries.map((c) => {
                const isColHighlighted = highlightedCountryIds.includes(c.id);
                return (
                  <th
                    key={c.id}
                    className={`py-2 px-2.5 font-semibold min-w-[160px] rounded-t transition-colors ${
                      isColHighlighted ? 'bg-indigo-500/15 text-indigo-200' : ''
                    }`}
                  >
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => onSelectCountry(c.id)}
                        className={`hover:underline text-left ${
                          isColHighlighted ? 'text-indigo-200' : 'text-sky-400'
                        }`}
                      >
                        {c.flag} {c.name}
                      </button>
                      {isColHighlighted && (
                        <span
                          className="w-1.5 h-1.5 rounded-full bg-indigo-400 shrink-0"
                          title="Highlighted by Agent 0"
                        />
                      )}
                    </div>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/70">
            {rows.map((r) => {
              const isFiling = r.key === 'filingDeadline';
              const isPayment = r.key === 'paymentDeadline';
              const isRowHighlighted = highlightedRowKeys.includes(r.key);
              const rowBg = isRowHighlighted
                ? 'border-l-2 border-l-indigo-400 bg-indigo-500/10 hover:bg-indigo-500/15'
                : isFiling
                  ? 'bg-sky-500/5 hover:bg-sky-500/10'
                  : isPayment
                    ? 'bg-amber-500/5 hover:bg-amber-500/10'
                    : 'hover:bg-slate-800/30';
              const labelColor = isFiling
                ? 'text-sky-300 font-semibold'
                : isPayment
                  ? 'text-amber-300 font-semibold'
                  : isRowHighlighted
                    ? 'text-indigo-200 font-semibold'
                    : 'text-slate-400 font-medium';
              const valueColor = isFiling
                ? 'text-sky-200 font-semibold tabular-nums'
                : isPayment
                  ? 'text-amber-200 font-semibold tabular-nums'
                  : 'text-slate-200';
              return (
                <tr key={r.key} className={`${rowBg} align-top transition-colors`}>
                  <td className={`py-2.5 pl-2 pr-4 ${labelColor}`}>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span>{r.label}</span>
                      {isRowHighlighted && (
                        <span className="inline-flex items-center gap-0.5 px-1.5 py-0.2 rounded border border-indigo-400/40 bg-indigo-500/20 text-[9px] font-semibold text-indigo-200">
                          Agent 0
                        </span>
                      )}
                    </div>
                  </td>
                  {countries.map((c) => {
                    const isColHighlighted = highlightedCountryIds.includes(c.id);
                    return (
                      <td
                        key={c.id}
                        className={`py-2.5 px-2.5 ${valueColor} ${
                          isColHighlighted ? 'bg-indigo-500/5' : ''
                        }`}
                      >
                        {c.comparison[r.key]}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
};
