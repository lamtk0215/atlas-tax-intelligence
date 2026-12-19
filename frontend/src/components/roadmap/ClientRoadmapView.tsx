import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Circle,
  Clock,
  ExternalLink,
  FileText,
  Landmark,
  Layers,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import type { Agent0Session, NavId } from '../../data/agent0Engine';
import {
  buildComplianceRoadmap,
  type RoadmapCategory,
  type RoadmapMilestone,
} from '../../data/roadmapBuilder';

interface ClientRoadmapViewProps {
  session: Agent0Session;
  onNavigate: (tab: NavId) => void;
  onToggleCheck?: (id: string) => void;
}

const CATEGORIES: ('ALL' | RoadmapCategory)[] = [
  'ALL',
  'IRD',
  'CR',
  'MPFA',
  'Corporate',
  'Internal',
];

const CATEGORY_META: Record<
  RoadmapCategory,
  { label: string; dot: string; badge: string; borderActive: string }
> = {
  IRD: {
    label: 'IRD (Tax)',
    dot: 'bg-sky-600 dark:bg-sky-400',
    badge:
      'bg-sky-50 text-sky-800 border-sky-200 dark:bg-sky-950/60 dark:text-sky-200 dark:border-sky-800',
    borderActive: 'border-sky-500 ring-2 ring-sky-500/25',
  },
  CR: {
    label: 'CR (Registry)',
    dot: 'bg-emerald-600 dark:bg-emerald-400',
    badge:
      'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-200 dark:border-emerald-800',
    borderActive: 'border-emerald-500 ring-2 ring-emerald-500/25',
  },
  MPFA: {
    label: 'MPFA',
    dot: 'bg-amber-600 dark:bg-amber-400',
    badge:
      'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-200 dark:border-amber-800',
    borderActive: 'border-amber-500 ring-2 ring-amber-500/25',
  },
  Corporate: {
    label: 'Corporate / Audit',
    dot: 'bg-indigo-600 dark:bg-indigo-400',
    badge:
      'bg-indigo-50 text-indigo-800 border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-200 dark:border-indigo-800',
    borderActive: 'border-indigo-500 ring-2 ring-indigo-500/25',
  },
  Internal: {
    label: 'Internal Close',
    dot: 'bg-slate-600 dark:bg-slate-400',
    badge:
      'bg-slate-100 text-slate-800 border-slate-300 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700',
    borderActive: 'border-slate-500 ring-2 ring-slate-500/25',
  },
};

const CONFIDENCE_BADGE: Record<
  RoadmapMilestone['confidence'],
  { label: string; cls: string }
> = {
  confirmed: {
    label: 'Statutory / Confirmed',
    cls: 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-200 dark:border-emerald-800',
  },
  estimated: {
    label: 'Estimated Window',
    cls: 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/50 dark:text-amber-200 dark:border-amber-800',
  },
  pending_input: {
    label: 'Confirm Demand Note',
    cls: 'bg-slate-100 text-slate-700 border-slate-300 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700',
  },
};

