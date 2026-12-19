import { useState } from 'react';
import {
  CalendarClock,
  GitBranch,
  Columns3,
  ShieldCheck,
} from 'lucide-react';
import { COUNTRY_PROFILES } from './data/countryIntelligence';
import {
  CountryIntelligenceView,
  type FyeCode,
} from './components/country/CountryIntelligenceView';
import { GlobalComparisonView } from './components/country/GlobalComparisonView';
import { MasterComplianceDashboard } from './components/dashboard/MasterComplianceDashboard';
import { SourcesGovernanceView } from './components/governance/SourcesGovernanceView';

type NavId = 'deadlines' | 'events' | 'comparison' | 'governance';

const NAV_ITEMS: {
  id: NavId;
  label: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    id: 'deadlines',
    label: 'Normal Deadlines (BAU)',
    subtitle: 'Recurring filings & payments',
    icon: CalendarClock,
  },
  {
    id: 'events',
    label: 'Special Events (Workflows)',
    subtitle: 'Cross-functional timelines',
    icon: GitBranch,
  },
  {
    id: 'comparison',
    label: 'Global Comparison',
    subtitle: 'HK · UAE · AU · UK matrix',
    icon: Columns3,
  },
  {
    id: 'governance',
    label: 'Sources & Governance',
    subtitle: 'Citations, updates & agents',
    icon: ShieldCheck,
  },
];

const FYE_OPTIONS: { code: FyeCode; label: string; short: string }[] = [
  { code: 'M', label: 'M Code (31 Mar)', short: 'M Code' },
  { code: 'D', label: 'D Code (31 Dec)', short: 'D Code' },
  { code: 'N', label: 'N Code (1 Apr–30 Nov)', short: 'N Code' },
];

const SHORT_CODE_LABEL: Record<string, string> = {
  hk: 'HK',
  ae: 'UAE',
  au: 'AU',
  gb: 'UK',
};

