import React, { useState } from 'react';
import { HistoricalCountryMajorQuakes } from '../types/earthquake';
import { MouseTiltCard } from './MouseTiltCard';
import { CountryFlag } from './CountryFlag';
import {
  History,
  ShieldAlert,
  Flame,
  ChevronRight,
  Trophy,
  Activity,
  AlertTriangle,
  Zap,
} from 'lucide-react';

interface CountriesHistoricalSectionProps {
  countries: HistoricalCountryMajorQuakes[];
  onSelectCountry: (country: string) => void;
}

export const CountriesHistoricalSection: React.FC<CountriesHistoricalSectionProps> = ({
  countries,
  onSelectCountry,
}) => {
  const [hoveredCountry, setHoveredCountry] = useState<string | null>(null);

  // Extract top historical flags for header
  const topFlags = countries.slice(0, 6);

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-20 relative">
      {/* Section Header */}
      <div className="text-center mb-10">
        {/* Top Badge with Historical Flags */}
        <div className="inline-flex flex-wrap items-center justify-center gap-2 px-4 py-1.5 rounded-full bg-red-500/10 dark:bg-red-500/15 border border-red-500/30 text-red-900 dark:text-red-300 text-xs sm:text-sm font-semibold uppercase tracking-wider mb-3.5 shadow-xs">
          <History className="w-4 h-4 text-red-500 animate-pulse" />
          <span className="font-semibold">Historical Seismology</span>
          <span className="text-red-400 dark:text-red-500/80 mx-1">•</span>
          <div className="inline-flex items-center gap-1.5 bg-white/80 dark:bg-slate-900/80 px-2.5 py-0.5 rounded-full border border-red-500/20">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">Mega-Quake Nations:</span>
            <div className="flex items-center gap-1">
              {topFlags.map((c, i) => (
                <div
                  key={i}
                  className="hover:scale-125 transition-transform cursor-pointer drop-shadow-xs"
                  title={`${c.country}: ${c.count} historic M7+ events`}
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
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-semibold text-slate-900 dark:text-white tracking-tight flex items-center justify-center gap-2 flex-wrap">
            <span>Countries With the Most Major (M7+) Earthquakes in History</span>
          </h2>
          <div className="hidden sm:inline-flex items-center gap-2 px-3 py-1 rounded-xl bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-800 text-xs font-semibold text-red-700 dark:text-red-300 shadow-xs">
            <CountryFlag countryCode="cl" country="Chile" size="xs" />
            <CountryFlag countryCode="us" country="United States" size="xs" />
            <CountryFlag countryCode="jp" country="Japan" size="xs" />
            <CountryFlag countryCode="id" country="Indonesia" size="xs" />
            <span className="text-xs uppercase tracking-wider font-mono font-medium">M7+ Records</span>
          </div>
        </div>

        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-3xl mx-auto leading-relaxed font-normal">
          A definitive record of the planet&apos;s most seismically volatile zones along major subduction megathrusts. Move your mouse across the cards to view historic maximum magnitudes and notable catastrophic events.
        </p>
      </div>

      {/* Grid Container with 3D Mouse Movement Animated Cards */}
      <div className="bg-slate-100/70 dark:bg-[#111c33] border border-slate-200/90 dark:border-slate-800 rounded-3xl p-5 sm:p-7 shadow-xs">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {countries.map((item) => {
            const isWorldRecord = item.historicalMaxMag === 9.5; // Chile Valdivia
            const isMega = (item.historicalMaxMag || 0) >= 9.0;

            return (
              <MouseTiltCard
                key={item.country}
                id={`historical-country-${item.countryCode}`}
                onClick={() => onSelectCountry(item.country)}
                glareColor={isWorldRecord ? 'rgba(239, 68, 68, 0.25)' : 'rgba(225, 29, 72, 0.15)'}
                borderGlowColor={isWorldRecord ? 'rgba(239, 68, 68, 0.8)' : 'rgba(225, 29, 72, 0.5)'}
                maxTilt={8}
                className="cursor-pointer group"
              >
                <div
                  onMouseEnter={() => setHoveredCountry(item.country)}
                  onMouseLeave={() => setHoveredCountry(null)}
                  className="bg-white dark:bg-[#182642] p-4 sm:p-5 rounded-2xl border border-slate-200/90 dark:border-slate-700/70 shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col justify-between h-full relative overflow-hidden"
                >
                  {/* Subtle top indicator for record holders */}
                  {isMega && (
                    <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-red-600 via-rose-500 to-amber-500" />
                  )}

                  {/* Top Row: Large Flag, Country Name, and M7+ Count Badge */}
                  <div className="flex items-start justify-between gap-3 mb-3.5">
                    <div className="flex items-center gap-3.5 min-w-0">
                      {/* Large high-visibility national flag badge before item content */}
                      <div className="w-14 h-12 rounded-2xl bg-red-50 dark:bg-slate-800 p-1 border border-red-200 dark:border-slate-700 flex items-center justify-center shrink-0 shadow-sm group-hover:scale-110 group-hover:-rotate-2 transition-transform duration-300">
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
                          {/* Mini inline flag directly before country name */}
                          <CountryFlag
                            countryCode={item.countryCode}
                            country={item.country}
                            flagEmoji={item.flagEmoji}
                            size="xs"
                            rounded="sm"
                          />
                          <h3 className="text-base sm:text-lg font-semibold text-slate-900 dark:text-white group-hover:text-red-600 dark:group-hover:text-red-400 transition-colors truncate">
                            {item.country}
                          </h3>
                          <span className="text-[10px] font-mono font-medium uppercase px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-750 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700">
                            {item.countryCode.toUpperCase()}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-0.5">
                          Documented M7.0+ Seismic History
                        </p>
                      </div>
                    </div>

                    {/* Red Count Pill with Flag before */}
                    <div className="shrink-0 bg-red-600 text-white text-xs sm:text-sm font-semibold px-3 py-1.5 rounded-xl tracking-tight font-mono shadow-xs flex items-center gap-1.5 ring-2 ring-red-500/30">
                      <CountryFlag
                        countryCode={item.countryCode}
                        country={item.country}
                        flagEmoji={item.flagEmoji}
                        size="xs"
                        rounded="sm"
                      />
                      <span>{item.count}</span>
                      <span className="font-sans font-medium text-[10px] uppercase">M7+</span>
                    </div>
                  </div>

                  {/* Historical Maximum Record & Famous Quake Card */}
                  <div className="bg-slate-50 dark:bg-slate-800/60 rounded-xl p-2.5 border border-slate-200/80 dark:border-slate-700/50 mb-3 space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-600 dark:text-slate-300 font-semibold flex items-center gap-1.5">
                        <CountryFlag
                          countryCode={item.countryCode}
                          country={item.country}
                          flagEmoji={item.flagEmoji}
                          size="xs"
                          rounded="sm"
                        />
                        <Trophy className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                        <span>Historical Max:</span>
                      </span>
                      <span className="font-mono font-bold text-red-600 dark:text-red-400 flex items-center gap-1">
                        M {item.historicalMaxMag?.toFixed(1) || '8.0'}
                        {isWorldRecord && (
                          <span className="text-[9px] bg-red-600 text-white px-1.5 py-0.5 rounded uppercase font-sans font-semibold">
                            World Record
                          </span>
                        )}
                      </span>
                    </div>

                    {item.mostFamousQuake && (
                      <div className="text-[11px] font-medium text-slate-600 dark:text-slate-300 truncate pt-1.5 border-t border-slate-200/60 dark:border-slate-700/40 flex items-center gap-1.5">
                        <CountryFlag
                          countryCode={item.countryCode}
                          country={item.country}
                          flagEmoji={item.flagEmoji}
                          size="xs"
                          rounded="sm"
                        />
                        <span className="text-slate-500 dark:text-slate-400 font-bold shrink-0">Famous Event:</span>
                        <span className="truncate">{item.mostFamousQuake}</span>
                      </div>
                    )}
                  </div>

                  {/* Bottom Row: Interactive prompt with Flag before */}
                  <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800/80 text-xs font-bold text-slate-600 dark:text-slate-400 group-hover:text-red-600 dark:group-hover:text-red-400 transition-colors">
                    <div className="flex items-center gap-1.5">
                      <CountryFlag
                        countryCode={item.countryCode}
                        country={item.country}
                        flagEmoji={item.flagEmoji}
                        size="xs"
                        rounded="sm"
                      />
                      <span>Explore {item.country} Timeline</span>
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
