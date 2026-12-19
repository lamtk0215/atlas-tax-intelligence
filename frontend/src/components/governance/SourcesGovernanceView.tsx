import React from 'react';
import {
  ArrowRight,
  Bell,
  BookOpen,
  Bot,
  CheckCircle2,
  ExternalLink,
  RotateCcw,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import type { CountryProfile, VerificationLabel } from '../../data/countryIntelligence';

interface Props {
  country: CountryProfile;
  highlightedSourceNames?: string[];
  highlightedUpdateCategories?: string[];
  agent0Summary?: string;
  onOpenAgent0?: () => void;
  onResetAgent0?: () => void;
}

const verificationDotColor = (status: VerificationLabel) => {
  switch (status) {
    case 'Verified':
      return 'bg-emerald-400';
    case 'Partially Verified':
    case 'Pending Verification':
      return 'bg-amber-400';
    case 'Illustrative':
      return 'bg-sky-400';
    default:
      return 'bg-slate-500';
  }
};

const verificationBadgeClass = (status: VerificationLabel) => {
  switch (status) {
    case 'Verified':
      return 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300';
    case 'Partially Verified':
    case 'Pending Verification':
      return 'border-amber-500/40 bg-amber-500/10 text-amber-300';
    case 'Illustrative':
      return 'border-sky-500/40 bg-sky-500/10 text-sky-300';
    default:
      return 'border-slate-700 bg-slate-800 text-slate-300';
  }
};

export const SourcesGovernanceView: React.FC<Props> = ({
  country,
  highlightedSourceNames = [],
  highlightedUpdateCategories = [],
  agent0Summary,
  onOpenAgent0,
  onResetAgent0,
}) => {
  const hasHighlights = Boolean(
    agent0Summary ||
      highlightedSourceNames.length > 0 ||
      highlightedUpdateCategories.length > 0
  );

  return (
    <div className="space-y-5">
      {hasHighlights && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-indigo-400/40 bg-indigo-500/10 px-3 py-2 text-xs text-indigo-100">
          <div className="flex items-center gap-2 min-w-0">
            <Sparkles className="w-3.5 h-3.5 text-indigo-300 shrink-0" />
            <span className="truncate">
              <strong className="text-indigo-200">Highlighted by Agent 0:</strong>{' '}
              {agent0Summary ?? 'Cited sources & updates'}
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {onOpenAgent0 && (
              <button
                type="button"
                onClick={onOpenAgent0}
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

      {/* Methodology & Verification Dot Legend */}
      <section className="rounded-lg border border-slate-800 bg-slate-900/60 p-4 space-y-3">
        <div className="flex items-start justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            <h2 className="text-sm font-semibold uppercase tracking-wider text-white">
              Governance & Evidence Standard — &ldquo;No Evidence, No Conclusion&rdquo;
            </h2>
          </div>
          <span className="text-[11px] text-slate-400">
            Active Jurisdiction: <strong className="text-slate-200">{country.flag} {country.name}</strong> · Updated {country.lastUpdated}
          </span>
        </div>
        <p className="text-xs text-slate-300 leading-relaxed">
          Every deadline, form code, and statutory window displayed in Normal Deadlines and Special Events retains its source citation, legal basis, and verification status. To keep primary compliance views scannable, full verification labels are consolidated here and indicated inline with a compact 6px status dot and clickable <span className="text-sky-400">Source ↗</span> link. Always confirm entity-specific deadlines against official Notices of Assessment, annual circulars, and local counsel.
        </p>
        <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-slate-300">
          <div className="inline-flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
            <span><strong className="text-white">Verified</strong> — Direct Tier 1/2 official rule or published circular</span>
          </div>
          <div className="inline-flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-amber-400 shrink-0" />
            <span><strong className="text-white">Partially Verified / Pending</strong> — Entity-specific date, caveat, or secondary source pending check</span>
          </div>
          <div className="inline-flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-sky-400 shrink-0" />
            <span><strong className="text-white">Illustrative</strong> — Reference example only</span>
          </div>
        </div>
      </section>

      {/* Official Sources & References */}
      <section className="rounded-lg border border-slate-800 bg-slate-900/50 p-4 space-y-3">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-sky-400" />
            <h2 className="text-sm font-semibold uppercase tracking-wider text-white">
              Official Sources & References — {country.name} ({country.sources.length})
            </h2>
          </div>
          <a
            href={country.authorityUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-xs text-sky-400 hover:underline"
          >
            {country.taxAuthority} <ExternalLink className="w-3 h-3" />
          </a>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs">
          {country.sources.map((s) => {
            const isHighlighted = highlightedSourceNames.includes(s.name);
            return (
              <div
                key={s.url + s.name}
                className={`flex items-start justify-between gap-3 rounded-md border p-3 transition-colors ${
                  isHighlighted
                    ? 'border-indigo-400/60 bg-indigo-500/10 border-l-2 border-l-indigo-400'
                    : 'border-slate-800 bg-slate-950/60'
                }`}
              >
                <div className="min-w-0">
                  <div className="font-medium text-white flex items-center gap-1.5 flex-wrap">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span className="truncate">{s.name}</span>
                    {isHighlighted && (
                      <span className="px-1.5 py-0.2 rounded border border-indigo-400/40 bg-indigo-500/20 text-[9px] font-semibold text-indigo-200 shrink-0">
                        Cited by Agent 0
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    {s.tier} · Checked {s.lastChecked}
                  </div>
                </div>
                <a
                  href={s.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] text-sky-400 hover:underline shrink-0"
                >
                  Open <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            );
          })}
        </div>
      </section>

      {/* Regulatory Change Tracker */}
      <section className="rounded-lg border border-slate-800 bg-slate-900/50 p-4 space-y-3">
        <div className="flex items-center gap-2">
          <Bell className="w-4 h-4 text-amber-400" />
          <h2 className="text-sm font-semibold uppercase tracking-wider text-white">
            Regulatory Updates — {country.name}
          </h2>
        </div>
        {country.regulatoryUpdates.length === 0 ? (
          <p className="text-xs text-slate-400 italic">
            No recent tracked updates recorded yet for {country.name}.
          </p>
        ) : (
          <div className="space-y-2 text-xs">
            {country.regulatoryUpdates.map((u, i) => {
              const isHighlighted = highlightedUpdateCategories.includes(u.category);
              return (
                <div
                  key={i}
                  className={`flex flex-wrap items-center justify-between gap-2 rounded-md border p-3 transition-colors ${
                    isHighlighted
                      ? 'border-indigo-400/60 bg-indigo-500/10 border-l-2 border-l-indigo-400'
                      : 'border-slate-800 bg-slate-950/60'
                  }`}
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[11px] text-slate-400 tabular-nums">{u.date}</span>
                    <span className="px-1.5 py-0.5 rounded bg-slate-800 text-sky-300 text-[10px] font-medium">
                      {u.category}
                    </span>
                    {isHighlighted && (
                      <span className="px-1.5 py-0.5 rounded border border-indigo-400/40 bg-indigo-500/20 text-[9px] font-semibold text-indigo-200">
                        Agent 0
                      </span>
                    )}
                    <span className="text-slate-200">{u.title}</span>
                  </div>
                  <div className="flex items-center gap-2.5 shrink-0">
                    <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded border text-[10px] font-medium ${verificationBadgeClass(u.status)}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${verificationDotColor(u.status)}`} />
                      {u.status}
                    </span>
                    <a
                      href={u.sourceUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-0.5 text-[11px] text-sky-400 hover:underline"
                    >
                      Source <ExternalLink className="w-2.5 h-2.5" />
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Master Agent Roster Summary Card (moved to Agent 0 tab) */}
      <section className="rounded-lg border border-indigo-500/30 bg-indigo-950/20 p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="w-8 h-8 rounded-md border border-indigo-400/40 bg-indigo-500/20 flex items-center justify-center shrink-0">
            <Bot className="w-4 h-4 text-indigo-300" />
          </div>
          <div className="space-y-0.5">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-white">
              Master Orchestrator &amp; Specialist Agent Roster (6 Agents)
            </h2>
            <p className="text-xs text-slate-300">
              The interactive guided intake wizard, verified checklists, and full 6-agent roster now live in the dedicated <strong>Agent 0</strong> tab.
            </p>
          </div>
        </div>
        {onOpenAgent0 && (
          <button
            type="button"
            onClick={onOpenAgent0}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-indigo-400/50 bg-indigo-500/20 text-xs font-medium text-indigo-100 hover:bg-indigo-500/30 transition shrink-0"
          >
            Open Agent 0 (Master Orchestrator) <ArrowRight className="w-3.5 h-3.5" />
          </button>
        )}
      </section>
    </div>
  );
};
