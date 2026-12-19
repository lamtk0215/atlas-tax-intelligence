import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Clock,
  ExternalLink,
  RotateCcw,
  Search,
  Sparkles,
  AlertTriangle,
  Building2,
  Landmark,
  FileSpreadsheet,
  CheckCircle2,
} from 'lucide-react';
import {
  HK_CORPORATE_EVENTS,
  type CorporateEvent,
  type EventDomainAssessment,
  type ResearchStatus,
} from '../../data/hkComplianceModel';

type CategoryFilter = 'ALL' | 'Corporate Changes' | 'Structure & Capital' | 'Exit / Winding Up';

const CATEGORIES: CategoryFilter[] = [
  'ALL',
  'Corporate Changes',
  'Structure & Capital',
  'Exit / Winding Up',
];

const statusBadgeClass = (status: string) => {
  if (status.includes('Action Required')) {
    return 'bg-amber-500/15 text-amber-300 border-amber-500/35';
  }
  if (status.includes('Review Required')) {
    return 'bg-sky-500/15 text-sky-300 border-sky-500/35';
  }
  if (status.includes('No Action')) {
    return 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35';
  }
  return 'bg-slate-800 text-slate-300 border-slate-700';
};

const statusShortLabel = (status: string) => {
  if (status.includes('Action Required')) return 'Action Required';
  if (status.includes('Review Required')) return 'Review Required';
  if (status.includes('No Action')) return 'No Action';
  return status;
};

const verificationDot = (status: ResearchStatus) => {
  switch (status) {
    case 'Verified':
      return { color: 'bg-emerald-400', title: 'Verified — direct official citation' };
    case 'Partially Verified':
      return { color: 'bg-amber-400', title: 'Partially Verified — check caveats / official guidance' };
    default:
      return { color: 'bg-slate-500', title: status };
  }
};

const categoryChipClass = (cat?: CorporateEvent['category']) => {
  switch (cat) {
    case 'Exit / Winding Up':
      return 'bg-rose-500/15 text-rose-300 border-rose-500/30';
    case 'Structure & Capital':
      return 'bg-purple-500/15 text-purple-300 border-purple-500/30';
    default:
      return 'bg-slate-800 text-slate-300 border-slate-700';
  }
};

interface Props {
  highlightedEventIds?: string[];
  preferredEventId?: string;
  highlightedDomains?: ('tax' | 'registry' | 'audit')[];
  agent0Summary?: string;
  onReturnToAgent0?: () => void;
  onResetAgent0?: () => void;
}

