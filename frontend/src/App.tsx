import { useEffect, useState } from 'react';
import {
  Globe,
  FileText,
  Calendar,
  Grid,
  Bell,
  ShieldCheck,
  BookOpen,
  Table,
  Settings,
  AlertTriangle,
  Search,
} from 'lucide-react';
import { CoverageDashboard } from './components/coverage/CoverageDashboard';
import { RequirementDetailPanel, type RequirementDetail } from './components/evidence/RequirementDetailPanel';
import { YearEndMatrix } from './components/calendar/YearEndMatrix';
import { GirMatrixView } from './components/gir/GirMatrixView';
import { MasterComplianceDashboard } from './components/dashboard/MasterComplianceDashboard';
import { PILOT_JURISDICTIONS, DEMO_JURISDICTIONS } from './data/demoJurisdictions';

interface BundleRule {
  id?: string;
  rule_id: string;
  jurisdiction_id: string;
  category: string;
  requirement_name: string;
  legal_summary: string | null;
  deadline_logic?: string | null;
  effective_from: string | null;
  source_citation_ids?: string[];
  supporting_extract?: string | null;
  source_url?: string | null;
  evidence_status: string;
  review_status: string;
  last_verified_at?: string | null;
}

type NavId =
  | 'dashboard'
  | 'explorer'
  | 'requirements'
  | 'calendar'
  | 'yearend'
  | 'updates'
  | 'validation'
  | 'sources'
  | 'gir'
  | 'coverage';

const NAV_ITEMS: { id: NavId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'dashboard', label: 'Master Compliance Dashboard', icon: ShieldCheck },
  { id: 'explorer', label: 'Jurisdiction Explorer', icon: Globe },
  { id: 'requirements', label: 'Rules (Tax / IFRS / Co. Law)', icon: FileText },
  { id: 'calendar', label: 'Global Filing Calendar', icon: Calendar },
  { id: 'yearend', label: 'Year-End Matrix', icon: Grid },
  { id: 'updates', label: 'Regulatory Updates', icon: Bell },
  { id: 'validation', label: 'Validation Centre', icon: ShieldCheck },
  { id: 'sources', label: 'Source Library', icon: BookOpen },
  { id: 'gir', label: 'GIR Information Matrix', icon: Table },
  { id: 'coverage', label: 'Data Coverage', icon: Settings },
];

const JURISDICTION_NAMES: Record<string, string> = {
  ae: 'United Arab Emirates',
  hk: 'Hong Kong SAR',
  au: 'Australia',
  gb: 'United Kingdom',
};

