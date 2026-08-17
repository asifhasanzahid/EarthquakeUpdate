import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import L from 'leaflet';
import {
  Activity,
  AlertTriangle,
  Flame,
  Globe2,
  MapPin,
  Clock,
  Shield,
  Layers,
  RotateCcw,
  Zap,
  TrendingUp,
  Radio,
  ExternalLink,
  ChevronRight,
  Maximize2,
  Minimize2,
  Sparkles,
  Search,
  Filter,
  BarChart2,
  Compass,
  FileText,
  PhoneCall,
  CheckCircle2,
} from 'lucide-react';
import { Earthquake, EarthquakeStats } from '../types/earthquake';
import { CountryFlag } from './CountryFlag';
import { generateSeismicReportPDF } from '../utils/pdfReportGenerator';

interface DashboardPageProps {
  earthquakes: Earthquake[];
  stats: EarthquakeStats;
  onSelectEarthquake: (eq: Earthquake) => void;
  onNavigateHome: () => void;
  onOpenRecent: () => void;
  onOpenBiggest: () => void;
  onOpenAlerts: () => void;
  onOpenNearMe: () => void;
  onRefreshData: () => void;
  isLoading?: boolean;
  darkMode: boolean;
}

interface RegionalPreset {
  id: string;
  name: string;
  emoji: string;
  center: [number, number];
  zoom: number;
  description: string;
  bounds?: [[number, number], [number, number]];
}

const REGIONAL_PRESETS: RegionalPreset[] = [
  {
    id: 'global',
    name: 'Global Overview',
    emoji: '🌐',
    center: [15, 0],
    zoom: 2,
    description: 'Worldwide tectonic boundaries and real-time seismic events',
  },
  {
    id: 'ring-of-fire',
    name: 'Pacific Ring of Fire',
    emoji: '🌋',
    center: [5, 145],
    zoom: 3,
    description: 'Circum-Pacific subduction zones and 75% of Earth’s active seismicity',
  },
  {
    id: 'mediterranean',
    name: 'Mediterranean & Europe',
    emoji: '🏛️',
    center: [38, 22],
    zoom: 4,
    description: 'African-Eurasian plate convergence, Hellenic arc & Anatolian fault',
  },
  {
    id: 'north-america',
    name: 'North America & San Andreas',
    emoji: '🌉',
    center: [37, -119],
    zoom: 4,
    description: 'San Andreas transform fault, Cascadia subduction & Aleutian arc',
  },
  {
    id: 'south-america',
    name: 'South America & Andes',
    emoji: '🏔️',
    center: [-22, -68],
    zoom: 4,
    description: 'Nazca plate subducting under South American continental plate',
  },
  {
    id: 'japan-east-asia',
    name: 'Japan & East Asia',
    emoji: '🗾',
    center: [35, 139],
    zoom: 4,
    description: 'Triple-junction plate boundary, Japan Trench & Ryukyu arc',
  },
  {
    id: 'southeast-asia',
    name: 'Sunda Arc & Indonesia',
    emoji: '🏝️',
    center: [-2, 118],
    zoom: 4,
    description: 'Indo-Australian subduction under Sunda plate with frequent M6+ quakes',
  },
  {
    id: 'oceania',
    name: 'Oceania & New Zealand',
    emoji: '🥝',
    center: [-38, 175],
    zoom: 4,
    description: 'Alpine Fault, Kermadec Trench & Tonga-Kermadec subduction',
  },
];

// Major Tectonic Plates reference GeoJSON lines
const TECTONIC_PLATES_COORDS = [
  // Ring of fire west
  [[-45, 168], [-35, 178], [-20, -175], [-15, 167], [-5, 145], [0, 128], [15, 120], [30, 131], [45, 150], [55, 165], [60, -165], [55, -145], [45, -125], [35, -120], [20, -105], [0, -80], [-20, -70], [-40, -73], [-55, -70]],
  // Mid Atlantic Ridge
  [[80, 0], [65, -18], [40, -30], [20, -45], [0, -20], [-20, -12], [-40, -15], [-55, 0]],
  // Mediterranean-Alpine
  [[35, -6], [38, 15], [38, 28], [39, 41], [33, 48], [28, 56], [30, 70], [35, 80], [25, 95], [10, 105], [-5, 120]]
];