export const ClientRoadmapView: React.FC<ClientRoadmapViewProps> = ({
  session,
  onNavigate,
  onToggleCheck,
}) => {
  const roadmap = useMemo(() => buildComplianceRoadmap(session), [session]);
  const [selectedYear, setSelectedYear] = useState<number | 'ALL'>('ALL');
  const [selectedCategory, setSelectedCategory] = useState<'ALL' | RoadmapCategory>('ALL');
  const [activeId, setActiveId] = useState<string | null>(null);

  const filteredMilestones = useMemo(() => {
    return roadmap.milestones.filter((m) => {
      if (selectedYear !== 'ALL' && m.year !== selectedYear) return false;
      if (selectedCategory !== 'ALL' && m.category !== selectedCategory) return false;
      return true;
    });
  }, [roadmap.milestones, selectedYear, selectedCategory]);

  const activeMilestone = useMemo(() => {
    if (!filteredMilestones.length) return null;
    return filteredMilestones.find((m) => m.id === activeId) ?? filteredMilestones[0];
  }, [filteredMilestones, activeId]);

  if (!roadmap.hasClientDate) {
    return (
      <section className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center space-y-4">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800">
          <Calendar className="w-6 h-6 text-indigo-700 dark:text-indigo-300" />
        </div>
        <div className="space-y-1.5 max-w-lg mx-auto">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
            Your Personalized Compliance Roadmap
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Missing required date input: please complete{' '}
            <span className="font-semibold text-slate-900 dark:text-slate-100">
              Agent 0 → Step 1 (Incorporation Date, Financial Year End Date, or Cessation Date)
            </span>{' '}
            to generate your interactive Year → Month → Exact Date timeline showing only the filings
            that apply to your entity.
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
          <button
            type="button"
            onClick={() => onNavigate('agent0')}
            className="inline-flex items-center gap-2 rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500 transition-colors cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            Set Up Client Profile in Agent 0
          </button>
          <button
            type="button"
            onClick={() => onNavigate('deadlines')}
            className="inline-flex items-center gap-2 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors cursor-pointer"
          >
            Browse Full Reference Database
          </button>
        </div>
      </section>
    );
  }

  const { profile } = session;
  const fyeCode = roadmap.classification?.fyeCode ?? profile.fyeCode;

  return (
    <div className="space-y-4">
      {/* Client Profile Summary Bar */}
      <section className="rounded-lg border border-indigo-200 dark:border-indigo-800/60 bg-indigo-50/70 dark:bg-slate-900 p-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-100 dark:bg-indigo-950/70 border border-indigo-200 dark:border-indigo-800 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-800 dark:text-indigo-200">
              <Layers className="w-3 h-3" />
              My Compliance Roadmap
            </span>
            <span className="text-xs font-mono font-semibold text-slate-700 dark:text-slate-300">
              FYE Code: {fyeCode}
            </span>
            <span className="text-xs font-mono text-slate-600 dark:text-slate-400">
              Tax Year: {profile.taxYear}
            </span>
          </div>
          <p className="text-sm text-slate-800 dark:text-slate-200">
            Showing <span className="font-semibold">{roadmap.milestones.length}</span> tailored
            milestones anchored to{' '}
            <span className="font-mono font-semibold text-slate-900 dark:text-white">
              {roadmap.dateMode === 'incorporation'
                ? 'Incorporation Date'
                : roadmap.dateMode === 'cessation'
                  ? 'Cessation Date'
                  : 'Financial Year End'}{' '}
              {roadmap.anchorDateIso}
            </span>
            . Unrelated M/D/N codes are hidden.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('agent0')}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Edit in Agent 0
          </button>
          <button
            type="button"
            onClick={() => onNavigate('deadlines')}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors cursor-pointer"
          >
            Full Reference DB
          </button>
        </div>
      </section>

      {/* Filters Row: Year Tabs + Category Pills */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Filter by year">
          <button
            type="button"
            onClick={() => setSelectedYear('ALL')}
            className={`rounded-md px-3 py-1.5 text-xs font-medium border transition-colors cursor-pointer ${
              selectedYear === 'ALL'
                ? 'bg-slate-900 text-white border-slate-900 dark:bg-sky-600 dark:border-sky-500'
                : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50 dark:bg-slate-900 dark:text-slate-300 dark:border-slate-700 dark:hover:bg-slate-800'
            }`}
          >
            All Years
          </button>
          {roadmap.years.map((yr) => (
            <button
              key={yr}
              type="button"
              onClick={() => setSelectedYear(yr)}
              className={`rounded-md px-3 py-1.5 text-xs font-mono font-medium border transition-colors cursor-pointer ${
                selectedYear === yr
                  ? 'bg-slate-900 text-white border-slate-900 dark:bg-sky-600 dark:border-sky-500'
                  : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50 dark:bg-slate-900 dark:text-slate-300 dark:border-slate-700 dark:hover:bg-slate-800'
              }`}
            >
              {yr}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5" aria-label="Filter by category">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`rounded-full px-2.5 py-1 text-[11px] font-medium border transition-colors cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-indigo-600 text-white border-indigo-600'
                  : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50 dark:bg-slate-900 dark:text-slate-300 dark:border-slate-700 dark:hover:bg-slate-800'
              }`}
            >
              {cat === 'ALL' ? 'All Categories' : CATEGORY_META[cat].label}
            </button>
          ))}
        </div>
      </div>

      {/* Horizontal PowerPoint-Style Timeline Ribbon */}
      <section className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
            Interactive Timeline ({filteredMilestones.length} milestones)
          </h3>
          <span className="text-[11px] text-slate-500 dark:text-slate-400">
            Click any milestone node to inspect details
          </span>
        </div>

        {filteredMilestones.length === 0 ? (
          <div className="py-10 text-center text-sm text-slate-600 dark:text-slate-400">
            No milestones match the selected year and category filters.
          </div>
        ) : (
          <div className="relative overflow-x-auto pb-3 pt-2">
            {/* Horizontal spine */}
            <div className="absolute left-0 right-0 top-[54px] h-0.5 bg-slate-200 dark:bg-slate-700 pointer-events-none" />
            <div className="relative flex items-start gap-4 min-w-max px-2">
              {filteredMilestones.map((m) => {
                const isSelected = activeMilestone?.id === m.id;
                const isDone = Boolean(session.checkedIds?.[m.id]);
                const meta = CATEGORY_META[m.category];
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setActiveId(m.id)}
                    className="group relative flex flex-col items-center w-48 text-left cursor-pointer focus:outline-none"
                  >
                    {/* Date header above spine */}
                    <span className="mb-2 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-2.5 py-0.5 text-[11px] font-mono font-semibold text-slate-800 dark:text-slate-200">
                      {m.monthLabel} {m.year}
                    </span>

                    {/* Spine Node */}
                    <span
                      className={`relative z-10 h-4 w-4 rounded-full border-2 border-white dark:border-slate-900 shadow-sm transition-transform ${
                        meta.dot
                      } ${isSelected ? 'scale-125 ring-4 ring-indigo-500/20' : 'group-hover:scale-110'}`}
                    />

                    {/* Card below spine */}
                    <div
                      className={`mt-3 w-full rounded-lg border p-3 transition-all ${
                        isSelected
                          ? `bg-slate-50 dark:bg-slate-800/90 ${meta.borderActive}`
                          : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1 mb-1">
                        <span
                          className={`inline-block rounded-full border px-1.5 py-0.5 text-[10px] font-semibold ${meta.badge}`}
                        >
                          {m.category}
                        </span>
                        {isDone && (
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                        )}
                      </div>
                      <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 line-clamp-2 leading-snug">
                        {m.title}
                      </p>
                      <p className="mt-1 text-[11px] font-mono text-slate-600 dark:text-slate-400 truncate">
                        {m.filingOrForm}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* Active Milestone Detail Panel */}
      {activeMilestone && (
        <section className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold ${
                    CATEGORY_META[activeMilestone.category].badge
                  }`}
                >
                  {CATEGORY_META[activeMilestone.category].label}
                </span>
                <span
                  className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold ${
                    CONFIDENCE_BADGE[activeMilestone.confidence].cls
                  }`}
                >
                  {CONFIDENCE_BADGE[activeMilestone.confidence].label}
                </span>
              </div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                {activeMilestone.title}
              </h2>
            </div>

            {onToggleCheck && (
              <button
                type="button"
                onClick={() => onToggleCheck(activeMilestone.id)}
                className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer shrink-0"
              >
                {session.checkedIds?.[activeMilestone.id] ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    Marked Done
                  </>
                ) : (
                  <>
                    <Circle className="w-4 h-4 text-slate-400" />
                    Mark Complete
                  </>
                )}
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 p-3 space-y-1">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                <Clock className="w-3.5 h-3.5" />
                Target Date / Window
              </div>
              <p className="text-sm font-mono font-semibold text-slate-900 dark:text-slate-100">
                {activeMilestone.dateLabel}
              </p>
            </div>

            <div className="rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 p-3 space-y-1">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                <FileText className="w-3.5 h-3.5" />
                Filing / Deliverable
              </div>
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {activeMilestone.filingOrForm}
              </p>
            </div>

            <div className="rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 p-3 space-y-1">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                <Landmark className="w-3.5 h-3.5" />
                Statutory Basis
              </div>
              <p className="text-xs font-medium text-slate-800 dark:text-slate-200">
                {activeMilestone.statutoryBasis}
              </p>
            </div>
          </div>

          <div className="space-y-1.5">
            <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Action Required
            </h4>
            <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
              {activeMilestone.actionRequired}
            </p>
            {activeMilestone.notes && (
              <p className="text-xs text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 rounded-md px-3 py-2">
                Note: {activeMilestone.notes}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
            <div className="inline-flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-400">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              Source: <span className="font-medium text-slate-800 dark:text-slate-200">{activeMilestone.sourceName}</span>
            </div>
            <a
              href={activeMilestone.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-medium text-sky-700 dark:text-sky-300 hover:underline"
            >
              Open Official Source
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </section>
      )}
    </div>
  );
};
