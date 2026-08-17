import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Earthquake } from '../types/earthquake';
import { RecentEarthquakesMap } from './RecentEarthquakesMap';
import {
  Activity,
  ArrowLeft,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  Eye,
  Filter,
  Flame,
  Globe2,
  Layers,
  MapPin,
  Maximize2,
  Radio,
  RotateCcw,
  Search,
  Share2,
  SlidersHorizontal,
  Sparkles,
  Waves,
  Zap,
  Check,
} from 'lucide-react';

interface RecentEarthquakesPageProps {
  earthquakes: Earthquake[];
  onSelectEarthquake: (eq: Earthquake) => void;
  onNavigateHome: () => void;
  onOpenBiggest: () => void;
  darkMode: boolean;
}

export const RecentEarthquakesPage: React.FC<RecentEarthquakesPageProps> = ({
  earthquakes,
  onSelectEarthquake,
  onNavigateHome,
  onOpenBiggest,
  darkMode,
}) => {
  // Filtering states
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [minMagnitude, setMinMagnitude] = useState<number>(0);
  const [selectedDepthRange, setSelectedDepthRange] = useState<'all' | 'shallow' | 'intermediate' | 'deep'>('all');
  const [selectedRegion, setSelectedRegion] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'time-desc' | 'mag-desc' | 'depth-asc' | 'felt-desc'>('time-desc');
  const [isFilterOpen, setIsFilterOpen] = useState<boolean>(false);
  const [copiedShare, setCopiedShare] = useState<boolean>(false);

  // Selected earthquake for map centering
  const [hoveredEarthquake, setHoveredEarthquake] = useState<Earthquake | null>(null);
  const [focusedEarthquake, setFocusedEarthquake] = useState<Earthquake | null>(null);

  // Pagination states
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(30);

  // Format time relative and UTC
  const formatTimeAgo = (timestamp: number) => {
    const diffMs = Date.now() - timestamp;
    const diffSec = Math.floor(diffMs / 1000);
    const diffMin = Math.floor(diffSec / 60);
    const diffHours = Math.floor(diffMin / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMin < 1) return 'Just now';
    if (diffMin < 60) return `${diffMin} ${diffMin === 1 ? 'minute' : 'minutes'} ago`;
    if (diffHours < 24) return `${diffHours} ${diffHours === 1 ? 'hour' : 'hours'} ago`;
    return `${diffDays} ${diffDays === 1 ? 'day' : 'days'} ago`;
  };

  const formatUtcDateTime = (timestamp: number) => {
    const d = new Date(timestamp);
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const day = d.getUTCDate();
    const month = months[d.getUTCMonth()];
    const year = d.getUTCFullYear();
    const hours = String(d.getUTCHours()).padStart(2, '0');
    const minutes = String(d.getUTCMinutes()).padStart(2, '0');
    return `${day} ${month} ${year} ${hours}:${minutes} UTC`;
  };

  // Helper for magnitude badge color matching the user picture
  const getMagBadgeColor = (mag: number) => {
    if (mag >= 7.0) {
      return 'bg-red-600 text-white border-red-700 shadow-red-500/20';
    }
    if (mag >= 6.0) {
      return 'bg-orange-500 text-white border-orange-600 shadow-orange-500/20';
    }
    if (mag >= 5.0) {
      return 'bg-amber-400 text-slate-950 font-black border-amber-500 shadow-amber-500/20';
    }
    if (mag >= 3.0) {
      return 'bg-emerald-600 text-white border-emerald-700 shadow-emerald-500/20';
    }
    return 'bg-emerald-500 text-white border-emerald-600 shadow-emerald-500/10';
  };

  // Filter and sort earthquakes
  const filteredEarthquakes = useMemo(() => {
    return earthquakes
      .filter((eq) => {
        // Magnitude filter
        if (eq.mag < minMagnitude) return false;

        // Search query
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchesPlace = eq.place.toLowerCase().includes(q);
          const matchesCountry = eq.country.toLowerCase().includes(q);
          const matchesPlate = (eq.tectonicPlate || '').toLowerCase().includes(q);
          if (!matchesPlace && !matchesCountry && !matchesPlate) return false;
        }

        // Depth range
        const depth = eq.coordinates[2] || 10;
        if (selectedDepthRange === 'shallow' && depth > 30) return false;
        if (selectedDepthRange === 'intermediate' && (depth < 30 || depth > 100)) return false;
        if (selectedDepthRange === 'deep' && depth <= 100) return false;

        // Region filter
        if (selectedRegion !== 'all') {
          const c = (eq.countryCode || '').toLowerCase();
          const pl = eq.place.toLowerCase();
          if (selectedRegion === 'usa' && c !== 'us' && !pl.includes('ca') && !pl.includes('texas') && !pl.includes('alaska') && !pl.includes('hawaii')) return false;
          if (selectedRegion === 'asia' && !['id', 'pg', 'jp', 'ph', 'tw', 'vu', 'fj', 'fm', 'sb', 'nz', 'to'].includes(c)) return false;
          if (selectedRegion === 'americas' && !['mx', 'cl', 'pe', 'ar', 'co', 'ec', 'gt', 'sv', 'pr', 'vi'].includes(c)) return false;
          if (selectedRegion === 'europe' && !['tr', 'gr', 'it', 'is'].includes(c)) return false;
        }

        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'time-desc') return b.time - a.time;
        if (sortBy === 'mag-desc') return b.mag - a.mag;
        if (sortBy === 'depth-asc') return (a.coordinates[2] || 10) - (b.coordinates[2] || 10);
        if (sortBy === 'felt-desc') return (b.felt || 0) - (a.felt || 0);
        return 0;
      });
  }, [earthquakes, minMagnitude, searchQuery, selectedDepthRange, selectedRegion, sortBy]);

  // Paginated earthquakes
  const totalPages = Math.ceil(filteredEarthquakes.length / pageSize) || 1;
  const paginatedEarthquakes = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredEarthquakes.slice(start, start + pageSize);
  }, [filteredEarthquakes, currentPage, pageSize]);

  // Social Share Handlers
  const handleShare = (platform: 'twitter' | 'facebook' | 'whatsapp' | 'reddit' | 'copy') => {
    const url = window.location.href;
    const title = "Today's Earthquakes Worldwide - Live Seismic Feed";
    if (platform === 'twitter') {
      window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(url)}`, '_blank');
    } else if (platform === 'facebook') {
      window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`, '_blank');
    } else if (platform === 'whatsapp') {
      window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(title + ' ' + url)}`, '_blank');
    } else if (platform === 'reddit') {
      window.open(`https://www.reddit.com/submit?url=${encodeURIComponent(url)}&title=${encodeURIComponent(title)}`, '_blank');
    } else {
      navigator.clipboard.writeText(url);
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 2000);
    }
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setMinMagnitude(0);
    setSelectedDepthRange('all');
    setSelectedRegion('all');
    setSortBy('time-desc');
    setCurrentPage(1);
  };

  return (
    <div
      id="recent-earthquakes-page"
      className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-200"
    >
      {/* Top Main Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-16">
        {/* Navigation Breadcrumb Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <button
              id="recent-nav-home-btn"
              onClick={onNavigateHome}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-slate-100 dark:hover:bg-slate-900 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Home</span>
            </button>
            <span className="text-slate-300 dark:text-slate-700">/</span>
            <span className="px-3 py-1 rounded-lg text-sm font-bold bg-blue-600 text-white shadow-sm shadow-blue-500/20">
              Recent Earthquakes
            </span>
            <button
              id="recent-nav-biggest-btn"
              onClick={onOpenBiggest}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-slate-100 dark:hover:bg-slate-900 transition-colors cursor-pointer"
            >
              <Flame className="w-4 h-4 text-red-500" />
              <span>Biggest (Historical)</span>
            </button>
          </div>

          {/* Social Share Buttons (matching screenshot styling) */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 hidden sm:inline">
              Share:
            </span>
            <button
              onClick={() => handleShare('facebook')}
              className="w-8 h-8 rounded-full bg-[#1877F2] text-white flex items-center justify-center text-xs font-bold hover:opacity-90 transition-opacity shadow-sm cursor-pointer"
              title="Share on Facebook"
            >
              f
            </button>
            <button
              onClick={() => handleShare('twitter')}
              className="w-8 h-8 rounded-full bg-slate-900 dark:bg-slate-800 text-white flex items-center justify-center text-xs font-bold hover:opacity-90 transition-opacity shadow-sm border border-slate-700 cursor-pointer"
              title="Share on X / Twitter"
            >
              𝕏
            </button>
            <button
              onClick={() => handleShare('whatsapp')}
              className="w-8 h-8 rounded-full bg-[#25D366] text-white flex items-center justify-center text-xs font-bold hover:opacity-90 transition-opacity shadow-sm cursor-pointer"
              title="Share on WhatsApp"
            >
              💬
            </button>
            <button
              onClick={() => handleShare('reddit')}
              className="w-8 h-8 rounded-full bg-[#FF4500] text-white flex items-center justify-center text-xs font-bold hover:opacity-90 transition-opacity shadow-sm cursor-pointer"
              title="Share on Reddit"
            >
              r/
            </button>
            <button
              onClick={() => handleShare('copy')}
              className="h-8 px-2.5 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-semibold hover:bg-slate-300 dark:hover:bg-slate-700 flex items-center gap-1 transition-colors cursor-pointer"
              title="Copy Page Link"
            >
              {copiedShare ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Share2 className="w-3.5 h-3.5" />}
              <span>{copiedShare ? 'Copied!' : 'Link'}</span>
            </button>
          </div>
        </div>

        {/* Page Title & Introductory Subtitle (exact match with user picture) */}
        <div className="mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 mb-3">
            <Radio className="w-3.5 h-3.5 text-blue-600 animate-pulse" />
            <span>REAL-TIME SEISMIC MONITORING</span>
          </div>
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight">
            Today's Earthquakes Worldwide - Recent Earthquake Activity
          </h1>
          <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-400 max-w-4xl leading-relaxed">
            Live global seismic feed tracking earthquakes detected in the past 24 hours. Explore high-resolution satellite fault mapping, focal depths, seismic intensity, and click on any earthquake below for in-depth tectonic analysis and aftershock data.
          </p>
        </div>

        {/* Filter Toolbar & Collapsible Controls */}
        <div className="mb-6 bg-white dark:bg-slate-900 rounded-2xl p-4 shadow-sm border border-slate-200 dark:border-slate-800">
          <div className="flex flex-wrap items-center justify-between gap-3">
            {/* Quick Search */}
            <div className="relative flex-1 min-w-[240px]">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                id="recent-earthquakes-search-input"
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Search place, region, city, or fault line (e.g. California, Texas, Indonesia)..."
                className="w-full pl-10 pr-4 py-2 rounded-xl text-sm bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                >
                  ✕
                </button>
              )}
            </div>

            {/* Magnitude Quick Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400 mr-1 hidden md:inline">
                Mag:
              </span>
              {[
                { label: 'All M1.0+', val: 0 },
                { label: 'M2.5+', val: 2.5 },
                { label: 'M4.5+', val: 4.5 },
                { label: 'M5.0+', val: 5.0 },
                { label: 'M6.0+', val: 6.0 },
              ].map((pill) => (
                <button
                  key={pill.val}
                  onClick={() => {
                    setMinMagnitude(pill.val);
                    setCurrentPage(1);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                    minMagnitude === pill.val
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  {pill.label}
                </button>
              ))}
            </div>

            {/* Toggle Detailed Filters Button */}
            <div className="flex items-center gap-2">
              <button
                id="toggle-advanced-filters-btn"
                onClick={() => setIsFilterOpen(!isFilterOpen)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-colors border cursor-pointer ${
                  isFilterOpen || selectedRegion !== 'all' || selectedDepthRange !== 'all' || sortBy !== 'time-desc'
                    ? 'bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 border-blue-300 dark:border-blue-700'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>Filters & Sort</span>
              </button>

              {(searchQuery || minMagnitude > 0 || selectedRegion !== 'all' || selectedDepthRange !== 'all') && (
                <button
                  onClick={handleResetFilters}
                  className="px-2.5 py-2 rounded-xl text-xs font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  title="Reset all filters"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Collapsible Advanced Filters Drawer */}
          <AnimatePresence>
            {isFilterOpen && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden pt-4 mt-3 border-t border-slate-100 dark:border-slate-800"
              >
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                  {/* Region Select */}
                  <div>
                    <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                      Geographic Region
                    </label>
                    <select
                      value={selectedRegion}
                      onChange={(e) => {
                        setSelectedRegion(e.target.value);
                        setCurrentPage(1);
                      }}
                      className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="all">Worldwide (All Regions)</option>
                      <option value="usa">United States & California / Texas</option>
                      <option value="asia">Asia & Pacific (Indonesia, PNG, Japan, Fiji)</option>
                      <option value="americas">Latin America & Caribbean</option>
                      <option value="europe">Europe & Mediterranean</option>
                    </select>
                  </div>

                  {/* Depth Filter */}
                  <div>
                    <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                      Focal Depth Range
                    </label>
                    <select
                      value={selectedDepthRange}
                      onChange={(e) => {
                        setSelectedDepthRange(e.target.value as any);
                        setCurrentPage(1);
                      }}
                      className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="all">All Depths (0 - 700 km)</option>
                      <option value="shallow">Shallow (0 - 30 km depth)</option>
                      <option value="intermediate">Intermediate (30 - 100 km depth)</option>
                      <option value="deep">Deep Subduction (&gt; 100 km depth)</option>
                    </select>
                  </div>

                  {/* Sort By */}
                  <div>
                    <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                      Sort Order
                    </label>
                    <select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value as any)}
                      className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="time-desc">Newest First (Chronological)</option>
                      <option value="mag-desc">Highest Magnitude First</option>
                      <option value="depth-asc">Shallowest First</option>
                      <option value="felt-desc">Most Felt Reports First</option>
                    </select>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Section 1: Global Map (exact match with user picture top section) */}
        <div className="mb-10">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <Globe2 className="w-5 h-5 text-blue-600" />
              <span>Today's Earthquakes on the Global Map</span>
            </h2>
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Hover or click pins for live info
            </span>
          </div>

          {/* Embedded Leaflet Map */}
          <RecentEarthquakesMap
            earthquakes={filteredEarthquakes}
            selectedEarthquake={focusedEarthquake || hoveredEarthquake}
            onSelectEarthquake={(eq) => onSelectEarthquake(eq)}
            darkMode={darkMode}
          />
        </div>

        {/* Section 2: Detailed Activity Cards Grid (matching the 30 cards in user picture) */}
        <div id="recent-earthquake-activity-list" className="mb-8">
          {/* Section Header with live counter and feed status */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <div>
              <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <Activity className="w-5 h-5 text-red-500" />
                <span>Today's Earthquake Activity</span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Showing {paginatedEarthquakes.length} of {filteredEarthquakes.length} events • Updated continuously from global seismographic stations
              </p>
            </div>

            {/* Page Size Selector */}
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-400">
              <span>Show per page:</span>
              {[15, 30, 60].map((size) => (
                <button
                  key={size}
                  onClick={() => {
                    setPageSize(size);
                    setCurrentPage(1);
                  }}
                  className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
                    pageSize === size
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-300'
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          {/* 3-Column Grid matching screenshot */}
          {paginatedEarthquakes.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {paginatedEarthquakes.map((eq) => {
                const depthKm = Math.round(eq.coordinates[2] || 10);
                const timeAgoStr = formatTimeAgo(eq.time);
                const utcDateTimeStr = formatUtcDateTime(eq.time);
                const isHovered = hoveredEarthquake?.id === eq.id;

                return (
                  <motion.div
                    key={eq.id}
                    id={`earthquake-card-${eq.id}`}
                    whileHover={{ y: -3 }}
                    transition={{ duration: 0.15 }}
                    onMouseEnter={() => setHoveredEarthquake(eq)}
                    onMouseLeave={() => setHoveredEarthquake(null)}
                    onClick={() => onSelectEarthquake(eq)}
                    className={`group relative bg-white dark:bg-slate-900 rounded-xl p-4 border transition-all cursor-pointer shadow-sm hover:shadow-md ${
                      isHovered
                        ? 'border-blue-500 dark:border-blue-500 ring-2 ring-blue-500/20'
                        : 'border-slate-200 dark:border-slate-800 hover:border-blue-300 dark:hover:border-blue-700'
                    }`}
                  >
                    {/* Top Row: Magnitude badge, Depth pill, Time ago pill, Country Flag */}
                    <div className="flex items-center justify-between gap-2 mb-2.5">
                      <div className="flex items-center gap-2">
                        {/* Magnitude Badge */}
                        <span
                          className={`inline-flex items-center justify-center px-2.5 py-1 rounded-lg text-xs font-black border shadow-sm ${getMagBadgeColor(
                            eq.mag
                          )}`}
                        >
                          M {eq.mag.toFixed(1)}
                        </span>

                        {/* Depth Pill */}
                        <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                          {depthKm} km depth
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        {/* Time Ago pill */}
                        <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-full">
                          {timeAgoStr}
                        </span>

                        {/* Country Flag Emoji */}
                        <span className="text-lg leading-none select-none" title={eq.country}>
                          {eq.flagEmoji || '📍'}
                        </span>
                      </div>
                    </div>

                    {/* Second Row: Clock Icon + Exact UTC Time + Seismograph Icon */}
                    <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-2">
                      <div className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        <span>{utcDateTimeStr}</span>
                      </div>
                      <Waves className="w-3.5 h-3.5 text-blue-500/70 group-hover:text-blue-500 transition-colors" />
                    </div>

                    {/* Third Row: Distance metadata */}
                    <div className="text-xs text-slate-500 dark:text-slate-400 mb-1">
                      <span>• {eq.distanceFromPlace ? `${eq.distanceFromPlace} from:` : 'Near:'}</span>
                    </div>

                    {/* Fourth Row: Red location pin + Clickable Location Title */}
                    <div className="flex items-start gap-1.5">
                      <MapPin className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                      <span className="text-xs sm:text-sm font-semibold text-blue-600 dark:text-blue-400 group-hover:underline group-hover:text-blue-700 dark:group-hover:text-blue-300 leading-snug line-clamp-2">
                        {eq.place}
                      </span>
                    </div>

                    {/* Felt indicator if present */}
                    {eq.felt && eq.felt > 0 && (
                      <div className="mt-2.5 pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px]">
                        <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                          👤 {eq.felt} felt reports
                        </span>
                        <span className="text-blue-600 dark:text-blue-400 font-semibold group-hover:translate-x-0.5 transition-transform">
                          Details →
                        </span>
                      </div>
                    )}
                  </motion.div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-16 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800">
              <Search className="w-12 h-12 mx-auto text-slate-300 dark:text-slate-600 mb-3" />
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                No earthquakes match your current filters
              </h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 mb-4">
                Try clearing your search term or adjusting the minimum magnitude threshold.
              </p>
              <button
                onClick={handleResetFilters}
                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-colors cursor-pointer"
              >
                Reset All Filters
              </button>
            </div>
          )}
        </div>

        {/* Pagination Controls */}
        {totalPages > 1 && (
          <div className="flex flex-wrap items-center justify-between gap-4 py-4 mb-8 border-t border-slate-200 dark:border-slate-800">
            <div className="text-xs text-slate-500 dark:text-slate-400">
              Showing page <span className="font-bold text-slate-800 dark:text-slate-200">{currentPage}</span> of{' '}
              <span className="font-bold text-slate-800 dark:text-slate-200">{totalPages}</span> ({filteredEarthquakes.length} total events)
            </div>

            <div className="flex items-center gap-1.5">
              <button
                id="recent-prev-page-btn"
                disabled={currentPage === 1}
                onClick={() => {
                  setCurrentPage((p) => Math.max(1, p - 1));
                  window.scrollTo({ top: 350, behavior: 'smooth' });
                }}
                className="px-3 py-1.5 rounded-lg text-xs font-bold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 cursor-pointer transition-colors"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Previous</span>
              </button>

              {/* Page Number Chips */}
              <div className="flex items-center gap-1">
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  let pageNum = i + 1;
                  if (totalPages > 5 && currentPage > 3) {
                    pageNum = currentPage - 2 + i;
                    if (pageNum > totalPages) pageNum = totalPages - (4 - i);
                  }
                  return (
                    <button
                      key={pageNum}
                      onClick={() => {
                        setCurrentPage(pageNum);
                        window.scrollTo({ top: 350, behavior: 'smooth' });
                      }}
                      className={`w-8 h-8 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                        currentPage === pageNum
                          ? 'bg-blue-600 text-white shadow-sm'
                          : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      {pageNum}
                    </button>
                  );
                })}
              </div>

              <button
                id="recent-next-page-btn"
                disabled={currentPage === totalPages}
                onClick={() => {
                  setCurrentPage((p) => Math.min(totalPages, p + 1));
                  window.scrollTo({ top: 350, behavior: 'smooth' });
                }}
                className="px-3 py-1.5 rounded-lg text-xs font-bold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 cursor-pointer transition-colors"
              >
                <span>Next</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* Bottom Magnitude Color Guide Bar (exact match with user picture footer guide) */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 sm:p-5 border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs font-extrabold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-blue-600" />
              <span>Magnitude Color Guide:</span>
            </div>

            <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-xs">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-emerald-500 text-white font-bold">
                M1 - M4.9
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-amber-400 text-slate-950 font-black">
                M5 - M5.9
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-orange-500 text-white font-bold">
                M6 - M6.9
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-red-600 text-white font-bold">
                M7 - M7.9
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-red-800 text-white font-bold">
                M8 - M8.9
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-purple-900 text-white font-bold">
                M9 - M9.9
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-blue-600 text-white font-bold">
                Today
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
