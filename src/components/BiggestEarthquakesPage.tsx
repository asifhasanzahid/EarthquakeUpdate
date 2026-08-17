import React, { useState, useMemo } from 'react';
import {
  HistoricalMegaEarthquake,
  HISTORICAL_MEGA_EARTHQUAKES,
} from '../data/biggestHistoricalEarthquakes';
import { BiggestEarthquakesMap } from './BiggestEarthquakesMap';
import { CountryFlag } from './CountryFlag';
import { Earthquake } from '../types/earthquake';
import {
  Clock,
  BarChart3,
  Sliders,
  Share2,
  Check,
  Search,
  ArrowUpDown,
  Filter,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Flame,
  Zap,
  Info,
  Calendar,
  Layers,
  Activity,
  X,
  Crown,
  Globe2,
  FileText,
  Eye,
  Radio,
} from 'lucide-react';

interface BiggestEarthquakesPageProps {
  darkMode: boolean;
  onNavigateHome: () => void;
  onNavigateRecent: () => void;
  onSelectEarthquake?: (earthquake: Earthquake) => void;
}

// Convert HistoricalMegaEarthquake into standard Earthquake object
export function convertHistoricalToEarthquake(hist: HistoricalMegaEarthquake): Earthquake {
  return {
    id: hist.id,
    mag: hist.mag,
    magType: hist.magType || 'mww',
    place: hist.locationName,
    distanceFromPlace: hist.distanceFromPlace || '• Historical Epicenter Zone:',
    locationName: hist.locationName,
    country: hist.country,
    countryCode: hist.countryCode,
    flagEmoji: hist.flagEmoji,
    time: hist.time,
    updated: hist.time,
    tz: null,
    url: `https://earthquake.usgs.gov/earthquakes/eventpage/${hist.id}`,
    detailUrl: undefined,
    felt: null,
    cdi: hist.mag >= 9 ? 9.5 : hist.mag >= 8.5 ? 8.5 : 7.8,
    mmi: hist.mag >= 9 ? 9.8 : hist.mag >= 8.5 ? 8.8 : 8.0,
    alert: hist.mag >= 9 ? 'red' : hist.mag >= 8.5 ? 'red' : 'orange',
    status: 'reviewed',
    tsunami: hist.tsunami,
    sig: Math.min(1000, Math.round(hist.mag * 105)),
    net: 'us',
    code: hist.id,
    coordinates: hist.coordinates,
    isAftershock: false,
    tectonicPlate: hist.faultSystem || 'Subduction Megathrust Interface',
  };
}