export default function App() {
  const [activeNav, setActiveNav] = useState<NavId>('dashboard');
  const [showDemoData, setShowDemoData] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [rules, setRules] = useState<BundleRule[]>([]);
  const [selectedRuleId, setSelectedRuleId] = useState<string | null>(null);

  useEffect(() => {
    fetch('./data/rules-bundle.json')
      .then((res) => (res.ok ? res.json() : { rules: [] }))
      .then((data) => {
        const loaded: BundleRule[] = Array.isArray(data.rules) ? data.rules : [];
        setRules(loaded);
        if (loaded.length > 0) {
          setSelectedRuleId(loaded[0].rule_id);
        }
      })
      .catch(() => setRules([]));
  }, []);

  const jurisdictions = showDemoData
    ? [...PILOT_JURISDICTIONS, ...DEMO_JURISDICTIONS]
    : PILOT_JURISDICTIONS;

  const filtered = jurisdictions.filter(
    (j) =>
      j.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      j.iso_code.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredRules = rules.filter(
    (r) =>
      r.requirement_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (JURISDICTION_NAMES[r.jurisdiction_id] ?? r.jurisdiction_id)
        .toLowerCase()
        .includes(searchQuery.toLowerCase())
  );

  const selectedRule = rules.find((r) => r.rule_id === selectedRuleId) ?? null;
  const selectedDetail: RequirementDetail | null = selectedRule
    ? {
        id: selectedRule.id ?? selectedRule.rule_id,
        jurisdictionName: JURISDICTION_NAMES[selectedRule.jurisdiction_id] ?? selectedRule.jurisdiction_id,
        requirementName: selectedRule.requirement_name,
        category: selectedRule.category,
        evidenceStatus: selectedRule.evidence_status,
        reviewStatus: selectedRule.review_status,
        legalSummary: selectedRule.legal_summary,
        deadlineLogic: selectedRule.deadline_logic ?? null,
        exactCitation:
          selectedRule.source_citation_ids && selectedRule.source_citation_ids.length > 0
            ? selectedRule.source_citation_ids.join(', ')
            : null,
        supportingExtract: selectedRule.supporting_extract ?? null,
        sourceUrl: selectedRule.source_url ?? null,
        lastVerifiedAt: selectedRule.last_verified_at ?? null,
      }
    : null;

  const counts = {
    verified: rules.filter((r) => r.evidence_status === 'VERIFIED').length,
    reviewed: rules.filter((r) => r.evidence_status === 'REVIEWED').length,
    pendingReview: rules.filter((r) => r.evidence_status === 'PENDING_REVIEW').length,
    missing: rules.filter((r) => r.evidence_status === 'MISSING').length + (showDemoData ? 1 : 0),
    notResearched: rules.filter((r) => r.evidence_status === 'NOT_RESEARCHED').length,
    conflict: rules.filter((r) => r.evidence_status === 'CONFLICT').length,
    outdated: rules.filter((r) => r.evidence_status === 'OUTDATED').length,
  };

  return (
    <div className="min-h-screen flex bg-slate-950 text-slate-100">
      {/* Sidebar */}
      <aside className="w-64 border-r border-slate-800 bg-slate-900/60 flex flex-col">
        <div className="p-4 border-b border-slate-800">
          <div className="text-lg font-bold tracking-tight text-white">ATLAS</div>
          <div className="text-xs text-slate-400">Corporate Tax Intelligence</div>
        </div>
        <nav className="flex-1 p-3 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeNav === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveNav(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition ${
                  active
                    ? 'bg-sky-500/20 text-sky-300 border border-sky-500/30'
                    : 'text-slate-300 hover:bg-slate-800/70'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>
        <div className="p-4 border-t border-slate-800 text-xs text-slate-400">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={showDemoData}
              onChange={(e) => setShowDemoData(e.target.checked)}
              className="rounded border-slate-600 bg-slate-800"
            />
            <span>Include Demo Fixtures</span>
          </label>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0">
        {showDemoData && (
          <div className="bg-amber-500/20 border-b border-amber-500/40 px-6 py-2 flex items-center gap-2 text-amber-200 text-sm">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>
              <strong>DEMO MODE ENABLED:</strong> Visual test fixtures are displayed alongside
              pilot jurisdictions. Demo records are not legal advice.
            </span>
          </div>
        )}

        <header className="px-6 py-4 border-b border-slate-800 flex items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-semibold text-white">
              {NAV_ITEMS.find((n) => n.id === activeNav)?.label}
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">
              Principle: No Evidence, No Conclusion · Tax · IFRS · Company Law
            </p>
          </div>
          <div className="relative w-72">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search jurisdiction, rule, category..."
              className="w-full pl-9 pr-3 py-1.5 text-sm rounded-md bg-slate-900 border border-slate-700 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-sky-500"
            />
          </div>
        </header>

        <div className="p-6 space-y-6">
          <CoverageDashboard counts={counts} />

          {activeNav === 'dashboard' ? (
            <MasterComplianceDashboard />
          ) : activeNav === 'yearend' ? (
            <YearEndMatrix jurisdictionName="Hong Kong SAR (Reference Entity)" />
          ) : activeNav === 'gir' ? (
            <GirMatrixView />
          ) : activeNav === 'requirements' ? (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-1 space-y-2 max-h-[60vh] overflow-y-auto pr-1">
                {filteredRules.map((r) => {
                  const active = r.rule_id === selectedRuleId;
                  return (
                    <button
                      key={r.rule_id}
                      onClick={() => setSelectedRuleId(r.rule_id)}
                      className={`w-full text-left p-3 rounded-lg border transition ${
                        active
                          ? 'border-sky-500/50 bg-sky-500/10'
                          : 'border-slate-800 bg-slate-900/50 hover:bg-slate-800/60'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-[11px] uppercase tracking-wider text-slate-400">
                        <span>{JURISDICTION_NAMES[r.jurisdiction_id] ?? r.jurisdiction_id}</span>
                        <span
                          className={
                            r.evidence_status === 'VERIFIED'
                              ? 'text-emerald-400'
                              : 'text-slate-400'
                          }
                        >
                          {r.evidence_status}
                        </span>
                      </div>
                      <div className="text-sm font-medium text-white mt-1">{r.requirement_name}</div>
                      <div className="text-xs text-slate-400 mt-0.5">{r.category}</div>
                    </button>
                  );
                })}
              </div>
              <div className="lg:col-span-2">
                <RequirementDetailPanel item={selectedDetail} />
              </div>
            </div>
          ) : (
            <section className="space-y-3">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-400">
                Jurisdictions ({filtered.length})
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filtered.map((j) => {
                  const jRules = rules.filter((r) => r.jurisdiction_id === j.id);
                  const jVerified = jRules.filter((r) => r.evidence_status === 'VERIFIED').length;
                  return (
                    <div
                      key={j.id}
                      className="rounded-lg border border-slate-800 bg-slate-900/50 p-4 flex flex-col justify-between"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-white">{j.name}</span>
                            <span className="text-xs px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                              {j.level}
                            </span>
                            {j.is_demo && (
                              <span className="text-xs px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
                                DEMO
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-400 mt-1">
                            {j.is_demo
                              ? j.note
                              : `${jVerified} verified / ${jRules.length} tracked rules (Tax, IFRS, Company Law)`}
                          </p>
                        </div>
                        <span className="text-xs font-medium px-2.5 py-1 rounded-full border border-slate-700 bg-slate-800 text-slate-300">
                          {jVerified > 0 ? 'PARTIAL' : j.coverage_status}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      </main>
    </div>
  );
}
