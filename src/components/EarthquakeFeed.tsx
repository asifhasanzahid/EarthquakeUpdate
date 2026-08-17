import React, { useState, useMemo } from 'react';
import {
  Earthquake,
  EarthquakeStats,
  FilterOptions,
} from '../types/earthquake';
import {
  formatUtcTime,
  formatRelativeTime,
  getMagnitudeBadgeStyle,
} from '../services/earthquakeService';
import { MouseTiltCard } from './MouseTiltCard';
import { CountryFlag } from './CountryFlag';
import {
  Clock,
  MapPin,
  ChevronLeft,
  ChevronRight,
  Filter,
  RefreshCw,
  Search,
  SlidersHorizontal,
  ChevronRight as ChevronRightIcon,
  Activity,
  Layers,
  ShieldAlert,
  Radio,
} from 'lucide-react';

interface EarthquakeFeedProps {
  earthquakes: Earthquake[];
  stats: EarthquakeStats;
  onSelectEarthquake: (eq: Earthquake) => void;
  onOpenNearMe: () => void;
  onRefresh: () => void;
  isLoading: boolean;
}

export const EarthquakeFeed: React.FC<EarthquakeFeedProps> = ({
  earthquakes,
  stats,
  onSelectEarthquake,
  onOpenNearMe,
  onRefresh,
  isLoading,
}) => {
  const [minMag, setMinMag] = useState<number>(4.5);
  const [sortBy, setSortBy] = useState<'time' | 'mag' | 'depth' | 'distance'>('time');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const itemsPerPage = 12;

  // Extract distinct country flags in today's feed
  const todayUniqueCountries = useMemo(() => {
    const map = new Map<string, { flag: string; country: string }>();
    earthquakes.forEach((eq) => {
      if (eq.country && eq.country !== 'Worldwide' && !map.has(eq.country)) {
        map.set(eq.country, { flag: eq.flagEmoji, country: eq.country });
      }
    });
    return Array.from(map.values()).slice(0, 8);
  }, [earthquakes]);

  // Filter and sort
  const filteredQuakes = useMemo(() => {
    return earthquakes
      .filter((eq) => {
        if (eq.mag < minMag) return false;
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          return (
            eq.place.toLowerCase().includes(q) ||
            eq.country.toLowerCase().includes(q) ||
            eq.locationName.toLowerCase().includes(q) ||
            eq.tectonicPlate.toLowerCase().includes(q)
          );
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'mag') return b.mag - a.mag;
        if (sortBy === 'depth') return (b.coordinates[2] || 0) - (a.coordinates[2] || 0);
        return b.time - a.time;
      });
  }, [earthquakes, minMag, sortBy, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredQuakes.length / itemsPerPage));
  const displayedQuakes = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredQuakes.slice(start, start + itemsPerPage);
  }, [filteredQuakes, currentPage, itemsPerPage]);

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
      const element = document.getElementById('earthquake-feed-section');
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  };

  return (
    <section id="earthquake-feed-section" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-16 pt-4">
      {/* Header Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
        {/* Title, country flags, and stats pill */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-3.5">
          <div className="flex items-center gap-2.5">
            <h2 className="text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-white tracking-tight">
              Today&apos;s Earthquakes
            </h2>
            {/* Prominent Country Flags Strip next to Today's Earthquakes Title */}
            {todayUniqueCountries.length > 0 && (
              <div className="hidden sm:flex items-center gap-1 bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded-xl border border-slate-200 dark:border-slate-700 shadow-2xs">
                {todayUniqueCountries.slice(0, 5).map((c, i) => (
                  <span
                    key={i}
                    className="text-base hover:scale-125 transition-transform cursor-pointer drop-shadow-2xs"
                    title={c.country}
                  >
                    {c.flag}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm font-mono font-medium text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800/90 px-3.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 shadow-xs">
            <span className="text-slate-500 uppercase text-[11px] font-sans font-semibold">TOTAL (24H):</span>
            <span className="text-slate-950 dark:text-white font-semibold">{stats.total24h}</span>
            <span className="text-slate-300 dark:text-slate-600 mx-1">•</span>
            <span className="text-slate-500 uppercase text-[11px] font-sans font-semibold">LARGEST:</span>
            <span className="text-red-600 dark:text-red-400 font-semibold">M {stats.largestToday.toFixed(1)}</span>
            <span className="text-slate-300 dark:text-slate-600 mx-1">•</span>
            <span className="text-slate-500 uppercase text-[11px] font-sans font-semibold">LAST HOUR:</span>
            <span className="text-amber-600 dark:text-amber-400 font-semibold">{stats.lastHourCount}</span>
          </div>
        </div>

        {/* Action Controls & Filters */}
        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
          {/* Near Me Button */}
          <button
            onClick={onOpenNearMe}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-bold rounded-xl bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-750 shadow-xs transition cursor-pointer"
          >
            <MapPin className="w-4 h-4 text-red-500" />
            <span>Near Me</span>
          </button>

          {/* Min Mag Dropdown */}
          <div className="flex items-center gap-1.5 text-xs sm:text-sm">
            <label htmlFor="min-mag-select" className="text-slate-600 dark:text-slate-400 font-bold">
              Min Mag:
            </label>
            <select
              id="min-mag-select"
              value={minMag}
              onChange={(e) => {
                setMinMag(parseFloat(e.target.value));
                setCurrentPage(1);
              }}
              className="bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs sm:text-sm font-bold focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer shadow-xs"
            >
              <option value="2.5">All (2.5+)</option>
              <option value="4.0">M 4.0+</option>
              <option value="4.5">M 4.5+</option>
              <option value="5.0">M 5.0+</option>
              <option value="6.0">M 6.0+</option>
              <option value="7.0">M 7.0+</option>
            </select>
          </div>

          {/* Sort By Dropdown */}
          <div className="flex items-center gap-1.5 text-xs sm:text-sm">
            <label htmlFor="sort-by-select" className="text-slate-600 dark:text-slate-400 font-bold">
              Sort:
            </label>
            <select
              id="sort-by-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs sm:text-sm font-bold focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer shadow-xs"
            >
              <option value="time">Time (Newest)</option>
              <option value="mag">Magnitude</option>
              <option value="depth">Depth</option>
            </select>
          </div>

          {/* Refresh button */}
          <button
            onClick={onRefresh}
            disabled={isLoading}
            title="Refresh Earthquake Feed"
            className="p-2 rounded-xl text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 sm:w-5 sm:h-5 ${isLoading ? 'animate-spin text-blue-500' : ''}`} />
          </button>
        </div>
      </div>

      {/* Earthquake Grid with Mouse Tilt and Prominent Flags */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 mt-6">
        {displayedQuakes.map((eq) => {
          const badgeStyle = getMagnitudeBadgeStyle(eq.mag);
          const depth = eq.coordinates[2] || 10;

          return (
            <MouseTiltCard
              key={eq.id}
              id={`feed-quake-${eq.id}`}
              onClick={() => onSelectEarthquake(eq)}
              glareColor={
                eq.mag >= 7.0
                  ? 'rgba(239, 68, 68, 0.15)'
                  : eq.mag >= 6.0
                  ? 'rgba(245, 158, 11, 0.15)'
                  : 'rgba(59, 130, 246, 0.12)'
              }
              borderGlowColor={
                eq.mag >= 7.0
                  ? 'rgba(239, 68, 68, 0.6)'
                  : eq.mag >= 6.0
                  ? 'rgba(245, 158, 11, 0.6)'
                  : 'rgba(59, 130, 246, 0.4)'
              }
              maxTilt={6}
              className="cursor-pointer group"
            >
              <div className="h-full bg-white dark:bg-[#131f37] border border-slate-200/90 dark:border-slate-800 rounded-2xl p-5 shadow-xs hover:border-slate-300 dark:hover:border-slate-700 transition-all duration-300 flex flex-col justify-between relative overflow-hidden">
                {/* Left Color Accent Bar */}
                <div
                  className={`absolute top-0 left-0 bottom-0 w-1.5 rounded-l-2xl ${
                    eq.mag >= 7.0
                      ? 'bg-red-600'
                      : eq.mag >= 6.0
                      ? 'bg-orange-500'
                      : eq.mag >= 5.0
                      ? 'bg-amber-500'
                      : 'bg-emerald-500'
                  }`}
                />

                {/* Top Row: Mag Badge, Depth, Time Ago, and Prominent Flag */}
                <div className="flex items-start justify-between gap-2 pl-2">
                  <div className="flex flex-wrap items-center gap-2">
                    {/* Magnitude Pill */}
                    <span
                      className={`inline-flex items-center justify-center px-2.5 py-1 rounded-lg text-sm font-semibold font-mono tracking-tight shadow-xs ${badgeStyle.pillBg}`}
                    >
                      M {eq.mag.toFixed(1)}
                    </span>

                    {/* Depth */}
                    <span className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 font-medium font-mono">
                      {depth} km depth
                    </span>

                    {/* Time ago */}
                    <span className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-medium">
                      {formatRelativeTime(eq.time)}
                    </span>

                    {/* High Magnitude M7+ Safety Tag */}
                    {eq.mag >= 7.0 && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold bg-red-600 text-white animate-pulse shadow-xs">
                        <ShieldAlert className="w-3 h-3" />
                        Safety Guide
                      </span>
                    )}

                    {/* Aftershock tag */}
                    {eq.isAftershock && (
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-900">
                        Aftershock
                      </span>
                    )}
                  </div>

                  {/* Prominent Country Flag Badge with Tooltip & Hover Scale */}
                  <div
                    className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded-xl border border-slate-200 dark:border-slate-700 shrink-0 shadow-2xs group-hover:scale-105 transition-transform"
                    title={eq.country}
                  >
                    <CountryFlag
                      countryCode={eq.countryCode}
                      country={eq.country}
                      flagEmoji={eq.flagEmoji}
                      size="xs"
                      rounded="sm"
                    />
                    <span className="text-[11px] font-mono font-semibold text-slate-600 dark:text-slate-300">
                      {eq.countryCode.toUpperCase()}
                    </span>
                  </div>
                </div>

                {/* Middle Row: UTC Timestamp */}
                <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-3 pl-2 font-mono font-normal">
                  <Clock className="w-4 h-4 text-slate-400 dark:text-slate-500 shrink-0" />
                  <span>{formatUtcTime(eq.time)}</span>
                </div>

                {/* Bottom Row: Distance & Location */}
                <div className="mt-3 pl-2 pt-3 border-t border-slate-100 dark:border-slate-800/80 text-xs sm:text-sm flex items-center justify-between">
                  <div className="min-w-0 flex-1 pr-2">
                    <div className="text-slate-500 dark:text-slate-400 text-xs font-medium mb-0.5">
                      {eq.distanceFromPlace}
                    </div>
                    <div className="font-semibold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors truncate text-sm sm:text-base">
                      {eq.locationName}
                    </div>
                  </div>

                  <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 group-hover:bg-blue-600 group-hover:text-white flex items-center justify-center text-slate-500 transition shrink-0">
                    <ChevronRightIcon className="w-4 h-4" />
                  </div>
                </div>
              </div>
            </MouseTiltCard>
          );
        })}
      </div>

      {displayedQuakes.length === 0 && (
        <div className="text-center py-16 bg-slate-50 dark:bg-slate-900/40 rounded-2xl border border-dashed border-slate-300 dark:border-slate-800 mt-6">
          <Filter className="w-10 h-10 text-slate-400 mx-auto mb-3" />
          <p className="text-slate-700 dark:text-slate-300 font-bold text-base">
            No earthquakes match the current filter criteria (M {minMag}+).
          </p>
          <button
            onClick={() => {
              setMinMag(2.5);
              setSearchQuery('');
            }}
            className="mt-3 text-sm text-blue-600 dark:text-blue-400 hover:underline font-bold cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-8">
          <button
            onClick={() => handlePageChange(currentPage - 1)}
            disabled={currentPage === 1}
            className="p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-50 dark:hover:bg-slate-700 transition cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <span className="text-sm font-bold px-4 py-2 bg-slate-100 dark:bg-slate-800 rounded-xl text-slate-800 dark:text-slate-200">
            Page {currentPage} of {totalPages}
          </span>

          <button
            onClick={() => handlePageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
            className="p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-50 dark:hover:bg-slate-700 transition cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </section>
  );
};
