import React from 'react';

interface CoverageCounts {
  verified: number;
  reviewed: number;
  pendingReview: number;
  missing: number;
  notResearched: number;
  conflict: number;
  outdated: number;
}

export const CoverageDashboard: React.FC<{ counts: CoverageCounts }> = ({ counts }) => {
  const items = [
    { label: 'Verified', value: counts.verified, color: 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10' },
    { label: 'Reviewed', value: counts.reviewed, color: 'text-sky-400 border-sky-500/30 bg-sky-500/10' },
    { label: 'Pending Review', value: counts.pendingReview, color: 'text-amber-400 border-amber-500/30 bg-amber-500/10' },
    { label: 'Missing', value: counts.missing, color: 'text-rose-400 border-rose-500/30 bg-rose-500/10' },
    { label: 'Not Researched', value: counts.notResearched, color: 'text-slate-300 border-slate-600/50 bg-slate-800/60' },
    { label: 'Conflict', value: counts.conflict, color: 'text-red-400 border-red-500/40 bg-red-500/15' },
    { label: 'Outdated', value: counts.outdated, color: 'text-orange-400 border-orange-500/30 bg-orange-500/10' },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
      {items.map((item) => (
        <div key={item.label} className={`rounded-lg border p-3 ${item.color}`}>
          <div className="text-xs font-medium uppercase tracking-wider opacity-80">{item.label}</div>
          <div className="mt-1 text-2xl font-semibold">{item.value}</div>
        </div>
      ))}
    </div>
  );
};
