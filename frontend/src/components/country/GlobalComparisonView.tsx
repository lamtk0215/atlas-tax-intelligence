import React from 'react';
import type { CountryProfile } from '../../data/countryIntelligence';

export const GlobalComparisonView: React.FC<{
  countries: CountryProfile[];
  onSelectCountry: (id: string) => void;
}> = ({ countries, onSelectCountry }) => {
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

  return (
    <section className="rounded-lg border border-slate-800 bg-slate-900/50 p-4 space-y-3">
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
              {countries.map((c) => (
                <th key={c.id} className="py-2 pr-4 font-semibold min-w-[160px]">
                  <button
                    onClick={() => onSelectCountry(c.id)}
                    className="text-sky-400 hover:underline text-left"
                  >
                    {c.flag} {c.name}
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/70">
            {rows.map((r) => {
              const isFiling = r.key === 'filingDeadline';
              const isPayment = r.key === 'paymentDeadline';
              const rowBg = isFiling
                ? 'bg-sky-500/5 hover:bg-sky-500/10'
                : isPayment
                  ? 'bg-amber-500/5 hover:bg-amber-500/10'
                  : 'hover:bg-slate-800/30';
              const labelColor = isFiling
                ? 'text-sky-300 font-semibold'
                : isPayment
                  ? 'text-amber-300 font-semibold'
                  : 'text-slate-400 font-medium';
              const valueColor = isFiling
                ? 'text-sky-200 font-semibold tabular-nums'
                : isPayment
                  ? 'text-amber-200 font-semibold tabular-nums'
                  : 'text-slate-200';
              return (
                <tr key={r.key} className={`${rowBg} align-top transition-colors`}>
                  <td className={`py-2.5 pr-4 ${labelColor}`}>{r.label}</td>
                  {countries.map((c) => (
                    <td key={c.id} className={`py-2.5 pr-4 ${valueColor}`}>
                      {c.comparison[r.key]}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
};
