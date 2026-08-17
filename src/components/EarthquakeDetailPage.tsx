import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import L from 'leaflet';
import 'leaflet.heat';
import { Earthquake } from '../types/earthquake';
import {
  formatUtcTime,
  formatRelativeTime,
  getMagnitudeBadgeStyle,
} from '../services/earthquakeService';
import { updateSEOForEarthquake } from '../utils/seo';
import { SafetyQuickGuideModal } from './SafetyQuickGuideModal';
import { SocialShareModal } from './SocialShareModal';
import { CountryFlag } from './CountryFlag';
import { generateSeismicReportPDF } from '../utils/pdfReportGenerator';
import {
  getMMIRadii,
  generateShakeHeatmapPoints,
  SHAKE_HEATMAP_GRADIENT,
  MMI_SCALE,
} from '../utils/shakeIntensity';
import {
  ArrowLeft,
  Share2,
  Copy,
  Check,
  ExternalLink,
  MapPin,
  Clock,
  ShieldAlert,
  Waves,
  Activity,
  Layers,
  Sparkles,
  Info,
  CheckCircle2,
  AlertTriangle,
  Radio,
  Globe2,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  X,
  Maximize2,
  Compass,
  ThumbsUp,
  MessageCircle,
  Mail,
  Send,
  QrCode,
  Smartphone,
  Building,
  HelpCircle,
  TrendingUp,
  PhoneCall,
  Flame,
  AlertOctagon,
  FileText,
  Download,
  Loader2,
  Radar,
} from 'lucide-react';
import { TECTONIC_PLATES_GEOJSON } from '../data/tectonicPlates';

interface EarthquakeDetailPageProps {
  earthquake: Earthquake;
  onBack: () => void;
  onSelectAnother: (eq: Earthquake) => void;
  allEarthquakes: Earthquake[];
  darkMode: boolean;
  onOpenRecent: () => void;
  onOpenBiggest: () => void;
  onOpenMap: () => void;
}

