import React from 'react';
import {
  Activity,
  Youtube,
  Twitter,
  Facebook,
  Send,
  Rss,
  Radio,
  PhoneCall,
  ShieldCheck,
} from 'lucide-react';

export interface FooterProps {
  onOpenDashboard?: () => void;
  onOpenRecent?: () => void;
  onOpenBiggest?: () => void;
  onOpenCountries?: () => void;
  onOpenNearMe?: () => void;
  onOpenAlerts?: () => void;
  onOpenLearn: () => void;
  onOpenAbout: () => void;
  onOpenPrivacy: () => void;
  onOpenTerms: () => void;
  onOpenSources: () => void;
  onOpenContact: () => void;
  onOpenEmergency: () => void;
  onNavigateHome: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  onOpenDashboard,
  onOpenRecent,
  onOpenBiggest,
  onOpenCountries,
  onOpenNearMe,
  onOpenAlerts,
  onOpenLearn,
  onOpenAbout,
  onOpenPrivacy,
  onOpenTerms,
  onOpenSources,
  onOpenContact,
  onOpenEmergency,
  onNavigateHome,
}) => {
  return (
    <footer className="w-full border-t border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#070b14] text-slate-600 dark:text-slate-400 text-xs transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Main Row: Brand & Live Status + Navigation Links + Socials */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 pb-6 border-b border-slate-100 dark:border-slate-800/60">
          {/* Brand & Network Health */}
          <div className="flex flex-col sm:flex-row items-center gap-3.5 text-center sm:text-left">
            <button
              onClick={onNavigateHome}
              className="flex items-center gap-3 cursor-pointer group text-left select-none"
            >
              {/* Custom Modern Seismic Radar Emblem (Identical to Top Logo) */}
              <div className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-2xl bg-gradient-to-br from-indigo-600 via-rose-600 to-amber-500 p-[1.5px] shadow-sm shadow-rose-500/25 group-hover:shadow-rose-500/50 transition-all">
                <div className="w-full h-full bg-slate-950 rounded-[13px] flex items-center justify-center relative overflow-hidden">
                  {/* Concentric Radar Rings */}
                  <div className="absolute inset-0 flex items-center justify-center opacity-30">
                    <div className="w-6 h-6 rounded-full border border-rose-400/50 animate-ping" />
                    <div className="absolute w-4 h-4 rounded-full border border-amber-400/40" />
                  </div>

                  {/* Animated Seismograph Wave Vector */}
                  <svg
                    className="w-5 h-5 text-amber-400 relative z-10 transition-transform duration-300 group-hover:scale-110"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M2 12h3.5l2-6 3.5 13 3-9 2 4.5 2-2.5h6" />
                  </svg>

                  {/* Live Epicenter Flashing Dot */}
                  <span className="absolute top-1 right-1 flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-80" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500" />
                  </span>
                </div>
              </div>

              {/* Brand Typography */}
              <div className="flex flex-col">
                <div className="flex items-center gap-1">
                  <span className="text-base sm:text-lg font-semibold tracking-tight text-slate-900 dark:text-white leading-none">
                    Earthquake
                    <span className="bg-gradient-to-r from-rose-500 via-orange-500 to-amber-500 bg-clip-text text-transparent ml-0.5">
                      Update
                    </span>
                  </span>
                </div>
                <span className="text-[10px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400 font-mono flex items-center gap-1 mt-0.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block animate-pulse" />
                  Live Seismic Radar
                </span>
              </div>
            </button>

            <span className="hidden sm:inline text-slate-300 dark:text-slate-700">|</span>

            <div className="flex items-center gap-2">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
              </span>
              <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 font-mono">
                USGS • EMSC-CSEM Feeds Active
              </span>
            </div>
          </div>

          {/* Social Icons & Quick Action Buttons */}
          <div className="flex items-center gap-3">
            <button
              onClick={onOpenEmergency}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20 hover:bg-red-500/20 transition cursor-pointer"
            >
              <PhoneCall className="w-3 h-3" />
              <span>Emergency Hotlines</span>
            </button>

            <div className="flex items-center gap-1 border-l border-slate-200 dark:border-slate-800 pl-3">
              <a
                href="https://youtube.com"
                target="_blank"
                rel="noreferrer"
                aria-label="YouTube"
                className="w-7 h-7 rounded-md bg-slate-100 dark:bg-slate-800/80 flex items-center justify-center text-slate-500 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-slate-200 dark:hover:bg-slate-700 transition"
              >
                <Youtube className="w-3.5 h-3.5" />
              </a>
              <a
                href="https://x.com"
                target="_blank"
                rel="noreferrer"
                aria-label="X (Twitter)"
                className="w-7 h-7 rounded-md bg-slate-100 dark:bg-slate-800/80 flex items-center justify-center text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-700 transition"
              >
                <Twitter className="w-3.5 h-3.5" />
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Facebook"
                className="w-7 h-7 rounded-md bg-slate-100 dark:bg-slate-800/80 flex items-center justify-center text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-slate-200 dark:hover:bg-slate-700 transition"
              >
                <Facebook className="w-3.5 h-3.5" />
              </a>
              <a
                href="https://telegram.org"
                target="_blank"
                rel="noreferrer"
                aria-label="Telegram"
                className="w-7 h-7 rounded-md bg-slate-100 dark:bg-slate-800/80 flex items-center justify-center text-slate-500 dark:text-slate-400 hover:text-sky-500 hover:bg-slate-200 dark:hover:bg-slate-700 transition"
              >
                <Send className="w-3.5 h-3.5" />
              </a>
              <button
                type="button"
                aria-label="RSS Feed"
                onClick={() => window.open('https://earthquake.usgs.gov/earthquakes/feed/v1.0/atom.php', '_blank')}
                className="w-7 h-7 rounded-md bg-slate-100 dark:bg-slate-800/80 flex items-center justify-center text-slate-500 dark:text-slate-400 hover:text-amber-500 hover:bg-slate-200 dark:hover:bg-slate-700 transition cursor-pointer"
              >
                <Rss className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Quick Navigation Links Row */}
        <div className="flex flex-wrap items-center justify-center md:justify-between gap-y-3 gap-x-5 py-4 text-xs font-medium border-b border-slate-100 dark:border-slate-800/60">
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
            {onOpenDashboard && (
              <button onClick={onOpenDashboard} className="hover:text-blue-600 dark:hover:text-blue-400 transition cursor-pointer">
                Dashboard
              </button>
            )}
            {onOpenRecent && (
              <button onClick={onOpenRecent} className="hover:text-blue-600 dark:hover:text-blue-400 transition cursor-pointer">
                Recent Quakes
              </button>
            )}
            {onOpenBiggest && (
              <button onClick={onOpenBiggest} className="hover:text-blue-600 dark:hover:text-blue-400 transition cursor-pointer">
                Biggest Quakes (M8.0+)
              </button>
            )}
            {onOpenNearMe && (
              <button onClick={onOpenNearMe} className="hover:text-blue-600 dark:hover:text-blue-400 transition cursor-pointer">
                Earthquakes Near Me
              </button>
            )}
            {onOpenCountries && (
              <button onClick={onOpenCountries} className="hover:text-blue-600 dark:hover:text-blue-400 transition cursor-pointer">
                Countries
              </button>
            )}
            {onOpenAlerts && (
              <button onClick={onOpenAlerts} className="hover:text-blue-600 dark:hover:text-blue-400 transition cursor-pointer">
                Live Alerts
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-slate-500 dark:text-slate-400">
            <button onClick={onOpenLearn} className="hover:text-blue-600 dark:hover:text-blue-400 transition cursor-pointer">
              Seismology Guide
            </button>
            <button onClick={onOpenSources} className="hover:text-blue-600 dark:hover:text-blue-400 transition cursor-pointer">
              Data Sources
            </button>
            <button onClick={onOpenAbout} className="hover:text-blue-600 dark:hover:text-blue-400 transition cursor-pointer">
              About
            </button>
            <button onClick={onOpenPrivacy} className="hover:text-blue-600 dark:hover:text-blue-400 transition cursor-pointer">
              Privacy
            </button>
            <button onClick={onOpenTerms} className="hover:text-blue-600 dark:hover:text-blue-400 transition cursor-pointer">
              Terms
            </button>
            <button onClick={onOpenContact} className="hover:text-blue-600 dark:hover:text-blue-400 transition cursor-pointer">
              Contact
            </button>
          </div>
        </div>

        {/* Copyright & Disclaimer Note */}
        <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-slate-400 dark:text-slate-500 text-center sm:text-left">
          <p>
            © {new Date().getFullYear()} Earthquake Update. Open seismic intelligence provided for safety and research.
          </p>
          <p className="font-mono">
            WGS84 • UTC Telemetry Synchronized
          </p>
        </div>
      </div>
    </footer>
  );
};
