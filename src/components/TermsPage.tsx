import React from 'react';
import {
  FileText,
  AlertTriangle,
  Scale,
  ShieldAlert,
  Radio,
  Clock,
  ExternalLink,
  PhoneCall,
  CheckCircle,
} from 'lucide-react';

interface TermsPageProps {
  onNavigateHome: () => void;
  onOpenEmergency: () => void;
  onOpenContact: () => void;
}

export const TermsPage: React.FC<TermsPageProps> = ({
  onNavigateHome,
  onOpenEmergency,
  onOpenContact,
}) => {
  const lastUpdated = 'August 2026';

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
            <span className="text-slate-900 dark:text-white font-bold">Terms of Service &amp; Emergency Disclaimer</span>
          </div>

          <div className="flex items-center gap-1.5 text-xs text-slate-500 font-mono">
            <Clock className="w-3.5 h-3.5" />
            <span>Effective: {lastUpdated}</span>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
        {/* Urgent Emergency Advisory Banner */}
        <div className="bg-red-500/10 border-2 border-red-500/30 rounded-3xl p-5 sm:p-6 mb-8 text-red-950 dark:text-red-200">
          <div className="flex items-start gap-3.5">
            <div className="p-2 rounded-xl bg-red-600 text-white shrink-0 mt-0.5">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black text-red-700 dark:text-red-400 mb-1">
                CRITICAL LIFE SAFETY NOTICE &amp; EMERGENCY DIRECTIVE
              </h2>
              <p className="text-xs sm:text-sm text-red-900/90 dark:text-red-200/90 leading-relaxed mb-3">
                Earthquake Update is an informational telemetry monitoring tool, <strong>NOT a primary emergency dispatch service or guaranteed instantaneous life-warning siren</strong>. During an active destructive earthquake or tsunami event, always immediately obey local emergency sirens, evacuate low-lying coastal areas, and follow official civil defense directives.
              </p>
              <button
                onClick={onOpenEmergency}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white font-bold text-xs shadow-xs transition cursor-pointer"
              >
                <PhoneCall className="w-3.5 h-3.5" />
                <span>Open Global Emergency &amp; Disaster Contacts</span>
              </button>
            </div>
          </div>
        </div>

        {/* Title */}
        <div className="mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400 text-xs font-bold mb-3 border border-blue-500/20">
            <Scale className="w-3.5 h-3.5" />
            <span>Terms of Use &amp; Scientific Data Agreement</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-slate-900 dark:text-white mb-3">
            Terms of Service
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            By accessing or using the Earthquake Update platform, interactive maps, telemetry feeds, or generated PDF seismic reports, you agree to comply with and be bound by the following terms.
          </p>
        </div>

        {/* Structured Sections */}
        <div className="space-y-6">
          {/* Section 1 */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-7 shadow-xs">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-mono font-bold flex items-center justify-center">
                1
              </span>
              <span>Nature of Real-Time Seismic Data &amp; Revisions</span>
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed space-y-2">
              Earthquake parameters (magnitude, focal depth, coordinates, and origin time) are initially computed by automated sensor network algorithms. Early automatic event solutions may be refined, revised, or recalculated as additional seismographic station data arrives from global networks (e.g. USGS, EMSC). Earthquake Update displays these events in real-time as provided by upstream agencies without warranting continuous real-time perfection.
            </p>
          </div>

          {/* Section 2 */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-7 shadow-xs">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-mono font-bold flex items-center justify-center">
                2
              </span>
              <span>Permitted Use: Educational, Research &amp; Public Safety</span>
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-3">
              You are granted a worldwide, non-exclusive license to:
            </p>
            <ul className="space-y-2 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
              <li className="flex items-start gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                <span>View, monitor, and search earthquake events for personal, scientific, educational, and news reporting purposes.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                <span>Generate, download, and distribute official PDF seismic event reports to civil defense teams, researchers, and public forums with appropriate attribution.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                <span>Embed or reference permalink URLs in academic papers, disaster preparedness briefings, or broadcast media.</span>
              </li>
            </ul>
          </div>

          {/* Section 3 */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-7 shadow-xs">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-mono font-bold flex items-center justify-center">
                3
              </span>
              <span>Limitation of Liability &amp; Disclaimer of Warranties</span>
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              TO THE FULLEST EXTENT PERMITTED BY APPLICABLE LAW, EARTHQUAKE UPDATE AND ITS CONTRIBUTORS PROVIDE THIS SERVICE "AS IS" AND "AS AVAILABLE" WITHOUT WARRANTIES OF ANY KIND, EITHER EXPRESS OR IMPLIED. UNDER NO CIRCUMSTANCES SHALL EARTHQUAKE UPDATE BE LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, OR CONSEQUENTIAL DAMAGES ARISING OUT OF THE USE OR INABILITY TO USE THIS SERVICE DURING A NATURAL DISASTER OR CRITICAL EMERGENCY.
            </p>
          </div>

          {/* Section 4 */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-7 shadow-xs">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-mono font-bold flex items-center justify-center">
                4
              </span>
              <span>Attribution of Upstream Scientific Authorities</span>
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Seismic datasets are credited to the original measuring institutions (United States Geological Survey, European-Mediterranean Seismological Centre, NOAA PTWC). Public domain seismic catalogues are accessed under open science data exchange frameworks.
            </p>
          </div>
        </div>

        {/* Footer Contact Callout */}
        <div className="mt-10 p-6 rounded-2xl bg-slate-100 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <h4 className="font-bold text-sm text-slate-900 dark:text-white">
              Questions regarding our Terms of Service?
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Contact our legal and scientific compliance department.
            </p>
          </div>
          <button
            onClick={onOpenContact}
            className="px-4 py-2 rounded-xl bg-slate-900 text-white dark:bg-white dark:text-slate-950 font-bold text-xs shrink-0 hover:opacity-90 transition cursor-pointer"
          >
            Contact Legal Team
          </button>
        </div>
      </div>
    </div>
  );
};
