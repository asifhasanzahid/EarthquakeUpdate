import React from 'react';
import { Earthquake } from '../types/earthquake';
import { formatRelativeTime } from '../services/earthquakeService';
import { CountryFlag } from './CountryFlag';
import { Radio, AlertCircle, TrendingUp } from 'lucide-react';

interface LiveSeismicTickerProps {
  earthquakes: Earthquake[];
  onSelectEarthquake: (eq: Earthquake) => void;
}

export const LiveSeismicTicker: React.FC<LiveSeismicTickerProps> = ({
  earthquakes,
  onSelectEarthquake,
}) => {
  if (earthquakes.length === 0) return null;

  // Duplicate for seamless infinite marquee loop
  const tickerItems = [...earthquakes.slice(0, 15), ...earthquakes.slice(0, 15)];

  return (
    <div className="w-full bg-slate-900 text-slate-200 border-b border-slate-800 overflow-hidden py-2 text-xs select-none shadow-xs">
      <div className="flex items-center">
        {/* Ticker Header Badge */}
        <div className="flex items-center gap-2 px-3 sm:px-4 py-1.5 bg-red-600/90 text-white font-semibold uppercase text-[11px] tracking-wider shrink-0 rounded-r-xl z-10 shadow-sm">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-white"></span>
          </span>
          <span className="hidden sm:inline">LIVE SEISMIC TELEMETRY</span>
          <span className="sm:hidden">LIVE</span>
        </div>

        {/* Scrolling Event Ticker */}
        <div className="overflow-hidden whitespace-nowrap flex-1 relative">
          <div className="animate-marquee flex items-center gap-6">
            {tickerItems.map((eq, index) => {
              let badgeColor = 'bg-amber-500/20 text-amber-300 border-amber-500/40';
              if (eq.mag >= 7.0) {
                badgeColor = 'bg-red-500/20 text-red-300 border-red-500/40';
              } else if (eq.mag >= 6.0) {
                badgeColor = 'bg-orange-500/20 text-orange-300 border-orange-500/40';
              } else if (eq.mag < 5.0) {
                badgeColor = 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40';
              }

              return (
                <button
                  key={`${eq.id}-${index}`}
                  onClick={() => onSelectEarthquake(eq)}
                  className="inline-flex items-center gap-2 px-3 py-1 rounded-xl bg-slate-850 hover:bg-slate-800 transition cursor-pointer group text-slate-300 hover:text-white border border-slate-800 hover:border-slate-700"
                >
                  <span className={`px-2 py-0.5 rounded-md text-[11px] font-semibold font-mono border ${badgeColor}`}>
                    M {eq.mag.toFixed(1)}
                  </span>
                  {/* Clearly visible country flag badge */}
                  <CountryFlag
                    countryCode={eq.countryCode}
                    country={eq.country}
                    flagEmoji={eq.flagEmoji}
                    size="xs"
                    rounded="sm"
                  />
                  <span className="font-semibold text-xs text-slate-200 group-hover:text-amber-400 transition-colors">
                    {eq.locationName}
                  </span>
                  <span className="text-[11px] text-slate-400 font-mono font-medium">
                    ({formatRelativeTime(eq.time)})
                  </span>
                  <span className="text-slate-700 font-medium ml-1">•</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
