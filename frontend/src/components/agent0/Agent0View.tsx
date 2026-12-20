import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Bot,
  Building2,
  CalendarClock,
  CheckCircle2,
  CheckSquare,
  ChevronDown,
  ChevronRight,
  Columns3,
  ExternalLink,
  FileSpreadsheet,
  GitBranch,
  Globe2,
  Landmark,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Square,
} from 'lucide-react';
import { COUNTRY_PROFILES } from '../../data/countryIntelligence';
import { MASTER_AGENT_ROSTER } from '../../data/hkComplianceModel';
import { SearchableCombobox } from '../common/SearchableCombobox';
import {
  AGENT0_PURPOSES,
  FYE_MONTH_PRESETS,
  HK_TAX_YEAR_META,
  classifyHkClient,
  parseClientPrompt,
  type Agent0Answers,
  type Agent0ChecklistItem,
  type Agent0DateMode,
  type Agent0DerivedOutput,
  type Agent0EntityType,
  type Agent0Profile,
  type Agent0PurposeId,
  type Agent0Session,
  type FyeCode,
  type NavId,
  type ParsedIntakePreview,
} from '../../data/agent0Engine';

interface Props {
  session: Agent0Session;
  output: Agent0DerivedOutput;
  onUpdateProfile: (patch: Partial<Agent0Profile>) => void;
  onSelectPurpose: (purposeId: Agent0PurposeId) => void;
  onUpdateAnswers: (patch: Partial<Agent0Answers>) => void;
  onToggleCheck: (itemId: string) => void;
  onReset: () => void;
  onJumpToTab: (tab: Exclude<NavId, 'agent0'>, targetId?: string) => void;
}

type StepNum = 1 | 2 | 3;

const PURPOSE_ICONS: Record<Agent0PurposeId, React.ComponentType<{ className?: string }>> = {
  'hk-ptr-filing': Landmark,
  liquidation: AlertTriangle,
  'change-fye': CalendarClock,
  'deregister-dormant': Building2,
  'corporate-change': FileSpreadsheet,
  'global-compare': Globe2,
};

const ENTITY_OPTIONS: { value: Agent0EntityType; label: string }[] = [
  { value: 'private-limited', label: 'Private Company Limited by Shares' },
  { value: 'public', label: 'Public Company' },
  { value: 'guarantee', label: 'Company Limited by Guarantee' },
  { value: 'dormant', label: 'Dormant Company (Cap. 622 s. 5)' },
  { value: 'partnership', label: 'Partnership (BIR52 · 7.5% / 15%)' },
  { value: 'branch', label: 'Branch / Non-HK Company (Part 16 · BIR51)' },
  { value: 'sole-proprietorship', label: 'Sole Proprietorship (BIR60 · 7.5% / 15%)' },
];

const EXAMPLE_PROMPTS: string[] = [
  'HK private limited company, FYE 31 March 2026, has tax representative, expected profit, with 5 employees — show all statutory audit, CR (NAR1) and tax deadlines.',
  'HK private limited company, FYE 31 December 2025 (D Code), has tax representative, with employees — check if statutory audit is due after Profits Tax Return.',
  '新成立香港私人有限公司，2025 年 6 月 15 日成立，預計首個財政年度結算日 2026 年 3 月 31 日，有稅務代表，無員工 — 第一次報稅及年審期限？',
  'We want to cease operations on 30 June 2026 and close/deregister our HK private company (last FYE 31 December 2025, dormant, no employees, no debts).',
  'HK group subsidiary changing financial year end from 31 March 2026 to 31 December 2026, has tax representative — what filings and notice dates apply?',
  'Compare HK, UAE, Australia and UK corporate tax filing deadlines for a FYE 31 December 2025 private company.',
];

const CORPORATE_CHANGE_OPTIONS: {
  value: NonNullable<Agent0Answers['changeSubType']>;
  label: string;
}[] = [
  { value: 'name', label: 'Change of Company Name (NNC2)' },
  { value: 'reg-office', label: 'Change of Registered Office (NR1)' },
  { value: 'biz-addr', label: 'Change of Business Address (IRC 3111A)' },
  { value: 'biz-nature', label: 'Change of Business Nature (IRBR 193)' },
  { value: 'directors', label: 'Change of Directors / Co. Secretary (ND2A/B)' },
  { value: 'shareholders', label: 'Change of Shareholders / Share Transfer (Stamp)' },
  { value: 'share-cap', label: 'Change of Share Capital (NSC1 / NSC2)' },
  { value: 'commencement', label: 'Commencement of Business (IRBR 200)' },
];

const PHASES: Agent0ChecklistItem['phase'][] = [
  'Tax (IRD)',
  'Company Registry (CR)',
  'Audit & FS',
  'Board / Liquidator',
  'Retain / Ongoing',
];

const verificationDotClass = (v: Agent0ChecklistItem['verification']) => {
  if (v === 'Verified') return 'bg-emerald-400';
  return 'bg-amber-400';
};

interface PillOption<T extends string> {
  value: T;
  label: string;
}

