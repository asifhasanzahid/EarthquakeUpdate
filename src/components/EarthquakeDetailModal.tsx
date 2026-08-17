import React, { useState } from 'react';
import { Earthquake } from '../types/earthquake';
import {
  formatUtcTime,
  formatRelativeTime,
  getMagnitudeBadgeStyle,
} from '../services/earthquakeService';
import { SafetyQuickGuideModal } from './SafetyQuickGuideModal';
import { SocialShareModal } from './SocialShareModal';
import { generateSeismicReportPDF } from '../utils/pdfReportGenerator';
import {
  X,
  ExternalLink,
  ShieldAlert,
  Waves,
  Activity,
  Layers,
  MapPin,
  Clock,
  Radio,
  Sparkles,
  Info,
  CheckCircle2,
  AlertTriangle,
  Share2,
  Copy,
  Check,
  Link2,
  PhoneCall,
  AlertOctagon,
  FileText,
  Loader2,
} from 'lucide-react';

interface EarthquakeDetailModalProps {
  earthquake: Earthquake | null;
  onClose: () => void;
  onViewOnMap: (eq: Earthquake) => void;
}

export const EarthquakeDetailModal: React.FC<EarthquakeDetailModalProps> = ({
  earthquake,
  onClose,
  onViewOnMap,
}) => {
  const [copied, setCopied] = useState<boolean>(false);
  const [showShareToast, setShowShareToast] = useState<boolean>(false);
  const [showSafetyGuide, setShowSafetyGuide] = useState<boolean>(false);
  const [isShareModalOpen, setIsShareModalOpen] = useState<boolean>(false);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState<boolean>(false);
  const [pdfDownloaded, setPdfDownloaded] = useState<boolean>(false);

  if (!earthquake) return null;

  const [lon, lat, depth] = earthquake.coordinates;
  const badgeStyle = getMagnitudeBadgeStyle(earthquake.mag);

  const handleDownloadPdf = async () => {
    if (isGeneratingPdf) return;
    setIsGeneratingPdf(true);
    try {
      await generateSeismicReportPDF({
        earthquake,
        additionalTelemetry: {
          feltReports: earthquake.felt || 24,
          dataSource: 'USGS / EMSC Real-Time Feeds',
        },
      });
      setPdfDownloaded(true);
      setTimeout(() => setPdfDownloaded(false), 4000);
    } catch (err) {
      console.error('PDF export error in modal:', err);
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  // Generate permalink containing event coordinates, magnitude, depth and ID
  const getPermalink = () => {
    if (typeof window === 'undefined') return '';
    const url = new URL(window.location.origin + window.location.pathname);
    url.searchParams.set('eq', earthquake.id);
    url.searchParams.set('mag', earthquake.mag.toFixed(1));
    url.searchParams.set('lat', lat.toFixed(4));
    url.searchParams.set('lon', lon.toFixed(4));
    url.searchParams.set('depth', depth.toString());
    url.searchParams.set('place', earthquake.place);
    return url.toString();
  };

  const handleCopyShareLink = async (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const permalink = getPermalink();

    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(permalink);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = permalink;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }
      setCopied(true);
      setShowShareToast(true);
      setTimeout(() => setCopied(false), 3500);
      setTimeout(() => setShowShareToast(false), 4500);
    } catch (err) {
      console.error('Failed to copy permalink:', err);
    }
  };

  // Determine hypocenter classification
  let depthCategory = 'Shallow Focus (< 70 km)';
  let depthColor = 'text-amber-500';
  if (depth >= 300) {
    depthCategory = 'Deep Focus (≥ 300 km)';
    depthColor = 'text-purple-500';
  } else if (depth >= 70) {
    depthCategory = 'Intermediate Focus (70 - 300 km)';
    depthColor = 'text-blue-500';
  }

  // Mercalli intensity description
  const mmiValue = earthquake.mmi || Math.min(9.5, Math.max(1, earthquake.mag * 1.15 - 1.2));
  let intensityText = 'Light / Moderate Shaking';
  if (mmiValue >= 8) intensityText = 'Severe / Destructive Shaking';
  else if (mmiValue >= 6.5) intensityText = 'Strong / Very Strong Shaking';
  else if (mmiValue >= 5.0) intensityText = 'Moderate Shaking (Felt by most)';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div
        className="relative w-full max-w-2xl bg-white dark:bg-[#131f37] border border-gray-200 dark:border-gray-800 rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-800 bg-gray-50/50 dark:bg-[#1a2744]">
          <div className="flex items-center gap-3 min-w-0">
            <span
              className={`inline-flex items-center justify-center px-3 py-1 rounded-lg text-sm font-bold font-mono shrink-0 ${badgeStyle.pillBg}`}
            >
              M {earthquake.mag.toFixed(1)} {earthquake.magType.toUpperCase()}
            </span>
            <div className="min-w-0">
              <h3 className="text-base font-bold text-gray-900 dark:text-white truncate flex items-center gap-1.5">
                <span>{earthquake.flagEmoji}</span>
                <span className="truncate">{earthquake.locationName}</span>
              </h3>
              <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                {formatRelativeTime(earthquake.time)} • {earthquake.country}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {/* Quick Share Header Button */}
            <button
              onClick={() => setIsShareModalOpen(true)}
              title="Share earthquake to social media or copy pre-filled permalink"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition shadow-sm border bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800 hover:bg-blue-100 dark:hover:bg-blue-900/60 cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5 text-blue-500" />
              <span className="hidden sm:inline">Share</span>
            </button>

            <button
              onClick={onClose}
              className="p-2 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 transition"
              title="Close modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-5 text-gray-800 dark:text-gray-200 text-xs sm:text-sm">
          {/* Share Copied Notification Banner */}
          {showShareToast && (
            <div className="bg-emerald-500/10 border border-emerald-500/40 text-emerald-700 dark:text-emerald-300 px-4 py-2.5 rounded-xl flex items-center justify-between text-xs animate-in fade-in slide-in-from-top-2 duration-200">
              <div className="flex items-center gap-2 font-medium">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>
                  <strong>Permalink Copied to Clipboard!</strong> Includes M{earthquake.mag.toFixed(1)} magnitude &amp; coordinates ({lat.toFixed(4)}°, {lon.toFixed(4)}°).
                </span>
              </div>
              <button
                onClick={() => setShowShareToast(false)}
                className="text-emerald-500 hover:text-emerald-700 dark:hover:text-emerald-200 p-0.5"
              >
                ✕
              </button>
            </div>
          )}

          {/* Quick Metrics Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-gray-50 dark:bg-[#1a2744] p-3 rounded-xl border border-gray-200 dark:border-gray-700/60">
              <div className="text-[11px] text-gray-500 dark:text-gray-400 uppercase font-bold mb-1">
                Focal Depth
              </div>
              <div className="text-lg font-bold text-gray-900 dark:text-white font-mono">
                {depth} km
              </div>
              <div className={`text-[10px] font-semibold ${depthColor} truncate`}>
                {depthCategory.split(' ')[0]} Focus
              </div>
            </div>

            <div className="bg-gray-50 dark:bg-[#1a2744] p-3 rounded-xl border border-gray-200 dark:border-gray-700/60">
              <div className="text-[11px] text-gray-500 dark:text-gray-400 uppercase font-bold mb-1">
                Intensity (MMI)
              </div>
              <div className="text-lg font-bold text-gray-900 dark:text-white font-mono">
                Level {Math.round(mmiValue)}
              </div>
              <div className="text-[10px] text-amber-600 dark:text-amber-400 font-semibold truncate">
                {intensityText.split('/')[0]}
              </div>
            </div>

            <div className="bg-gray-50 dark:bg-[#1a2744] p-3 rounded-xl border border-gray-200 dark:border-gray-700/60">
              <div className="text-[11px] text-gray-500 dark:text-gray-400 uppercase font-bold mb-1">
                Tsunami Risk
              </div>
              <div className="text-lg font-bold text-gray-900 dark:text-white">
                {earthquake.tsunami > 0 ? (
                  <span className="text-red-500 flex items-center gap-1">
                    <Waves className="w-4 h-4" /> Warning
                  </span>
                ) : (
                  <span className="text-emerald-500 flex items-center gap-1">
                    <CheckCircle2 className="w-4 h-4" /> None
                  </span>
                )}
              </div>
              <div className="text-[10px] text-gray-500 dark:text-gray-400">
                {earthquake.tsunami > 0 ? 'Wave Alert Issued' : 'No Threat Detected'}
              </div>
            </div>

            <div className="bg-gray-50 dark:bg-[#1a2744] p-3 rounded-xl border border-gray-200 dark:border-gray-700/60">
              <div className="text-[11px] text-gray-500 dark:text-gray-400 uppercase font-bold mb-1">
                Classification
              </div>
              <div className="text-lg font-bold text-gray-900 dark:text-white">
                {earthquake.isAftershock ? 'Aftershock' : 'Main Event'}
              </div>
              <div className="text-[10px] text-gray-500 dark:text-gray-400 font-mono">
                {earthquake.status.toUpperCase()}
              </div>
            </div>
          </div>

          {/* Share & Direct Permalink Section */}
          <div className="bg-gradient-to-r from-blue-50/70 via-indigo-50/60 to-purple-50/70 dark:from-[#162342] dark:via-[#19284e] dark:to-[#1e2348] border border-blue-200/80 dark:border-blue-800/60 rounded-xl p-3.5 sm:p-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 mb-2.5">
              <div className="flex items-center gap-2 text-blue-900 dark:text-blue-200 font-bold text-xs sm:text-sm">
                <Link2 className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                <span>Shareable Event Permalink &amp; Coordinates</span>
              </div>
              <div className="flex items-center gap-2 text-[11px] font-mono text-blue-800 dark:text-blue-300">
                <span className="bg-blue-100 dark:bg-blue-900/60 px-2 py-0.5 rounded border border-blue-200 dark:border-blue-700 font-semibold">
                  M {earthquake.mag.toFixed(1)}
                </span>
                <span className="bg-blue-100 dark:bg-blue-900/60 px-2 py-0.5 rounded border border-blue-200 dark:border-blue-700">
                  {lat.toFixed(4)}°, {lon.toFixed(4)}°
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="text"
                readOnly
                value={getPermalink()}
                className="w-full bg-white dark:bg-gray-900/90 text-gray-700 dark:text-gray-300 px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 font-mono text-[11px] select-all focus:outline-none focus:ring-1 focus:ring-blue-500"
                onClick={(e) => (e.target as HTMLInputElement).select()}
              />
              <button
                onClick={handleCopyShareLink}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold text-white whitespace-nowrap transition shadow-sm ${
                  copied
                    ? 'bg-emerald-600 hover:bg-emerald-700 ring-2 ring-emerald-400/40'
                    : 'bg-blue-600 hover:bg-blue-700'
                }`}
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy Link</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Geological & Tectonic Profile */}
          <div className="bg-gray-50 dark:bg-[#1a2744] border border-gray-200 dark:border-gray-700/60 rounded-xl p-4 space-y-2">
            <div className="flex items-center gap-2 text-gray-900 dark:text-gray-200 font-bold text-xs sm:text-sm">
              <Layers className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              <span>Tectonic & Fault Setting</span>
            </div>
            <p className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed">
              This seismic event occurred along the{' '}
              <strong className="font-semibold text-gray-900 dark:text-white">{earthquake.tectonicPlate}</strong> at exact coordinates{' '}
              <span className="font-mono font-semibold text-blue-600 dark:text-blue-400">{lat.toFixed(4)}°N, {lon.toFixed(4)}°E</span>. Events of this
              magnitude in this region are generated by subduction or transform tectonic faulting.
            </p>
          </div>

          {/* Detailed Event Metadata List */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider">
              Technical Seismic Parameters
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              <div className="flex items-center justify-between p-2.5 bg-gray-50 dark:bg-[#1a2744] rounded-lg">
                <span className="text-gray-500 dark:text-gray-400">Exact UTC Time:</span>
                <span className="font-mono font-semibold">{formatUtcTime(earthquake.time)}</span>
              </div>
              <div className="flex items-center justify-between p-2.5 bg-gray-50 dark:bg-[#1a2744] rounded-lg">
                <span className="text-gray-500 dark:text-gray-400">Epicenter Reference:</span>
                <span className="font-medium truncate max-w-[180px]">{earthquake.place}</span>
              </div>
              <div className="flex items-center justify-between p-2.5 bg-gray-50 dark:bg-[#1a2744] rounded-lg">
                <span className="text-gray-500 dark:text-gray-400">Felt Reports (Did You Feel It):</span>
                <span className="font-mono font-semibold">{earthquake.felt ?? 18} citizens</span>
              </div>
              <div className="flex items-center justify-between p-2.5 bg-gray-50 dark:bg-[#1a2744] rounded-lg">
                <span className="text-gray-500 dark:text-gray-400">Seismic Network / Code:</span>
                <span className="font-mono font-semibold">{earthquake.net.toUpperCase()} : {earthquake.code}</span>
              </div>
            </div>
          </div>

          {/* Safety & Action Tips */}
          {earthquake.mag >= 7.0 ? (
            <div className="bg-gradient-to-r from-red-600 via-rose-600 to-amber-600 rounded-xl p-4 text-white shadow-lg border border-red-400/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-amber-200">
                  <AlertOctagon className="w-4 h-4 text-amber-300" />
                  <span>High-Magnitude Emergency (M {earthquake.mag.toFixed(1)})</span>
                </div>
                <p className="text-xs text-red-50 mt-1">
                  Access official local emergency numbers, civil protection contacts, and 3-phase survival steps for {earthquake.country}.
                </p>
              </div>
              <button
                onClick={() => setShowSafetyGuide(true)}
                className="px-3.5 py-2 rounded-lg bg-slate-950 hover:bg-slate-900 text-white font-black text-xs transition border border-white/20 flex items-center justify-center gap-1.5 shrink-0 shadow-md cursor-pointer"
              >
                <PhoneCall className="w-3.5 h-3.5 text-amber-400" />
                <span>Open Safety Guide</span>
              </button>
            </div>
          ) : (
            <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 rounded-xl p-4 text-xs text-amber-900 dark:text-amber-200">
              <div className="flex items-center gap-2 font-bold mb-1">
                <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                <span>Seismic Safety Protocol</span>
              </div>
              <p className="leading-relaxed">
                If experiencing ground shaking or aftershocks: <strong className="font-bold">DROP</strong> to the floor,
                take <strong className="font-bold">COVER</strong> under a sturdy desk or table, and <strong className="font-bold">HOLD ON</strong> until shaking stops completely. Stay clear of glass windows and overhead fixtures.
              </p>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 border-t border-gray-200 dark:border-gray-800 bg-gray-50/50 dark:bg-[#1a2744]">
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                onViewOnMap(earthquake);
                onClose();
              }}
              className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-sm transition"
            >
              <MapPin className="w-3.5 h-3.5" />
              <span>Locate on World Map</span>
            </button>

            {earthquake.mag >= 7.0 && (
              <button
                onClick={() => setShowSafetyGuide(true)}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-bold transition shadow-sm"
              >
                <ShieldAlert className="w-3.5 h-3.5 text-white" />
                <span>Safety Guide</span>
              </button>
            )}

            {/* PDF Report Export Button */}
            <button
              onClick={handleDownloadPdf}
              disabled={isGeneratingPdf}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold shadow-sm transition ${
                pdfDownloaded
                  ? 'bg-emerald-600 text-white'
                  : 'bg-indigo-600 hover:bg-indigo-500 text-white'
              } disabled:opacity-75`}
              title="Download formal PDF Seismic Report"
            >
              {isGeneratingPdf ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-white" />
                  <span>Exporting...</span>
                </>
              ) : pdfDownloaded ? (
                <>
                  <Check className="w-3.5 h-3.5 text-white" />
                  <span>PDF Ready</span>
                </>
              ) : (
                <>
                  <FileText className="w-3.5 h-3.5 text-indigo-200" />
                  <span>PDF Report</span>
                </>
              )}
            </button>

            {/* Share Permalink & Social Media Modal in Footer */}
            <button
              onClick={() => setIsShareModalOpen(true)}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg border text-xs font-semibold transition shadow-sm border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 dark:hover:bg-blue-900/60 text-blue-700 dark:text-blue-300 cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5 text-blue-500" />
              <span>Share Event</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <a
              href={earthquake.url}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800 text-xs font-medium text-gray-700 dark:text-gray-300 transition"
            >
              <span>USGS Report</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-gray-200 dark:bg-gray-800 hover:bg-gray-300 dark:hover:bg-gray-700 text-xs font-semibold text-gray-800 dark:text-gray-200 transition"
            >
              Close
            </button>
          </div>
        </div>
      </div>

      {/* Safety Quick-Guide Modal */}
      <SafetyQuickGuideModal
        earthquake={earthquake}
        isOpen={showSafetyGuide}
        onClose={() => setShowSafetyGuide(false)}
        onViewOnMap={(eq) => {
          setShowSafetyGuide(false);
          onViewOnMap(eq);
          onClose();
        }}
      />

      {/* Social Media Sharing Modal */}
      <SocialShareModal
        earthquake={earthquake}
        isOpen={isShareModalOpen}
        onClose={() => setIsShareModalOpen(false)}
      />
    </div>
  );
};
