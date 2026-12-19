import React from 'react';
import { Bot, BookOpen, Bell, CheckCircle2, ExternalLink, ShieldCheck } from 'lucide-react';
import type { CountryProfile, VerificationLabel } from '../../data/countryIntelligence';
import { MASTER_AGENT_ROSTER } from '../../data/hkComplianceModel';

interface Props {
  country: CountryProfile;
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

export const SourcesGovernanceView: React.FC<Props> = ({ country }) => {
  return (
    <div className="space-y-5">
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
          {country.sources.map((s) => (
            <div
              key={s.url + s.name}
              className="flex items-start justify-between gap-3 rounded-md border border-slate-800 bg-slate-950/60 p-3"
            >
              <div className="min-w-0">
                <div className="font-medium text-white flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span className="truncate">{s.name}</span>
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
          ))}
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
            {country.regulatoryUpdates.map((u, i) => (
              <div
                key={i}
                className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-slate-800 bg-slate-950/60 p-3"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-[11px] text-slate-400 tabular-nums">{u.date}</span>
                  <span className="px-1.5 py-0.5 rounded bg-slate-800 text-sky-300 text-[10px] font-medium">
                    {u.category}
                  </span>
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
            ))}
          </div>
        )}
      </section>

      {/* Master Agent Architecture Roster */}
      <section className="rounded-lg border border-slate-800 bg-slate-900/50 p-4 space-y-3">
        <div className="flex items-center gap-2">
          <Bot className="w-4 h-4 text-sky-400" />
          <h2 className="text-sm font-semibold uppercase tracking-wider text-white">
            Master Agent Architecture Roster
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
          {MASTER_AGENT_ROSTER.map((ag) => (
            <div
              key={ag.id}
              className="rounded-md border border-slate-800 bg-slate-950/60 p-3 space-y-1"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-white">{ag.name}</span>
                <span className="inline-flex items-center gap-1 text-[10px] text-emerald-400 shrink-0">
                  <CheckCircle2 className="w-3 h-3" />
                  {ag.status}
                </span>
              </div>
              <div className="text-[11px] text-sky-300">{ag.scope}</div>
              <p className="text-slate-400 leading-relaxed">{ag.responsibilities}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