export const DashboardPage: React.FC<DashboardPageProps> = ({
  earthquakes,
  stats,
  onSelectEarthquake,
  onNavigateHome,
  onOpenRecent,
  onOpenBiggest,
  onOpenAlerts,
  onOpenNearMe,
  onRefreshData,
  isLoading = false,
  darkMode,
}) => {
  const [selectedRegionId, setSelectedRegionId] = useState<string>('global');
  const [minMagFilter, setMinMagFilter] = useState<number>(0);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [showPlates, setShowPlates] = useState<boolean>(true);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [isExportingPdf, setIsExportingPdf] = useState<boolean>(false);
  const [pdfSuccess, setPdfSuccess] = useState<boolean>(false);

  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const platesLayerRef = useRef<L.LayerGroup | null>(null);

  // Filter earthquakes based on search query & min magnitude
  const filteredQuakes = useMemo(() => {
    return earthquakes.filter((eq) => {
      if (eq.mag < minMagFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesPlace = eq.place.toLowerCase().includes(q);
        const matchesCountry = eq.country.toLowerCase().includes(q);
        const matchesPlate = eq.tectonicPlate?.toLowerCase().includes(q);
        return matchesPlace || matchesCountry || matchesPlate;
      }
      return true;
    });
  }, [earthquakes, minMagFilter, searchQuery]);

  // Find latest high-priority alert or highest magnitude event
  const latestCriticalAlert = useMemo(() => {
    if (earthquakes.length === 0) return null;
    // Prefer red or orange alert, or highest magnitude
    const alertEq = earthquakes.find((e) => e.alert === 'red' || e.alert === 'orange' || e.tsunami === 1 || e.mag >= 6.0);
    if (alertEq) return alertEq;
    // fallback to highest mag
    return [...earthquakes].sort((a, b) => b.mag - a.mag)[0];
  }, [earthquakes]);

  // Calculate high-level energy and metrics
  const dashboardMetrics = useMemo(() => {
    const totalCount = earthquakes.length;
    const majorCount = earthquakes.filter((e) => e.mag >= 6.0).length;
    const moderateCount = earthquakes.filter((e) => e.mag >= 4.5 && e.mag < 6.0).length;
    const minorCount = earthquakes.filter((e) => e.mag < 4.5).length;
    const redAlertsCount = earthquakes.filter((e) => e.alert === 'red' || e.alert === 'orange').length;
    const tsunamiCount = earthquakes.filter((e) => e.tsunami === 1).length;
    const totalFeltReports = earthquakes.reduce((acc, eq) => acc + (eq.felt || 0), 0);

    // Calculate approximate seismic energy in Joules: log10(E) = 4.8 + 1.5 * M
    const totalJoules = earthquakes.reduce((acc, eq) => {
      const joules = Math.pow(10, 4.8 + 1.5 * eq.mag);
      return acc + joules;
    }, 0);
    // Convert to TNT equivalent (1 ton TNT = 4.184 x 10^9 Joules)
    const tntTons = Math.round(totalJoules / (4.184 * 1e9));

    // Deepest & Shallowest
    const shallowCount = earthquakes.filter((e) => e.coordinates[2] < 70).length;
    const deepCount = earthquakes.filter((e) => e.coordinates[2] >= 70).length;

    // Strongest quake
    const strongest: Earthquake | null = earthquakes.reduce((max: Earthquake | null, eq: Earthquake) => {
      if (!max || eq.mag > max.mag) return eq;
      return max;
    }, null as Earthquake | null);

    return {
      totalCount,
      majorCount,
      moderateCount,
      minorCount,
      redAlertsCount,
      tsunamiCount,
      totalFeltReports,
      tntTons,
      shallowCount,
      deepCount,
      strongest,
    };
  }, [earthquakes]);

  // Regional Breakdown summary cards
  const regionalActivity = useMemo(() => {
    const zones = [
      { name: 'Pacific Ring of Fire', key: 'pacific', regex: /(indonesia|japan|philippines|papua|vanuatu|chile|fiji|tonga|new zealand|alaska|california|mexico|guatemala|russia|kuril|kamchatka)/i },
      { name: 'Mediterranean & Europe', key: 'med', regex: /(greece|turkey|türkiye|italy|crete|albania|croatia|iceland|cyprus)/i },
      { name: 'Americas Fault Systems', key: 'americas', regex: /(california|alaska|hawaii|texas|nevada|puerto rico|mexico|chile|peru|argentina|ecuador|colombia)/i },
      { name: 'South & Central Asia', key: 'asia', regex: /(china|sichuan|iran|afghanistan|pakistan|india|taiwan|tibet)/i },
    ];

    return zones.map((z) => {
      const matching = earthquakes.filter((e) => z.regex.test(e.place) || z.regex.test(e.country));
      const maxMag = matching.reduce((max, e) => (e.mag > max ? e.mag : max), 0);
      return {
        name: z.name,
        count: matching.length,
        maxMag: maxMag > 0 ? maxMag.toFixed(1) : 'N/A',
        sample: matching.slice(0, 2),
      };
    });
  }, [earthquakes]);

  // Initialize Leaflet Map
  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!mapInstanceRef.current) {
      const map = L.map(mapContainerRef.current, {
        center: [15, 0],
        zoom: 2,
        minZoom: 2,
        maxZoom: 14,
        zoomControl: false,
        attributionControl: false,
        worldCopyJump: true,
      });

      L.control.zoom({ position: 'bottomright' }).addTo(map);

      // Tile Layer based on darkMode
      const tileUrl = darkMode
        ? 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
        : 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png';

      L.tileLayer(tileUrl, {
        subdomains: 'abcd',
        maxZoom: 19,
      }).addTo(map);

      const markersGroup = L.layerGroup().addTo(map);
      const platesGroup = L.layerGroup().addTo(map);

      mapInstanceRef.current = map;
      markersLayerRef.current = markersGroup;
      platesLayerRef.current = platesGroup;
    }

    // ResizeObserver for responsive dimension changes, split view toggles, device orientation
    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && mapContainerRef.current) {
      let timeoutId: any = null;
      resizeObserver = new ResizeObserver(() => {
        if (timeoutId) clearTimeout(timeoutId);
        timeoutId = setTimeout(() => {
          if (mapInstanceRef.current) {
            mapInstanceRef.current.invalidateSize();
          }
        }, 100);
      });
      resizeObserver.observe(mapContainerRef.current);
    }

    return () => {
      if (resizeObserver) {
        resizeObserver.disconnect();
      }
    };
  }, [darkMode]);

  // Update Tectonic Plates Layer
  useEffect(() => {
    if (!platesLayerRef.current) return;
    platesLayerRef.current.clearLayers();

    if (showPlates) {
      TECTONIC_PLATES_COORDS.forEach((polyCoords) => {
        L.polyline(polyCoords as [number, number][], {
          color: darkMode ? '#f97316' : '#ea580c',
          weight: 2,
          opacity: 0.7,
          dashArray: '5, 8',
        }).addTo(platesLayerRef.current!);
      });
    }
  }, [showPlates, darkMode]);

  // Update Markers on Map
  useEffect(() => {
    if (!mapInstanceRef.current || !markersLayerRef.current) return;

    markersLayerRef.current.clearLayers();

    filteredQuakes.forEach((eq) => {
      const [lon, lat, depth] = eq.coordinates;

      const mag = eq.mag;
      const radius = Math.max(6, Math.min(24, mag * 2.8));
      
      let fillColor = '#10b981'; // Green < 4.0
      let pulseClass = 'quake-pulse-green';
      if (mag >= 8.0) {
        fillColor = '#a855f7';
        pulseClass = 'quake-pulse-purple';
      } else if (mag >= 7.0) {
        fillColor = '#ef4444';
        pulseClass = 'quake-pulse-red';
      } else if (mag >= 6.0) {
        fillColor = '#f97316';
        pulseClass = 'quake-pulse-orange';
      } else if (mag >= 5.0) {
        fillColor = '#f59e0b';
        pulseClass = 'quake-pulse-amber';
      } else if (mag >= 4.0) {
        fillColor = '#06b6d4';
        pulseClass = 'quake-pulse-cyan';
      }

      // Outer wave pulse circle
      L.circleMarker([lat, lon], {
        radius: radius * 1.6,
        fillColor: fillColor,
        fillOpacity: 0.25,
        color: fillColor,
        weight: 1.5,
        className: pulseClass,
      }).addTo(markersLayerRef.current!);

      // Solid inner epicenter circle
      const marker = L.circleMarker([lat, lon], {
        radius: radius,
        fillColor: fillColor,
        fillOpacity: 0.9,
        color: '#ffffff',
        weight: 2,
        className: 'pulse-quake-marker',
      }).addTo(markersLayerRef.current!);

      const timeAgo = formatTimeAgo(eq.time);

      const popupContent = `
        <div class="p-1 space-y-1.5 font-sans min-w-[210px]">
          <div class="flex items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-700 pb-1.5">
            <span class="px-2 py-0.5 rounded-full text-xs font-black text-white" style="background-color: ${fillColor}">
              M ${mag.toFixed(1)}
            </span>
            <span class="text-[11px] font-mono text-slate-500">${timeAgo}</span>
          </div>
          <div class="text-xs font-bold text-slate-900 dark:text-white leading-tight">
            ${eq.place}
          </div>
          <div class="text-[11px] text-slate-500 dark:text-slate-400 space-y-0.5">
            <div>Depth: <strong class="text-slate-700 dark:text-slate-200 font-mono">${Math.round(depth)} km</strong></div>
            <div>Coords: <span class="font-mono">${lat.toFixed(2)}°N, ${lon.toFixed(2)}°E</span></div>
            ${eq.tsunami ? '<div class="text-amber-500 font-bold">⚠️ Tsunami Bulletin Active</div>' : ''}
          </div>
          <button
            id="popup-inspect-btn-${eq.id}"
            class="w-full mt-2 px-2.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold text-center transition cursor-pointer"
          >
            Inspect Event Details →
          </button>
        </div>
      `;

      marker.bindPopup(popupContent, {
        className: 'custom-leaflet-popup',
        closeButton: true,
      });

      marker.on('popupopen', () => {
        const btn = document.getElementById(`popup-inspect-btn-${eq.id}`);
        if (btn) {
          btn.onclick = () => onSelectEarthquake(eq);
        }
      });
    });
  }, [filteredQuakes, onSelectEarthquake]);

  // Handle Preset Regional Jump
  const handleSelectRegion = (preset: RegionalPreset) => {
    setSelectedRegionId(preset.id);
    if (mapInstanceRef.current) {
      mapInstanceRef.current.flyTo(preset.center, preset.zoom, {
        duration: 1.2,
        easeLinearity: 0.25,
      });
    }
  };

  const handleResetMap = () => {
    const globalPreset = REGIONAL_PRESETS[0];
    handleSelectRegion(globalPreset);
  };

  const toggleFullscreen = () => {
    const el = document.getElementById('dashboard-map-wrapper');
    if (!el) return;
    if (!isFullscreen) {
      if (el.requestFullscreen) {
        el.requestFullscreen();
      }
      setIsFullscreen(true);
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      }
      setIsFullscreen(false);
    }
  };

  // Download PDF Summary
  const handleDownloadDashboardPdf = async () => {
    if (dashboardMetrics.strongest) {
      setIsExportingPdf(true);
      try {
        await generateSeismicReportPDF(dashboardMetrics.strongest, earthquakes);
        setPdfSuccess(true);
        setTimeout(() => setPdfSuccess(false), 3000);
      } catch (err) {
        console.error('Failed to generate summary PDF', err);
      } finally {
        setIsExportingPdf(false);
      }
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-[#0b1120] dark:text-slate-100 font-sans pb-20 transition-colors duration-300 bg-seismic-grid">
      {/* Top Breadcrumb & Control Bar */}
      <div className="border-b border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-[#0b1120]/90 backdrop-blur-md sticky top-14 z-30 shadow-2xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <button
              onClick={onNavigateHome}
              className="hover:text-blue-600 dark:hover:text-blue-400 font-medium transition-colors cursor-pointer"
            >
              Home
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-slate-900 dark:text-slate-200 font-bold">
              Command Dashboard
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onRefreshData}
              disabled={isLoading}
              className="px-3 py-1.5 rounded-lg bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-2xs"
              title="Refresh live USGS and EMSC seismic feeds"
            >
              <RotateCcw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin text-blue-600' : 'text-slate-500'}`} />
              <span>{isLoading ? 'Syncing...' : 'Sync Feeds'}</span>
            </button>

            <button
              onClick={handleDownloadDashboardPdf}
              disabled={isExportingPdf}
              className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-xs shadow-indigo-600/20"
              title="Download executive PDF briefing report"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>{pdfSuccess ? 'PDF Saved!' : isExportingPdf ? 'Exporting...' : 'Export Briefing'}</span>
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
        {/* Title Header Banner */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-100 dark:bg-blue-500/10 border border-blue-200 dark:border-blue-500/20 text-blue-700 dark:text-blue-400 text-xs font-bold mb-2">
              <Radio className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 animate-pulse" />
              <span>Live Global Seismic Monitoring Dashboard</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
              Global Earthquakes Command Dashboard
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-3xl">
              High-level overview consolidating key seismic statistics, critical hazard alerts, interactive regional radar, and real-time planetary fault line telemetry.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onOpenNearMe}
              className="px-3.5 py-2 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/80 text-rose-700 dark:text-rose-300 text-xs font-bold hover:bg-rose-100 dark:hover:bg-rose-900/40 transition-colors flex items-center gap-1.5 cursor-pointer shadow-2xs"
            >
              <MapPin className="w-4 h-4 text-rose-500" />
              <span>Near Me Radar</span>
            </button>

            <button
              onClick={onOpenAlerts}
              className="px-3.5 py-2 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/80 text-amber-700 dark:text-amber-300 text-xs font-bold hover:bg-amber-100 dark:hover:bg-amber-900/40 transition-colors flex items-center gap-1.5 cursor-pointer shadow-2xs"
            >
              <AlertTriangle className="w-4 h-4 text-amber-500" />
              <span>Alerts Center</span>
            </button>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* 1. KEY SEISMIC KPI STATS ROW                                              */}
        {/* ========================================================================= */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Total Earthquakes Today */}
          <div className="bg-white dark:bg-[#131f37] rounded-2xl p-5 border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                Total Events (24h)
              </span>
              <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                <Activity className="w-4 h-4" />
              </div>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-black font-mono text-slate-900 dark:text-white">
                {dashboardMetrics.totalCount}
              </span>
              <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-0.5">
                <TrendingUp className="w-3.5 h-3.5" />
                Live Feed
              </span>
            </div>
            <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-800/80 font-medium">
              <span>Major (M6+): <strong className="text-red-600 dark:text-red-400 font-bold">{dashboardMetrics.majorCount}</strong></span>
              <span>Moderate: <strong className="text-amber-600 dark:text-amber-400 font-bold">{dashboardMetrics.moderateCount}</strong></span>
              <span>Minor: <strong className="text-slate-700 dark:text-slate-300 font-bold">{dashboardMetrics.minorCount}</strong></span>
            </div>
          </div>

          {/* Strongest Quake in 24h */}
          <div
            onClick={() => dashboardMetrics.strongest && onSelectEarthquake(dashboardMetrics.strongest)}
            className="bg-white dark:bg-[#131f37] rounded-2xl p-5 border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-3 hover:border-amber-400 dark:hover:border-amber-500 transition-all cursor-pointer group"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                Max Magnitude (24h)
              </span>
              <div className="w-8 h-8 rounded-lg bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center group-hover:scale-110 transition-transform">
                <Flame className="w-4 h-4" />
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-3xl font-black font-mono text-amber-600 dark:text-amber-400">
                M {dashboardMetrics.strongest ? dashboardMetrics.strongest.mag.toFixed(1) : 'N/A'}
              </span>
              {dashboardMetrics.strongest && (
                <CountryFlag countryCode={dashboardMetrics.strongest.countryCode} size="md" rounded="rounded-md" />
              )}
            </div>
            <div className="text-[11px] text-slate-600 dark:text-slate-400 truncate pt-2 border-t border-slate-100 dark:border-slate-800/80 font-medium">
              {dashboardMetrics.strongest ? dashboardMetrics.strongest.place : 'No significant events'}
            </div>
          </div>

          {/* Active Geological Hazards & Alerts */}
          <div className="bg-white dark:bg-[#131f37] rounded-2xl p-5 border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                Active Hazard Alerts
              </span>
              <div className="w-8 h-8 rounded-lg bg-red-50 dark:bg-red-950/60 text-red-600 dark:text-red-400 flex items-center justify-center">
                <Shield className="w-4 h-4" />
              </div>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-black font-mono text-slate-900 dark:text-white">
                {dashboardMetrics.redAlertsCount}
              </span>
              <span className="text-xs font-bold text-red-600 dark:text-red-400">
                {dashboardMetrics.redAlertsCount > 0 ? 'High Level Alerts' : 'No Critical Level'}
              </span>
            </div>
            <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-800/80 font-medium">
              <span>Tsunami Bulletins: <strong className="text-slate-900 dark:text-white font-bold">{dashboardMetrics.tsunamiCount}</strong></span>
              <span>Felt Reports: <strong className="text-slate-900 dark:text-white font-bold">{dashboardMetrics.totalFeltReports}</strong></span>
            </div>
          </div>

          {/* Energy Equivalent Released */}
          <div className="bg-white dark:bg-[#131f37] rounded-2xl p-5 border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                Total Seismic Energy
              </span>
              <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                <Zap className="w-4 h-4" />
              </div>
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl sm:text-3xl font-black font-mono text-slate-900 dark:text-white">
                ~{dashboardMetrics.tntTons.toLocaleString()}
              </span>
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
                Tons TNT
              </span>
            </div>
            <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-800/80 font-medium">
              <span>Shallow (&lt;70km): <strong className="text-slate-900 dark:text-white font-bold">{dashboardMetrics.shallowCount}</strong></span>
              <span>Deep (&gt;70km): <strong className="text-slate-900 dark:text-white font-bold">{dashboardMetrics.deepCount}</strong></span>
            </div>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* 2. LATEST ALERT SPOTLIGHT CARD                                            */}
        {/* ========================================================================= */}
        {latestCriticalAlert && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-gradient-to-r from-red-600 via-rose-600 to-amber-600 rounded-2xl p-4 sm:p-5 text-white shadow-lg border border-red-400/40 flex flex-col md:flex-row md:items-center justify-between gap-4"
          >
            <div className="flex items-start sm:items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-black/30 backdrop-blur-md flex flex-col items-center justify-center shrink-0 border border-white/20">
                <span className="text-xl font-black font-mono leading-none">
                  {latestCriticalAlert.mag.toFixed(1)}
                </span>
                <span className="text-[10px] font-bold uppercase tracking-wider text-red-200">
                  MAG
                </span>
              </div>

              <div className="space-y-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-white text-red-700 shadow-xs">
                    Latest Priority Alert
                  </span>
                  <CountryFlag countryCode={latestCriticalAlert.countryCode} size="sm" rounded="rounded-xs" />
                  <span className="text-xs font-semibold text-red-100">
                    {formatTimeAgo(latestCriticalAlert.time)}
                  </span>
                </div>
                <h3 className="text-base sm:text-lg font-bold text-white leading-tight truncate">
                  {latestCriticalAlert.place}
                </h3>
                <div className="flex flex-wrap items-center gap-3 text-xs text-red-100/90 font-medium">
                  <span>Depth: {Math.round(latestCriticalAlert.coordinates[2])} km</span>
                  <span>•</span>
                  <span>Plate: {latestCriticalAlert.tectonicPlate || 'Subduction Margin'}</span>
                  {latestCriticalAlert.felt ? (
                    <>
                      <span>•</span>
                      <span>{latestCriticalAlert.felt} Felt Reports</span>
                    </>
                  ) : null}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => onSelectEarthquake(latestCriticalAlert)}
                className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-slate-950 hover:bg-slate-900 text-white text-xs font-bold transition-all shadow-md hover:scale-[1.02] active:scale-98 border border-white/20 flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Inspect Event Details</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}

        {/* ========================================================================= */}
        {/* 3. INTERACTIVE REGIONAL MAP RADAR & REGION SELECTOR                       */}
        {/* ========================================================================= */}
        <div
          id="dashboard-map-wrapper"
          className="bg-white dark:bg-[#131f37] rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-xs overflow-hidden space-y-3 p-4 sm:p-5"
        >
          {/* Header & Regional Filter Pills */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <Compass className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                  Regional Seismic Radar & Tectonic Overview
                </h2>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Select a geographic region to inspect fault line clusters and active hypocenters in real-time.
              </p>
            </div>

            {/* Map Controls */}
            <div className="flex items-center gap-2 flex-wrap">
              <button
                onClick={() => setShowPlates(!showPlates)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5 cursor-pointer border ${
                  showPlates
                    ? 'bg-orange-50 dark:bg-orange-950/40 text-orange-700 dark:text-orange-300 border-orange-200 dark:border-orange-800/80'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700'
                }`}
                title="Toggle Tectonic Fault Boundaries"
              >
                <Layers className="w-3.5 h-3.5" />
                <span>Fault Lines {showPlates ? 'ON' : 'OFF'}</span>
              </button>

              <button
                onClick={handleResetMap}
                className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 text-xs font-bold transition-colors flex items-center gap-1 cursor-pointer"
                title="Reset map to global view"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Reset View</span>
              </button>

              <button
                onClick={toggleFullscreen}
                className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 cursor-pointer"
                title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
              >
                {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Regional Preset Selector Buttons */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-2 scrollbar-none pt-1">
            {REGIONAL_PRESETS.map((preset) => {
              const isSelected = selectedRegionId === preset.id;
              return (
                <button
                  key={preset.id}
                  onClick={() => handleSelectRegion(preset)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1.5 cursor-pointer shrink-0 border ${
                    isSelected
                      ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  <span>{preset.emoji}</span>
                  <span>{preset.name}</span>
                </button>
              );
            })}
          </div>

          {/* Embedded Leaflet Map Stage */}
          <div className="relative w-full rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-950">
            {/* Map Telemetry Floating Badge */}
            <div className="absolute top-3 left-3 z-[400] hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-slate-200 shadow-lg">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>{filteredQuakes.length} Events Visible</span>
              <span className="text-slate-400">•</span>
              <span className="text-slate-500 font-normal">
                {REGIONAL_PRESETS.find((p) => p.id === selectedRegionId)?.name}
              </span>
            </div>

            <div
              ref={mapContainerRef}
              className="w-full h-[380px] sm:h-[440px] md:h-[480px] bg-slate-950"
            />
          </div>
        </div>

        {/* ========================================================================= */}
        {/* 4. TWO-COLUMN LAYOUT: REGIONAL HOTSPOTS & LIVE MONITORING FEED            */}
        {/* ========================================================================= */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Regional Activity Hotspots (5 cols) */}
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-white dark:bg-[#131f37] rounded-2xl p-5 border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Globe2 className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                    Major Tectonic Hotspots
                  </h3>
                </div>
                <span className="text-xs font-bold text-slate-500 font-mono">24h Active</span>
              </div>

              <div className="space-y-3">
                {regionalActivity.map((region, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-900 dark:text-white">
                        {region.name}
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 dark:bg-blue-950/80 text-blue-700 dark:text-blue-300 font-mono">
                          {region.count} events
                        </span>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-300 font-mono">
                          Max M{region.maxMag}
                        </span>
                      </div>
                    </div>
                    {region.sample.length > 0 && (
                      <div className="space-y-1 text-[11px] text-slate-600 dark:text-slate-400 pt-1 border-t border-slate-200/60 dark:border-slate-800">
                        {region.sample.map((s) => (
                          <div
                            key={s.id}
                            onClick={() => onSelectEarthquake(s)}
                            className="flex items-center justify-between hover:text-blue-600 dark:hover:text-blue-400 cursor-pointer"
                          >
                            <span className="truncate max-w-[220px]">M{s.mag.toFixed(1)} - {s.place}</span>
                            <span className="font-mono text-[10px] shrink-0">{formatTimeAgo(s.time)}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Depth & Magnitude Distribution Mini Matrix */}
            <div className="bg-white dark:bg-[#131f37] rounded-2xl p-5 border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-3">
              <div className="flex items-center gap-2">
                <BarChart2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                  Hypocenter Depth Profile
                </h3>
              </div>
              <div className="space-y-2 text-xs">
                <div>
                  <div className="flex justify-between font-medium mb-1 text-slate-700 dark:text-slate-300">
                    <span>Shallow Focus (&lt; 70 km)</span>
                    <span className="font-mono font-bold text-slate-900 dark:text-white">
                      {dashboardMetrics.shallowCount} ({Math.round((dashboardMetrics.shallowCount / (dashboardMetrics.totalCount || 1)) * 100)}%)
                    </span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-amber-500 rounded-full"
                      style={{ width: `${(dashboardMetrics.shallowCount / (dashboardMetrics.totalCount || 1)) * 100}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between font-medium mb-1 text-slate-700 dark:text-slate-300">
                    <span>Intermediate &amp; Deep (&ge; 70 km)</span>
                    <span className="font-mono font-bold text-slate-900 dark:text-white">
                      {dashboardMetrics.deepCount} ({Math.round((dashboardMetrics.deepCount / (dashboardMetrics.totalCount || 1)) * 100)}%)
                    </span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-blue-500 rounded-full"
                      style={{ width: `${(dashboardMetrics.deepCount / (dashboardMetrics.totalCount || 1)) * 100}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Live Fast-Monitoring Telemetry Stream (7 cols) */}
          <div className="lg:col-span-7 space-y-4">
            <div className="bg-white dark:bg-[#131f37] rounded-2xl p-5 border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Activity className="w-4 h-4 text-red-600 dark:text-red-400" />
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                    Live Telemetry Stream ({filteredQuakes.length})
                  </h3>
                </div>

                {/* Magnitude Filter Buttons */}
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-xs text-slate-500 font-medium mr-1">Filter:</span>
                  {[0, 4.5, 5.5, 6.5].map((magThreshold) => (
                    <button
                      key={magThreshold}
                      onClick={() => setMinMagFilter(magThreshold)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                        minMagFilter === magThreshold
                          ? 'bg-blue-600 text-white shadow-2xs'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                      }`}
                    >
                      {magThreshold === 0 ? 'All' : `M${magThreshold}+`}
                    </button>
                  ))}
                </div>
              </div>

              {/* Fast Search input */}
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter by country, city, fault zone..."
                  className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* List Feed */}
              <div className="space-y-2 max-h-[580px] overflow-y-auto pr-1">
                {filteredQuakes.length === 0 ? (
                  <div className="p-8 text-center text-slate-500 dark:text-slate-400 text-xs space-y-2">
                    <Shield className="w-6 h-6 mx-auto text-emerald-500" />
                    <p>No earthquakes matching the selected filter criteria.</p>
                  </div>
                ) : (
                  filteredQuakes.slice(0, 15).map((eq) => {
                    const isMajor = eq.mag >= 6.0;
                    return (
                      <div
                        key={eq.id}
                        onClick={() => onSelectEarthquake(eq)}
                        className={`p-3.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-3 group ${
                          isMajor
                            ? 'bg-red-50/70 dark:bg-red-950/20 border-red-300 dark:border-red-500/40 hover:border-red-500'
                            : 'bg-slate-50 dark:bg-slate-900/60 border-slate-200/80 dark:border-slate-800 hover:bg-slate-100/80 dark:hover:bg-slate-800/60'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          {/* Magnitude Square Badge */}
                          <div
                            className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-mono font-bold text-xs shrink-0 shadow-2xs"
                            style={{
                              backgroundColor:
                                eq.mag >= 7.0
                                  ? '#ef4444'
                                  : eq.mag >= 6.0
                                  ? '#f97316'
                                  : eq.mag >= 5.0
                                  ? '#f59e0b'
                                  : eq.mag >= 4.0
                                  ? '#06b6d4'
                                  : '#10b981',
                            }}
                          >
                            M{eq.mag.toFixed(1)}
                          </div>

                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <CountryFlag countryCode={eq.countryCode} size="sm" rounded="rounded-xs" />
                              <h4 className="text-xs font-bold text-slate-900 dark:text-white truncate group-hover:text-blue-600 dark:group-hover:text-blue-400">
                                {eq.place}
                              </h4>
                            </div>
                            <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                              <Clock className="w-3 h-3 text-slate-400" />
                              <span>{formatTimeAgo(eq.time)}</span>
                              <span>•</span>
                              <span>Depth {Math.round(eq.coordinates[2])} km</span>
                            </div>
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <span className="text-xs font-bold text-blue-600 dark:text-blue-400 group-hover:translate-x-0.5 transition-transform inline-flex items-center gap-0.5">
                            Inspect <ChevronRight className="w-3.5 h-3.5" />
                          </span>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {filteredQuakes.length > 15 && (
                <div className="pt-2 text-center">
                  <button
                    onClick={onOpenRecent}
                    className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                  >
                    View All {filteredQuakes.length} Earthquakes in Full Archive →
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Helper: Format Time Elapsed
function formatTimeAgo(timestamp: number): string {
  const diff = Date.now() - timestamp;
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}