export const BiggestEarthquakesPage: React.FC<BiggestEarthquakesPageProps> = ({
  darkMode,
  onNavigateHome,
  onNavigateRecent,
  onSelectEarthquake,
}) => {
  const [selectedEarthquake, setSelectedEarthquake] = useState<HistoricalMegaEarthquake | null>(null);
  const [showFilters, setShowFilters] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [minMagnitude, setMinMagnitude] = useState<number>(8.0);
  const [selectedRegion, setSelectedRegion] = useState<string>('all');
  const [quickFilter, setQuickFilter] = useState<'all' | 'm9' | 'ringOfFire' | 'americas' | 'asiaPacific'>('all');
  const [sortBy, setSortBy] = useState<'mag-desc' | 'date-desc' | 'date-asc' | 'depth-asc'>('mag-desc');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [copiedUrl, setCopiedUrl] = useState<boolean>(false);

  const ITEMS_PER_PAGE = 30;

  // Compute all-time ranking across the full dataset
  const rankMap = useMemo(() => {
    const sorted = [...HISTORICAL_MEGA_EARTHQUAKES].sort((a, b) => b.mag - a.mag || a.time - b.time);
    const map = new Map<string, number>();
    sorted.forEach((eq, idx) => map.set(eq.id, idx + 1));
    return map;
  }, []);

  // Handle quick filter buttons
  const handleQuickFilter = (type: 'all' | 'm9' | 'ringOfFire' | 'americas' | 'asiaPacific') => {
    setQuickFilter(type);
    setCurrentPage(1);
    if (type === 'm9') {
      setMinMagnitude(9.0);
      setSelectedRegion('all');
    } else if (type === 'ringOfFire' || type === 'americas' || type === 'asiaPacific') {
      setMinMagnitude(8.0);
      setSelectedRegion(type);
    } else {
      setMinMagnitude(8.0);
      setSelectedRegion('all');
    }
  };

  // Filter and sort items
  const filteredList = useMemo(() => {
    let list = [...HISTORICAL_MEGA_EARTHQUAKES];

    // Filter by min magnitude
    if (minMagnitude > 0) {
      list = list.filter((eq) => eq.mag >= minMagnitude);
    }

    // Filter by search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(
        (eq) =>
          eq.locationName.toLowerCase().includes(q) ||
          eq.country.toLowerCase().includes(q) ||
          eq.formattedTime.toLowerCase().includes(q) ||
          eq.significance?.toLowerCase().includes(q) ||
          eq.faultSystem?.toLowerCase().includes(q)
      );
    }

    // Filter by Region
    if (selectedRegion !== 'all') {
      const regionMap: Record<string, string[]> = {
        ringOfFire: [
          'Russia',
          'United States',
          'New Zealand',
          'Peru',
          'Fiji',
          'Mexico',
          'Chile',
          'Solomon Islands',
          'Indonesia',
          'Japan',
          'Samoa',
          'Tonga',
          'Papua New Guinea',
          'Ecuador',
        ],
        americas: ['United States', 'Peru', 'Mexico', 'Chile', 'Ecuador', 'Colombia'],
        asiaPacific: [
          'Russia',
          'New Zealand',
          'Fiji',
          'Solomon Islands',
          'Indonesia',
          'Japan',
          'Samoa',
          'Tonga',
          'Papua New Guinea',
          'Australia',
        ],
      };
      const allowed = regionMap[selectedRegion] || [];
      list = list.filter((eq) => allowed.includes(eq.country));
    }

    // Sorting
    list.sort((a, b) => {
      if (sortBy === 'mag-desc') return b.mag - a.mag || b.time - a.time;
      if (sortBy === 'date-desc') return b.time - a.time;
      if (sortBy === 'date-asc') return a.time - b.time;
      if (sortBy === 'depth-asc') return a.depthKm - b.depthKm;
      return 0;
    });

    return list;
  }, [minMagnitude, searchQuery, selectedRegion, sortBy]);

  // Pagination calculation
  const totalPages = Math.ceil(filteredList.length / ITEMS_PER_PAGE) || 1;
  const paginatedList = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredList.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredList, currentPage]);

  const handleCopyLink = () => {
    if (typeof window !== 'undefined') {
      navigator.clipboard.writeText(window.location.href);
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 2500);
    }
  };

  const handleShare = (platform: string) => {
    const url = encodeURIComponent(
      typeof window !== 'undefined' ? window.location.href : 'https://earthquakeupdate.org/biggest'
    );
    const text = encodeURIComponent(
      'Explore the biggest earthquakes ever recorded in history with animated maps & seismic depth telemetry:'
    );

    let shareUrl = '';
    switch (platform) {
      case 'facebook':
        shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${url}`;
        break;
      case 'twitter':
        shareUrl = `https://twitter.com/intent/tweet?text=${text}&url=${url}`;
        break;
      case 'whatsapp':
        shareUrl = `https://api.whatsapp.com/send?text=${text}%20${url}`;
        break;
      case 'telegram':
        shareUrl = `https://t.me/share/url?url=${url}&text=${text}`;
        break;
      case 'reddit':
        shareUrl = `https://reddit.com/submit?url=${url}&title=${text}`;
        break;
    }
    if (shareUrl && typeof window !== 'undefined') {
      window.open(shareUrl, '_blank', 'noopener,noreferrer');
    }
  };

  const handleCardClick = (eq: HistoricalMegaEarthquake) => {
    setSelectedEarthquake(eq);
    // Smoothly scroll to map anchor at top
    const mapEl = document.getElementById('biggest-map-anchor');
    if (mapEl) {
      mapEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleOpenDetailedReport = (eq: HistoricalMegaEarthquake) => {
    if (onSelectEarthquake) {
      onSelectEarthquake(convertHistoricalToEarthquake(eq));
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0b1120] text-slate-900 dark:text-slate-100 font-sans transition-colors duration-300 pb-20 bg-seismic-grid">
      {/* Sticky Header Bar with Breadcrumbs & Social Links */}
      <div className="border-b border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-[#0b1120]/90 backdrop-blur-md sticky top-14 z-30 shadow-2xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-3">
          {/* Breadcrumb / Navigation */}
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <button
              onClick={onNavigateHome}
              className="hover:text-blue-600 dark:hover:text-blue-400 font-medium transition-colors cursor-pointer"
            >
              Earthquake Update
            </button>
            <span>/</span>
            <span className="text-slate-900 dark:text-white font-bold">Biggest Earthquakes in History</span>
          </div>

          {/* Social Share Group */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              onClick={() => handleShare('facebook')}
              className="w-7 h-7 rounded-lg bg-[#1877F2] text-white flex items-center justify-center hover:opacity-90 transition-opacity cursor-pointer shadow-2xs"
              title="Share on Facebook"
            >
              <span className="font-bold text-xs">f</span>
            </button>
            <button
              onClick={() => handleShare('twitter')}
              className="w-7 h-7 rounded-lg bg-black text-white flex items-center justify-center hover:opacity-90 transition-opacity cursor-pointer shadow-2xs"
              title="Share on X"
            >
              <span className="font-bold text-[10px]">𝕏</span>
            </button>
            <button
              onClick={() => handleShare('whatsapp')}
              className="w-7 h-7 rounded-lg bg-[#25D366] text-white flex items-center justify-center hover:opacity-90 transition-opacity cursor-pointer shadow-2xs"
              title="Share on WhatsApp"
            >
              <span className="font-bold text-[10px]">💬</span>
            </button>
            <button
              onClick={handleCopyLink}
              className="h-7 px-2.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-semibold flex items-center gap-1 transition-all cursor-pointer border border-slate-200 dark:border-slate-700"
              title="Copy Page Link"
            >
              {copiedUrl ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Share2 className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">{copiedUrl ? 'Copied!' : 'Copy'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        {/* Title & Historic Overview */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-rose-500/10 text-rose-600 dark:text-rose-400 text-xs font-bold mb-2 border border-rose-500/20">
              <Crown className="w-3.5 h-3.5" />
              <span>Historical Seismology Archive • M8.0 to M9.5</span>
            </div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight text-slate-900 dark:text-white">
              Biggest Earthquakes in Recorded History
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1 max-w-3xl leading-relaxed">
              Explore the planetary megathrust ruptures recorded since modern seismometry began. The interactive map below highlights each historical superquake with live epicenter radar pulses and fault zone overlays.
            </p>
          </div>

          {/* Key Historic Metrics Pills */}
          <div className="flex items-center gap-2 shrink-0">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-3 py-2 rounded-xl text-center shadow-2xs">
              <div className="text-[10px] uppercase font-bold tracking-wider text-slate-500 dark:text-slate-400">
                Strongest Ever
              </div>
              <div className="text-base font-black text-purple-600 dark:text-purple-400 font-mono">
                M 9.5 (1960)
              </div>
            </div>
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-3 py-2 rounded-xl text-center shadow-2xs">
              <div className="text-[10px] uppercase font-bold tracking-wider text-slate-500 dark:text-slate-400">
                Recorded Giants
              </div>
              <div className="text-base font-black text-rose-600 dark:text-rose-400 font-mono">
                {HISTORICAL_MEGA_EARTHQUAKES.length} Events
              </div>
            </div>
          </div>
        </div>

        {/* Quick Filter Bar positioned right above the Top Map */}
        <div className="flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2.5 rounded-2xl mb-4 shadow-xs">
          {/* Preset Buttons */}
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            <button
              onClick={() => handleQuickFilter('all')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                quickFilter === 'all'
                  ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-950 shadow-xs'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200'
              }`}
            >
              All Recorded M8.0+ ({HISTORICAL_MEGA_EARTHQUAKES.length})
            </button>

            <button
              onClick={() => handleQuickFilter('m9')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                quickFilter === 'm9'
                  ? 'bg-purple-600 text-white shadow-xs'
                  : 'bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800/60 hover:bg-purple-100'
              }`}
            >
              <Crown className="w-3.5 h-3.5 text-amber-300" />
              <span>Top 5 Superquakes (M9.0+)</span>
            </button>

            <button
              onClick={() => handleQuickFilter('ringOfFire')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                quickFilter === 'ringOfFire'
                  ? 'bg-red-600 text-white shadow-xs'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200'
              }`}
            >
              <Flame className="w-3.5 h-3.5 text-rose-500" />
              <span>Pacific Ring of Fire</span>
            </button>

            <button
              onClick={() => handleQuickFilter('americas')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                quickFilter === 'americas'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200'
              }`}
            >
              Americas Margins
            </button>

            <button
              onClick={() => handleQuickFilter('asiaPacific')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                quickFilter === 'asiaPacific'
                  ? 'bg-cyan-600 text-white shadow-xs'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200'
              }`}
            >
              Asia-Pacific Trenches
            </button>
          </div>

          {/* Toggle Advanced Filters Button */}
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
              showFilters
                ? 'bg-blue-600 text-white'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>{showFilters ? 'Hide Filters' : 'Custom Filters'}</span>
          </button>
        </div>

        {/* Collapsible Advanced Filters */}
        {showFilters && (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 mb-4 shadow-sm animate-in fade-in slide-in-from-top-2 duration-200">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Search */}
              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1.5">
                  Search Location or Year
                </label>
                <div className="relative">
                  <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setCurrentPage(1);
                    }}
                    placeholder="e.g. Valdivia, Alaska, Tohoku..."
                    className="w-full pl-9 pr-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-medium text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                  />
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery('')}
                      className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Min Magnitude */}
              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1.5">
                  Minimum Magnitude: <span className="text-red-500 font-mono font-black">M {minMagnitude.toFixed(1)}+</span>
                </label>
                <div className="flex items-center gap-1.5">
                  {[8.0, 8.2, 8.5, 9.0].map((magVal) => (
                    <button
                      key={magVal}
                      onClick={() => {
                        setMinMagnitude(magVal);
                        setCurrentPage(1);
                      }}
                      className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                        minMagnitude === magVal
                          ? 'bg-red-600 text-white shadow-xs'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      M{magVal}+
                    </button>
                  ))}
                </div>
              </div>

              {/* Region */}
              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1.5">
                  Tectonic Region
                </label>
                <select
                  value={selectedRegion}
                  onChange={(e) => {
                    setSelectedRegion(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="w-full px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-medium text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                >
                  <option value="all">All Regions Worldwide</option>
                  <option value="ringOfFire">Pacific Ring of Fire</option>
                  <option value="americas">Americas (Nazca / Aleutian)</option>
                  <option value="asiaPacific">Asia-Pacific &amp; Trench Arcs</option>
                </select>
              </div>

              {/* Sort Order */}
              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1.5">
                  Sort Order
                </label>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="w-full px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-medium text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                >
                  <option value="mag-desc">Highest Magnitude First (M9.5 → M8.0)</option>
                  <option value="date-desc">Date (Newest to Oldest)</option>
                  <option value="date-asc">Date (Oldest to Newest)</option>
                  <option value="depth-asc">Shallowest Focal Depth First</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {/* 1. TOP INTERACTIVE MAP SECTION */}
        <div id="biggest-map-anchor" className="mb-10 scroll-mt-24">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white flex items-center gap-2">
              <Activity className="w-5 h-5 text-rose-500 animate-pulse" />
              <span>Interactive Global Epicenter &amp; Fault Zone Map</span>
            </h2>
            <span className="text-xs font-mono font-bold text-slate-500 dark:text-slate-400">
              {filteredList.length} Historical Mega Events
            </span>
          </div>

          {/* Map Component with Animated Shockwaves, Instant Focus & Inspector */}
          <BiggestEarthquakesMap
            earthquakes={filteredList}
            selectedEarthquake={selectedEarthquake}
            onSelectEarthquake={(eq) => setSelectedEarthquake(eq)}
            onOpenDetail={(eq) => handleOpenDetailedReport(eq)}
            darkMode={darkMode}
          />
        </div>

        {/* Red dividing banner accent line */}
        <div className="w-full h-1 bg-gradient-to-r from-purple-600 via-rose-600 to-amber-500 rounded-full mb-8" />

        {/* 2. LIST OF BIGGEST EARTHQUAKES IN HISTORY (Below the Map) */}
        <div className="mb-12">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
            <div>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
                <BarChart3 className="w-6 h-6 text-amber-500" />
                <span>Historical Mega-Earthquake Directory</span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Click any event below to automatically pan, zoom, and inspect its geological telemetry on the map above.
              </p>
            </div>

            <div className="text-xs font-bold text-slate-600 dark:text-slate-300 font-mono bg-white dark:bg-slate-900 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-2xs">
              Showing {paginatedList.length} of {filteredList.length} Events
            </div>
          </div>

          {/* 3-Column Card Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {paginatedList.map((item) => {
              const isSelected = selectedEarthquake?.id === item.id;
              const rank = rankMap.get(item.id) || 1;
              const isSuperGiant = item.mag >= 9.0;

              return (
                <div
                  key={item.id}
                  id={`quake-card-${item.id}`}
                  onClick={() => handleCardClick(item)}
                  className={`group relative p-4.5 rounded-2xl transition-all duration-300 cursor-pointer bg-white dark:bg-slate-900 border-2 ${
                    isSelected
                      ? 'border-blue-500 ring-4 ring-blue-500/30 shadow-2xl scale-[1.02] bg-blue-50/30 dark:bg-blue-950/30'
                      : isSuperGiant
                      ? 'border-purple-500/80 hover:border-purple-600 hover:shadow-lg hover:-translate-y-0.5 shadow-purple-500/10'
                      : 'border-slate-200 dark:border-slate-800 hover:border-blue-500/70 hover:shadow-lg hover:-translate-y-0.5'
                  }`}
                >
                  {/* Top Row: Rank Tag, M badge, depth, relative time, Flag */}
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {/* Rank Tag */}
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-md font-mono font-black text-xs shadow-2xs ${
                          isSuperGiant
                            ? 'bg-purple-600 text-white'
                            : rank <= 10
                            ? 'bg-rose-600 text-white'
                            : 'bg-slate-800 text-white'
                        }`}
                      >
                        #{rank}
                      </span>

                      {/* Magnitude Badge */}
                      <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-red-600 text-white font-black text-xs sm:text-sm tracking-tight shadow-2xs font-mono">
                        M {item.mag.toFixed(1)} {item.magType.toUpperCase()}
                      </span>

                      {/* Depth */}
                      <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold text-[11px]">
                        {item.depthKm} km depth
                      </span>
                    </div>

                    {/* Country Flag */}
                    <div className="shrink-0">
                      <CountryFlag
                        countryCode={item.countryCode}
                        country={item.country}
                        flagEmoji={item.flagEmoji}
                        size="sm"
                        rounded="sm"
                      />
                    </div>
                  </div>

                  {/* Title */}
                  <h3 className="font-black text-sm sm:text-base text-slate-900 dark:text-white leading-tight mb-2 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                    {item.locationName}
                  </h3>

                  {/* Date & Time */}
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-400 font-medium mb-2">
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>{item.formattedTime}</span>
                    </div>
                    <span className="font-mono text-[11px] text-slate-500">
                      {item.relativeYearsAgo}
                    </span>
                  </div>

                  {/* Significance / Casualties note */}
                  <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed bg-slate-50 dark:bg-slate-800/60 p-2 rounded-xl mb-3 border border-slate-100 dark:border-slate-800">
                    {item.significance || 'Catastrophic subduction rupture along tectonic plate boundary.'}
                  </p>

                  {/* Bottom Bar: Country & Actions */}
                  <div className="flex items-center justify-between pt-2.5 border-t border-slate-100 dark:border-slate-800 text-xs font-bold">
                    <span className="text-slate-700 dark:text-slate-300 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                      <span className="truncate max-w-[120px]">{item.country}</span>
                    </span>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleCardClick(item);
                        }}
                        className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                          isSelected
                            ? 'bg-blue-600 text-white shadow-xs'
                            : 'bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/60 border border-blue-200 dark:border-blue-800/50'
                        }`}
                      >
                        {isSelected ? (
                          <>
                            <Eye className="w-3.5 h-3.5" />
                            <span>Viewing On Map</span>
                          </>
                        ) : (
                          <>
                            <Radio className="w-3.5 h-3.5" />
                            <span>View on Map</span>
                            <ChevronRight className="w-3.5 h-3.5" />
                          </>
                        )}
                      </button>

                      {onSelectEarthquake && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleOpenDetailedReport(item);
                          }}
                          className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
                          title="Open Full Seismological Dossier"
                        >
                          <FileText className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-8">
              <button
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 disabled:opacity-40 cursor-pointer shadow-2xs"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="text-xs font-bold font-mono px-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl">
                Page {currentPage} of {totalPages}
              </span>
              <button
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 disabled:opacity-40 cursor-pointer shadow-2xs"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
