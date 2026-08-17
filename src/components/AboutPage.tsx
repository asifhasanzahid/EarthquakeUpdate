import React from 'react';
import {
  Activity,
  Globe2,
  ShieldCheck,
  Zap,
  Radio,
  Clock,
  Server,
  Users,
  Compass,
  CheckCircle2,
  ExternalLink,
  Award,
  BookOpen,
  Waves,
} from 'lucide-react';

interface AboutPageProps {
  onNavigateHome: () => void;
  onOpenSources: () => void;
  onOpenContact: () => void;
  onOpenEmergency: () => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({
  onNavigateHome,
  onOpenSources,
  onOpenContact,
  onOpenEmergency,
}) => {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0b1120] text-slate-900 dark:text-slate-100 font-sans transition-colors duration-300 pb-24 bg-seismic-grid">
      {/* Top Breadcrumb Bar */}
      <div className="border-b border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-[#0b1120]/90 backdrop-blur-md sticky top-14 z-30 shadow-2xs">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <button
              onClick={onNavigateHome}
              className="hover:text-blue-600 dark:hover:text-blue-400 font-medium transition-colors cursor-pointer"
            >
              Earthquake Update
            </button>
            <span>/</span>
            <span className="text-slate-900 dark:text-white font-bold">About Our Network</span>
          </div>

          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Global Seismic Grid Active
            </span>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
        {/* Hero Banner */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400 text-xs font-bold mb-4 border border-blue-500/20">
            <Radio className="w-3.5 h-3.5 animate-pulse" />
            <span>Open Planetary Seismology &amp; Early Alert Intelligence</span>
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-slate-900 dark:text-white mb-4">
            Democratizing Real-Time Seismic Telemetry Worldwide
          </h1>
          <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed">
            Earthquake Update is an independent, high-velocity seismic monitoring platform built to deliver instantaneous earthquake alerts, ground-motion intensity mapping, and life-saving emergency protocols directly to global citizens, geophysicists, and civil defense agencies.
          </p>
        </div>

        {/* Core Stats Overview */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 mb-12">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-2xl text-center shadow-xs">
            <div className="text-2xl sm:text-3xl font-black text-rose-600 dark:text-rose-400 font-mono">
              &lt; 45s
            </div>
            <div className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mt-1">
              Detection Latency
            </div>
          </div>
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-2xl text-center shadow-xs">
            <div className="text-2xl sm:text-3xl font-black text-blue-600 dark:text-blue-400 font-mono">
              2,800+
            </div>
            <div className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mt-1">
              Seismic Stations
            </div>
          </div>
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-2xl text-center shadow-xs">
            <div className="text-2xl sm:text-3xl font-black text-emerald-600 dark:text-emerald-400 font-mono">
              190+
            </div>
            <div className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mt-1">
              Countries Monitored
            </div>
          </div>
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-2xl text-center shadow-xs">
            <div className="text-2xl sm:text-3xl font-black text-amber-500 font-mono">
              100%
            </div>
            <div className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mt-1">
              Free Open Telemetry
            </div>
          </div>
        </div>

        {/* Mission & Architectural Pillars */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 mb-10 shadow-xs">
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white mb-4 flex items-center gap-2.5">
            <Compass className="w-6 h-6 text-rose-500" />
            <span>Our Core Mission &amp; Purpose</span>
          </h2>
          <div className="space-y-4 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            <p>
              Earthquakes strike without warning. The critical window between the initial primary P-wave arrival and the destructive secondary S-wave determines whether communities can take cover, secure utilities, and evacuate hazardous coastal zones ahead of tsunamis.
            </p>
            <p>
              Traditional government seismic pages are often overwhelmed by network traffic during major seismic events. <strong>Earthquake Update</strong> solves this by aggregating real-time feeds from the United States Geological Survey (USGS), Euro-Mediterranean Seismological Centre (EMSC), NOAA Tsunami Centers, and regional geophysical networks into a modern edge-cached infrastructure that delivers high-fidelity telemetry within seconds.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8">
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
              <div className="w-9 h-9 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold mb-3">
                <Zap className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-sm text-slate-900 dark:text-white mb-1.5">
                Sub-Minute Verification
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Automated ingestion pipelines process station cross-correlations to confirm focal coordinates, depth, and moment magnitude ($M_w$) within seconds of sensor trigger.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
              <div className="w-9 h-9 rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400 flex items-center justify-center font-bold mb-3">
                <Waves className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-sm text-slate-900 dark:text-white mb-1.5">
                Tsunami &amp; ShakeMap
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Calculates Peak Ground Acceleration (%g) and Modified Mercalli Intensity (MMI) contours while synchronizing NOAA PTWC ocean buoy advisories.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
              <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold mb-3">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-sm text-slate-900 dark:text-white mb-1.5">
                Civil Defense Integration
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Direct links to national disaster management agencies, emergency hotlines, and instant PDF report exports for field operations and dispatch centers.
              </p>
            </div>
          </div>
        </div>

        {/* Global Seismological Network Affiliations */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 mb-10 shadow-xs">
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white mb-4 flex items-center gap-2.5">
            <Server className="w-6 h-6 text-indigo-500" />
            <span>Telemetry Sources &amp; Geophysical Partners</span>
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 mb-6 leading-relaxed">
            Our platform synthesizes open-access seismic feeds from premier international scientific institutes:
          </p>

          <div className="space-y-3.5">
            <div className="flex items-start gap-3.5 p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800">
              <div className="p-2 rounded-xl bg-blue-100 dark:bg-blue-950 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5">
                <Globe2 className="w-4 h-4" />
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-sm text-slate-900 dark:text-white">
                    United States Geological Survey (USGS) Earthquake Hazards Program
                  </h4>
                  <span className="text-[11px] font-mono font-bold text-slate-500">Primary Real-time Feed</span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                  Real-time global earthquake catalogues, Moment Tensor solutions, and automated PAGER economic/casualty assessments.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5 p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800">
              <div className="p-2 rounded-xl bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5">
                <Activity className="w-4 h-4" />
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-sm text-slate-900 dark:text-white">
                    Euro-Mediterranean Seismological Centre (EMSC-CSEM)
                  </h4>
                  <span className="text-[11px] font-mono font-bold text-slate-500">Euro-Med &amp; Global Grid</span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                  Rapid seismic location and citizen felt intensity detection across Europe, the Mediterranean, and the Middle East.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5 p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800">
              <div className="p-2 rounded-xl bg-cyan-100 dark:bg-cyan-950 text-cyan-600 dark:text-cyan-400 shrink-0 mt-0.5">
                <Waves className="w-4 h-4" />
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-sm text-slate-900 dark:text-white">
                    NOAA / National Weather Service Pacific Tsunami Warning Center (PTWC)
                  </h4>
                  <span className="text-[11px] font-mono font-bold text-slate-500">Oceanic Buoy Network</span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                  Deep-ocean DART buoy pressure sensors and coastal tide gauge telemetry for rapid tsunami threat evaluation.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              onClick={onOpenSources}
              className="px-4 py-2 rounded-xl bg-slate-900 text-white dark:bg-white dark:text-slate-950 text-xs font-bold flex items-center gap-2 hover:opacity-90 transition cursor-pointer shadow-xs"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>View Full Data Sources &amp; API Documentation</span>
            </button>
            <button
              onClick={onOpenEmergency}
              className="px-4 py-2 rounded-xl bg-red-600 text-white text-xs font-bold flex items-center gap-2 hover:bg-red-700 transition cursor-pointer shadow-xs"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Civil Protection Emergency Directory</span>
            </button>
          </div>
        </div>

        {/* Commitment to Free, Public Safety Data */}
        <div className="bg-gradient-to-br from-slate-900 to-slate-950 text-white rounded-3xl p-6 sm:p-8 border border-slate-800 shadow-xl">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-400 uppercase tracking-wider mb-2">
                <Award className="w-4 h-4" />
                <span>Open Science Commitment</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-black text-white">
                Zero Ads. Zero Paywalls. Pure Public Telemetry.
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 mt-1.5 max-w-2xl leading-relaxed">
                Seismic safety is a fundamental human right. Earthquake Update is committed to keeping all live detection maps, instant PDF report generation, and emergency contact directories 100% free and accessible worldwide.
              </p>
            </div>
            <button
              onClick={onOpenContact}
              className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold shrink-0 transition cursor-pointer shadow-md"
            >
              Get in Touch
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
