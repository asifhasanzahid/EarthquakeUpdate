import React from 'react';
import { Globe2, Zap } from 'lucide-react';
import { Earthquake } from '../types/earthquake';

interface HeroSectionProps {
  earthquakes?: Earthquake[];
  onSeeAllQuakes: () => void;
  onOpenSearch: () => void;
  onSelectCountry?: (country: string) => void;
  onSelectEarthquake?: (eq: Earthquake) => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onSeeAllQuakes,
  onOpenSearch,
}) => {
  return (
    <header className="relative text-center pt-8 sm:pt-10 pb-6 px-4 max-w-6xl mx-auto overflow-hidden">
      {/* Ambient background glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[350px] sm:w-[500px] h-[200px] bg-amber-500/10 dark:bg-blue-600/10 blur-3xl pointer-events-none -z-10 rounded-full" />

      {/* Live status badge */}
      <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-100/90 dark:bg-amber-950/60 border border-amber-300 dark:border-amber-700/60 text-amber-900 dark:text-amber-300 text-xs sm:text-sm font-semibold tracking-wide mb-4 shadow-xs animate-in fade-in slide-in-from-top-2 duration-300">
        <span className="relative flex h-2.5 w-2.5">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-500 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-amber-500"></span>
        </span>
        <span>Real-Time Global Seismic Telemetry • Updated Live</span>
      </div>

      {/* Main H1 Headline */}
      <h1 className="text-3xl sm:text-4xl lg:text-5xl font-semibold text-slate-900 dark:text-white tracking-tight leading-tight mb-4">
        Earthquake Update — <span className="bg-gradient-to-r from-amber-600 via-orange-600 to-red-600 bg-clip-text text-transparent">Live World Seismic Tracker</span>
      </h1>

      {/* Subtitle & SEO Description */}
      <p className="text-base sm:text-lg text-slate-700 dark:text-slate-300 leading-relaxed max-w-4xl mx-auto font-normal mb-5">
        <strong className="font-semibold text-slate-900 dark:text-white">Earthquake Update</strong> provides real-time monitoring of global earthquakes, complete with detailed hypocenter depths, precise coordinates, fault lines, and live interactive maps. Sourced directly from USGS and EMSC international seismic networks.
      </p>

      {/* Quick Action Badges */}
      <div className="flex flex-wrap items-center justify-center gap-3 pt-1 text-xs sm:text-sm font-semibold">
        <button
          onClick={onSeeAllQuakes}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white shadow-md hover:shadow-lg transition-all transform hover:-translate-y-0.5 cursor-pointer"
        >
          <Zap className="w-4 h-4 text-amber-300" />
          <span>See all recent earthquakes worldwide</span>
        </button>

        <button
          onClick={onOpenSearch}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-700 transition-all transform hover:-translate-y-0.5 cursor-pointer"
        >
          <Globe2 className="w-4 h-4 text-blue-500" />
          <span>Search Country or City Location</span>
        </button>
      </div>
    </header>
  );
};
