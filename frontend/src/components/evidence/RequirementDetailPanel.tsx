import React from 'react';
import { BookOpen, AlertCircle, CheckCircle2, Clock } from 'lucide-react';

export interface RequirementDetail {
  id: string;
  jurisdictionName: string;
  requirementName: string;
  category: string;
  evidenceStatus: string;
  reviewStatus: string;
  legalSummary: string | null;
  deadlineLogic: string | null;
  exactCitation: string | null;
  supportingExtract: string | null;
  sourceUrl: string | null;
  lastVerifiedAt: string | null;
}

export const RequirementDetailPanel: React.FC<{ item: RequirementDetail | null }> = ({ item }) => {
  if (!item) {
    return (
      <div className="rounded-lg border border-slate-800 bg-slate-900/40 p-6 text-sm text-slate-400">
        Select a Corporate Tax requirement to inspect its legal summary, deadline logic, and traceable source evidence.
      </div>
    );
  }

  const isVerified = item.evidenceStatus === 'VERIFIED';

  return (
    <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-6 space-y-4">
      <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <div className="text-xs font-medium uppercase tracking-wider text-sky-400">
            {item.jurisdictionName} · {item.category}
          </div>
          <h3 className="text-lg font-semibold text-white mt-1">{item.requirementName}</h3>
        </div>
        <span
          className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full border ${
            isVerified
              ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
              : 'border-amber-500/40 bg-amber-500/10 text-amber-300'
          }`}
        >
          {isVerified ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Clock className="w-3.5 h-3.5" />}
          {item.evidenceStatus}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
        <div className="space-y-1">
          <div className="text-xs font-medium text-slate-400 uppercase">Legal Summary</div>
          <div className="text-slate-200">
            {item.legalSummary ?? <span className="italic text-slate-500">NOT YET RESEARCHED</span>}
          </div>
        </div>
        <div className="space-y-1">
          <div className="text-xs font-medium text-slate-400 uppercase">Deadline Logic</div>
          <div className="text-slate-200">
            {item.deadlineLogic ?? <span className="italic text-slate-500">MISSING / NOT RESEARCHED</span>}
          </div>
        </div>
      </div>

      <div className="rounded-md border border-slate-800 bg-slate-950/60 p-4 space-y-2">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase text-slate-400">
          <BookOpen className="w-3.5 h-3.5" />
          <span>Traceable Source Evidence</span>
        </div>
        {item.exactCitation ? (
          <>
            <div className="text-xs text-sky-300 font-medium">{item.exactCitation}</div>
            <blockquote className="text-xs text-slate-300 border-l-2 border-slate-700 pl-3 italic">
              {item.supportingExtract}
            </blockquote>
          </>
        ) : (
          <div className="flex items-center gap-2 text-xs text-amber-300">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>No verified citation attached. Cannot be published as VERIFIED.</span>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-800">
        <span>Review Status: {item.reviewStatus}</span>
        <span>Last Verified: {item.lastVerifiedAt ?? 'Never'}</span>
      </div>
    </div>
  );
};
