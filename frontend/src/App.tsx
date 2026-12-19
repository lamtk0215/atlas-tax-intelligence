import { useState } from 'react';
import {
  Globe,
  MapPin,
  Calendar,
  FileCheck2,
  Landmark,
  Columns3,
  Bell,
  BookOpen,
  GitBranch,
  AlertTriangle,
} from 'lucide-react';
import { COUNTRY_PROFILES } from './data/countryIntelligence';
import { CountryIntelligenceView } from './components/country/CountryIntelligenceView';
import { GlobalComparisonView } from './components/country/GlobalComparisonView';
import { MasterComplianceDashboard } from './components/dashboard/MasterComplianceDashboard';

type NavId =
  | 'overview'
  | 'country'
  | 'calendar'
  | 'filing'
  | 'payment'
  | 'comparison'
  | 'updates'
  | 'sources'
  | 'events';

const NAV_ITEMS: { id: NavId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'overview', label: 'Global Overview', icon: Globe },
  { id: 'country', label: 'Country Intelligence', icon: MapPin },
  { id: 'calendar', label: 'Tax Compliance Calendar', icon: Calendar },
  { id: 'filing', label: 'Filing Requirements', icon: FileCheck2 },
  { id: 'payment', label: 'Tax Payment & Assessment', icon: Landmark },
  { id: 'comparison', label: 'Global Comparison', icon: Columns3 },
  { id: 'updates', label: 'Regulatory Updates', icon: Bell },
  { id: 'sources', label: 'Sources & References', icon: BookOpen },
  { id: 'events', label: 'Corporate Events (HK)', icon: GitBranch },
];

export default function App() {
  const [activeNav, setActiveNav] = useState<NavId>('country');
  const [selectedCountryId, setSelectedCountryId] = useState<string>('hk');
  const [showDisclaimer, setShowDisclaimer] = useState(true);

  const selectedCountry =
    COUNTRY_PROFILES.find((c) => c.id === selectedCountryId) ?? COUNTRY_PROFILES[0];

  const handleJumpToCountry = (id: string) => {
    setSelectedCountryId(id);
    setActiveNav('country');
  };

  return (
    <div className="min-h-screen flex bg-slate-950 text-slate-100">
      {/* Sidebar */}
      <aside className="w-60 shrink-0 border-r border-slate-800 bg-slate-900/70 flex flex-col">
        <div className="px-4 py-3.5 border-b border-slate-800">
          <div className="text-base font-bold tracking-tight text-white">ATLAS</div>
          <div className="text-[11px] text-slate-400">Global Corporate Tax Intelligence</div>
        </div>
        <nav className="flex-1 p-2.5 space-y-0.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeNav === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveNav(item.id)}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-xs font-medium transition ${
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
        <div className="p-3 border-t border-slate-800 text-[10px] text-slate-500 leading-relaxed">
          No Evidence, No Conclusion. Always verify statutory deadlines against official notices & local counsel.
        </div>
      </aside>

      {/* Main Workspace */}
      <main className="flex-1 flex flex-col min-w-0">
        {showDisclaimer && (
          <div className="bg-amber-500/10 border-b border-amber-500/30 px-5 py-1.5 flex items-center justify-between gap-2 text-[11px] text-amber-200">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
              <span>
                Knowledge & compliance research tool — items marked <strong>Partially Verified</strong>,{' '}
                <strong>Pending Verification</strong>, or <strong>Illustrative</strong> require official confirmation before filing.
              </span>
            </div>
            <button
              onClick={() => setShowDisclaimer(false)}
              className="text-amber-300 hover:text-white text-[10px] underline shrink-0"
            >
              Dismiss
            </button>
          </div>
        )}

        <header className="px-5 py-3 border-b border-slate-800 flex items-center justify-between gap-4">
          <h1 className="text-base font-semibold text-white">
            {NAV_ITEMS.find((n) => n.id === activeNav)?.label}
          </h1>
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <span>Quick Switch:</span>
            {COUNTRY_PROFILES.map((c) => (
              <button
                key={c.id}
                onClick={() => handleJumpToCountry(c.id)}
                className={`px-2 py-0.5 rounded border text-xs transition ${
                  c.id === selectedCountryId && activeNav === 'country'
                    ? 'border-sky-500/50 bg-sky-500/20 text-sky-200'
                    : 'border-slate-700 bg-slate-900 text-slate-300 hover:bg-slate-800'
                }`}
              >
                {c.flag} {c.id.toUpperCase()}
              </button>
            ))}
          </div>
        </header>

        <div className="p-5 space-y-5">
          {activeNav === 'overview' ? (
            <section className="space-y-4">
              <div>
                <h2 className="text-sm font-semibold uppercase tracking-wider text-white">
                  Select a Jurisdiction
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Click any country to open its consolidated Tax Overview, Master Compliance Calendar, Filing Matrix, Payment Rules & Checklist in one view.
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {COUNTRY_PROFILES.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => handleJumpToCountry(c.id)}
                    className="text-left rounded-lg border border-slate-800 bg-slate-900/60 hover:border-sky-500/50 hover:bg-slate-900 p-4 transition space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-base font-semibold text-white">
                        {c.flag} {c.name}
                      </span>
                      <span className="text-[10px] px-2 py-0.5 rounded border border-amber-500/30 bg-amber-500/10 text-amber-300">
                        {c.coverageLabel}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-xs text-slate-300">
                      <div>
                        <span className="text-slate-500">Authority:</span> {c.taxAuthority}
                      </div>
                      <div>
                        <span className="text-slate-500">Rate:</span> {c.summary.headlineRate}
                      </div>
                      <div>
                        <span className="text-slate-500">Filing:</span> {c.summary.nextFilingSummary}
                      </div>
                      <div>
                        <span className="text-slate-500">Payment:</span> {c.summary.nextPaymentSummary}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </section>
          ) : activeNav === 'country' ? (
            <CountryIntelligenceView
              country={selectedCountry}
              allCountries={COUNTRY_PROFILES}
              onSelectCountry={setSelectedCountryId}
              focusSection="all"
            />
          ) : activeNav === 'calendar' ? (
            <CountryIntelligenceView
              country={selectedCountry}
              allCountries={COUNTRY_PROFILES}
              onSelectCountry={setSelectedCountryId}
              focusSection="calendar"
            />
          ) : activeNav === 'filing' ? (
            <CountryIntelligenceView
              country={selectedCountry}
              allCountries={COUNTRY_PROFILES}
              onSelectCountry={setSelectedCountryId}
              focusSection="filing"
            />
          ) : activeNav === 'payment' ? (
            <CountryIntelligenceView
              country={selectedCountry}
              allCountries={COUNTRY_PROFILES}
              onSelectCountry={setSelectedCountryId}
              focusSection="payment"
            />
          ) : activeNav === 'updates' ? (
            <CountryIntelligenceView
              country={selectedCountry}
              allCountries={COUNTRY_PROFILES}
              onSelectCountry={setSelectedCountryId}
              focusSection="updates"
            />
          ) : activeNav === 'sources' ? (
            <CountryIntelligenceView
              country={selectedCountry}
              allCountries={COUNTRY_PROFILES}
              onSelectCountry={setSelectedCountryId}
              focusSection="sources"
            />
          ) : activeNav === 'comparison' ? (
            <GlobalComparisonView
              countries={COUNTRY_PROFILES}
              onSelectCountry={handleJumpToCountry}
            />
          ) : (
            <MasterComplianceDashboard />
          )}
        </div>
      </main>
    </div>
  );
}
