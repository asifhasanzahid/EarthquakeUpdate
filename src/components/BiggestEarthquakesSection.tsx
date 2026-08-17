import React, { useState } from 'react';
import { BiggestEarthquakeRecord } from '../types/earthquake';
import { CountryFlag } from './CountryFlag';
import {
  Activity,
  Clock,
  Layers,
  ArrowRight,
  Compass,
} from 'lucide-react';

interface BiggestEarthquakesSectionProps {
  records: BiggestEarthquakeRecord[];
  onSelectRecord: (record: BiggestEarthquakeRecord) => void;
  onViewAllBiggest?: () => void;
}

type FilterPeriod = 'all' | 'today' | 'week' | 'month' | 'year';

export const BiggestEarthquakesSection: React.FC<BiggestEarthquakesSectionProps> = ({
  records,
  onSelectRecord,
  onViewAllBiggest,
}) => {
  const [selectedFilter, setSelectedFilter] = useState<FilterPeriod>('all');
  const [hoveredCardId, setHoveredCardId] = useState<string | null>(null);

  const filterOptions: { id: FilterPeriod; label: string }[] = [
    { id: 'all', label: 'All Periods' },
    { id: 'today', label: 'Today (24h)' },
    { id: 'week', label: 'Last 7 Days' },
    { id: 'month', label: 'Last 30 Days' },
    { id: 'year', label: 'Past Year' },
  ];

  const filteredRecords =
    selectedFilter === 'all'
      ? records
      : records.filter((r) => r.period === selectedFilter);

  // Helper for period title formatting
  const getPeriodLabel = (period: string) => {
    switch (period) {
      case 'today':
        return 'Today';
      case 'week':
        return 'Last 7 Days';
      case 'month':
        return 'Last 30 Days';
      case 'year':
        return 'Past Year';
      default:
        return period;
    }
  };

  // Helper for magnitude styling
  const getMagColorInfo = (mag: number) => {
    if (mag >= 7.5) {
      return {
        bg: 'bg-red-500/10 dark:bg-red-500/15',
        border: 'border-red-500/30 dark:border-red-500/40',
        text: 'text-red-600 dark:text-red-400',
        badge: 'bg-red-600 text-white',
        bar: 'bg-red-500',
        ring: 'rgba(239, 68, 68, 0.4)',
        level: 'Major Seismic Event',
      };
    }
    if (mag >= 6.0) {
      return {
        bg: 'bg-amber-500/10 dark:bg-amber-500/15',
        border: 'border-amber-500/30 dark:border-amber-500/40',
        text: 'text-amber-600 dark:text-amber-400',
        badge: 'bg-amber-500 text-slate-950',
        bar: 'bg-amber-500',
        ring: 'rgba(245, 158, 11, 0.4)',
        level: 'Strong Seismic Event',
      };
    }
    return {
      bg: 'bg-blue-500/10 dark:bg-blue-500/15',
      border: 'border-blue-500/30 dark:border-blue-500/40',
      text: 'text-blue-600 dark:text-blue-400',
      badge: 'bg-blue-600 text-white',
      bar: 'bg-blue-500',
      ring: 'rgba(59, 130, 246, 0.4)',
      level: 'Moderate Event',
    };
  };

  return (
    <section
      id="biggest-section"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-20 relative"
    >
      {/* Section Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
        <div>
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-500/10 dark:bg-red-500/15 border border-red-500/25 text-red-700 dark:text-red-300 text-xs font-semibold uppercase tracking-wider mb-2.5">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
            </span>
            <Activity className="w-3.5 h-3.5 text-red-500" />
            <span>Major Seismic Events</span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-white tracking-tight">
            Strongest Earthquakes by Period
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-xl font-normal">
            Highest magnitude earthquakes recorded across global monitoring stations for today, the past week, month, and year.
          </p>
        </div>

        {/* Filter Pills with CSS Transitions and View All Button */}
        <div className="flex flex-wrap items-center gap-2 self-start md:self-auto">
          <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 dark:bg-[#131f37] border border-slate-200 dark:border-slate-800 rounded-xl">
            {filterOptions.map((opt) => {
              const isActive = selectedFilter === opt.id;
              return (
                <button
                  key={opt.id}
                  onClick={() => setSelectedFilter(opt.id)}
                  className={`relative px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 cursor-pointer ${
                    isActive
                      ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs border border-slate-200/80 dark:border-slate-700'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white border border-transparent'
                  }`}
                >
                  <span className="relative z-10">{opt.label}</span>
                </button>
              );
            })}
          </div>

          {onViewAllBiggest && (
            <button
              onClick={onViewAllBiggest}
              className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-red-600 hover:bg-red-700 text-white shadow-xs transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <span>All History Quakes</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {filteredRecords.map((item) => {
          const colors = getMagColorInfo(item.mag);
          const isHovered = hoveredCardId === item.id;

          return (
            <div
              key={item.period + item.id}
              onMouseEnter={() => setHoveredCardId(item.id)}
              onMouseLeave={() => setHoveredCardId(null)}
              onClick={() => onSelectRecord(item)}
              className="group relative bg-white dark:bg-[#131f37] rounded-2xl border border-slate-200 dark:border-slate-800/90 shadow-xs hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 p-5 flex flex-col justify-between cursor-pointer overflow-hidden animate-in fade-in zoom-in-95 duration-200"
            >
              {/* Top Subtle Color Accent Line */}
              <div
                className={`absolute top-0 left-0 right-0 h-1 transition-all duration-300 ${
                  isHovered ? colors.bar : 'bg-slate-200 dark:bg-slate-800'
                }`}
              />

              <div>
                {/* Card Header: Period & Country Flag */}
                <div className="flex items-center justify-between gap-2 mb-4">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800/80 px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-700">
                    {getPeriodLabel(item.period)}
                  </span>

                  <div
                    className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/70 text-xs font-semibold text-slate-700 dark:text-slate-300"
                    title={item.country}
                  >
                    <CountryFlag
                      countryCode={item.countryCode}
                      country={item.country}
                      flagEmoji={item.flagEmoji}
                      size="xs"
                      rounded="sm"
                    />
                    <span className="font-medium text-[11px] truncate max-w-[80px]">
                      {item.country}
                    </span>
                  </div>
                </div>

                {/* Magnitude & Level Display */}
                <div className="flex items-center gap-3.5 mb-4">
                  <div
                    className={`relative w-14 h-14 rounded-2xl ${colors.bg} ${colors.border} border flex flex-col items-center justify-center shrink-0 shadow-xs transition-transform duration-300 group-hover:scale-105`}
                  >
                    {/* Concentric subtle radar ring animation on hover */}
                    {isHovered && (
                      <span
                        className="absolute inset-0 rounded-2xl animate-ping opacity-25"
                        style={{ backgroundColor: colors.ring }}
                      />
                    )}
                    <span className={`text-xl font-bold font-mono leading-none ${colors.text}`}>
                      {item.mag.toFixed(1)}
                    </span>
                    <span className="text-[10px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400 mt-0.5 font-mono">
                      {item.magType}
                    </span>
                  </div>

                  <div className="min-w-0 flex-1">
                    <span
                      className={`inline-block text-[10px] font-semibold uppercase px-2 py-0.5 rounded-md mb-1 ${colors.badge}`}
                    >
                      {colors.level}
                    </span>
                    <h3 className="text-base font-semibold text-slate-900 dark:text-white truncate group-hover:text-red-600 dark:group-hover:text-red-400 transition-colors">
                      {item.location}
                    </h3>
                  </div>
                </div>

                {/* Metrics List */}
                <div className="space-y-2 py-3 border-y border-slate-100 dark:border-slate-800/80 text-xs text-slate-600 dark:text-slate-400">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                      <Layers className="w-3.5 h-3.5" />
                      Focal Depth:
                    </span>
                    <span className="font-mono font-bold text-slate-800 dark:text-slate-200">
                      {item.depthKm} km
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                      <Clock className="w-3.5 h-3.5" />
                      Event Time:
                    </span>
                    <span className="font-mono font-medium text-slate-700 dark:text-slate-300 truncate max-w-[135px]">
                      {item.formattedTime}
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                      <Compass className="w-3.5 h-3.5" />
                      Coordinates:
                    </span>
                    <span className="font-mono text-[11px] text-slate-600 dark:text-slate-400">
                      {item.coordinates[1].toFixed(2)}°, {item.coordinates[0].toFixed(2)}°
                    </span>
                  </div>
                </div>
              </div>

              {/* Card Action Footer */}
              <div className="mt-4 pt-2 flex items-center justify-between text-xs font-bold text-slate-600 dark:text-slate-400 group-hover:text-red-600 dark:group-hover:text-red-400 transition-colors">
                <span>View Details &amp; Map</span>
                <div className="w-7 h-7 rounded-full bg-slate-100 dark:bg-slate-800 group-hover:bg-red-600 group-hover:text-white flex items-center justify-center transition-all duration-200 transform group-hover:translate-x-1">
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
