import React, { useState } from 'react';
import { Earthquake } from '../types/earthquake';
import { formatUtcTime, formatRelativeTime } from '../services/earthquakeService';
import {
  X,
  Share2,
  Copy,
  Check,
  ExternalLink,
  MessageCircle,
  Mail,
  Send,
  QrCode,
  Smartphone,
  Sparkles,
  Info,
  CheckCircle2,
  Download,
} from 'lucide-react';

interface SocialShareModalProps {
  earthquake: Earthquake | null;
  isOpen: boolean;
  onClose: () => void;
}

export const SocialShareModal: React.FC<SocialShareModalProps> = ({
  earthquake,
  isOpen,
  onClose,
}) => {
  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const [copiedText, setCopiedText] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'social' | 'qr' | 'embed'>('social');

  if (!isOpen || !earthquake) return null;

  const [lon, lat, depth] = earthquake.coordinates;
  const mag = earthquake.mag;

  // Generate full permalink with all parameters
  const getPermalink = () => {
    if (typeof window === 'undefined') return '';
    const url = new URL(window.location.origin + window.location.pathname);
    url.searchParams.set('eq', earthquake.id);
    url.searchParams.set('mag', mag.toFixed(1));
    url.searchParams.set('lat', lat.toFixed(4));
    url.searchParams.set('lon', lon.toFixed(4));
    url.searchParams.set('depth', depth.toString());
    url.searchParams.set('place', earthquake.place);
    url.searchParams.set('time', earthquake.time.toString());
    url.searchParams.set('view', 'detail');
    return url.toString();
  };

  const permalink = getPermalink();

  // Pre-filled formatted message for rich social sharing
  const shareTitle = `M ${mag.toFixed(1)} Earthquake — ${earthquake.place}`;
  const shareSummary = `🚨 SEISMIC ALERT: M ${mag.toFixed(1)} (${earthquake.magType.toUpperCase()}) earthquake detected in ${earthquake.place} at a depth of ${depth} km on ${formatUtcTime(earthquake.time)}. Real-time ShakeMap, intensity ratings & emergency protocols:`;
  const shareFullText = `🚨 *M ${mag.toFixed(1)} Earthquake Alert*\n📍 Location: ${earthquake.place} (${earthquake.country})\n💥 Magnitude: M ${mag.toFixed(1)} ${earthquake.magType.toUpperCase()}\n📏 Depth: ${depth} km\n🌐 Epicenter: ${lat.toFixed(4)}°, ${lon.toFixed(4)}°\n⏰ Time: ${formatUtcTime(earthquake.time)} (${formatRelativeTime(earthquake.time)})\n\nExplore live map, ShakeMap intensity & emergency contacts:\n${permalink}`;

  const handleCopyLink = async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(permalink);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = permalink;
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 3000);
    } catch (e) {
      console.error('Failed to copy link:', e);
    }
  };

  const handleCopyFormattedText = async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(shareFullText);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = shareFullText;
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }
      setCopiedText(true);
      setTimeout(() => setCopiedText(false), 3000);
    } catch (e) {
      console.error('Failed to copy text:', e);
    }
  };

  const handleNativeShare = async () => {
    if (typeof navigator !== 'undefined' && (navigator as any).share) {
      try {
        await (navigator as any).share({
          title: shareTitle,
          text: shareSummary,
          url: permalink,
        });
      } catch (err) {
        // User cancelled or share failed
        console.log('Share dismissed:', err);
      }
    } else {
      handleCopyLink();
    }
  };

  // Social Share Platforms
  const sharePlatforms = [
    {
      id: 'x',
      name: 'X (Twitter)',
      icon: (
        <span className="font-bold text-base leading-none">𝕏</span>
      ),
      bg: 'bg-black hover:bg-zinc-800 text-white',
      border: 'border-zinc-700',
      action: () => {
        const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareSummary)}&url=${encodeURIComponent(permalink)}&hashtags=${encodeURIComponent('Earthquake,SeismicAlert,' + earthquake.country.replace(/[^a-zA-Z0-9]/g, ''))}`;
        window.open(url, '_blank', 'noopener,noreferrer');
      },
    },
    {
      id: 'whatsapp',
      name: 'WhatsApp',
      icon: <MessageCircle className="w-5 h-5 text-emerald-400" />,
      bg: 'bg-emerald-600 hover:bg-emerald-700 text-white',
      border: 'border-emerald-500',
      action: () => {
        const url = `https://api.whatsapp.com/send?text=${encodeURIComponent(shareFullText)}`;
        window.open(url, '_blank', 'noopener,noreferrer');
      },
    },
    {
      id: 'facebook',
      name: 'Facebook',
      icon: <span className="font-black text-lg leading-none text-blue-300">f</span>,
      bg: 'bg-blue-600 hover:bg-blue-700 text-white',
      border: 'border-blue-500',
      action: () => {
        const url = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(permalink)}`;
        window.open(url, '_blank', 'noopener,noreferrer');
      },
    },
    {
      id: 'telegram',
      name: 'Telegram',
      icon: <Send className="w-4 h-4 text-sky-300" />,
      bg: 'bg-sky-500 hover:bg-sky-600 text-white',
      border: 'border-sky-400',
      action: () => {
        const url = `https://t.me/share/url?url=${encodeURIComponent(permalink)}&text=${encodeURIComponent(shareSummary)}`;
        window.open(url, '_blank', 'noopener,noreferrer');
      },
    },
    {
      id: 'reddit',
      name: 'Reddit',
      icon: <span className="font-black text-sm text-orange-400">r/</span>,
      bg: 'bg-orange-600 hover:bg-orange-700 text-white',
      border: 'border-orange-500',
      action: () => {
        const title = `[M ${mag.toFixed(1)}] Earthquake: ${earthquake.place} (${depth} km depth)`;
        const url = `https://reddit.com/submit?url=${encodeURIComponent(permalink)}&title=${encodeURIComponent(title)}`;
        window.open(url, '_blank', 'noopener,noreferrer');
      },
    },
    {
      id: 'linkedin',
      name: 'LinkedIn',
      icon: <span className="font-bold text-sm text-blue-200">in</span>,
      bg: 'bg-[#0077b5] hover:bg-[#006396] text-white',
      border: 'border-blue-400',
      action: () => {
        const url = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(permalink)}`;
        window.open(url, '_blank', 'noopener,noreferrer');
      },
    },
    {
      id: 'email',
      name: 'Email Report',
      icon: <Mail className="w-4 h-4 text-slate-200" />,
      bg: 'bg-slate-700 hover:bg-slate-800 text-white',
      border: 'border-slate-600',
      action: () => {
        const subject = `🚨 Seismic Alert: M ${mag.toFixed(1)} - ${earthquake.place}`;
        const body = `A magnitude ${mag.toFixed(1)} earthquake occurred near ${earthquake.place} (${earthquake.country}).\n\nEvent Telemetry:\n• Magnitude: M ${mag.toFixed(1)} ${earthquake.magType.toUpperCase()}\n• Epicenter: Lat ${lat.toFixed(4)}°, Lon ${lon.toFixed(4)}°\n• Focal Depth: ${depth} km\n• Origin Time: ${formatUtcTime(earthquake.time)}\n\nView live map, ShakeMap ground motion & emergency contacts:\n${permalink}`;
        const url = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
        window.location.href = url;
      },
    },
  ];

  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=280x280&data=${encodeURIComponent(permalink)}`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg bg-white dark:bg-[#131f37] border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#1a2744]">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-blue-600/10 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
              <Share2 className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base font-black text-slate-900 dark:text-white truncate">
                Share Earthquake Event
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                Pre-filled link with coordinates &amp; seismic data
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="flex border-b border-slate-200 dark:border-slate-800 px-6 pt-2 bg-slate-50/40 dark:bg-[#15213b]">
          <button
            onClick={() => setActiveTab('social')}
            className={`pb-3 px-3 text-xs sm:text-sm font-bold border-b-2 transition cursor-pointer ${
              activeTab === 'social'
                ? 'border-blue-600 text-blue-600 dark:border-blue-400 dark:text-blue-400'
                : 'border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
          >
            Social Platforms
          </button>
          <button
            onClick={() => setActiveTab('qr')}
            className={`pb-3 px-3 text-xs sm:text-sm font-bold border-b-2 transition flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'qr'
                ? 'border-blue-600 text-blue-600 dark:border-blue-400 dark:text-blue-400'
                : 'border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
          >
            <QrCode className="w-3.5 h-3.5" />
            <span>QR Code Scanner</span>
          </button>
          <button
            onClick={() => setActiveTab('embed')}
            className={`pb-3 px-3 text-xs sm:text-sm font-bold border-b-2 transition cursor-pointer ${
              activeTab === 'embed'
                ? 'border-blue-600 text-blue-600 dark:border-blue-400 dark:text-blue-400'
                : 'border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
          >
            Pre-filled Text
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-5 flex-1">
          {/* Event Preview Card */}
          <div className="p-4 rounded-2xl bg-slate-100 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-12 h-12 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-500 flex flex-col items-center justify-center shrink-0">
                <span className="text-base font-black font-mono leading-none">
                  {mag.toFixed(1)}
                </span>
                <span className="text-[10px] font-bold uppercase mt-0.5">MAG</span>
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                  {earthquake.place}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono mt-0.5 truncate">
                  {lat.toFixed(4)}°, {lon.toFixed(4)}° • Depth: {depth}km • {formatRelativeTime(earthquake.time)}
                </div>
              </div>
            </div>
          </div>

          {activeTab === 'social' && (
            <div className="space-y-4">
              {/* Native Share Sheet Button (if available) */}
              {typeof navigator !== 'undefined' && Boolean((navigator as any).share) && (
                <button
                  onClick={handleNativeShare}
                  className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-sm shadow-md transition transform active:scale-98 cursor-pointer"
                >
                  <Smartphone className="w-4 h-4" />
                  <span>Open Device Share Menu (AirDrop, Apps)</span>
                </button>
              )}

              {/* Social Buttons Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {sharePlatforms.map((platform) => (
                  <button
                    key={platform.id}
                    onClick={platform.action}
                    className={`flex items-center gap-2.5 px-3.5 py-3 rounded-xl border font-bold text-xs shadow-xs transition-all hover:scale-[1.02] active:scale-98 cursor-pointer ${platform.bg} ${platform.border}`}
                  >
                    <div className="w-5 h-5 flex items-center justify-center shrink-0">
                      {platform.icon}
                    </div>
                    <span className="truncate">{platform.name}</span>
                  </button>
                ))}
              </div>

              {/* Permalink Copy Box */}
              <div className="pt-2">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Direct Pre-Filled Permalink:
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    readOnly
                    value={permalink}
                    className="flex-1 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2.5 text-xs font-mono text-slate-800 dark:text-slate-200 select-all outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <button
                    onClick={handleCopyLink}
                    className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl font-bold text-xs transition shrink-0 cursor-pointer shadow-xs ${
                      copiedLink
                        ? 'bg-emerald-600 text-white border border-emerald-500'
                        : 'bg-blue-600 hover:bg-blue-700 text-white'
                    }`}
                  >
                    {copiedLink ? (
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
            </div>
          )}

          {activeTab === 'qr' && (
            <div className="flex flex-col items-center text-center space-y-4 py-2">
              <div className="p-4 bg-white rounded-2xl shadow-md border border-slate-200 dark:border-slate-700 inline-block">
                <img
                  src={qrCodeUrl}
                  alt={`QR Code for ${earthquake.place}`}
                  className="w-48 h-48 rounded-lg"
                  loading="lazy"
                />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                  Scan to Open on Mobile Phone
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 max-w-xs mx-auto">
                  Scan with your smartphone camera to instantly load live seismology data and ShakeMap.
                </p>
              </div>

              <a
                href={qrCodeUrl}
                download={`earthquake-qr-${earthquake.id}.png`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold text-xs border border-slate-200 dark:border-slate-700 transition"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Save QR Code Image</span>
              </a>
            </div>
          )}

          {activeTab === 'embed' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  Pre-Formatted Markdown / Chat Broadcast:
                </label>
                <button
                  onClick={handleCopyFormattedText}
                  className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                    copiedText
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 text-slate-800 dark:text-slate-200'
                  }`}
                >
                  {copiedText ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy Full Text</span>
                    </>
                  )}
                </button>
              </div>

              <textarea
                readOnly
                rows={7}
                value={shareFullText}
                className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-3 text-xs font-mono text-slate-800 dark:text-slate-200 select-all outline-none focus:ring-2 focus:ring-blue-500 resize-none leading-relaxed"
              />
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Ready to paste into Discord, Slack, SMS messages, or community emergency boards.
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-3.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-[#1a2744]">
          <span className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-blue-500" />
            <span>Includes real-time M{mag.toFixed(1)} telemetry link</span>
          </span>

          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold text-xs transition cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
