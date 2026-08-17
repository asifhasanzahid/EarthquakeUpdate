import React, { useState, useMemo } from 'react';
import { CountryEarthquakeCount } from '../types/earthquake';
import { MouseTiltCard } from './MouseTiltCard';
import { CountryFlag } from './CountryFlag';
import {
  Globe2,
  TrendingUp,
  ChevronRight,
  Flame,
  Activity,
  Zap,
} from 'lucide-react';

interface CountriesActivitySectionProps {
  countries: CountryEarthquakeCount[];
  onSelectCountry: (country: string) => void;
  onViewAllCountries: () => void;
}

export const CountriesActivitySection: React.FC<CountriesActivitySectionProps> = ({
  countries,
  onSelectCountry,
  onViewAllCountries,
}) => {
  const [selectedRegion, setSelectedRegion] = useState<string>('all');
  const [hoveredCountry, setHoveredCountry] = useState<string | null>(null);

  // Region classifications
  const regionMap: Record<string, string[]> = {
    ringOfFire: ['Indonesia', 'Philippines', 'Japan', 'Russia', 'United States', 'New Zealand', 'Mexico', 'Chile'],
    alpide: ['Turkey', 'Greece', 'Italy', 'Iran', 'Afghanistan', 'Pakistan', 'China'],
    americas: ['United States', 'Mexico', 'El Salvador', 'Chile', 'Argentina', 'Peru', 'Colombia'],
    asiaPacific: ['Indonesia', 'Philippines', 'Japan', 'Russia', 'New Zealand', 'Tonga', 'Vanuatu'],
  };

  const filteredCountries = useMemo(() => {
    if (selectedRegion === 'all') return countries;
    const allowed = regionMap[selectedRegion] || [];
    return countries.filter((c) => allowed.includes(c.country));
  }, [countries, selectedRegion]);

  // Extract top 6 country flags for header display
  const topFlags = countries.slice(0, 6);

  return (
    <section id="countries-section" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-20 relative">
      {/* Section Header */}
      <div className="text-center mb-10">
        {/* Top Badge with Active Country Flags */}
        <div className="inline-flex flex-wrap items-center justify-center gap-2 px-4 py-1.5 rounded-full bg-blue-500/10 dark:bg-blue-500/15 border border-blue-500/30 text-blue-900 dark:text-blue-300 text-xs sm:text-sm font-semibold uppercase tracking-wider mb-3.5 shadow-xs">
          <Globe2 className="w-4 h-4 text-blue-500 animate-spin" style={{ animationDuration: '12s' }} />
          <span>Regional Seismicity</span>
          <span className="text-blue-400 dark:text-blue-500/80 mx-1">•</span>
          <div className="inline-flex items-center gap-1.5 bg-white/80 dark:bg-slate-900/80 px-2.5 py-0.5 rounded-full border border-blue-500/20">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">Live Flags:</span>
            <div className="flex items-center gap-1">
              {topFlags.map((c, i) => (
                <div
                  key={i}
                  className="hover:scale-125 transition-transform cursor-pointer drop-shadow-xs"
                  title={`${c.country}: ${c.count} quakes`}
                  onClick={() => onSelectCountry(c.country)}
                >
                  <CountryFlag
                    countryCode={c.countryCode}
                    country={c.country}
                    flagEmoji={c.flagEmoji}
                    size="sm"
                    rounded="md"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Section Heading with Flags Visible Next to Section Title */}
        <div className="flex flex-wrap items-center justify-center gap-3 mb-3">
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-semibold text-slate-900 dark:text-white tracking-tight">
            Countries With the Most Earthquakes This Week (M4.5+)
          </h2>
          <div className="hidden sm:inline-flex items-center gap-2 px-3 py-1 rounded-xl bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 text-xs font-semibold text-blue-700 dark:text-blue-300 shadow-xs">
            <CountryFlag countryCode="id" country="Indonesia" size="xs" />
            <CountryFlag countryCode="ph" country="Philippines" size="xs" />
            <CountryFlag countryCode="jp" country="Japan" size="xs" />
            <span className="text-xs uppercase tracking-wider font-mono font-medium">Live Hotspots</span>
          </div>
        </div>

        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-3xl mx-auto leading-relaxed font-normal">
          Real-time global ranking of nations experiencing significant tectonic activity over the past 7 days. Move your cursor over any country to trigger dynamic 3D telemetry and view recent seismic frequencies.{' '}
          <button
            onClick={onViewAllCountries}
            className="text-blue-600 dark:text-blue-400 hover:underline font-semibold inline transition-colors"
          >
            Explore all countries catalog.
          </button>
        </p>

        {/* Interactive Filter Pills */}
        <div className="flex flex-wrap items-center justify-center gap-2 mt-6">
          {[
            { id: 'all', label: 'All Active Regions', icon: Globe2 },
            { id: 'ringOfFire', label: 'Pacific Ring of Fire 🌋', icon: Flame },
            { id: 'asiaPacific', label: 'Asia-Pacific 🌏', icon: Activity },
            { id: 'americas', label: 'Americas 🌎', icon: TrendingUp },
            { id: 'alpide', label: 'Alpide Belt ⛰️', icon: Zap },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = selectedRegion === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setSelectedRegion(tab.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-semibold transition-all transform hover:-translate-y-0.5 cursor-pointer shadow-xs ${
                  active
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                    : 'bg-white dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700/80 hover:bg-slate-50 dark:hover:bg-slate-750'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Grid Container with 3D Mouse Movement Animated Cards */}
      <div className="bg-slate-100/70 dark:bg-[#111c33] border border-slate-200/90 dark:border-slate-800 rounded-3xl p-5 sm:p-7 shadow-xs">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {filteredCountries.map((item) => {
            const hasHighActivity = item.count >= 10;
            const highestMag = item.highestMag || 4.5;

            // Determine badge color theme
            const countBadgeBg =
              item.count >= 20
                ? 'bg-red-600 text-white ring-2 ring-red-500/40'
                : item.count >= 5
                ? 'bg-amber-600 text-white ring-2 ring-amber-500/30'
                : item.count > 0
                ? 'bg-emerald-600 text-white'
                : 'bg-slate-400 dark:bg-slate-600 text-white';

            return (
              <MouseTiltCard
                key={item.country}
                id={`country-activity-${item.countryCode}`}
                onClick={() => onSelectCountry(item.country)}
                glareColor={hasHighActivity ? 'rgba(239, 68, 68, 0.15)' : 'rgba(59, 130, 246, 0.15)'}
                borderGlowColor={hasHighActivity ? 'rgba(239, 68, 68, 0.5)' : 'rgba(59, 130, 246, 0.5)'}
                maxTilt={8}
                className="cursor-pointer group"
              >
                <div
                  onMouseEnter={() => setHoveredCountry(item.country)}
                  onMouseLeave={() => setHoveredCountry(null)}
                  className="bg-white dark:bg-[#182642] p-4 sm:p-5 rounded-2xl border border-slate-200/90 dark:border-slate-700/70 shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col justify-between h-full"
                >
                  {/* Top Row: Large National Flag Icon, Country Name, and Rank Tag */}
                  <div className="flex items-start justify-between gap-3 mb-3.5">
                    <div className="flex items-center gap-3.5 min-w-0">
                      {/* Large High-Visibility National Flag Badge */}
                      <div className="w-14 h-12 rounded-2xl bg-slate-50 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700 p-1 flex items-center justify-center shrink-0 shadow-sm group-hover:scale-110 group-hover:rotate-2 transition-transform duration-300">
                        <CountryFlag
                          countryCode={item.countryCode}
                          country={item.country}
                          flagEmoji={item.flagEmoji}
                          size="lg"
                          rounded="lg"
                        />
                      </div>

                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          {/* Mini inline flag directly in front of the country name */}
                          <CountryFlag
                            countryCode={item.countryCode}
                            country={item.country}
                            flagEmoji={item.flagEmoji}
                            size="xs"
                            rounded="sm"
                          />
                          <h3 className="text-base sm:text-lg font-semibold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors truncate">
                            {item.country}
                          </h3>
                          <span className="text-[10px] font-mono font-medium uppercase px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-750 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700">
                            {item.countryCode.toUpperCase()}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-0.5">
                          {item.count > 0 ? `${item.count} recorded (M4.5+)` : 'Quiet baseline (0 M4.5+)'}
                        </p>
                      </div>
                    </div>

                    {/* Count Pill */}
                    <div className={`shrink-0 text-xs sm:text-sm font-semibold px-3 py-1.5 rounded-xl tracking-tight font-mono shadow-xs flex items-center gap-1.5 ${countBadgeBg}`}>
                      <span>{item.count}</span>
                      <span className="font-sans font-medium text-[10px] uppercase">Quakes</span>
                    </div>
                  </div>

                  {/* Middle Row: Highest Magnitude & Frequency Bar */}
                  <div className="bg-slate-50 dark:bg-slate-800/60 rounded-xl p-2.5 border border-slate-200/80 dark:border-slate-700/50 mb-3">
                    <div className="flex items-center justify-between text-xs font-semibold mb-1.5">
                      <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1">
                        <Zap className="w-3.5 h-3.5 text-amber-500" />
                        Peak Mag (7d):
                      </span>
                      <span className="font-mono font-bold text-slate-900 dark:text-slate-100">
                        M {highestMag.toFixed(1)}
                      </span>
                    </div>

                    {/* Proportion bar */}
                    <div className="w-full bg-slate-200 dark:bg-slate-700 h-1.5 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          item.count >= 20 ? 'bg-red-500' : item.count >= 5 ? 'bg-amber-500' : 'bg-emerald-500'
                        }`}
                        style={{ width: `${Math.min(100, Math.max(5, (item.count / 60) * 100))}%` }}
                      />
                    </div>
                  </div>

                  {/* Bottom Row: Action trigger with Flag */}
                  <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800/80 text-xs font-bold text-slate-500 dark:text-slate-400 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                    <div className="flex items-center gap-1.5">
                      <CountryFlag
                        countryCode={item.countryCode}
                        country={item.country}
                        flagEmoji={item.flagEmoji}
                        size="xs"
                        rounded="sm"
                      />
                      <span>View Seismic History &amp; Faults</span>
                    </div>
                    <ChevronRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </MouseTiltCard>
            );
          })}
        </div>
      </div>
    </section>
  );
};
