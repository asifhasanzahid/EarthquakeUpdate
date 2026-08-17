import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  LayoutDashboard,
  Clock,
  BarChart3,
  Globe2,
  GraduationCap,
  Bell,
  MapPin,
  Search,
  Moon,
  Sun,
  Menu,
  X,
  ChevronRight,
  Radio,
  Sparkles,
} from 'lucide-react';

interface NavbarProps {
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onOpenSearch: () => void;
  onOpenNearMe: () => void;
  onOpenAlerts: () => void;
  onOpenLearn: () => void;
  onOpenRecent: () => void;
  onOpenBiggest: () => void;
  onOpenCountries: () => void;
  onOpenDashboard: () => void;
  onNavigateHome: () => void;
  activeSection: string;
}

interface NavItemConfig {
  id: string;
  label: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  onClick: () => void;
  badge?: boolean;
  colorScheme: {
    activeText: string;
    activeBg: string;
    activeBorder: string;
    iconColor: string;
    hoverBg: string;
    badgeBg?: string;
  };
}

export const Navbar: React.FC<NavbarProps> = ({
  darkMode,
  onToggleDarkMode,
  onOpenSearch,
  onOpenNearMe,
  onOpenAlerts,
  onOpenLearn,
  onOpenRecent,
  onOpenBiggest,
  onOpenCountries,
  onOpenDashboard,
  onNavigateHome,
  activeSection,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const mobileMenuRef = useRef<HTMLDivElement>(null);

  // Close mobile dropdown menu on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && mobileMenuOpen) {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen]);

  // Close mobile menu on resize to desktop
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024 && mobileMenuOpen) {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [mobileMenuOpen]);

  const navItems: NavItemConfig[] = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      description: 'Live Seismic Operations',
      icon: LayoutDashboard,
      onClick: () => {
        onOpenDashboard();
        setMobileMenuOpen(false);
      },
      colorScheme: {
        activeText: 'text-indigo-600 dark:text-indigo-400',
        activeBg: 'bg-indigo-50/90 dark:bg-indigo-950/60',
        activeBorder: 'border-indigo-200 dark:border-indigo-800/80',
        iconColor: 'text-indigo-500 dark:text-indigo-400',
        hoverBg: 'hover:bg-indigo-50/60 dark:hover:bg-indigo-950/30',
      },
    },
    {
      id: 'recent',
      label: 'Recent',
      description: '24-Hour Real-Time Feed',
      icon: Clock,
      onClick: () => {
        onOpenRecent();
        setMobileMenuOpen(false);
      },
      colorScheme: {
        activeText: 'text-blue-600 dark:text-blue-400',
        activeBg: 'bg-blue-50/90 dark:bg-blue-950/60',
        activeBorder: 'border-blue-200 dark:border-blue-800/80',
        iconColor: 'text-blue-500 dark:text-blue-400',
        hoverBg: 'hover:bg-blue-50/60 dark:hover:bg-blue-950/30',
      },
    },
    {
      id: 'biggest',
      label: 'Biggest',
      description: 'M7.0+ & Mega Historical',
      icon: BarChart3,
      onClick: () => {
        onOpenBiggest();
        setMobileMenuOpen(false);
      },
      colorScheme: {
        activeText: 'text-amber-600 dark:text-amber-400',
        activeBg: 'bg-amber-50/90 dark:bg-amber-950/60',
        activeBorder: 'border-amber-200 dark:border-amber-800/80',
        iconColor: 'text-amber-500 dark:text-amber-400',
        hoverBg: 'hover:bg-amber-50/60 dark:hover:bg-amber-950/30',
      },
    },
    {
      id: 'countries',
      label: 'Countries',
      description: 'Regional & Nation Activity',
      icon: Globe2,
      onClick: () => {
        onOpenCountries();
        setMobileMenuOpen(false);
      },
      colorScheme: {
        activeText: 'text-cyan-600 dark:text-cyan-400',
        activeBg: 'bg-cyan-50/90 dark:bg-cyan-950/60',
        activeBorder: 'border-cyan-200 dark:border-cyan-800/80',
        iconColor: 'text-cyan-500 dark:text-cyan-400',
        hoverBg: 'hover:bg-cyan-50/60 dark:hover:bg-cyan-950/30',
      },
    },
    {
      id: 'learn',
      label: 'Learn',
      description: 'Seismology & Richter Guide',
      icon: GraduationCap,
      onClick: () => {
        onOpenLearn();
        setMobileMenuOpen(false);
      },
      colorScheme: {
        activeText: 'text-emerald-600 dark:text-emerald-400',
        activeBg: 'bg-emerald-50/90 dark:bg-emerald-950/60',
        activeBorder: 'border-emerald-200 dark:border-emerald-800/80',
        iconColor: 'text-emerald-500 dark:text-emerald-400',
        hoverBg: 'hover:bg-emerald-50/60 dark:hover:bg-emerald-950/30',
      },
    },
    {
      id: 'alerts',
      label: 'Alerts',
      description: 'Tsunami & Critical Warnings',
      icon: Bell,
      badge: true,
      onClick: () => {
        onOpenAlerts();
        setMobileMenuOpen(false);
      },
      colorScheme: {
        activeText: 'text-rose-600 dark:text-rose-400',
        activeBg: 'bg-rose-50/90 dark:bg-rose-950/60',
        activeBorder: 'border-rose-200 dark:border-rose-800/80',
        iconColor: 'text-rose-500 dark:text-rose-400',
        hoverBg: 'hover:bg-rose-50/60 dark:hover:bg-rose-950/30',
        badgeBg: 'bg-rose-500',
      },
    },
    {
      id: 'nearMe',
      label: 'Near Me',
      description: 'GPS Proximity & Local Radar',
      icon: MapPin,
      onClick: () => {
        onOpenNearMe();
        setMobileMenuOpen(false);
      },
      colorScheme: {
        activeText: 'text-red-600 dark:text-red-400',
        activeBg: 'bg-red-50/90 dark:bg-red-950/60',
        activeBorder: 'border-red-200 dark:border-red-800/80',
        iconColor: 'text-red-500 dark:text-red-400',
        hoverBg: 'hover:bg-red-50/60 dark:hover:bg-red-950/30',
      },
    },
  ];

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200/90 dark:border-slate-800/90 bg-white/95 dark:bg-[#0b1120]/95 backdrop-blur-md transition-colors shadow-xs">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-14 sm:h-15 gap-2">
          {/* Brand Logo with Modern Seismic Pulse Insignia */}
          <button
            onClick={() => {
              onNavigateHome();
              setMobileMenuOpen(false);
            }}
            className="flex items-center gap-2.5 cursor-pointer group select-none py-1 shrink-0 text-left"
          >
            {/* Custom Modern Seismic Radar Emblem */}
            <div className="relative w-8.5 h-8.5 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-br from-indigo-600 via-rose-600 to-amber-500 p-[1.5px] shadow-xs shadow-rose-500/20 group-hover:shadow-rose-500/40 transition-all">
              <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center relative overflow-hidden">
                {/* Concentric Radar Rings */}
                <div className="absolute inset-0 flex items-center justify-center opacity-30">
                  <div className="w-5.5 h-5.5 rounded-full border border-rose-400/50 animate-ping" />
                  <div className="absolute w-3.5 h-3.5 rounded-full border border-amber-400/40" />
                </div>

                {/* Animated Seismograph Wave Vector */}
                <svg
                  className="w-4.5 h-4.5 text-amber-400 relative z-10 transition-transform duration-300 group-hover:scale-110"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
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

          {/* Desktop Navigation Menu (Visible on lg: screens and above) */}
          <nav className="hidden lg:flex items-center gap-1 bg-slate-100/70 dark:bg-slate-900/70 p-1 rounded-xl border border-slate-200/60 dark:border-slate-800/60 shadow-2xs">
            {navItems.map((item) => {
              const isActive = activeSection === item.id;
              const Icon = item.icon;

              return (
                <button
                  key={item.id}
                  id={`navbar-${item.id}-btn`}
                  onClick={item.onClick}
                  className={`relative flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer select-none ${
                    isActive
                      ? `${item.colorScheme.activeText} ${item.colorScheme.activeBg} border ${item.colorScheme.activeBorder} shadow-2xs`
                      : `text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white ${item.colorScheme.hoverBg} border border-transparent`
                  }`}
                >
                  {/* Icon */}
                  <span className="relative inline-flex items-center justify-center shrink-0">
                    <Icon className={`w-3.5 h-3.5 ${isActive ? item.colorScheme.iconColor : ''}`} />
                    {item.badge && (
                      <span className="absolute -top-1 -right-1 w-1.5 h-1.5 bg-rose-500 rounded-full ring-2 ring-white dark:ring-slate-900" />
                    )}
                  </span>

                  <span>{item.label}</span>

                  {/* Active Micro Beacon */}
                  {isActive && (
                    <span className="w-1 h-1 rounded-full bg-current opacity-80 ml-0.5" />
                  )}
                </button>
              );
            })}

            {/* Quick Search Trigger */}
            <button
              id="navbar-search-btn"
              onClick={onOpenSearch}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors cursor-pointer ml-0.5 border border-transparent"
              title="Search earthquakes and locations (Ctrl+K)"
            >
              <Search className="w-3.5 h-3.5 text-slate-500" />
              <span>Search</span>
            </button>
          </nav>

          {/* Right Controls: Quick Actions, Theme Switch & Mobile/Tablet Menu Button */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Quick Search Button on Tablet/Mobile */}
            <button
              onClick={onOpenSearch}
              aria-label="Search"
              title="Search Earthquakes (Ctrl+K)"
              className="p-2 lg:hidden rounded-xl text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer border border-slate-200 dark:border-slate-800 transition-colors"
            >
              <Search className="w-4 h-4" />
            </button>

            {/* Quick Near Me Button on Tablet/Mobile */}
            <button
              onClick={onOpenNearMe}
              aria-label="Near Me Radar"
              title="Near Me Seismic Radar"
              className="p-2 lg:hidden rounded-xl text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 cursor-pointer border border-rose-200 dark:border-rose-800/80 transition-colors"
            >
              <MapPin className="w-4 h-4" />
            </button>

            {/* Dark / Light Mode Switch */}
            <button
              id="theme-toggle-switch"
              onClick={onToggleDarkMode}
              title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              aria-label={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              className="w-8.5 h-8.5 flex items-center justify-center rounded-xl text-xs font-bold transition-all cursor-pointer border border-slate-200/90 dark:border-slate-700 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 shadow-2xs shrink-0"
            >
              {darkMode ? (
                <Sun className="w-4 h-4 text-amber-400 fill-amber-400 transition-transform duration-300 rotate-0 hover:rotate-45" />
              ) : (
                <Moon className="w-4 h-4 text-indigo-600 fill-indigo-600 transition-transform duration-300 -rotate-12 hover:rotate-0" />
              )}
            </button>

            {/* Mobile & Tablet Hamburger Dropdown Toggle */}
            <button
              id="mobile-nav-toggle-btn"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Close Navigation Menu' : 'Open Navigation Menu'}
              aria-expanded={mobileMenuOpen}
              className={`p-2 lg:hidden rounded-xl text-slate-700 dark:text-slate-200 transition-all cursor-pointer border ${
                mobileMenuOpen
                  ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 border-rose-200 dark:border-rose-800 shadow-xs'
                  : 'hover:bg-slate-100 dark:hover:bg-slate-800 border-slate-200 dark:border-slate-800'
              }`}
            >
              {mobileMenuOpen ? (
                <X className="w-4.5 h-4.5 text-rose-600 dark:text-rose-400" />
              ) : (
                <Menu className="w-4.5 h-4.5" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Fully Animated Mobile & Tablet Dropdown Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            ref={mobileMenuRef}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            className="lg:hidden w-full border-t border-slate-200 dark:border-slate-800 bg-white/98 dark:bg-[#0b1120]/98 backdrop-blur-xl shadow-xl overflow-hidden"
          >
            <div className="max-w-7xl mx-auto px-4 py-3 sm:px-6 space-y-3">
              {/* Quick Search Input Bar Trigger */}
              <button
                onClick={() => {
                  onOpenSearch();
                  setMobileMenuOpen(false);
                }}
                className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-slate-100/90 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 text-xs font-semibold cursor-pointer hover:bg-slate-200/80 dark:hover:bg-slate-800/80 transition-colors"
              >
                <div className="flex items-center gap-2">
                  <Search className="w-4 h-4 text-slate-400" />
                  <span>Search places, countries, plates...</span>
                </div>
                <span className="px-1.5 py-0.5 rounded bg-white dark:bg-slate-800 text-[10px] font-mono border border-slate-200 dark:border-slate-700">
                  Ctrl+K
                </span>
              </button>

              {/* Navigation Items Grid (Responsive 1-col on mobile, 2-col on tablets) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {navItems.map((item) => {
                  const isActive = activeSection === item.id;
                  const Icon = item.icon;

                  return (
                    <button
                      key={item.id}
                      onClick={item.onClick}
                      className={`flex items-center justify-between p-2.5 rounded-xl text-left transition-all cursor-pointer border ${
                        isActive
                          ? `${item.colorScheme.activeBg} ${item.colorScheme.activeBorder} ${item.colorScheme.activeText} font-bold shadow-2xs`
                          : `border-transparent hover:border-slate-200 dark:hover:border-slate-800 bg-slate-50/70 dark:bg-slate-900/40 text-slate-700 dark:text-slate-200 ${item.colorScheme.hoverBg}`
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border ${
                            isActive
                              ? `${item.colorScheme.activeBg} ${item.colorScheme.activeBorder}`
                              : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                          }`}
                        >
                          <Icon className={`w-4 h-4 ${isActive ? item.colorScheme.iconColor : 'text-slate-600 dark:text-slate-400'}`} />
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs font-bold leading-tight text-slate-900 dark:text-white">
                              {item.label}
                            </span>
                            {item.badge && (
                              <span className="px-1.5 py-0.2 rounded-full text-[9px] font-bold bg-rose-500 text-white animate-pulse">
                                LIVE
                              </span>
                            )}
                          </div>
                          <span className="text-[11px] text-slate-500 dark:text-slate-400 block leading-tight">
                            {item.description}
                          </span>
                        </div>
                      </div>

                      <ChevronRight className={`w-4 h-4 shrink-0 transition-transform ${isActive ? 'text-current translate-x-0.5' : 'text-slate-400'}`} />
                    </button>
                  );
                })}
              </div>

              {/* Bottom Quick Controls Strip in Mobile Dropdown */}
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-xs">
                {/* Live Feeds Status */}
                <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400 font-mono text-[11px]">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                  </span>
                  <span>USGS • EMSC Live Active</span>
                </div>

                {/* Direct Theme Switch Pill */}
                <button
                  onClick={onToggleDarkMode}
                  className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition cursor-pointer font-medium text-[11px]"
                >
                  {darkMode ? (
                    <>
                      <Sun className="w-3.5 h-3.5 text-amber-400" />
                      <span>Light Mode</span>
                    </>
                  ) : (
                    <>
                      <Moon className="w-3.5 h-3.5 text-indigo-600" />
                      <span>Dark Mode</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

