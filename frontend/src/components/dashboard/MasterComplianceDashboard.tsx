import React, { useState } from 'react';
import {
  ArrowRight,
  Bot,
  Building2,
  CheckCircle2,
  AlertCircle,
  Clock,
  FileSpreadsheet,
  Landmark,
} from 'lucide-react';
import {
  HK_BAU_TASKS,
  HK_COMPANY_PROFILE,
  HK_CORPORATE_EVENTS,
  MASTER_AGENT_ROSTER,
  type CorporateEvent,
} from '../../data/hkComplianceModel';

export const MasterComplianceDashboard: React.FC = () => {
  const [domainFilter, setDomainFilter] = useState<'ALL' | 'TAX' | 'REGISTRY' | 'AUDIT'>('ALL');
  const [selectedEvent, setSelectedEvent] = useState<CorporateEvent>(HK_CORPORATE_EVENTS[0]);

  const filteredTasks = HK_BAU_TASKS.filter((t) =>
    domainFilter === 'ALL' ? true : t.domain === domainFilter
  );

  const badgeClass = (status: string) => {
    if (status.includes('Action Required')) {
      return 'bg-amber-500/15 text-amber-300 border-amber-500/30';
    }
    if (status.includes('Review Required')) {
      return 'bg-sky-500/15 text-sky-300 border-sky-500/30';
    }
    if (status.includes('No Action')) {
      return 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30';
    }
    return 'bg-slate-800 text-slate-300 border-slate-700';
  };

  return (
    <div className="space-y-6">
      {/* Company Summary Bar */}
      <section className="rounded-lg border border-slate-800 bg-slate-900/60 p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-800 pb-4">
          <div>
            <div className="text-xs font-medium uppercase tracking-wider text-sky-400">
              Hong Kong Reference Implementation · Profits Tax ONLY + CR + Audit
            </div>
            <h2 className="text-lg font-semibold text-white mt-0.5">
              {HK_COMPANY_PROFILE.companyName}
            </h2>
            <p className="text-xs text-slate-400 mt-1">{HK_COMPANY_PROFILE.note}</p>
          </div>
          <span className="text-xs px-2.5 py-1 rounded-full border border-slate-700 bg-slate-800 text-slate-300">
            Period: {HK_COMPANY_PROFILE.currentPeriod} · FYE: {HK_COMPANY_PROFILE.financialYearEnd}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <div className="rounded-md border border-slate-800 bg-slate-950/60 p-3">
            <div className="flex items-center gap-1.5 text-slate-400 font-medium">
              <Landmark className="w-3.5 h-3.5 text-sky-400" />
              Next Tax Filing (IRD)
            </div>
            <div className="text-slate-100 mt-1 font-medium">{HK_COMPANY_PROFILE.nextTaxFiling}</div>
          </div>
          <div className="rounded-md border border-slate-800 bg-slate-950/60 p-3">
            <div className="flex items-center gap-1.5 text-slate-400 font-medium">
              <Clock className="w-3.5 h-3.5 text-amber-400" />
              Next Tax Payment (IRD)
            </div>
            <div className="text-slate-100 mt-1 font-medium">{HK_COMPANY_PROFILE.nextTaxPayment}</div>
          </div>
          <div className="rounded-md border border-slate-800 bg-slate-950/60 p-3">
            <div className="flex items-center gap-1.5 text-slate-400 font-medium">
              <Building2 className="w-3.5 h-3.5 text-emerald-400" />
              Next Registry Filing (CR)
            </div>
            <div className="text-slate-100 mt-1 font-medium">{HK_COMPANY_PROFILE.nextRegistryDeadline}</div>
          </div>
          <div className="rounded-md border border-slate-800 bg-slate-950/60 p-3">
            <div className="flex items-center gap-1.5 text-slate-400 font-medium">
              <FileSpreadsheet className="w-3.5 h-3.5 text-purple-400" />
              Statutory Audit Status
            </div>
            <div className="text-slate-100 mt-1 font-medium">{HK_COMPANY_PROFILE.auditStatus}</div>
          </div>
        </div>

        {/* Compliance Chain */}
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-300 pt-1">
          {[
            'Accounting Period',
            'Financial Statements',
            'Statutory Audit',
            'Tax Computation',
            'Profits Tax Return (BIR51)',
          ].map((step, idx, arr) => (
            <React.Fragment key={step}>
              <span className="px-2.5 py-1 rounded bg-slate-800/80 border border-slate-700 font-medium">
                {step}
              </span>
              {idx < arr.length - 1 && <ArrowRight className="w-3.5 h-3.5 text-slate-500" />}
            </React.Fragment>
          ))}
        </div>
      </section>

      {/* Unified BAU Compliance Table */}
      <section className="rounded-lg border border-slate-800 bg-slate-900/50 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold text-white">
              Unified Compliance Table — BAU Annual Obligations
            </h3>
            <p className="text-xs text-slate-400">
              Separates Tax (IRD), Company Registry (CR), and Statutory Audit deadlines.
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            {(['ALL', 'TAX', 'REGISTRY', 'AUDIT'] as const).map((d) => (
              <button
                key={d}
                onClick={() => setDomainFilter(d)}
                className={`px-2.5 py-1 rounded text-xs font-medium border transition ${
                  domainFilter === d
                    ? 'bg-sky-500/20 text-sky-300 border-sky-500/40'
                    : 'bg-slate-800/60 text-slate-300 border-slate-700 hover:bg-slate-800'
                }`}
              >
                {d}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400">
                <th className="py-2 pr-4 font-medium">Activity</th>
                <th className="py-2 pr-4 font-medium">Domain</th>
                <th className="py-2 pr-4 font-medium">Form</th>
                <th className="py-2 pr-4 font-medium">Deadline</th>
                <th className="py-2 pr-4 font-medium">Responsible Team</th>
                <th className="py-2 font-medium">Research Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filteredTasks.map((t) => (
                <tr key={t.id} className="hover:bg-slate-800/30">
                  <td className="py-2.5 pr-4">
                    <div className="font-medium text-slate-100">{t.activity}</div>
                    <div className="text-[11px] text-slate-400 mt-0.5">{t.authority}</div>
                  </td>
                  <td className="py-2.5 pr-4">
                    <span className="px-2 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-200">
                      {t.domain}
                    </span>
                  </td>
                  <td className="py-2.5 pr-4 text-slate-300">{t.form ?? '—'}</td>
                  <td className="py-2.5 pr-4 text-slate-300 max-w-xs">{t.deadline}</td>
                  <td className="py-2.5 pr-4 text-slate-400">{t.responsibleTeam}</td>
                  <td className="py-2.5">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded border border-amber-500/30 bg-amber-500/10 text-amber-300">
                      <AlertCircle className="w-3 h-3" />
                      {t.researchStatus}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Cross-Functional Corporate Event Intelligence */}
      <section className="rounded-lg border border-slate-800 bg-slate-900/50 p-5 space-y-4">
        <div>
          <h3 className="text-base font-semibold text-white">
            Cross-Functional Corporate Event Impact Matrix ({HK_CORPORATE_EVENTS.length} Events)
          </h3>
          <p className="text-xs text-slate-400">
            Select an event to inspect Tax (IRD), Company Registry (CR), and Audit implications.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
          <div className="lg:col-span-2 space-y-1.5 max-h-[340px] overflow-y-auto pr-1">
            {HK_CORPORATE_EVENTS.map((ev) => {
              const active = ev.id === selectedEvent.id;
              return (
                <button
                  key={ev.id}
                  onClick={() => setSelectedEvent(ev)}
                  className={`w-full text-left px-3 py-2 rounded-md border text-xs transition ${
                    active
                      ? 'border-sky-500/50 bg-sky-500/10 text-white'
                      : 'border-slate-800 bg-slate-950/40 text-slate-300 hover:bg-slate-800/60'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium">{ev.name}</span>
                    {ev.priority === 'Core Deep-Dive' && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-sky-500/20 text-sky-300 border border-sky-500/30">
                        DEEP-DIVE
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-3 rounded-lg border border-slate-800 bg-slate-950/60 p-4 space-y-4">
            <div>
              <h4 className="text-sm font-semibold text-white">{selectedEvent.name}</h4>
              <p className="text-xs text-slate-400 mt-1">{selectedEvent.integrationNote}</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
              {(
                [
                  { label: 'Tax (IRD)', data: selectedEvent.tax },
                  { label: 'Company Registry (CR)', data: selectedEvent.registry },
                  { label: 'Audit & FS', data: selectedEvent.audit },
                ] as const
              ).map(({ label, data }) => (
                <div key={label} className="rounded-md border border-slate-800 bg-slate-900/60 p-3 space-y-2">
                  <div className="font-semibold text-slate-200">{label}</div>
                  <span className={`inline-block text-[10px] px-2 py-0.5 rounded border ${badgeClass(data.status)}`}>
                    {data.status}
                  </span>
                  <p className="text-slate-300 leading-relaxed">{data.summary}</p>
                  {data.forms.length > 0 && (
                    <div className="text-[11px] text-sky-300">
                      Forms: {data.forms.join(', ')}
                    </div>
                  )}
                  <div className="text-[10px] text-slate-500">
                    Legal basis: {data.legalBasis} · {data.researchStatus}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Master Agent Architecture */}
      <section className="rounded-lg border border-slate-800 bg-slate-900/50 p-5 space-y-3">
        <div className="flex items-center gap-2">
          <Bot className="w-4 h-4 text-sky-400" />
          <h3 className="text-base font-semibold text-white">Master Agent Architecture</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
          {MASTER_AGENT_ROSTER.map((ag) => (
            <div key={ag.id} className="rounded-md border border-slate-800 bg-slate-950/60 p-3 space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-white">{ag.name}</span>
                <span className="inline-flex items-center gap-1 text-[10px] text-emerald-400">
                  <CheckCircle2 className="w-3 h-3" />
                  {ag.status}
                </span>
              </div>
              <div className="text-[11px] text-sky-300">{ag.scope}</div>
              <p className="text-slate-400">{ag.responsibilities}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