function QuestionPills<T extends string>({
  label,
  hint,
  value,
  options,
  onChange,
}: {
  label: string;
  hint?: string;
  value: T | undefined;
  options: PillOption<T>[];
  onChange: (v: T) => void;
}) {
  return (
    <div className="rounded-md border border-slate-800 bg-slate-950/60 p-3 space-y-2">
      <div className="space-y-0.5">
        <div className="text-xs font-medium text-slate-100">{label}</div>
        {hint && <div className="text-[11px] text-slate-400 leading-snug">{hint}</div>}
      </div>
      <div className="flex flex-wrap gap-1.5">
        {options.map((opt) => {
          const active = value === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => onChange(opt.value)}
              aria-pressed={active}
              className={`px-2.5 py-1 rounded-md border text-[11px] font-medium transition ${
                active
                  ? 'border-indigo-400/70 bg-indigo-500/20 text-indigo-100'
                  : 'border-slate-700 bg-slate-900 text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export const Agent0View: React.FC<Props> = ({
  session,
  output,
  onUpdateProfile,
  onSelectPurpose,
  onUpdateAnswers,
  onToggleCheck,
  onReset,
  onJumpToTab,
}) => {
  const [activeStep, setActiveStep] = useState<StepNum>(session.purposeId ? 3 : 1);
  const [rosterOpen, setRosterOpen] = useState(false);
  const [promptInput, setPromptInput] = useState('');
  const [promptError, setPromptError] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [parsedPreview, setParsedPreview] = useState<ParsedIntakePreview | null>(null);
  const [showAdvancedOverride, setShowAdvancedOverride] = useState(false);

  const { profile, purposeId, answers, checkedIds } = session;
  const isHk = profile.jurisdictionId === 'hk';
  const yrMeta = HK_TAX_YEAR_META[profile.taxYear] ?? HK_TAX_YEAR_META['2025/26'];
  const dateMode: Agent0DateMode = profile.dateMode ?? 'fye';

  const jurisdictionOptions = useMemo(
    () =>
      COUNTRY_PROFILES.map((c) => ({
        id: c.id,
        label: c.name,
        prefix: c.flag,
        searchText: `${c.name} ${c.id}`,
      })),
    []
  );

  const hkClassification = useMemo(() => {
    if (!isHk) return null;
    const fyeDate = dateMode === 'fye' ? (profile.fyeDate ?? '') : undefined;
    const incorporationDate = dateMode === 'incorporation' ? (profile.incorporationDate ?? '') : undefined;
    const cessationDate = dateMode === 'cessation' ? (profile.cessationDate ?? '') : undefined;
    if (!fyeDate && !incorporationDate && !cessationDate) return null;
    return classifyHkClient({
      fyeDate: fyeDate || undefined,
      incorporationDate: incorporationDate || undefined,
      cessationDate: cessationDate || undefined,
      hasTaxRep: profile.hasTaxRep,
      expectedProfitOrLoss: answers.expectedProfitOrLoss,
      inLiquidation: answers.inLiquidation === 'yes',
      isFirstPtr: answers.isFirstPtr === 'yes' || dateMode === 'incorporation',
    });
  }, [
    isHk,
    dateMode,
    profile.fyeDate,
    profile.incorporationDate,
    profile.cessationDate,
    profile.hasTaxRep,
    answers.expectedProfitOrLoss,
    answers.inLiquidation,
    answers.isFirstPtr,
  ]);

  const applyParsedToForm = (parsed: ParsedIntakePreview) => {
    const cls = parsed.classification;
    const profilePatch: Partial<Agent0Profile> = {
      jurisdictionId: parsed.jurisdictionId,
      dateMode: parsed.dateMode,
    };
    if (parsed.entityType) {
      profilePatch.entityType = parsed.entityType;
    }
    if (parsed.detectedDate) {
      if (parsed.dateMode === 'incorporation') {
        profilePatch.incorporationDate = parsed.detectedDate;
      } else if (parsed.dateMode === 'cessation') {
        profilePatch.cessationDate = parsed.detectedDate;
      } else {
        profilePatch.fyeDate = parsed.detectedDate;
      }
    }
    if (cls) {
      profilePatch.fyeCode = cls.fyeCode;
      profilePatch.fyeMonthPreset = cls.fyeMonthPreset;
      profilePatch.taxYear = cls.taxYear;
    }
    onUpdateProfile(profilePatch);
    onSelectPurpose(parsed.purposeId);
    onUpdateAnswers(parsed.extractedFlags);
  };

  const handleAnalyzePrompt = (overrideText?: string) => {
    const text = (overrideText ?? promptInput).trim();
    if (!text) {
      setPromptError('Please enter a question below or click one of the Try examples.');
      document.getElementById('agent0-freestyle-input')?.focus();
      return;
    }
    setPromptError(null);
    if (overrideText !== undefined) setPromptInput(overrideText);
    setIsAnalyzing(true);
    const parsed = parseClientPrompt(text);
    setParsedPreview(parsed);
    // Immediately pre-fill the form below so fields are never left blank after Analyze
    applyParsedToForm(parsed);
    window.setTimeout(() => setIsAnalyzing(false), 180);
  };

  const handleConfirmPreview = (openRoadmap = false) => {
    if (!parsedPreview) return;
    applyParsedToForm(parsedPreview);
    if (openRoadmap) {
      onJumpToTab('roadmap');
    } else {
      setActiveStep(3);
    }
  };

  const handleDateChange = (mode: Agent0DateMode, value: string) => {
    const patch: Partial<Agent0Profile> = { dateMode: mode };
    if (mode === 'fye') patch.fyeDate = value;
    if (mode === 'incorporation') patch.incorporationDate = value;
    if (mode === 'cessation') patch.cessationDate = value;

    const cls = classifyHkClient({
      fyeDate: mode === 'fye' ? value : undefined,
      incorporationDate: mode === 'incorporation' ? value : undefined,
      cessationDate: mode === 'cessation' ? value : undefined,
      hasTaxRep: profile.hasTaxRep,
      expectedProfitOrLoss: answers.expectedProfitOrLoss,
      inLiquidation: answers.inLiquidation === 'yes',
      isFirstPtr: answers.isFirstPtr === 'yes' || mode === 'incorporation',
    });
    if (cls) {
      patch.fyeCode = cls.fyeCode;
      patch.fyeMonthPreset = cls.fyeMonthPreset;
      patch.taxYear = cls.taxYear;
    }
    onUpdateProfile(patch);
  };

  const completedCount = useMemo(
    () => output.checklist.filter((item) => checkedIds[item.id]).length,
    [output.checklist, checkedIds]
  );
  const totalCount = output.checklist.length;
  const progressPct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const groupedChecklist = useMemo(() => {
    return PHASES.map((phase) => ({
      phase,
      items: output.checklist.filter((item) => item.phase === phase),
    })).filter((g) => g.items.length > 0);
  }, [output.checklist]);

  const handlePurposePick = (id: Agent0PurposeId) => {
    onSelectPurpose(id);
    setActiveStep(3);
  };

  const handleFyePresetChange = (presetId: string) => {
    const preset = FYE_MONTH_PRESETS.find((p) => p.id === presetId) ?? FYE_MONTH_PRESETS[0];
    onUpdateProfile({ fyeMonthPreset: preset.id, fyeCode: preset.fyeCode });
  };

  const toggleCompareCountry = (cid: string) => {
    const current = answers.compareCountryIds ?? ['hk', 'ae', 'au', 'gb'];
    const exists = current.includes(cid);
    const next = exists
      ? current.length > 1
        ? current.filter((x) => x !== cid)
        : current
      : [...current, cid];
    onUpdateAnswers({ compareCountryIds: next });
  };

  const activeAgentSet = useMemo(
    () => new Set(output.highlights.activeAgentIds),
    [output.highlights.activeAgentIds]
  );

  const jumpCards: {
    tab: Exclude<NavId, 'agent0'>;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    count: number;
    preview: string;
  }[] = [
    {
      tab: 'deadlines',
      label: 'Normal Deadlines (BAU)',
      icon: CalendarClock,
      count: output.badgeCounts.deadlines,
      preview: output.highlights.active
        ? `${output.highlights.calendarRowIds.length} row${output.highlights.calendarRowIds.length === 1 ? '' : 's'}${output.highlights.specialRuleTitles.length > 0 ? ` · ${output.highlights.specialRuleTitles.length} rule` : ''}`
        : 'Select a purpose to highlight',
    },
    {
      tab: 'events',
      label: 'Special Events',
      icon: GitBranch,
      count: output.badgeCounts.events,
      preview: output.highlights.active
        ? output.highlights.eventIds.length > 0
          ? `${output.highlights.eventIds.length} workflow${output.highlights.eventIds.length === 1 ? '' : 's'} matched`
          : 'No event workflow for this goal'
        : 'Select a purpose to highlight',
    },
    {
      tab: 'comparison',
      label: 'Global Comparison',
      icon: Columns3,
      count: output.badgeCounts.comparison,
      preview: output.highlights.active
        ? `${output.highlights.comparisonRowKeys.length} row${output.highlights.comparisonRowKeys.length === 1 ? '' : 's'} · ${output.highlights.comparisonCountryIds.map((c) => c.toUpperCase()).join(', ')}`
        : 'Select a purpose to highlight',
    },
    {
      tab: 'governance',
      label: 'Sources & Governance',
      icon: ShieldCheck,
      count: output.badgeCounts.governance,
      preview: output.highlights.active
        ? `${output.highlights.sourceNames.length} source${output.highlights.sourceNames.length === 1 ? '' : 's'} · ${output.highlights.updateCategories.length} update`
        : 'Select a purpose to highlight',
    },
  ];

  const hkReadoutDeadline =
    purposeId === 'hk-ptr-filing' && answers.inLiquidation === 'yes'
      ? '1 mo from withdrawal notice'
      : purposeId === 'hk-ptr-filing' && answers.isFirstPtr === 'yes'
        ? '3 mos from issue date'
        : !profile.hasTaxRep
          ? '1 mo from BIR51 issue (no tax rep)'
          : profile.fyeCode === 'M'
            ? purposeId === 'hk-ptr-filing' && answers.expectedProfitOrLoss === 'loss'
              ? yrMeta.mLoss
              : yrMeta.mProfit
            : profile.fyeCode === 'D'
              ? yrMeta.dDate
              : yrMeta.nDate;

  return (
    <div className="space-y-4">
      {/* Top Hero Strip + 3-Step Progress Bar */}
      <section className="rounded-lg border border-indigo-500/35 bg-gradient-to-r from-indigo-950/60 via-slate-900/90 to-slate-900/80 p-4 space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-lg border border-indigo-400/40 bg-indigo-500/20 flex items-center justify-center shrink-0">
              <Bot className="w-5 h-5 text-indigo-300" />
            </div>
            <div>
              <h1 className="text-sm font-semibold uppercase tracking-wider text-white flex items-center gap-2">
                Background Info
                {output.highlights.active && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full border border-indigo-400/40 bg-indigo-500/20 text-[10px] font-medium normal-case tracking-normal text-indigo-200">
                    <Sparkles className="w-2.5 h-2.5" /> Tailored to Your Profile
                  </span>
                )}
              </h1>
              <p className="text-xs text-slate-300 mt-0.5">
                Enter your company&apos;s key background details—starting with Jurisdiction and Year-End Date—to identify ALL compliance obligations across Statutory Reporting, Company Registry, and Tax. Full reference tables for other year-ends are kept in the Knowledge Base tab.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onJumpToTab('roadmap')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-indigo-600 text-xs font-medium text-white hover:bg-indigo-500 transition cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" /> View Compliance Roadmap
            </button>
            <button
              type="button"
              onClick={() => {
                onReset();
                setPromptInput('');
                setParsedPreview(null);
                setActiveStep(1);
              }}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-slate-700 bg-slate-900/80 text-xs text-slate-200 hover:bg-slate-800 hover:text-white transition cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset / Start Over
            </button>
          </div>
        </div>

        {/* Freestyle Question Box (EN / ZH) */}
        <div className="rounded-md border border-indigo-500/30 bg-slate-950/60 p-3 space-y-2.5">
          <div className="flex flex-col sm:flex-row gap-2">
            <textarea
              id="agent0-freestyle-input"
              rows={2}
              value={promptInput}
              onChange={(e) => {
                setPromptInput(e.target.value);
                if (promptError && e.target.value.trim()) setPromptError(null);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleAnalyzePrompt();
                }
              }}
              placeholder="Ask in plain English or Chinese — e.g. My HK company year end is 31 March 2026, when is my Profits Tax Return due?"
              className={`flex-1 resize-none rounded-md border bg-slate-900 px-3 py-2 text-xs text-slate-100 placeholder:text-slate-400 focus:outline-none ${
                promptError
                  ? 'border-rose-500 focus:border-rose-400'
                  : 'border-slate-700 focus:border-indigo-400'
              }`}
            />
            <button
              type="button"
              onClick={() => handleAnalyzePrompt()}
              className={`shrink-0 inline-flex items-center justify-center gap-1.5 rounded-md px-4 py-2 text-xs font-semibold text-white transition cursor-pointer ${
                promptInput.trim()
                  ? 'bg-indigo-600 hover:bg-indigo-500'
                  : 'bg-indigo-600/75 hover:bg-indigo-600'
              }`}
            >
              <Sparkles className={`w-3.5 h-3.5 ${isAnalyzing ? 'animate-spin' : ''}`} />
              {isAnalyzing ? 'Analyzing…' : 'Analyze'}
            </button>
          </div>
          {promptError && (
            <div
              role="alert"
              className="rounded border px-2.5 py-1.5 text-[11px] font-medium atlas-callout-danger"
            >
              {promptError}
            </div>
          )}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[10px] uppercase tracking-wider text-slate-400 font-medium mr-1">
              Try:
            </span>
            {EXAMPLE_PROMPTS.map((example) => (
              <button
                key={example}
                type="button"
                onClick={() => handleAnalyzePrompt(example)}
                className="px-2 py-1 rounded-full border border-slate-700 bg-slate-900 text-[10px] text-slate-300 hover:border-indigo-400/60 hover:text-indigo-200 transition text-left"
              >
                {example}
              </button>
            ))}
          </div>

          {parsedPreview && (
            <div className="rounded-md border border-indigo-400/45 bg-indigo-500/10 p-3 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs font-semibold text-indigo-100">
                  We understood your situation as:
                </div>
                <span className="text-[10px] text-slate-400">
                  Deterministic rule-based match (no AI fabrication)
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5 text-[11px]">
                <span className="px-2 py-0.5 rounded border border-indigo-400/40 bg-slate-900/70 text-slate-100">
                  Jurisdiction: {COUNTRY_PROFILES.find((c) => c.id === parsedPreview.jurisdictionId)?.name ?? parsedPreview.jurisdictionId.toUpperCase()}
                </span>
                <span className="px-2 py-0.5 rounded border border-indigo-400/40 bg-slate-900/70 text-slate-100">
                  Goal: {AGENT0_PURPOSES.find((p) => p.id === parsedPreview.purposeId)?.shortTitle ?? parsedPreview.purposeId}
                </span>
                {parsedPreview.entityType && (
                  <span className="px-2 py-0.5 rounded border border-indigo-400/40 bg-slate-900/70 text-slate-100">
                    Entity: {ENTITY_OPTIONS.find((e) => e.value === parsedPreview.entityType)?.label ?? parsedPreview.entityType}
                  </span>
                )}
                {parsedPreview.detectedDate && (
                  <span className="px-2 py-0.5 rounded border border-sky-400/40 bg-slate-900/70 text-sky-200">
                    {parsedPreview.dateMode === 'incorporation'
                      ? 'Incorporated'
                      : parsedPreview.dateMode === 'cessation'
                        ? 'Cessation'
                        : 'FYE'}
                    : {parsedPreview.detectedDate}
                  </span>
                )}
                {parsedPreview.classification && (
                  <span className="px-2 py-0.5 rounded border border-emerald-400/40 bg-slate-900/70 text-emerald-200">
                    Y/A {parsedPreview.classification.taxYear} · {parsedPreview.classification.fyeCode} Code
                  </span>
                )}
              </div>

              {parsedPreview.missingQuestions.length > 0 && (
                <div className="space-y-1.5 pt-1">
                  {parsedPreview.missingQuestions.map((q) => (
                    <div key={q.id} className="flex flex-wrap items-center gap-1.5 text-[11px]">
                      <span className="text-slate-300">{q.label}</span>
                      {q.options.map((opt) => (
                        <button
                          key={opt.label}
                          type="button"
                          onClick={() => {
                            const { hasTaxRep, ...ansPatch } = opt.apply;
                            if (typeof hasTaxRep === 'boolean') {
                              onUpdateProfile({ hasTaxRep });
                            }
                            if (Object.keys(ansPatch).length > 0) {
                              onUpdateAnswers(ansPatch);
                              setParsedPreview((prev) =>
                                prev
                                  ? {
                                      ...prev,
                                      extractedFlags: { ...prev.extractedFlags, ...ansPatch },
                                    }
                                  : null
                              );
                            }
                          }}
                          className="px-2 py-0.5 rounded border border-slate-600 bg-slate-900 text-[10px] text-slate-200 hover:border-indigo-400 hover:text-indigo-200 transition"
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  ))}
                </div>
              )}

              {parsedPreview.caveat && (
                <div className="text-[11px] rounded border border-amber-400/40 bg-amber-500/10 px-2.5 py-1.5 text-amber-200">
                  {parsedPreview.caveat}
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => handleConfirmPreview(true)}
                  className="inline-flex items-center gap-1.5 rounded-md bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-500 transition cursor-pointer"
                >
                  Confirm &amp; Open Compliance Roadmap
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleConfirmPreview(false)}
                  className="inline-flex items-center gap-1.5 rounded-md border border-indigo-400/50 bg-indigo-500/10 px-3 py-1.5 text-xs font-medium text-indigo-700 dark:text-indigo-200 hover:bg-indigo-500/20 transition cursor-pointer"
                >
                  Pre-fill Form Below
                </button>
                <button
                  type="button"
                  onClick={() => setActiveStep(1)}
                  className="inline-flex items-center gap-1.5 rounded-md border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-slate-200 hover:bg-slate-800 transition"
                >
                  Adjust details manually
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Clickable 3-Step Progress Bar */}
        <div className="grid grid-cols-3 gap-2 pt-1">
          {(
            [
              { num: 1, label: '1. Company Profile', sub: `${profile.jurisdictionId.toUpperCase()} · ${isHk ? `${profile.fyeCode} Code` : 'Core'} · ${profile.taxYear}` },
              {
                num: 2,
                label: '2. Purpose / Goal',
                sub: purposeId
                  ? AGENT0_PURPOSES.find((p) => p.id === purposeId)?.shortTitle ?? purposeId
                  : 'Choose a goal',
              },
              {
                num: 3,
                label: '3. Adaptive Questions',
                sub: purposeId ? 'Live checklist ready' : 'Pick a goal first',
              },
            ] as const
          ).map((s) => {
            const active = activeStep === s.num;
            const done = (s.num === 1 && !!purposeId) || (s.num === 2 && !!purposeId);
            return (
              <button
                key={s.num}
                type="button"
                onClick={() => setActiveStep(s.num)}
                className={`text-left px-3 py-2 rounded-md border transition ${
                  active
                    ? 'border-indigo-400/70 bg-indigo-500/20 text-white'
                    : done
                      ? 'border-indigo-500/30 bg-slate-950/60 text-indigo-100 hover:border-indigo-400/50'
                      : 'border-slate-800 bg-slate-950/50 text-slate-300 hover:border-slate-700'
                }`}
              >
                <div className="text-[11px] font-semibold flex items-center justify-between gap-1">
                  <span className="truncate">{s.label}</span>
                  {done && !active && (
                    <CheckCircle2 className="w-3.5 h-3.5 text-indigo-300 shrink-0" />
                  )}
                </div>
                <div className="text-[10px] text-slate-400 truncate mt-0.5">{s.sub}</div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Main Split Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 items-start">
        {/* LEFT PANE: Guided Intake Wizard */}
        <section className="lg:col-span-3 space-y-4">
          {/* Step 1: Company Profile */}
          <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-indigo-300">
                Step 1 · Company Profile
              </h2>
              {isHk && (
                <span className="px-2 py-0.5 rounded border border-indigo-400/35 bg-indigo-500/15 font-mono text-[10px] text-indigo-200 tabular-nums">
                  {profile.fyeCode} Code · Y/A {profile.taxYear} · {hkReadoutDeadline}
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              {/* Jurisdiction (Searchable Type-to-Select Combobox) */}
              <div className="space-y-1">
                <label htmlFor="agent0-jurisdiction" className="text-[10px] uppercase tracking-wider text-slate-400 font-medium">
                  Jurisdiction (type e.g. H for Hong Kong)
                </label>
                <SearchableCombobox
                  id="agent0-jurisdiction"
                  options={jurisdictionOptions}
                  value={profile.jurisdictionId}
                  onChange={(id) => onUpdateProfile({ jurisdictionId: id })}
                  placeholder="Type H for Hong Kong..."
                  ariaLabel="Jurisdiction"
                />
              </div>

              {/* Entity Type */}
              <div className="space-y-1">
                <label htmlFor="agent0-entity-type" className="text-[10px] uppercase tracking-wider text-slate-400 font-medium">
                  Entity Type
                </label>
                <select
                  id="agent0-entity-type"
                  value={profile.entityType}
                  onChange={(e) => onUpdateProfile({ entityType: e.target.value as Agent0EntityType })}
                  className="w-full rounded-md border border-slate-700 bg-slate-950 px-2.5 py-2 text-xs text-slate-100 focus:outline-none focus:border-indigo-400"
                >
                  {ENTITY_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Financial Year End / Incorporation / Cessation Date (HK) */}
              {isHk && (
                <div className="space-y-1.5 sm:col-span-2 rounded-md border border-slate-800 bg-slate-950/50 p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[10px] uppercase tracking-wider text-slate-400 font-medium">
                      Financial Year End (Accounting Period) — enter a plain date
                    </span>
                    <div className="flex flex-wrap items-center gap-1">
                      {(
                        [
                          { id: 'fye', label: 'FYE Date' },
                          { id: 'incorporation', label: 'New company' },
                          { id: 'cessation', label: 'Stopping' },
                        ] as { id: Agent0DateMode; label: string }[]
                      ).map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => onUpdateProfile({ dateMode: m.id })}
                          className={`px-2 py-0.5 rounded text-[10px] font-medium border transition ${
                            dateMode === m.id
                              ? 'border-indigo-400/70 bg-indigo-500/20 text-indigo-100'
                              : 'border-slate-700 bg-slate-900 text-slate-400 hover:text-slate-200'
                          }`}
                        >
                          {m.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    <div className="space-y-1">
                      <label htmlFor="agent0-plain-date" className="text-[10px] text-slate-400">
                        {dateMode === 'incorporation'
                          ? 'Date of Incorporation'
                          : dateMode === 'cessation'
                            ? 'Date of Cessation'
                            : 'Financial Year End Date'}
                      </label>
                      <input
                        id="agent0-plain-date"
                        type="date"
                        value={
                          dateMode === 'incorporation'
                            ? (profile.incorporationDate ?? '')
                            : dateMode === 'cessation'
                              ? (profile.cessationDate ?? '')
                              : (profile.fyeDate ?? '')
                        }
                        onChange={(e) => handleDateChange(dateMode, e.target.value)}
                        className="w-full min-w-0 max-w-full box-border rounded-md border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-indigo-400"
                      />
                    </div>

                    {/* Auto-Derived Tax Year / Y/A & IRD Block Code */}
                    <div className="space-y-1">
                      <div className="text-[10px] text-slate-400">
                        Auto-derived Tax Year (Y/A) &amp; IRD Block Code
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                        <span className="px-2 py-1 rounded border border-emerald-400/40 bg-emerald-500/15 text-[11px] font-semibold text-emerald-200">
                          Y/A {hkClassification?.taxYear ?? profile.taxYear}
                        </span>
                        <span className="px-2 py-1 rounded border border-indigo-400/40 bg-indigo-500/15 text-[11px] font-semibold text-indigo-200">
                          {hkClassification?.fyeCode ?? profile.fyeCode} Code
                        </span>
                        {hkClassification?.taxYearEnd && (
                          <span className="text-[10px] text-slate-400">
                            Tax Year End: {hkClassification.taxYearEnd}
                          </span>
                        )}
                      </div>
                      {hkClassification && (
                        <p className="text-[10px] text-slate-400 leading-relaxed">
                          {hkClassification.explanation}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Subtle Manual Override Toggle */}
                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={() => setShowAdvancedOverride((v) => !v)}
                      className="text-[10px] text-slate-400 hover:text-indigo-300 underline"
                    >
                      {showAdvancedOverride ? 'Hide manual override' : 'Advanced: override FYE preset or Tax Year manually'}
                    </button>
                    {showAdvancedOverride && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2">
                        <select
                          id="agent0-fye"
                          value={profile.fyeMonthPreset}
                          onChange={(e) => handleFyePresetChange(e.target.value)}
                          className="w-full rounded-md border border-slate-700 bg-slate-950 px-2 py-1.5 text-[11px] text-slate-100 focus:outline-none focus:border-indigo-400"
                        >
                          {FYE_MONTH_PRESETS.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.label} ({p.fyeCode} Code)
                            </option>
                          ))}
                        </select>
                        <select
                          id="agent0-tax-year"
                          value={profile.taxYear}
                          onChange={(e) => onUpdateProfile({ taxYear: e.target.value })}
                          className="w-full rounded-md border border-slate-700 bg-slate-950 px-2 py-1.5 text-[11px] text-slate-100 focus:outline-none focus:border-indigo-400"
                        >
                          <option value="2025/26">Y/A 2025/26 (Verified)</option>
                          <option value="2024/25">Y/A 2024/25 (Verified)</option>
                          <option value="2026/27">Y/A 2026/27 (Circular pending)</option>
                        </select>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Tax Representative (HK) */}
              {isHk && (
                <div className="space-y-1 sm:col-span-2">
                  <label htmlFor="agent0-tax-rep" className="text-[10px] uppercase tracking-wider text-slate-400 font-medium">
                    Tax Representative Appointed? (HK Block Extension)
                  </label>
                  <select
                    id="agent0-tax-rep"
                    value={profile.hasTaxRep ? 'yes' : 'no'}
                    onChange={(e) => onUpdateProfile({ hasTaxRep: e.target.value === 'yes' })}
                    className="w-full rounded-md border border-slate-700 bg-slate-950 px-2.5 py-2 text-xs text-slate-100 focus:outline-none focus:border-indigo-400"
                  >
                    <option value="yes">Yes — Tax Representative appointed (Block Extension eligible)</option>
                    <option value="no">No — Unrepresented (1 month statutory window from BIR51 issue)</option>
                  </select>
                </div>
              )}
            </div>
          </div>

          {/* Step 2: Purpose / Goal Selector */}
          <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-indigo-300">
                Step 2 · Purpose / Goal
              </h2>
              <span className="text-[10px] text-slate-400">Pick 1 goal to launch adaptive questions</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {AGENT0_PURPOSES.map((p) => {
                const Icon = PURPOSE_ICONS[p.id];
                const active = purposeId === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => handlePurposePick(p.id)}
                    aria-pressed={active}
                    className={`text-left rounded-md border p-3 transition flex flex-col gap-1.5 ${
                      active
                        ? 'border-indigo-400/70 bg-indigo-500/15 text-white ring-1 ring-indigo-400/30'
                        : 'border-slate-800 bg-slate-950/60 text-slate-200 hover:border-slate-700 hover:bg-slate-800/60'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-indigo-300 font-semibold">
                        <Icon className="w-3.5 h-3.5 shrink-0" />
                        {p.tag}
                      </span>
                      {p.hkOnly && !isHk && (
                        <span className="text-[9px] px-1.5 py-0.5 rounded border border-amber-500/30 bg-amber-500/10 text-amber-300">
                          HK only
                        </span>
                      )}
                    </div>
                    <div className="text-xs font-semibold leading-snug">{p.title}</div>
                    <div className="text-[11px] text-slate-400 leading-snug">{p.description}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 3: Adaptive Clarifying Questions */}
          {purposeId && (
            <div className="rounded-lg border border-indigo-500/30 bg-slate-900/60 p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-indigo-300">
                  Step 3 · Adaptive Questions
                </h2>
                <span className="text-[10px] text-slate-400">
                  Tailored to {AGENT0_PURPOSES.find((p) => p.id === purposeId)?.shortTitle}
                </span>
              </div>

              {/* Decision Summary Banner */}
              <div className="rounded-md border border-indigo-400/40 bg-indigo-500/15 px-3 py-2.5 flex items-start gap-2 text-xs text-indigo-100">
                <Sparkles className="w-4 h-4 text-indigo-300 shrink-0 mt-0.5" />
                <div>
                  <div className="text-[10px] uppercase tracking-wider text-indigo-300 font-semibold">
                    Recommended Path / Summary
                  </div>
                  <div className="font-semibold text-white mt-0.5">{output.headline}</div>
                </div>
              </div>

              <div className="space-y-2.5">
                {purposeId === 'hk-ptr-filing' && isHk && (
                  <>
                    <QuestionPills
                      label="1. Is this the company’s first Profits Tax Return (BIR51)?"
                      hint="First PTR is typically issued ~18 months after incorporation with a 3-month filing window."
                      value={answers.isFirstPtr}
                      options={[
                        { value: 'no', label: 'No (Recurring)' },
                        { value: 'yes', label: 'Yes (First PTR)' },
                      ]}
                      onChange={(v) => onUpdateAnswers({ isFirstPtr: v })}
                    />
                    <QuestionPills
                      label="2. Is the company currently in liquidation?"
                      hint="Block Extension Scheme is automatically withdrawn upon liquidation (bel26e.pdf para 25)."
                      value={answers.inLiquidation}
                      options={[
                        { value: 'no', label: 'No' },
                        { value: 'yes', label: 'Yes (In Liquidation)' },
                      ]}
                      onChange={(v) => onUpdateAnswers({ inLiquidation: v })}
                    />
                    {answers.inLiquidation !== 'yes' && profile.fyeCode === 'M' && (
                      <QuestionPills
                        label="3. Expected tax position for this year (M Code)?"
                        hint="M-code loss cases get an extended due date (1 Feb 2027 for 2025/26), but the +1 mo voluntary e-filing bonus is EXCLUDED."
                        value={answers.expectedProfitOrLoss}
                        options={[
                          { value: 'profit', label: 'Profit' },
                          { value: 'loss', label: 'Loss Case' },
                          { value: 'unsure', label: 'Unsure' },
                        ]}
                        onChange={(v) => onUpdateAnswers({ expectedProfitOrLoss: v })}
                      />
                    )}
                    {answers.inLiquidation !== 'yes' && (
                      <QuestionPills
                        label="4. Plan to e-file BIR51 (BTP / TRP)?"
                        hint="Voluntary e-filing gives +1 month for N, D, and non-loss M codes (apply ≥7 working days prior)."
                        value={answers.wantsEFiling}
                        options={[
                          { value: 'yes', label: 'Yes (Voluntary e-File)' },
                          { value: 'no', label: 'No (Paper)' },
                          { value: 'mandatory-mne', label: 'Mandatory (Part 4AA MNE)' },
                        ]}
                        onChange={(v) => onUpdateAnswers({ wantsEFiling: v })}
                      />
                    )}
                    <QuestionPills
                      label="5. Does the company have employees / MPF?"
                      hint="Adds BIR56A, IR56E/F/G, and monthly eMPF contribution reminders."
                      value={answers.hasEmployees}
                      options={[
                        { value: 'no', label: 'No' },
                        { value: 'yes', label: 'Yes' },
                      ]}
                      onChange={(v) => onUpdateAnswers({ hasEmployees: v })}
                    />
                    <QuestionPills
                      label="6. Global group revenue ≥ EUR 750M (BEPS 2.0 / CbCR)?"
                      hint="Highlights HKMTT/GloBE notification (IR1485), Pillar Two return, and Transfer Pricing docs."
                      value={answers.isMne750m}
                      options={[
                        { value: 'no', label: 'No' },
                        { value: 'yes', label: 'Yes (≥ EUR 750M)' },
                      ]}
                      onChange={(v) => onUpdateAnswers({ isMne750m: v })}
                    />
                    <QuestionPills
                      label="7. Any lease, property sale, or share transfer?"
                      hint="Adds Stamp Duty (Cap. 117) filing window to your checklist."
                      value={answers.hasShareOrLeaseTx}
                      options={[
                        { value: 'no', label: 'No' },
                        { value: 'yes', label: 'Yes' },
                      ]}
                      onChange={(v) => onUpdateAnswers({ hasShareOrLeaseTx: v })}
                    />
                  </>
                )}

                {purposeId === 'liquidation' && isHk && (
                  <>
                    <QuestionPills
                      label="1. Can the company pay all debts in full within 12 months?"
                      hint="Determines Members’ Voluntary Liquidation (MVL / NW1), Creditors’ Voluntary Liquidation (CVL), or Compulsory Winding Up."
                      value={answers.canPayDebts12m}
                      options={[
                        { value: 'yes', label: 'Yes (Solvent → MVL)' },
                        { value: 'no', label: 'No (Insolvent → CVL)' },
                        { value: 'court-demand', label: 'Statutory Demand / Court Petition' },
                      ]}
                      onChange={(v) => onUpdateAnswers({ canPayDebts12m: v })}
                    />
                    {answers.canPayDebts12m === 'no' && profile.entityType === 'private-limited' && (
                      <QuestionPills
                        label="2. Use Cap. 32 s. 228A Special Procedure?"
                        hint="Directors sign NW2 & appoint provisional liquidator; creditors’ meeting within 28 days."
                        value={answers.useS228a}
                        options={[
                          { value: 'no', label: 'Standard CVL' },
                          { value: 'yes', label: 'Yes (s. 228A / NW2)' },
                        ]}
                        onChange={(v) => onUpdateAnswers({ useS228a: v })}
                      />
                    )}
                    <QuestionPills
                      label="3. Any employees or MPF scheme?"
                      hint="Adds IR56F/G cessation notices and eMPF termination checks."
                      value={answers.hasStaffOrMpf}
                      options={[
                        { value: 'no', label: 'No' },
                        { value: 'yes', label: 'Yes' },
                      ]}
                      onChange={(v) => onUpdateAnswers({ hasStaffOrMpf: v })}
                    />
                  </>
                )}

                {purposeId === 'change-fye' && isHk && (
                  <>
                    <QuestionPills
                      label="1. Changing FYE for a single company or a group?"
                      hint="Cap. 622 s. 371(6)–(7) allows repeat extension for holding-company alignment; HK BIR51 is still filed entity-by-entity."
                      value={answers.fyeScope}
                      options={[
                        { value: 'single', label: 'Single Company' },
                        { value: 'group', label: 'Group (Holding + Subsidiaries)' },
                      ]}
                      onChange={(v) => onUpdateAnswers({ fyeScope: v })}
                    />
                    <QuestionPills
                      label="2. Will the transitional accounting period exceed 18 months?"
                      hint="Cap. 622 s. 371(5) caps an extended Accounting Reference Period at 18 months."
                      value={answers.extendedOver18m}
                      options={[
                        { value: 'no', label: 'No (≤ 18 months)' },
                        { value: 'yes', label: 'Yes (> 18 months)' },
                      ]}
                      onChange={(v) => onUpdateAnswers({ extendedOver18m: v })}
                    />
                    <QuestionPills
                      label="3. Was the ARP extended within the last 5 years?"
                      hint="5-year repeat-extension limit applies unless aligning with a holding company or approved by members’ resolution."
                      value={answers.extendedWithin5y}
                      options={[
                        { value: 'no', label: 'No' },
                        { value: 'yes', label: 'Yes' },
                      ]}
                      onChange={(v) => onUpdateAnswers({ extendedWithin5y: v })}
                    />
                    <QuestionPills<FyeCode>
                      label="4. Target new FYE code?"
                      hint="Updates your before/after BIR51 Block Extension comparison."
                      value={answers.newFyeCode}
                      options={[
                        { value: 'M', label: 'M Code (1 Jan–31 Mar)' },
                        { value: 'D', label: 'D Code (1 Dec–31 Dec)' },
                        { value: 'N', label: 'N Code (1 Apr–30 Nov)' },
                      ]}
                      onChange={(v) => onUpdateAnswers({ newFyeCode: v })}
                    />
                  </>
                )}

                {purposeId === 'deregister-dormant' && isHk && (
                  <>
                    <QuestionPills
                      label="1. Desired outcome?"
                      hint="Compare permanent dissolution (NDR1), holding a dormant shell (s. 5), or ceasing business only (IRC 3113)."
                      value={answers.exitOption}
                      options={[
                        { value: 'deregister', label: 'Deregister (IR1263 + NDR1)' },
                        { value: 'dormant', label: 'Dormant Status (s. 5)' },
                        { value: 'cessation-only', label: 'Cessation Only (IRC 3113)' },
                      ]}
                      onChange={(v) => onUpdateAnswers({ exitOption: v })}
                    />
                    {answers.exitOption === 'deregister' && (
                      <>
                        <QuestionPills
                          label="2. Inactive ≥ 3 months, zero liabilities, no litigation, unanimous members’ consent?"
                          hint="All conditions required under Cap. 622 s. 750(2) for defunct deregistration."
                          value={answers.inactive3mNoLiabilities}
                          options={[
                            { value: 'yes', label: 'Yes (Eligible)' },
                            { value: 'no', label: 'No / Unsure' },
                          ]}
                          onChange={(v) => onUpdateAnswers({ inactive3mNoLiabilities: v })}
                        />
                        <QuestionPills
                          label="3. Does the company own any HK immovable property?"
                          hint="Any remaining property upon dissolution vests in HKSAR Gov as bona vacantia (s. 752)."
                          value={answers.hasHkProperty}
                          options={[
                            { value: 'no', label: 'No' },
                            { value: 'yes', label: 'Yes' },
                          ]}
                          onChange={(v) => onUpdateAnswers({ hasHkProperty: v })}
                        />
                      </>
                    )}
                  </>
                )}

                {purposeId === 'corporate-change' && isHk && (
                  <>
                    <div className="rounded-md border border-slate-800 bg-slate-950/60 p-3 space-y-2">
                      <label htmlFor="agent0-change-subtype" className="text-xs font-medium text-slate-100 block">
                        1. Which corporate change applies?
                      </label>
                      <select
                        id="agent0-change-subtype"
                        value={answers.changeSubType ?? 'name'}
                        onChange={(e) =>
                          onUpdateAnswers({
                            changeSubType: e.target.value as Agent0Answers['changeSubType'],
                          })
                        }
                        className="w-full rounded-md border border-slate-700 bg-slate-900 px-2.5 py-2 text-xs text-slate-100 focus:outline-none focus:border-indigo-400"
                      >
                        {CORPORATE_CHANGE_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    {(answers.changeSubType === 'reg-office' ||
                      answers.changeSubType === 'biz-addr') && (
                      <QuestionPills
                        label="2. Is the Registered Office the same as the Business Address?"
                        hint="Separate addresses require separate filings (CR Form NR1 ≤15d vs. IRD IRC 3111A ≤1 mo)."
                        value={answers.sameRoAndBizAddr}
                        options={[
                          { value: 'yes', label: 'Yes (Same)' },
                          { value: 'no', label: 'No (Separate)' },
                        ]}
                        onChange={(v) => onUpdateAnswers({ sameRoAndBizAddr: v })}
                      />
                    )}
                    {answers.changeSubType === 'shareholders' && (
                      <QuestionPills
                        label="2. Does the company have tax losses carried forward?"
                        hint="Highlights IRO s. 61B anti-avoidance rule on shareholding changes."
                        value={answers.hasTaxLossesCarriedForward}
                        options={[
                          { value: 'no', label: 'No' },
                          { value: 'yes', label: 'Yes' },
                        ]}
                        onChange={(v) => onUpdateAnswers({ hasTaxLossesCarriedForward: v })}
                      />
                    )}
                  </>
                )}

                {purposeId === 'global-compare' && (
                  <>
                    <QuestionPills
                      label="1. Which comparison focus should be highlighted?"
                      value={answers.compareFocus}
                      options={[
                        { value: 'deadlines', label: 'Deadlines & Frequency' },
                        { value: 'rates-audit', label: 'Rates, Audit & FS' },
                        { value: 'tp-beps', label: 'TP, CbCR & Incentives' },
                      ]}
                      onChange={(v) => onUpdateAnswers({ compareFocus: v })}
                    />
                    <div className="rounded-md border border-slate-800 bg-slate-950/60 p-3 space-y-2">
                      <div className="text-xs font-medium text-slate-100">
                        2. Jurisdictions to highlight
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {COUNTRY_PROFILES.map((c) => {
                          const selected = (
                            answers.compareCountryIds ?? ['hk', 'ae', 'au', 'gb']
                          ).includes(c.id);
                          return (
                            <button
                              key={c.id}
                              type="button"
                              onClick={() => toggleCompareCountry(c.id)}
                              aria-pressed={selected}
                              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-[11px] font-medium transition ${
                                selected
                                  ? 'border-indigo-400/70 bg-indigo-500/20 text-indigo-100'
                                  : 'border-slate-700 bg-slate-900 text-slate-400 hover:bg-slate-800'
                              }`}
                            >
                              {selected ? (
                                <CheckSquare className="w-3 h-3 text-indigo-300" />
                              ) : (
                                <Square className="w-3 h-3 text-slate-500" />
                              )}
                              {c.flag} {c.name}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </>
                )}

                {purposeId !== 'global-compare' && !isHk && (
                  <div className="rounded-md border border-amber-500/35 bg-amber-500/10 p-3 text-xs text-amber-100 flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
                    <div>
                      Showing verified core records only for{' '}
                      <strong>
                        {COUNTRY_PROFILES.find((c) => c.id === profile.jurisdictionId)?.name}
                      </strong>
                      . Switch Jurisdiction to <strong>Hong Kong SAR (hk)</strong> in Step 1 to unlock the full adaptive HK question tree and 15-event workflows.
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </section>

        {/* RIGHT PANE: Jump Cards + Live Actionable Checklist */}
        <section className="lg:col-span-2 space-y-4">
          {/* Cross-Tab Jump Cards */}
          <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-4 space-y-2.5">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-white">
              Where Your Background Info Applies
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2">
              {jumpCards.map((card) => {
                const Icon = card.icon;
                const active = output.highlights.active && card.count > 0;
                return (
                  <button
                    key={card.tab}
                    type="button"
                    onClick={() => onJumpToTab(card.tab)}
                    className={`w-full text-left rounded-md border px-3 py-2.5 transition flex items-center justify-between gap-2 ${
                      active
                        ? 'border-indigo-400/50 bg-indigo-500/10 hover:bg-indigo-500/20 text-white'
                        : 'border-slate-800 bg-slate-950/60 hover:bg-slate-800/70 text-slate-300'
                    }`}
                  >
                    <div className="flex items-start gap-2.5 min-w-0">
                      <Icon
                        className={`w-4 h-4 shrink-0 mt-0.5 ${
                          active ? 'text-indigo-300' : 'text-slate-500'
                        }`}
                      />
                      <div className="min-w-0">
                        <div className="text-xs font-medium truncate">{card.label}</div>
                        <div className="text-[10px] text-slate-400 truncate">{card.preview}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {active && (
                        <span className="px-1.5 py-0.5 rounded-full bg-indigo-500/25 border border-indigo-400/40 text-indigo-200 text-[10px] font-semibold font-mono tabular-nums">
                          {card.count}
                        </span>
                      )}
                      <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Caveats Box */}
          {output.caveats.length > 0 && (
            <div className="rounded-lg border p-3.5 space-y-1.5 atlas-callout-warning">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                Key Caveats &amp; Statutory Notes
              </div>
              <ul className="space-y-1 text-[11px] leading-relaxed list-disc list-inside">
                {output.caveats.map((c, idx) => (
                  <li key={idx}>{c}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Live Actionable Checklist */}
          <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-white">
                Live Verified Checklist
              </h2>
              {totalCount > 0 && (
                <span className="font-mono text-[11px] text-indigo-200 tabular-nums">
                  {completedCount} / {totalCount} done ({progressPct}%)
                </span>
              )}
            </div>

            {totalCount > 0 && (
              <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-indigo-400 transition-all duration-200"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            )}

            {totalCount === 0 ? (
              <div className="py-8 text-center text-xs text-slate-400 border border-dashed border-slate-800 rounded-md">
                Pick a Purpose in Step 2 to generate your grounded checklist with verified repo deadlines and official source links.
              </div>
            ) : (
              <div className="space-y-3 max-h-[560px] overflow-y-auto pr-1">
                {groupedChecklist.map((group) => (
                  <div key={group.phase} className="space-y-1.5">
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                      {group.phase} ({group.items.length})
                    </div>
                    {group.items.map((item) => {
                      const done = !!checkedIds[item.id];
                      return (
                        <div
                          key={item.id}
                          className={`rounded-md border p-2.5 space-y-1.5 transition ${
                            done
                              ? 'border-slate-800/70 bg-slate-950/30 opacity-75'
                              : 'border-slate-800 bg-slate-950/70'
                          }`}
                        >
                          <div className="flex items-start gap-2">
                            <button
                              type="button"
                              onClick={() => onToggleCheck(item.id)}
                              aria-label={`Mark ${item.title} ${done ? 'incomplete' : 'complete'}`}
                              className="mt-0.5 shrink-0"
                            >
                              {done ? (
                                <CheckSquare className="w-4 h-4 text-emerald-400" />
                              ) : (
                                <Square className="w-4 h-4 text-slate-500 hover:text-indigo-300" />
                              )}
                            </button>
                            <div className="min-w-0 flex-1 space-y-1">
                              <div
                                className={`text-xs font-medium leading-snug ${
                                  done ? 'line-through text-slate-500' : 'text-slate-100'
                                }`}
                              >
                                {item.title}
                              </div>
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="inline-block px-1.5 py-0.5 rounded border border-sky-500/35 bg-sky-500/10 text-sky-200 font-mono text-[10px] font-semibold tabular-nums">
                                  {item.deadlineWindow}
                                </span>
                                {item.formCode && (
                                  <span className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-200 font-mono text-[10px]">
                                    {item.formCode}
                                  </span>
                                )}
                              </div>
                              <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5 text-[10px] text-slate-400">
                                <div className="inline-flex items-center gap-1.5 min-w-0">
                                  <span
                                    className={`w-1.5 h-1.5 rounded-full shrink-0 ${verificationDotClass(
                                      item.verification
                                    )}`}
                                    title={item.verification}
                                  />
                                  <span
                                    className="px-1 py-0.2 rounded bg-slate-900 border border-slate-800 font-mono text-[9px] text-slate-400 truncate"
                                    title={`Repo reference: ${item.repoRef}`}
                                  >
                                    {item.repoRef}
                                  </span>
                                  <a
                                    href={item.sourceUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center gap-0.5 text-sky-400 hover:underline shrink-0"
                                  >
                                    Source <ExternalLink className="w-2.5 h-2.5" />
                                  </a>
                                </div>
                                {item.jumpTab && (
                                  <button
                                    type="button"
                                    onClick={() => onJumpToTab(item.jumpTab!, item.jumpTargetId)}
                                    className="text-indigo-300 hover:text-indigo-200 hover:underline font-medium shrink-0"
                                  >
                                    View in tab →
                                  </button>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Bottom Collapsible Drawer: Master Orchestrator & Specialist Agent Roster (6 Agents) */}
      <section className="rounded-lg border border-slate-800 bg-slate-900/50 overflow-hidden">
        <button
          type="button"
          onClick={() => setRosterOpen((v) => !v)}
          aria-expanded={rosterOpen}
          className="w-full flex items-center justify-between px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-200 hover:bg-slate-800/40 transition"
        >
          <span className="flex items-center gap-2">
            <Bot className="w-4 h-4 text-indigo-400 shrink-0" />
            Master Orchestrator &amp; Specialist Agent Roster ({MASTER_AGENT_ROSTER.length} Agents)
            {output.highlights.active && (
              <span className="ml-1 px-2 py-0.5 rounded-full border border-indigo-400/40 bg-indigo-500/15 text-[10px] font-medium normal-case tracking-normal text-indigo-200">
                {activeAgentSet.size} active for current goal
              </span>
            )}
          </span>
          {rosterOpen ? (
            <ChevronDown className="w-4 h-4 text-slate-400" />
          ) : (
            <ChevronRight className="w-4 h-4 text-slate-400" />
          )}
        </button>

        {rosterOpen && (
          <div className="px-4 pb-4 pt-3 border-t border-slate-800/70 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
            {MASTER_AGENT_ROSTER.map((ag) => {
              const isGoalActive = output.highlights.active && activeAgentSet.has(ag.id);
              return (
                <div
                  key={ag.id}
                  className={`rounded-md border p-3 space-y-1 transition ${
                    isGoalActive
                      ? 'border-indigo-400/60 bg-indigo-500/10'
                      : 'border-slate-800 bg-slate-950/60'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-white">{ag.name}</span>
                    {isGoalActive ? (
                      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded border border-indigo-400/40 bg-indigo-500/20 text-[9px] font-semibold text-indigo-200 shrink-0">
                        Active for Current Goal
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[10px] text-emerald-400 shrink-0">
                        <CheckCircle2 className="w-3 h-3" />
                        {ag.status}
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] text-sky-300">{ag.scope}</div>
                  <p className="text-slate-400 leading-relaxed">{ag.responsibilities}</p>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