export const MasterComplianceDashboard: React.FC<Props> = ({
  highlightedEventIds = [],
  preferredEventId,
  highlightedDomains = [],
  agent0Summary,
  onReturnToAgent0,
  onResetAgent0,
}) => {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('ALL');
  const [selectedEventId, setSelectedEventId] = useState<string>(
    preferredEventId ?? HK_CORPORATE_EVENTS[0]?.id ?? ''
  );

  useEffect(() => {
    if (preferredEventId) {
      setCategoryFilter('ALL');
      setSearch('');
      setSelectedEventId(preferredEventId);
    }
  }, [preferredEventId]);

  const hasHighlights = Boolean(agent0Summary || highlightedEventIds.length > 0);

  const filteredEvents = useMemo(() => {
    const q = search.trim().toLowerCase();
    return HK_CORPORATE_EVENTS.filter((ev) => {
      const matchesCat =
        categoryFilter === 'ALL' || ev.category === categoryFilter;
      if (!matchesCat) return false;
      if (!q) return true;
      const inName = ev.name.toLowerCase().includes(q);
      const inNote = ev.integrationNote.toLowerCase().includes(q);
      const inHeadline = (ev.headlineDeadline ?? '').toLowerCase().includes(q);
      const inForms = [
        ...ev.tax.forms,
        ...ev.registry.forms,
        ...ev.audit.forms,
      ]
        .join(' ')
        .toLowerCase()
        .includes(q);
      return inName || inNote || inHeadline || inForms;
    });
  }, [search, categoryFilter]);

  const selectedEvent: CorporateEvent | null = useMemo(() => {
    if (filteredEvents.length === 0) return null;
    return (
      filteredEvents.find((e) => e.id === selectedEventId) ??
      filteredEvents[0]
    );
  }, [filteredEvents, selectedEventId]);

  const domains: {
    key: 'tax' | 'registry' | 'audit';
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    accent: string;
    data: EventDomainAssessment;
  }[] = selectedEvent
    ? [
        {
          key: 'tax',
          label: 'Tax (IRD)',
          icon: Landmark,
          accent: 'text-sky-400',
          data: selectedEvent.tax,
        },
        {
          key: 'registry',
          label: 'Company Registry (CR)',
          icon: Building2,
          accent: 'text-emerald-400',
          data: selectedEvent.registry,
        },
        {
          key: 'audit',
          label: 'Audit & FS',
          icon: FileSpreadsheet,
          accent: 'text-purple-400',
          data: selectedEvent.audit,
        },
      ]
    : [];

  return (
    <div className="space-y-4">
      {hasHighlights && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-indigo-400/40 bg-indigo-500/10 px-3 py-2 text-xs text-indigo-100">
          <div className="flex items-center gap-2 min-w-0">
            <Sparkles className="w-3.5 h-3.5 text-indigo-300 shrink-0" />
            <span className="truncate">
              <strong className="text-indigo-200">Highlighted by Agent 0:</strong>{' '}
              {agent0Summary ?? 'Matched corporate workflows'}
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

      {/* Header & Category Filter Strip */}
      <section className="rounded-lg border border-slate-800 bg-slate-900/60 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-white">
              Special Events — Cross-Functional Workflows (HK · {HK_CORPORATE_EVENTS.length} Events)
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Select any corporate event to see the exact step-by-step sequence, required forms, statutory deadlines, and cross-functional actions across Tax, CR, and Audit.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 min-w-[200px] max-w-xs">
            <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search event, form (NNC2, IRBR 193, NW1)..."
              className="w-full rounded-md border border-slate-700 bg-slate-950 pl-8 pr-3 py-1.5 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-sky-500"
            />
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {CATEGORIES.map((cat) => {
              const active = categoryFilter === cat;
              const count =
                cat === 'ALL'
                  ? HK_CORPORATE_EVENTS.length
                  : HK_CORPORATE_EVENTS.filter((e) => e.category === cat).length;
              return (
                <button
                  key={cat}
                  onClick={() => setCategoryFilter(cat)}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium border transition ${
                    active
                      ? 'bg-sky-500/20 text-sky-200 border-sky-500/45'
                      : 'bg-slate-950/60 text-slate-300 border-slate-700 hover:bg-slate-800'
                  }`}
                >
                  {cat} <span className="text-slate-400 ml-1 tabular-nums">{count}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Master-Detail Split Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 items-start">
        {/* Left Pane: Event Picker */}
        <aside className="lg:col-span-2 rounded-lg border border-slate-800 bg-slate-900/50 p-2.5 space-y-1.5 max-h-[720px] overflow-y-auto">
          {filteredEvents.length === 0 ? (
            <div className="p-4 text-xs text-slate-400 text-center">
              No matching events for &ldquo;{search}&rdquo;.
            </div>
          ) : (
            filteredEvents.map((ev) => {
              const active = ev.id === selectedEvent?.id;
              const isHighlighted = highlightedEventIds.includes(ev.id);
              return (
                <button
                  key={ev.id}
                  onClick={() => setSelectedEventId(ev.id)}
                  aria-pressed={active}
                  className={`w-full text-left px-3 py-2.5 rounded-md border text-xs transition ${
                    active && isHighlighted
                      ? 'border-indigo-400/80 border-l-2 border-l-indigo-400 bg-indigo-500/20 text-white'
                      : isHighlighted
                        ? 'border-indigo-400/50 border-l-2 border-l-indigo-400 bg-indigo-500/10 text-slate-100 hover:bg-indigo-500/15'
                        : active
                          ? 'border-sky-500/60 bg-sky-500/15 text-white'
                          : 'border-slate-800 bg-slate-950/40 text-slate-300 hover:bg-slate-800/60 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className={`font-medium leading-snug ${active || isHighlighted ? 'text-white' : 'text-slate-200'}`}>
                      {ev.name}
                    </span>
                    <span
                      className={`shrink-0 px-2 py-0.5 rounded border text-[10px] font-semibold font-mono tabular-nums ${
                        ev.category === 'Exit / Winding Up'
                          ? 'bg-rose-500/15 text-rose-200 border-rose-500/35'
                          : 'bg-sky-500/15 text-sky-200 border-sky-500/30'
                      }`}
                    >
                      {ev.headlineDeadline ?? 'Check window'}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                    {ev.category && (
                      <span className={`text-[10px] px-1.5 py-0.5 rounded border ${categoryChipClass(ev.category)}`}>
                        {ev.category}
                      </span>
                    )}
                    {isHighlighted && (
                      <span className="px-1.5 py-0.2 rounded border border-indigo-400/40 bg-indigo-500/20 text-[9px] font-semibold text-indigo-200">
                        Agent 0
                      </span>
                    )}
                    {ev.priority === 'Core Deep-Dive' && (
                      <span className="text-[10px] text-amber-300/90 font-medium">
                        Core Workflow
                      </span>
                    )}
                  </div>
                </button>
              );
            })
          )}
        </aside>

        {/* Right Pane: Step-by-Step Cross-Functional Detail */}
        <section className="lg:col-span-3 rounded-lg border border-slate-800 bg-slate-950/60 p-4 space-y-4">
          {!selectedEvent ? (
            <div className="py-16 text-center space-y-3">
              <Search className="w-6 h-6 text-slate-500 mx-auto" />
              <div className="space-y-1">
                <h3 className="text-sm font-semibold text-slate-200">
                  No matching corporate events
                </h3>
                <p className="text-xs text-slate-400">
                  Adjust your search query or category filter to view cross-functional workflows and statutory deadlines.
                </p>
              </div>
              <button
                onClick={() => {
                  setSearch('');
                  setCategoryFilter('ALL');
                }}
                className="px-3 py-1.5 rounded-md border border-sky-500/40 bg-sky-500/15 text-sky-200 text-xs font-medium hover:bg-sky-500/25 transition"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <>
          {/* Event Header & Overall Timeframe Banner */}
          <div className="space-y-2.5 border-b border-slate-800 pb-3.5">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-base font-semibold text-white">
                    {selectedEvent.name}
                  </h3>
                  {selectedEvent.category && (
                    <span className={`text-[10px] px-2 py-0.5 rounded border font-medium ${categoryChipClass(selectedEvent.category)}`}>
                      {selectedEvent.category}
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  {selectedEvent.integrationNote}
                </p>
              </div>
              <span className="shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-amber-500/40 bg-amber-500/15 text-amber-200 text-xs font-semibold tabular-nums">
                <Clock className="w-3.5 h-3.5 shrink-0" />
                {selectedEvent.headlineDeadline ?? 'See domain deadlines'}
              </span>
            </div>

            <div className="flex items-start gap-2 rounded-md border border-sky-500/30 bg-sky-500/10 px-3 py-2 text-xs text-sky-100">
              <AlertTriangle className="w-3.5 h-3.5 text-sky-300 shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-sky-200">Overall Status:</span>{' '}
                {selectedEvent.overallStatus}
              </div>
            </div>
          </div>

          {/* Ordered Step-by-Step Sequence Strip */}
          {selectedEvent.sequence && selectedEvent.sequence.length > 0 && (
            <div className="space-y-2">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Step-by-Step Execution Sequence
              </div>
              <div className="flex flex-wrap items-stretch gap-2">
                {selectedEvent.sequence.map((s, idx, arr) => (
                  <React.Fragment key={s.step}>
                    <div className="flex-1 min-w-[140px] rounded-md border border-slate-700/80 bg-slate-900/80 p-2.5 flex flex-col justify-between gap-1.5">
                      <div className="flex items-center justify-between gap-1.5">
                        <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-sky-500/20 border border-sky-500/40 text-sky-200 text-[10px] font-bold tabular-nums shrink-0">
                          {s.step}
                        </span>
                        <span className="text-[10px] text-slate-400 truncate">{s.owner}</span>
                      </div>
                      <div className="text-[11px] font-medium text-white leading-snug">
                        {s.label}
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-1 pt-0.5">
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-amber-500/15 border border-amber-500/30 text-amber-200 text-[10px] font-semibold font-mono tabular-nums">
                          <Clock className="w-2.5 h-2.5" />
                          {s.timeframe}
                        </span>
                        {s.form && (
                          <span className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 text-sky-300 text-[10px] font-mono">
                            {s.form}
                          </span>
                        )}
                      </div>
                    </div>
                    {idx < arr.length - 1 && (
                      <div className="hidden sm:flex items-center justify-center text-slate-500 shrink-0">
                        <ArrowRight className="w-3.5 h-3.5" />
                      </div>
                    )}
                  </React.Fragment>
                ))}
              </div>
            </div>
          )}

          {/* 3-Column Cross-Functional Matrix */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
            {domains.map(({ key, label, icon: Icon, accent, data }) => {
              const dot = verificationDot(data.researchStatus);
              const isDomainHighlighted =
                highlightedEventIds.includes(selectedEvent.id) &&
                highlightedDomains.includes(key);
              return (
                <div
                  key={key}
                  className={`rounded-lg border p-3.5 flex flex-col gap-2.5 transition-colors ${
                    isDomainHighlighted
                      ? 'border-indigo-400/50 ring-1 ring-indigo-400/40 bg-indigo-500/5'
                      : 'border-slate-800 bg-slate-900/70'
                  }`}
                >
                  {/* 1. Domain Header + Action Status Badge */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-1.5">
                      <div className="flex items-center gap-1.5 font-semibold text-slate-100">
                        <Icon className={`w-3.5 h-3.5 shrink-0 ${accent}`} />
                        <span>{label}</span>
                      </div>
                      {isDomainHighlighted && (
                        <span className="px-1.5 py-0.2 rounded border border-indigo-400/40 bg-indigo-500/20 text-[9px] font-semibold text-indigo-200 shrink-0">
                          Agent 0
                        </span>
                      )}
                    </div>
                    <span className={`inline-block text-[10px] font-medium px-2 py-0.5 rounded border ${statusBadgeClass(data.status)}`}>
                      {statusShortLabel(data.status)}
                    </span>
                  </div>

                  {/* 2. Mandatory Prominent Deadline Window Pill */}
                  <div className="rounded-md border border-sky-500/35 bg-sky-500/10 px-2.5 py-1.5 flex items-start gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-sky-300 shrink-0 mt-0.5" />
                    <div className="text-[11px] font-semibold text-sky-200 tabular-nums leading-snug">
                      {data.deadlineWindow ?? 'Verify exact statutory window'}
                    </div>
                  </div>

                  {/* 3. Trigger Event */}
                  {data.triggerEvent && (
                    <div className="text-[10px] text-slate-400">
                      <span className="uppercase tracking-wider text-slate-500">Trigger:</span>{' '}
                      <span className="text-slate-300">{data.triggerEvent}</span>
                    </div>
                  )}

                  {/* 4. Summary */}
                  <p className="text-[11px] text-slate-300 leading-relaxed">
                    {data.summary}
                  </p>

                  {/* 5. Required Forms Pills */}
                  {data.forms.length > 0 && (
                    <div className="space-y-1">
                      <div className="text-[10px] uppercase tracking-wider text-slate-500">
                        Required Forms
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {data.forms.map((form) => (
                          <span
                            key={form}
                            className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 text-sky-300 text-[10px] font-mono"
                          >
                            {form}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* 6. Action Checklist (data.actions[]) */}
                  {data.actions.length > 0 && (
                    <div className="space-y-1 pt-0.5">
                      <div className="text-[10px] uppercase tracking-wider text-slate-500">
                        Key Actions
                      </div>
                      <ul className="space-y-1 text-[11px] text-slate-200">
                        {data.actions.map((action, i) => (
                          <li key={i} className="flex items-start gap-1.5 leading-snug">
                            <CheckCircle2 className="w-3 h-3 text-emerald-400/80 shrink-0 mt-0.5" />
                            <span>{action}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* 7. Subtle Footer: Legal Basis + Source + 6px Verification Dot */}
                  <div className="mt-auto pt-2 border-t border-slate-800/80 flex items-center justify-between gap-2 text-[10px] text-slate-400">
                    <span className="truncate" title={data.legalBasis}>
                      {data.legalBasis}
                    </span>
                    <div className="flex items-center gap-2 shrink-0">
                      {data.sourceUrl && (
                        <a
                          href={data.sourceUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-0.5 text-sky-400 hover:underline"
                        >
                          Source <ExternalLink className="w-2.5 h-2.5" />
                        </a>
                      )}
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${dot.color}`}
                        title={dot.title}
                        aria-label={dot.title}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
};