export const EarthquakeDetailPage: React.FC<EarthquakeDetailPageProps> = ({
  earthquake,
  onBack,
  onSelectAnother,
  allEarthquakes,
  darkMode,
  onOpenRecent,
  onOpenBiggest,
  onOpenMap,
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const promptedForEqIdRef = useRef<string | null>(null);

  // Safety Quick-Guide Modal State
  const [showSafetyGuideModal, setShowSafetyGuideModal] = useState<boolean>(false);

  // PDF Report Generation States
  const [isGeneratingPdf, setIsGeneratingPdf] = useState<boolean>(false);
  const [pdfSuccess, setPdfSuccess] = useState<boolean>(false);
  const [pdfError, setPdfError] = useState<string | null>(null);

  // Shake Intensity Heatmap & Isoseismal State
  const [showShakeHeatmap, setShowShakeHeatmap] = useState<boolean>(true);
  const [showMmiIsoseismals, setShowMmiIsoseismals] = useState<boolean>(true);

  // Sharing & Feedback States
  const [isShareModalOpen, setIsShareModalOpen] = useState<boolean>(false);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const [copiedBroadcastText, setCopiedBroadcastText] = useState<boolean>(false);

  const [lon, lat, depth] = earthquake.coordinates;
  const mag = earthquake.mag;

  // Compute Ground Motion Intensity Telemetry
  const groundMotion = React.useMemo(() => {
    return getMMIRadii(mag, depth);
  }, [mag, depth]);

  // Auto-open Safety Quick-Guide on high-magnitude (M7+) earthquakes
  useEffect(() => {
    if (mag >= 7.0 && promptedForEqIdRef.current !== earthquake.id) {
      promptedForEqIdRef.current = earthquake.id;
      // Show modal after small delay for smooth page transition
      const timer = setTimeout(() => {
        setShowSafetyGuideModal(true);
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [earthquake.id, mag]);

  // Update SEO Title, meta tags, and structured JSON-LD data
  useEffect(() => {
    updateSEOForEarthquake(earthquake);
    window.scrollTo({ top: 0, behavior: 'smooth' });

    return () => {
      // Clean up when leaving detail page
      updateSEOForEarthquake(null);
    };
  }, [earthquake]);

  // PDF Report Generation Action
  const handleDownloadSeismicReport = async () => {
    if (isGeneratingPdf) return;
    setIsGeneratingPdf(true);
    setPdfError(null);
    setPdfSuccess(false);

    try {
      await generateSeismicReportPDF({
        earthquake,
        mapElement: mapContainerRef.current,
        additionalTelemetry: {
          dataSource: 'USGS / EMSC Real-Time Feeds',
        },
      });
      setPdfSuccess(true);
      setTimeout(() => setPdfSuccess(false), 4500);
    } catch (err: any) {
      console.error('Failed to generate PDF seismic report:', err);
      setPdfError(err?.message || 'Failed to generate PDF. Please try again.');
      setTimeout(() => setPdfError(null), 5000);
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  // Leaflet Map Initialization for the detailed event location
  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (mapInstanceRef.current) {
      mapInstanceRef.current.remove();
      mapInstanceRef.current = null;
    }

    const map = L.map(mapContainerRef.current, {
      center: [lat, lon],
      zoom: 7,
      minZoom: 3,
      maxZoom: 15,
      zoomControl: false,
      attributionControl: false,
      worldCopyJump: true,
    });

    L.control.zoom({ position: 'topleft' }).addTo(map);

    // High resolution Esri satellite with boundaries overlay
    L.tileLayer(
      'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
      { maxZoom: 18 }
    ).addTo(map);

    L.tileLayer(
      'https://services.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}',
      { maxZoom: 18, opacity: 0.85 }
    ).addTo(map);

    // Shake Intensity Heatmap Layer
    if (showShakeHeatmap && typeof (L as any).heatLayer === 'function') {
      try {
        const heatmapPoints = generateShakeHeatmapPoints([earthquake], {
          sampleRadiusMultiplier: 1.2,
        });
        if (heatmapPoints.length > 0) {
          (L as any)
            .heatLayer(heatmapPoints, {
              radius: 38,
              blur: 24,
              maxZoom: 12,
              max: 1.0,
              minOpacity: 0.3,
              gradient: SHAKE_HEATMAP_GRADIENT,
            })
            .addTo(map);
        }
      } catch (e) {
        console.warn('Heatmap layer render error in detail page:', e);
      }
    }

    // Tectonic plate boundary overlay
    L.geoJSON(TECTONIC_PLATES_GEOJSON, {
      style: {
        color: '#dc2626',
        weight: 2.5,
        opacity: 0.85,
        dashArray: '6, 4',
      },
    }).addTo(map);

    // Shake Intensity Isoseismal concentric rings
    if (showMmiIsoseismals) {
      const { mmi7RadiusKm, mmi5RadiusKm, mmi3RadiusKm } = groundMotion;

      if (mmi3RadiusKm > 0) {
        const circle3 = L.circle([lat, lon], {
          radius: mmi3RadiusKm * 1000,
          color: '#06b6d4',
          weight: 1.5,
          opacity: 0.65,
          fillColor: '#06b6d4',
          fillOpacity: 0.05,
          dashArray: '5, 5',
        }).addTo(map);
        circle3.bindTooltip(
          `<div class="p-1 text-xs"><strong>MMI III (Weak Shaking Limit):</strong> ~${mmi3RadiusKm} km radius<br><span class="text-gray-400">Perceptible boundary</span></div>`,
          { sticky: true }
        );
      }

      if (mmi5RadiusKm > 0) {
        const circle5 = L.circle([lat, lon], {
          radius: mmi5RadiusKm * 1000,
          color: '#f59e0b',
          weight: 2,
          opacity: 0.8,
          fillColor: '#f59e0b',
          fillOpacity: 0.08,
          dashArray: '6, 4',
        }).addTo(map);
        circle5.bindTooltip(
          `<div class="p-1 text-xs"><strong>MMI V (Moderate Shaking):</strong> ~${mmi5RadiusKm} km radius<br><span class="text-amber-500 font-bold">Felt by nearly all</span></div>`,
          { sticky: true }
        );
      }

      if (mmi7RadiusKm > 0) {
        const circle7 = L.circle([lat, lon], {
          radius: mmi7RadiusKm * 1000,
          color: '#ef4444',
          weight: 2.5,
          opacity: 0.95,
          fillColor: '#ef4444',
          fillOpacity: 0.15,
        }).addTo(map);
        circle7.bindTooltip(
          `<div class="p-1 text-xs"><strong>MMI VII+ (Severe Damage Zone):</strong> ~${mmi7RadiusKm} km radius<br><span class="text-red-500 font-black">High structural damage potential</span></div>`,
          { sticky: true }
        );
      }
    }

    // Magnitude-based pulsing concentric marker
    let pulseColor = '#10b981';
    let pulseRing = 'rgba(16, 185, 129, 0.55)';
    if (mag >= 8.0) {
      pulseColor = '#a855f7';
      pulseRing = 'rgba(168, 85, 247, 0.65)';
    } else if (mag >= 7.0) {
      pulseColor = '#ef4444';
      pulseRing = 'rgba(239, 68, 68, 0.65)';
    } else if (mag >= 6.0) {
      pulseColor = '#f97316';
      pulseRing = 'rgba(249, 115, 22, 0.55)';
    } else if (mag >= 5.0) {
      pulseColor = '#f59e0b';
      pulseRing = 'rgba(245, 158, 11, 0.55)';
    } else if (mag >= 4.0) {
      pulseColor = '#06b6d4';
      pulseRing = 'rgba(6, 182, 212, 0.55)';
    } else {
      pulseColor = '#10b981';
      pulseRing = 'rgba(16, 185, 129, 0.55)';
    }

    const customIcon = L.divIcon({
      className: 'custom-epicenter-marker',
      html: `
        <div class="relative flex items-center justify-center" style="width: 42px; height: 42px;">
          <div class="absolute inset-0 rounded-full animate-ping opacity-75" style="background-color: ${pulseRing};"></div>
          <div class="absolute w-8 h-8 rounded-full animate-pulse border-2 border-white/90" style="background-color: ${pulseColor}aa;"></div>
          <div class="relative w-4 h-4 rounded-full border-2 border-white shadow-xl" style="background-color: ${pulseColor};"></div>
        </div>
      `,
      iconSize: [42, 42],
      iconAnchor: [21, 21],
    });

    const marker = L.marker([lat, lon], { icon: customIcon }).addTo(map);
    marker.bindTooltip(
      `<div class="p-1.5 font-sans text-xs">
        <strong class="text-sm">M ${mag.toFixed(1)}</strong> — ${earthquake.locationName}
        <div class="text-xs text-gray-400 font-mono mt-0.5">${lat.toFixed(4)}°, ${lon.toFixed(4)}° • ${depth} km</div>
        <div class="text-[11px] text-amber-400 font-bold mt-1">MMI ${groundMotion.peakMMI} (${groundMotion.mmiInfo.shaking})</div>
      </div>`,
      { permanent: false, direction: 'top', offset: [0, -22] }
    );

    mapInstanceRef.current = map;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, [earthquake.id, lat, lon, mag, depth, showShakeHeatmap, showMmiIsoseismals, groundMotion]);

  const getPermalink = () => {
    if (typeof window === 'undefined') return '';
    const url = new URL(window.location.origin + window.location.pathname);
    url.searchParams.set('eq', earthquake.id);
    url.searchParams.set('mag', earthquake.mag.toFixed(1));
    url.searchParams.set('lat', lat.toFixed(4));
    url.searchParams.set('lon', lon.toFixed(4));
    url.searchParams.set('depth', depth.toString());
    url.searchParams.set('place', earthquake.place);
    url.searchParams.set('time', earthquake.time.toString());
    url.searchParams.set('view', 'detail');
    return url.toString();
  };

  const shareSummary = `🚨 SEISMIC ALERT: M ${mag.toFixed(1)} (${earthquake.magType.toUpperCase()}) earthquake detected in ${earthquake.place} (Depth: ${depth}km) on ${formatUtcTime(earthquake.time)}. Live ShakeMap & safety data:`;
  const shareFullBroadcast = `🚨 *M ${mag.toFixed(1)} Earthquake Alert*\n📍 Location: ${earthquake.place} (${earthquake.country})\n💥 Magnitude: M ${mag.toFixed(1)} ${earthquake.magType.toUpperCase()}\n📏 Depth: ${depth} km\n🌐 Coordinates: ${lat.toFixed(4)}°, ${lon.toFixed(4)}°\n⏰ Time: ${formatUtcTime(earthquake.time)} (${formatRelativeTime(earthquake.time)})\n\nExplore live map, ShakeMap intensity & emergency contacts:\n${getPermalink()}`;

  const handleCopyLink = async () => {
    const link = getPermalink();
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(link);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = link;
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 3000);
    } catch (e) {
      console.error(e);
    }
  };

  const handleCopyBroadcastText = async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(shareFullBroadcast);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = shareFullBroadcast;
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }
      setCopiedBroadcastText(true);
      setTimeout(() => setCopiedBroadcastText(false), 3000);
    } catch (e) {
      console.error(e);
    }
  };

  const handleShareTwitter = () => {
    const text = `🚨 M ${mag.toFixed(1)} Earthquake reported: ${earthquake.place} (Depth: ${depth}km). Full live map & seismic report:`;
    const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(getPermalink())}&hashtags=${encodeURIComponent('Earthquake,SeismicAlert,' + earthquake.country.replace(/[^a-zA-Z0-9]/g, ''))}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleShareWhatsApp = () => {
    const url = `https://api.whatsapp.com/send?text=${encodeURIComponent(shareFullBroadcast)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleShareFacebook = () => {
    const url = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(getPermalink())}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleShareTelegram = () => {
    const url = `https://t.me/share/url?url=${encodeURIComponent(getPermalink())}&text=${encodeURIComponent(shareSummary)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleShareReddit = () => {
    const title = `[M ${mag.toFixed(1)}] Earthquake: ${earthquake.place} (${depth} km depth)`;
    const url = `https://reddit.com/submit?url=${encodeURIComponent(getPermalink())}&title=${encodeURIComponent(title)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleShareLinkedIn = () => {
    const url = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(getPermalink())}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleShareEmail = () => {
    const subject = `🚨 Seismic Alert: M ${mag.toFixed(1)} - ${earthquake.place}`;
    const body = `A magnitude ${mag.toFixed(1)} earthquake occurred near ${earthquake.place} (${earthquake.country}).\n\nEvent Telemetry:\n• Magnitude: M ${mag.toFixed(1)} ${earthquake.magType.toUpperCase()}\n• Epicenter: Lat ${lat.toFixed(4)}°, Lon ${lon.toFixed(4)}°\n• Focal Depth: ${depth} km\n• Origin Time: ${formatUtcTime(earthquake.time)}\n\nView live map, ShakeMap ground motion & emergency contacts:\n${getPermalink()}`;
    window.location.href = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  // Severity analysis
  let magCategoryName = 'Moderate';
  let magDangerText = 'Can cause damage to poorly constructed buildings. Felt widely across the affected region.';
  let dangerBannerBg = 'bg-amber-50 dark:bg-amber-950/40 border-amber-300 dark:border-amber-900/60 text-amber-950 dark:text-amber-200';
  let dangerIconColor = 'text-amber-600 dark:text-amber-400';

  if (mag >= 8.0) {
    magCategoryName = 'Great';
    magDangerText = 'Can cause catastrophic, widespread destruction and severe loss of life across several hundred kilometers.';
    dangerBannerBg = 'bg-red-100 dark:bg-red-950/60 border-red-400 dark:border-red-800 text-red-950 dark:text-red-200';
    dangerIconColor = 'text-red-600 dark:text-red-400';
  } else if (mag >= 7.0) {
    magCategoryName = 'Major';
    magDangerText = 'Can cause severe structural damage over large areas. Significant threat of building collapses and casualties.';
    dangerBannerBg = 'bg-red-50 dark:bg-red-950/50 border-red-300 dark:border-red-900/70 text-red-950 dark:text-red-200';
    dangerIconColor = 'text-red-600 dark:text-red-400';
  } else if (mag >= 6.0) {
    magCategoryName = 'Strong';
    magDangerText = 'Can be destructive in areas up to about 160 kilometers across in populated areas. Masonry cracks and item displacements.';
    dangerBannerBg = 'bg-orange-50 dark:bg-orange-950/40 border-orange-300 dark:border-orange-900/60 text-orange-950 dark:text-orange-200';
    dangerIconColor = 'text-orange-600 dark:text-orange-400';
  } else if (mag >= 4.0 && mag < 5.0) {
    magCategoryName = 'Light';
    magDangerText = 'Noticeable shaking of indoor items with rattling vibrations. Significant damage unlikely for standard structures.';
    dangerBannerBg = 'bg-yellow-50 dark:bg-yellow-950/40 border-yellow-300 dark:border-yellow-900/60 text-yellow-950 dark:text-yellow-200';
    dangerIconColor = 'text-yellow-600 dark:text-yellow-400';
  } else if (mag < 4.0) {
    magCategoryName = 'Minor';
    magDangerText = 'Often felt by residents, but rarely causes structural damage. Shaking similar to a passing heavy truck.';
    dangerBannerBg = 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-900/60 text-emerald-950 dark:text-emerald-200';
    dangerIconColor = 'text-emerald-600 dark:text-emerald-400';
  }

  // Depth analysis
  let depthExplanation = 'This is a shallow earthquake, which often produces stronger shaking at the surface.';
  if (depth >= 300) {
    depthExplanation = 'This is a deep-focus earthquake originating in the Earth\'s mantle; seismic energy is widely dispersed.';
  } else if (depth >= 70) {
    depthExplanation = 'This is an intermediate-depth earthquake originating within the subducting lithospheric slab.';
  }

  const getScaleIndex = (m: number) => {
    if (m >= 8.0) return 6;
    if (m >= 7.0) return 5;
    if (m >= 6.0) return 4;
    if (m >= 5.0) return 3;
    if (m >= 4.0) return 2;
    if (m >= 3.0) return 1;
    return 0;
  };
  const activeScaleIdx = getScaleIndex(mag);

  const magnitudeScaleLevels = [
    { label: '1.0 – 2.9', name: 'Micro', color: 'bg-emerald-400' },
    { label: '3.0 – 3.9', name: 'Minor', color: 'bg-emerald-500' },
    { label: '4.0 – 4.9', name: 'Light', color: 'bg-yellow-500' },
    { label: '5.0 – 5.9', name: 'Moderate', color: 'bg-amber-500' },
    { label: '6.0 – 6.9', name: 'Strong', color: 'bg-orange-500' },
    { label: '7.0 – 7.9', name: 'Major', color: 'bg-red-500' },
    { label: '8.0+', name: 'Great', color: 'bg-rose-700' },
  ];

  return (
    <motion.article
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      itemScope
      itemType="https://schema.org/Event"
      className="min-h-screen bg-slate-50 text-slate-900 dark:bg-[#0b1120] dark:text-slate-100 font-sans pb-20 transition-colors duration-200 bg-seismic-grid"
    >
      {/* Top Breadcrumbs / Back Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 pb-2">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 transition group mb-2 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          <span>Back to Live World Tracker</span>
        </button>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
        {/* ========================================================================= */}
        {/* 0. DYNAMIC M7+ CRITICAL SAFETY QUICK-GUIDE BANNER                        */}
        {/* ========================================================================= */}
        {mag >= 7.0 && (
          <motion.div
            initial={{ scale: 0.98, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-gradient-to-r from-red-600 via-rose-600 to-amber-600 rounded-2xl p-4 sm:p-5 text-white shadow-lg border border-red-400/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="flex items-start gap-3.5">
              <div className="p-2.5 bg-black/30 rounded-xl shrink-0 mt-0.5 animate-pulse">
                <AlertOctagon className="w-6 h-6 text-white fill-red-500" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-black tracking-wider uppercase bg-white text-red-700 px-2 py-0.5 rounded-full shadow-xs">
                    M{mag >= 8.0 ? '8+ Catastrophic' : '7+ Major'} Alert
                  </span>
                  <span className="text-xs font-bold text-red-100">
                    High Seismic Risk Level
                  </span>
                </div>
                <h2 className="text-base sm:text-lg font-black text-white mt-1 leading-tight">
                  Localized Safety Quick-Guide &amp; Emergency Dispatch
                </h2>
                <p className="text-xs text-red-100 mt-1 max-w-xl">
                  Essential 3-phase safety actions, tsunami evacuation rules, and direct emergency hotlines for {earthquake.country}.
                </p>
              </div>
            </div>

            <button
              onClick={() => setShowSafetyGuideModal(true)}
              className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-slate-950 hover:bg-slate-900 text-white font-bold text-xs sm:text-sm shadow-xl transition hover:scale-[1.02] active:scale-95 border border-white/20 whitespace-nowrap cursor-pointer shrink-0"
            >
              <PhoneCall className="w-4 h-4 text-amber-400 animate-bounce" />
              <span>Open Safety Quick-Guide</span>
            </button>
          </motion.div>
        )}

        {/* ========================================================================= */}
        {/* 1. TOP HEADER CARD                                                        */}
        {/* ========================================================================= */}
        <header className="bg-white dark:bg-[#131f37] rounded-2xl p-4 sm:p-6 shadow-xs border border-slate-200/90 dark:border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            {/* Magnitude Circular Badge */}
            <div className="flex flex-col items-center justify-center w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-amber-100 dark:bg-amber-950/70 border-3 border-amber-400/90 dark:border-amber-500 text-amber-950 dark:text-amber-200 shrink-0 shadow-inner">
              <span className="text-xl sm:text-2xl font-black font-mono leading-none">
                {mag.toFixed(1)}
              </span>
              <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400 mt-0.5">
                M
              </span>
            </div>

            {/* Event Title with Country Flag & Subtitle */}
            <div className="space-y-1 flex-1 min-w-0">
              <div className="flex items-center gap-2.5 flex-wrap">
                <CountryFlag countryCode={earthquake.countryCode} size="md" rounded="rounded-md" />
                <h1
                  itemProp="name"
                  className="text-base sm:text-xl font-bold text-slate-900 dark:text-white tracking-tight leading-snug"
                >
                  M {mag.toFixed(1)} - {earthquake.place}
                </h1>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                <span className="font-semibold text-slate-900 dark:text-slate-200">{earthquake.place}</span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-blue-50 dark:bg-blue-950/80 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                  <Compass className="w-3 h-3" />
                  <span>City &amp; Local Guides</span>
                </span>
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2 pt-0.5">
                <Clock className="w-3.5 h-3.5 text-slate-400" />
                <span>
                  {formatRelativeTime(earthquake.time)} • {formatUtcTime(earthquake.time)}
                </span>
              </div>
            </div>
          </div>

          {/* Quick PDF Report Generator & Share Event Action Buttons */}
          <div className="flex sm:flex-row md:flex-col items-stretch gap-2 shrink-0 border-t md:border-t-0 md:border-l border-slate-200 dark:border-slate-800 pt-3 md:pt-0 md:pl-5">
            <button
              id="eq-detail-share-btn"
              onClick={() => setIsShareModalOpen(true)}
              className="flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl font-bold text-xs bg-blue-600 hover:bg-blue-700 text-white shadow-xs hover:shadow-blue-500/25 hover:scale-[1.02] active:scale-98 transition-all cursor-pointer"
              title="Share this earthquake on social media (X/Twitter, WhatsApp, Facebook, Reddit, Email) or copy pre-filled permalink"
            >
              <Share2 className="w-3.5 h-3.5 text-blue-200" />
              <span>Share Event</span>
            </button>

            <button
              onClick={handleDownloadSeismicReport}
              disabled={isGeneratingPdf}
              className={`flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl font-bold text-xs shadow-xs transition-all cursor-pointer ${
                pdfSuccess
                  ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                  : 'bg-indigo-600 hover:bg-indigo-700 text-white hover:shadow-indigo-500/25 hover:scale-[1.02] active:scale-98'
              } disabled:opacity-75 disabled:cursor-not-allowed`}
              title="Auto-generate and download official PDF Seismic Report with map screenshot and ground motion telemetry"
            >
              {isGeneratingPdf ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-white" />
                  <span>Compiling PDF...</span>
                </>
              ) : pdfSuccess ? (
                <>
                  <Check className="w-3.5 h-3.5 text-white" />
                  <span>Report Downloaded!</span>
                </>
              ) : (
                <>
                  <FileText className="w-3.5 h-3.5 text-indigo-200" />
                  <span>Download PDF</span>
                </>
              )}
            </button>
            {pdfError && (
              <p className="text-[11px] text-red-500 dark:text-red-400 font-medium text-center">
                {pdfError}
              </p>
            )}
          </div>
        </header>

        {/* ========================================================================= */}
        {/* 2. FOUR METRIC STATS BOXES                                                */}
        {/* ========================================================================= */}
        <section aria-label="Seismic Metrics" className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 sm:gap-4">
          {/* Latitude */}
          <div className="bg-white dark:bg-[#131f37] rounded-xl p-4 sm:p-5 text-center border border-slate-200/90 dark:border-slate-800 shadow-sm seismic-card">
            <div className="text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
              Latitude
            </div>
            <div className="text-lg sm:text-xl font-bold font-mono text-slate-900 dark:text-white">
              {lat.toFixed(4)} °
            </div>
          </div>

          {/* Longitude */}
          <div className="bg-white dark:bg-[#131f37] rounded-xl p-4 sm:p-5 text-center border border-slate-200/90 dark:border-slate-800 shadow-sm seismic-card">
            <div className="text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
              Longitude
            </div>
            <div className="text-lg sm:text-xl font-bold font-mono text-slate-900 dark:text-white">
              {lon.toFixed(4)} °
            </div>
          </div>

          {/* Depth */}
          <div className="bg-white dark:bg-[#131f37] rounded-xl p-4 sm:p-5 text-center border border-slate-200/90 dark:border-slate-800 shadow-sm seismic-card">
            <div className="text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
              Depth
            </div>
            <div className="text-lg sm:text-xl font-bold font-mono text-slate-900 dark:text-white">
              {depth.toFixed(2)} <span className="text-xs sm:text-sm font-medium text-slate-500">km</span>
            </div>
          </div>

          {/* Status */}
          <div className="bg-white dark:bg-[#131f37] rounded-xl p-4 sm:p-5 text-center border border-slate-200/90 dark:border-slate-800 shadow-sm seismic-card">
            <div className="text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
              Status
            </div>
            <div className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white capitalize">
              {earthquake.status || 'reviewed'}
            </div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* 2.5 SHAKE INTENSITY & GROUND MOTION (MMI) TELEMETRY CARD                  */}
        {/* ========================================================================= */}
        <section
          aria-label="Shake Intensity Telemetry"
          className="bg-white dark:bg-[#131f37] rounded-2xl p-5 sm:p-6 shadow-sm border border-slate-200/90 dark:border-slate-800 space-y-4"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-amber-500/20 text-amber-500">
                <Flame className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
                  Shake Intensity &amp; Ground Motion Telemetry
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Calculated surface shaking severity (Modified Mercalli Intensity &amp; Peak Ground Acceleration)
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span
                className="px-3 py-1 rounded-lg text-xs font-black uppercase text-white shadow-xs font-mono"
                style={{ backgroundColor: groundMotion.mmiInfo.color }}
              >
                MMI {groundMotion.peakMMI} • {groundMotion.mmiInfo.shaking}
              </span>
            </div>
          </div>

          {/* 3-Column Ground Motion Radius Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
            {/* Peak PGA */}
            <div className="bg-slate-50 dark:bg-slate-900/60 rounded-xl p-3.5 border border-slate-200 dark:border-slate-800">
              <div className="text-xs text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider mb-1">
                Peak Ground Acceleration
              </div>
              <div className="text-xl font-mono font-black text-slate-900 dark:text-white">
                {groundMotion.peakPGA.toFixed(3)} g
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                Estimated maximum ground shaking acceleration at epicenter.
              </p>
            </div>

            {/* Severe Damage Zone Radius (MMI VII+) */}
            <div className="bg-slate-50 dark:bg-slate-900/60 rounded-xl p-3.5 border border-slate-200 dark:border-slate-800">
              <div className="text-xs text-red-500 font-bold uppercase tracking-wider mb-1 flex items-center justify-between">
                <span>Severe Damage Zone</span>
                <span className="text-[10px] font-mono bg-red-100 dark:bg-red-950/60 text-red-700 dark:text-red-300 px-1.5 py-0.2 rounded">MMI VII+</span>
              </div>
              <div className="text-xl font-mono font-black text-slate-900 dark:text-white">
                {groundMotion.mmi7RadiusKm > 0 ? `~${groundMotion.mmi7RadiusKm} km` : 'Local / Minimal'}
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                Radius where structural damage to standard masonry is expected.
              </p>
            </div>

            {/* Felt Radius (MMI V+) */}
            <div className="bg-slate-50 dark:bg-slate-900/60 rounded-xl p-3.5 border border-slate-200 dark:border-slate-800">
              <div className="text-xs text-amber-500 font-bold uppercase tracking-wider mb-1 flex items-center justify-between">
                <span>Moderate Felt Radius</span>
                <span className="text-[10px] font-mono bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 px-1.5 py-0.2 rounded">MMI V+</span>
              </div>
              <div className="text-xl font-mono font-black text-slate-900 dark:text-white">
                {groundMotion.mmi5RadiusKm > 0 ? `~${groundMotion.mmi5RadiusKm} km` : '< 5 km'}
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                Radius where shaking is felt by nearly everyone indoors and outdoors.
              </p>
            </div>
          </div>

          {/* MMI Description banner */}
          <div
            className="p-3.5 rounded-xl border flex items-start gap-3 text-xs leading-relaxed"
            style={{
              backgroundColor: `${groundMotion.mmiInfo.color}12`,
              borderColor: `${groundMotion.mmiInfo.color}40`,
            }}
          >
            <div
              className="w-10 h-10 rounded-lg flex items-center justify-center font-black font-serif text-white text-base shrink-0 shadow-xs"
              style={{ backgroundColor: groundMotion.mmiInfo.color }}
            >
              {groundMotion.peakMMI}
            </div>
            <div>
              <div className="font-bold text-slate-900 dark:text-white">
                {groundMotion.mmiInfo.shaking} Shaking ({groundMotion.mmiInfo.label})
              </div>
              <p className="text-slate-600 dark:text-slate-300 mt-0.5 text-[11px]">
                {groundMotion.mmiInfo.potentialDamage}
              </p>
            </div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* 3. COMPLETED INTERACTIVE MAP CARD                                         */}
        {/* ========================================================================= */}
        <section aria-label="Epicenter Location Map" className="bg-white dark:bg-[#131f37] rounded-2xl overflow-hidden shadow-md border border-slate-200/90 dark:border-slate-800">
          <div className="relative w-full h-[360px] sm:h-[440px] bg-slate-950">
            <div ref={mapContainerRef} className="w-full h-full" />

            {/* Map Overlay Quick Toggles */}
            <div className="absolute top-3 left-14 z-20 flex items-center gap-2">
              <button
                onClick={() => setShowShakeHeatmap(!showShakeHeatmap)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold backdrop-blur-md shadow-md transition border ${
                  showShakeHeatmap
                    ? 'bg-amber-950/90 text-amber-200 border-amber-500/80 ring-1 ring-amber-500/50'
                    : 'bg-black/60 text-gray-300 hover:text-white border-white/10'
                }`}
                title="Toggle Shake Intensity Heatmap"
              >
                <Flame className={`w-3.5 h-3.5 ${showShakeHeatmap ? 'text-amber-400 animate-pulse' : 'text-gray-400'}`} />
                <span>Shake Heatmap</span>
              </button>

              <button
                onClick={() => setShowMmiIsoseismals(!showMmiIsoseismals)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold backdrop-blur-md shadow-md transition border ${
                  showMmiIsoseismals
                    ? 'bg-blue-950/90 text-blue-200 border-blue-500/80 ring-1 ring-blue-500/50'
                    : 'bg-black/60 text-gray-300 hover:text-white border-white/10'
                }`}
                title="Toggle MMI Isoseismal concentric circles"
              >
                <Radar className={`w-3.5 h-3.5 ${showMmiIsoseismals ? 'text-blue-400' : 'text-gray-400'}`} />
                <span>MMI Isoseismals</span>
              </button>
            </div>

            <div className="absolute bottom-2.5 right-2.5 z-10 text-xs text-white/90 bg-black/70 backdrop-blur-sm px-2.5 py-1 rounded-md border border-white/10 pointer-events-none">
              Tiles © Esri — ShakeMap MMI Model
            </div>
          </div>

          {/* Map Action Bar with Pre-filled Social Sharing */}
          <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 bg-slate-50 dark:bg-[#1a2744] border-t border-slate-200 dark:border-slate-800 text-sm text-slate-700 dark:text-slate-300">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-bold text-slate-800 dark:text-slate-200 text-xs sm:text-sm mr-1 flex items-center gap-1.5">
                <Share2 className="w-3.5 h-3.5 text-blue-500" />
                <span>Share:</span>
              </span>
              <button
                onClick={handleShareTwitter}
                title="Share pre-filled alert on X (Twitter)"
                className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-black hover:bg-zinc-800 text-white font-bold flex items-center justify-center transition shadow-xs cursor-pointer text-xs"
              >
                𝕏
              </button>
              <button
                onClick={handleShareWhatsApp}
                title="Share pre-filled alert on WhatsApp"
                className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white flex items-center justify-center transition shadow-xs cursor-pointer"
              >
                <MessageCircle className="w-4 h-4" />
              </button>
              <button
                onClick={handleShareFacebook}
                title="Share on Facebook"
                className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold flex items-center justify-center transition shadow-xs cursor-pointer text-sm"
              >
                f
              </button>
              <button
                onClick={handleShareTelegram}
                title="Share pre-filled alert on Telegram"
                className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-sky-500 hover:bg-sky-600 text-white flex items-center justify-center transition shadow-xs cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={handleShareReddit}
                title="Post to Reddit with pre-filled title"
                className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold flex items-center justify-center transition shadow-xs cursor-pointer text-xs"
              >
                r/
              </button>
              <button
                onClick={handleCopyLink}
                title="Copy direct permalink with coordinates"
                className={`h-8 sm:h-9 px-3 rounded-xl border flex items-center gap-1.5 text-xs font-bold transition shadow-xs cursor-pointer ${
                  copiedLink
                    ? 'bg-emerald-600 border-emerald-500 text-white'
                    : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200'
                }`}
              >
                {copiedLink ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-white" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Copy Link</span>
                  </>
                )}
              </button>
              <button
                onClick={() => setIsShareModalOpen(true)}
                title="Open full social sharing & QR code menu"
                className="h-8 sm:h-9 px-2.5 rounded-xl bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 dark:hover:bg-blue-900/60 text-blue-600 dark:text-blue-300 border border-blue-200 dark:border-blue-800 text-xs font-bold flex items-center gap-1 transition shadow-xs cursor-pointer"
              >
                <QrCode className="w-3.5 h-3.5" />
                <span>All Options</span>
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleDownloadSeismicReport}
                disabled={isGeneratingPdf}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs sm:text-sm shadow-md transition disabled:opacity-75 cursor-pointer"
              >
                {isGeneratingPdf ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-white" />
                    <span>Exporting PDF...</span>
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4" />
                    <span>Download Report (PDF)</span>
                  </>
                )}
              </button>

              <a
                href={earthquake.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold text-xs sm:text-sm transition"
              >
                <span>USGS Source</span>
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* 4. IS THIS EARTHQUAKE DANGEROUS? CARD                                     */}
        {/* ========================================================================= */}
        <section aria-label="Hazard Risk Assessment" className={`rounded-2xl p-6 border ${dangerBannerBg} shadow-sm space-y-3`}>
          <div className="flex items-center gap-2.5 font-black text-base sm:text-lg">
            <AlertTriangle className={`w-5 h-5 sm:w-6 sm:h-6 ${dangerIconColor}`} />
            <span>Is This Earthquake Dangerous?</span>
          </div>
          <p className="text-sm sm:text-base leading-relaxed font-normal">
            A <strong className="font-bold">magnitude {mag.toFixed(1)}</strong> earthquake is classified as{' '}
            <strong className="font-bold">{magCategoryName.toLowerCase()}</strong>. {magDangerText}
          </p>
          <div className="flex items-center gap-2 text-xs sm:text-sm font-medium pt-1">
            <MapPin className="w-4 h-4 shrink-0 opacity-80" />
            <span>
              <strong className="font-bold">Depth:</strong> {depth.toFixed(1)} km — {depthExplanation}
            </span>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* 5. WHAT DOES MAGNITUDE MEAN? SCALE CARD                                   */}
        {/* ========================================================================= */}
        <section aria-label="Magnitude Scale" className="bg-white dark:bg-[#131f37] rounded-2xl p-6 sm:p-7 border border-slate-200/90 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex items-center gap-2.5 font-bold text-base sm:text-lg text-slate-900 dark:text-white">
            <Activity className="w-5 h-5 text-blue-500" />
            <span>What Does Magnitude {mag.toFixed(1)} Mean?</span>
          </div>

          {/* Scale Table */}
          <div className="space-y-2 font-sans">
            {magnitudeScaleLevels.map((lvl, index) => {
              const isCurrent = index === activeScaleIdx;
              return (
                <div
                  key={lvl.label}
                  className={`flex items-center justify-between px-4 py-2.5 rounded-xl text-xs sm:text-sm transition ${
                    isCurrent
                      ? 'bg-blue-50/90 dark:bg-blue-950/70 border-2 border-blue-500/80 font-bold text-blue-950 dark:text-blue-100 shadow-sm'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-800/50 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className={`w-3 h-3 rounded-full ${lvl.color} shrink-0`} />
                    <span className="font-mono font-bold w-24 text-xs sm:text-sm">{lvl.label}</span>
                    <span className="font-semibold">{lvl.name}</span>
                  </div>

                  {isCurrent && (
                    <span className="text-xs font-bold text-blue-600 dark:text-blue-400 bg-blue-100 dark:bg-blue-900/80 px-2.5 py-1 rounded-full border border-blue-300 dark:border-blue-700">
                      ← This earthquake
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          <div className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
            <span>Every whole number increase in magnitude represents a 10× increase in wave amplitude and ~31.6× increase in energy released.</span>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-bold bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300">
              <Layers className="w-3 h-3" /> Geology
            </span>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* 6. WHY DID THIS EARTHQUAKE HAPPEN?                                        */}
        {/* ========================================================================= */}
        <section aria-label="Geological Explanation" className="bg-white dark:bg-[#131f37] rounded-2xl p-6 sm:p-7 border border-slate-200/90 dark:border-slate-800 shadow-sm space-y-3.5">
          <div className="flex items-center gap-2.5 font-bold text-base sm:text-lg text-slate-900 dark:text-white">
            <span className="text-amber-500 text-xl">💡</span>
            <span>Why Did This Earthquake Happen?</span>
          </div>
          <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed font-normal">
            Earthquakes occur when stress built up along tectonic plate boundaries or faults is suddenly released. The{' '}
            <strong className="font-bold text-slate-900 dark:text-white">{earthquake.country}</strong> region sits near active
            geological boundaries ({earthquake.tectonicPlate}) where plates are constantly moving, colliding, or sliding past each other.
          </p>
          <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed font-normal">
            At a depth of <strong className="font-bold text-slate-900 dark:text-white">{depth.toFixed(1)} km</strong>, this seismic event originated in
            the Earth&apos;s crust, where most destructive earthquakes occur. The energy released traveled outward as seismic P and S waves, causing the shaking felt at the surface.
          </p>
          <div className="pt-1">
            <button
              onClick={onOpenRecent}
              className="text-xs sm:text-sm font-bold text-blue-600 dark:text-blue-400 hover:underline inline-flex items-center gap-1.5"
            >
              <span>Learn more about how earthquakes work →</span>
            </button>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* 7. EARTHQUAKE SAFETY: WHAT SHOULD YOU DO?                                 */}
        {/* ========================================================================= */}
        <section aria-label="Earthquake Safety Protocol" className="bg-emerald-50/50 dark:bg-emerald-950/20 rounded-2xl p-6 sm:p-7 border border-emerald-200 dark:border-emerald-900/40 shadow-sm space-y-4">
          <div className="flex items-center gap-2.5 font-black text-base sm:text-lg text-emerald-950 dark:text-emerald-200">
            <ShieldAlert className="w-5 h-5 sm:w-6 sm:h-6 text-emerald-600 dark:text-emerald-400" />
            <span>Earthquake Safety: What Should You Do?</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white dark:bg-[#131f37] p-5 rounded-xl border border-emerald-100 dark:border-emerald-900/30 shadow-xs space-y-2.5">
              <div className="text-sm font-bold text-slate-900 dark:text-white">
                During the Shaking
              </div>
              <ul className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 space-y-2">
                <li>• <strong className="font-bold text-slate-800 dark:text-slate-200">Drop, Cover, and Hold On</strong></li>
                <li>• Get under a sturdy table or desk</li>
                <li>• Stay away from windows and heavy objects</li>
                <li>• If outdoors, move to an open area</li>
              </ul>
            </div>

            <div className="bg-white dark:bg-[#131f37] p-5 rounded-xl border border-emerald-100 dark:border-emerald-900/30 shadow-xs space-y-2.5">
              <div className="text-sm font-bold text-slate-900 dark:text-white">
                After the Shaking
              </div>
              <ul className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 space-y-2">
                <li>• Check for injuries and structural damage</li>
                <li>• Be prepared for aftershocks</li>
                <li>• Avoid damaged buildings and gas lines</li>
                <li>• Listen to emergency broadcasts</li>
              </ul>
            </div>

            <div className="bg-white dark:bg-[#131f37] p-5 rounded-xl border border-emerald-100 dark:border-emerald-900/30 shadow-xs space-y-2.5">
              <div className="text-sm font-bold text-slate-900 dark:text-white">
                Be Prepared
              </div>
              <ul className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 space-y-2">
                <li>• Keep an emergency kit ready (food/water)</li>
                <li>• Know your evacuation routes</li>
                <li>• Secure heavy furniture and heaters</li>
                <li>• Practice family earthquake drills</li>
              </ul>
            </div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* 8. EXPLORE MORE EARTHQUAKES                                               */}
        {/* ========================================================================= */}
        <section aria-label="Explore Related Events" className="bg-white dark:bg-[#131f37] rounded-2xl p-6 sm:p-7 border border-slate-200/90 dark:border-slate-800 shadow-sm space-y-3.5">
          <div className="flex items-center gap-2.5 font-bold text-base sm:text-lg text-slate-900 dark:text-white">
            <Clock className="w-5 h-5 text-blue-500" />
            <span>Explore More Earthquakes</span>
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Stay informed about seismic activity around the world. Track live earthquakes and explore historical data.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              onClick={onOpenRecent}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 transition border border-slate-200 dark:border-slate-700"
            >
              <span>⚡ Recent earthquakes worldwide</span>
            </button>
            <button
              onClick={onOpenBiggest}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 transition border border-slate-200 dark:border-slate-700"
            >
              <span>📈 Biggest earthquakes today</span>
            </button>
            <button
              onClick={onOpenMap}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 transition border border-slate-200 dark:border-slate-700"
            >
              <span>🌐 Live earthquake tracker</span>
            </button>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* 9. BROADCAST & SHARE SEISMIC ALERT                                        */}
        {/* ========================================================================= */}
        <section
          id="seismic-share-section"
          aria-label="Social Sharing & Broadcast Center"
          className="bg-gradient-to-br from-blue-50/90 via-indigo-50/60 to-purple-50/80 dark:from-blue-950/40 dark:via-slate-900/60 dark:to-indigo-950/40 rounded-2xl p-6 sm:p-7 border border-blue-200/80 dark:border-blue-900/50 shadow-sm space-y-5"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold bg-blue-600/10 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                <Radio className="w-3.5 h-3.5 animate-pulse text-blue-600 dark:text-blue-400" />
                <span>Public Seismic Notification</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
                <Share2 className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                <span>Share &amp; Broadcast This Seismic Alert</span>
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                Instantly notify family, friends, or emergency response teams with verified coordinates, magnitude, and live ShakeMap links.
              </p>
            </div>

            <button
              onClick={() => setIsShareModalOpen(true)}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs sm:text-sm shadow-md hover:shadow-blue-500/25 transition cursor-pointer self-start sm:self-center"
            >
              <QrCode className="w-4 h-4" />
              <span>Full Share Modal &amp; QR</span>
            </button>
          </div>

          {/* 1-Click Social Media Sharing Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
            <button
              onClick={handleShareWhatsApp}
              className="flex flex-col items-center justify-center gap-1.5 p-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs font-bold text-xs transition hover:scale-105 active:scale-95 cursor-pointer"
            >
              <MessageCircle className="w-5 h-5" />
              <span>WhatsApp</span>
            </button>

            <button
              onClick={handleShareTwitter}
              className="flex flex-col items-center justify-center gap-1.5 p-3 rounded-xl bg-black hover:bg-zinc-800 text-white shadow-xs font-bold text-xs transition hover:scale-105 active:scale-95 cursor-pointer"
            >
              <span className="text-base font-mono">𝕏</span>
              <span>X (Twitter)</span>
            </button>

            <button
              onClick={handleShareTelegram}
              className="flex flex-col items-center justify-center gap-1.5 p-3 rounded-xl bg-sky-500 hover:bg-sky-600 text-white shadow-xs font-bold text-xs transition hover:scale-105 active:scale-95 cursor-pointer"
            >
              <Send className="w-5 h-5" />
              <span>Telegram</span>
            </button>

            <button
              onClick={handleShareFacebook}
              className="flex flex-col items-center justify-center gap-1.5 p-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white shadow-xs font-bold text-xs transition hover:scale-105 active:scale-95 cursor-pointer"
            >
              <span className="text-base font-serif font-black">f</span>
              <span>Facebook</span>
            </button>

            <button
              onClick={handleShareReddit}
              className="flex flex-col items-center justify-center gap-1.5 p-3 rounded-xl bg-orange-600 hover:bg-orange-700 text-white shadow-xs font-bold text-xs transition hover:scale-105 active:scale-95 cursor-pointer"
            >
              <span className="text-base font-bold">r/</span>
              <span>Reddit</span>
            </button>

            <button
              onClick={handleShareLinkedIn}
              className="flex flex-col items-center justify-center gap-1.5 p-3 rounded-xl bg-[#0a66c2] hover:bg-[#084d93] text-white shadow-xs font-bold text-xs transition hover:scale-105 active:scale-95 cursor-pointer"
            >
              <span className="text-base font-bold">in</span>
              <span>LinkedIn</span>
            </button>

            <button
              onClick={handleShareEmail}
              className="flex flex-col items-center justify-center gap-1.5 p-3 rounded-xl bg-slate-700 hover:bg-slate-800 text-white shadow-xs font-bold text-xs transition hover:scale-105 active:scale-95 cursor-pointer"
            >
              <Mail className="w-5 h-5" />
              <span>Email</span>
            </button>
          </div>

          {/* Pre-filled Direct Link Generator & Formatted Text Copier */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 pt-1">
            <div className="p-3.5 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-slate-700 dark:text-slate-300">
                <span className="flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-blue-500" />
                  <span>Pre-filled Event Permalink</span>
                </span>
                <span className="text-[10px] text-slate-400 font-mono">Includes coordinates &amp; depth</span>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={getPermalink()}
                  className="flex-1 px-3 py-2 text-xs font-mono bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 truncate focus:outline-none"
                />
                <button
                  onClick={handleCopyLink}
                  className={`px-4 py-2 rounded-lg font-bold text-xs flex items-center gap-1.5 shrink-0 transition cursor-pointer ${
                    copiedLink
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-800 hover:bg-slate-900 dark:bg-slate-700 dark:hover:bg-slate-600 text-white'
                  }`}
                >
                  {copiedLink ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedLink ? 'Copied!' : 'Copy Link'}</span>
                </button>
              </div>
            </div>

            <div className="p-3.5 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-slate-700 dark:text-slate-300">
                <span className="flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-indigo-500" />
                  <span>Emergency Alert Text (For Chat / SMS)</span>
                </span>
                <span className="text-[10px] text-slate-400 font-mono">Formatted with summary</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex-1 px-3 py-2 text-xs font-mono bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 truncate">
                  🚨 M {mag.toFixed(1)} {earthquake.place} ({depth}km depth)
                </div>
                <button
                  onClick={handleCopyBroadcastText}
                  className={`px-4 py-2 rounded-lg font-bold text-xs flex items-center gap-1.5 shrink-0 transition cursor-pointer ${
                    copiedBroadcastText
                      ? 'bg-emerald-600 text-white'
                      : 'bg-indigo-600 hover:bg-indigo-700 text-white'
                  }`}
                >
                  {copiedBroadcastText ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedBroadcastText ? 'Text Copied!' : 'Copy Text'}</span>
                </button>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Dynamic Safety Quick-Guide Modal for High-Magnitude Events */}
      <SafetyQuickGuideModal
        earthquake={earthquake}
        isOpen={showSafetyGuideModal}
        onClose={() => setShowSafetyGuideModal(false)}
        onViewOnMap={() => {
          setShowSafetyGuideModal(false);
          onOpenMap();
        }}
      />

      {/* Comprehensive Multi-Platform Social Media Sharing Modal */}
      <SocialShareModal
        earthquake={earthquake}
        isOpen={isShareModalOpen}
        onClose={() => setIsShareModalOpen(false)}
      />
    </motion.article>
  );
};