export default function App() {
  const [activeNav, setActiveNav] = useState<NavId>('deadlines');
  const [selectedCountryId, setSelectedCountryId] = useState<string>('hk');
  const [taxYear, setTaxYear] = useState<string>('2025/26');
  const [selectedFyeCode, setSelectedFyeCode] = useState<FyeCode>('M');

  const selectedCountry =
    COUNTRY_PROFILES.find((c) => c.id === selectedCountryId) ?? COUNTRY_PROFILES[0];

  const handleSelectCountry = (id: string) => {
    setSelectedCountryId(id);
    if (activeNav === 'comparison') {
      setActiveNav('deadlines');
    }
  };

  return (
    <div className="min-h-screen flex bg-slate-950 text-slate-100">
      {/* Sidebar — Laser-focused 4-item navigation */}
      <aside className="w-60 shrink-0 border-r border-slate-800 bg-slate-900/70 flex flex-col">
        <div className="px-4 py-3.5 border-b border-slate-800">
          <div className="text-base font-bold tracking-tight text-white">ATLAS</div>
          <div className="text-[11px] text-slate-400">Tax &amp; Corporate Compliance</div>
        </div>
        <nav className="flex-1 p-2.5 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeNav === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveNav(item.id)}
                className={`w-full flex items-start gap-2.5 px-3 py-2.5 rounded-md text-left transition border ${
                  active
                    ? 'bg-sky-500/20 text-sky-200 border-sky-500/40'
                    : 'text-slate-300 border-transparent hover:bg-slate-800/70'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <div className="text-xs font-medium truncate">{item.label}</div>
                  <div className={`text-[10px] truncate ${active ? 'text-sky-300/80' : 'text-slate-500'}`}>
                    {item.subtitle}
                  </div>
                </div>
              </button>
            );
          })}
        </nav>
        <div className="p-3 border-t border-slate-800 text-[10px] text-slate-500 leading-relaxed">
          <strong className="text-slate-400">No Evidence, No Conclusion.</strong> Verify entity-specific dates against official notices.
        </div>
      </aside>

      {/* Main Workspace */}
      <main className="flex-1 flex flex-col min-w-0">
        {/* Compact Persistent Top Control Strip */}
        <header className="px-5 py-2.5 border-b border-slate-800 bg-slate-900/40 flex flex-wrap items-center justify-between gap-3">
          {/* Jurisdiction Pills */}
          <div className="flex flex-wrap items-center gap-1.5">
            {COUNTRY_PROFILES.map((c) => {
              const active = c.id === selectedCountryId;
              return (
                <button
                  key={c.id}
                  onClick={() => handleSelectCountry(c.id)}
                  className={`px-2.5 py-1 rounded-md border text-xs font-medium transition ${
                    active
                      ? 'border-sky-500/50 bg-sky-500/20 text-sky-200'
                      : 'border-slate-700 bg-slate-900 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  {c.flag} {SHORT_CODE_LABEL[c.id] ?? c.id.toUpperCase()}
                </button>
              );
            })}
          </div>

          {/* Right Controls: Tax Year + HK FYE Code */}
          <div className="flex flex-wrap items-center gap-3">
            {/* HK FYE Code Selector (shown when HK is selected) */}
            {selectedCountry.id === 'hk' && (
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] uppercase tracking-wider text-slate-400 font-medium">
                  HK FYE:
                </span>
                <div className="flex items-center gap-1">
                  {FYE_OPTIONS.map((opt) => {
                    const active = selectedFyeCode === opt.code;
                    return (
                      <button
                        key={opt.code}
                        onClick={() => setSelectedFyeCode(opt.code)}
                        className={`px-2 py-1 rounded text-[11px] font-medium border transition ${
                          active
                            ? 'bg-sky-500/20 text-sky-200 border-sky-400/60'
                            : 'bg-slate-950/60 text-slate-400 border-slate-700 hover:bg-slate-800 hover:text-slate-200'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Tax Year Selector */}
            <div className="flex items-center gap-1.5">
              <label
                htmlFor="atlas-tax-year"
                className="text-[10px] uppercase tracking-wider text-slate-400 font-medium"
              >
                Year:
              </label>
              <select
                id="atlas-tax-year"
                value={taxYear}
                onChange={(e) => setTaxYear(e.target.value)}
                className="rounded-md border border-slate-700 bg-slate-950 px-2 py-1 text-xs text-slate-200 focus:outline-none focus:border-sky-500"
              >
                <option value="2026/27">2026/27</option>
                <option value="2025/26">2025/26</option>
                <option value="2024/25">2024/25</option>
              </select>
            </div>
          </div>
        </header>

        {/* Active View Content */}
        <div className="flex-1 p-5 space-y-5">
          {activeNav === 'deadlines' ? (
            <CountryIntelligenceView
              country={selectedCountry}
              allCountries={COUNTRY_PROFILES}
              onSelectCountry={handleSelectCountry}
              selectedFyeCode={selectedFyeCode}
              onSelectFyeCode={setSelectedFyeCode}
              taxYear={taxYear}
            />
          ) : activeNav === 'events' ? (
            <MasterComplianceDashboard />
          ) : activeNav === 'comparison' ? (
            <GlobalComparisonView
              countries={COUNTRY_PROFILES}
              onSelectCountry={handleSelectCountry}
            />
          ) : (
            <SourcesGovernanceView country={selectedCountry} />
          )}
        </div>

        {/* Subtle Slim Footer Disclaimer linking to Sources & Governance */}
        <footer className="px-5 py-2 border-t border-slate-800/80 bg-slate-950 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
          <span>
            Research &amp; compliance tool — verify entity-specific filing dates against official notices &amp; annual circulars.
          </span>
          <button
            onClick={() => setActiveNav('governance')}
            className="text-sky-400 hover:underline font-medium"
          >
            Sources &amp; Governance →
          </button>
        </footer>
      </main>
    </div>
  );
}
