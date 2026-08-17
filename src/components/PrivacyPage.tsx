import React from 'react';
import {
  ShieldCheck,
  Lock,
  EyeOff,
  Database,
  MapPin,
  FileText,
  Clock,
  CheckCircle,
  HelpCircle,
} from 'lucide-react';

interface PrivacyPageProps {
  onNavigateHome: () => void;
  onOpenContact: () => void;
}

export const PrivacyPage: React.FC<PrivacyPageProps> = ({
  onNavigateHome,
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
            <span className="text-slate-900 dark:text-white font-bold">Privacy Policy</span>
          </div>

          <div className="flex items-center gap-1.5 text-xs text-slate-500 font-mono">
            <Clock className="w-3.5 h-3.5" />
            <span>Effective: {lastUpdated}</span>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
        {/* Header Title */}
        <div className="mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-bold mb-3 border border-emerald-500/20">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Privacy-First Seismological Public Utility</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-slate-900 dark:text-white mb-3">
            Privacy Policy &amp; Data Protection
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            At <strong>Earthquake Update</strong>, your digital privacy is treated with the same uncompromising priority as our real-time seismic safety telemetry. We do not sell, rent, monetize, or harvest personal data.
          </p>
        </div>

        {/* Key Guarantees Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-xs">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-3">
              <EyeOff className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-sm text-slate-900 dark:text-white mb-1">
              Zero User Tracking
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              No tracking cookies, no cross-site profiling scripts, and no behavioral surveillance.
            </p>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-xs">
            <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center mb-3">
              <MapPin className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-sm text-slate-900 dark:text-white mb-1">
              Client-Side Geolocation
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              When using "Near Me", your coordinates are computed purely in your browser memory and never sent to a server.
            </p>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-xs">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mb-3">
              <Database className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-sm text-slate-900 dark:text-white mb-1">
              Local Browser Storage
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Theme toggles (Light/Dark) and custom filter presets are stored exclusively in your local device's `localStorage`.
            </p>
          </div>
        </div>

        {/* Detailed Sections */}
        <div className="space-y-6">
          {/* Section 1 */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-7 shadow-xs">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-mono font-bold flex items-center justify-center">
                1
              </span>
              <span>Information We Do Not Collect</span>
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-3">
              Unlike commercial advertising websites, Earthquake Update operates on an open-utility model:
            </p>
            <ul className="space-y-2 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
              <li className="flex items-start gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                <span>We do <strong>not</strong> require user registration, accounts, passwords, or emails to access any seismic data or tools.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                <span>We do <strong>not</strong> collect financial, biometric, or personal identity information.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                <span>We do <strong>not</strong> embed third-party advertising tracking pixels or retargeting beacons.</span>
              </li>
            </ul>
          </div>

          {/* Section 2 */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-7 shadow-xs">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-mono font-bold flex items-center justify-center">
                2
              </span>
              <span>How the "Earthquakes Near Me" Geolocation Works</span>
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              When you click <em>"Use My Current Location"</em> on the <strong>Near Me</strong> page, the browser prompts for standard W3C Geolocation API consent. Once granted, the mathematical Haversine distance formula is executed completely within your browser's JavaScript sandbox. Your latitude and longitude are never transmitted across our network or logged on any external server.
            </p>
          </div>

          {/* Section 3 */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-7 shadow-xs">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-mono font-bold flex items-center justify-center">
                3
              </span>
              <span>Open Seismic Data Fetching &amp; CDNs</span>
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-3">
              Earthquake Update connects directly to official open public endpoints (such as USGS GeoJSON API, EMSC REST endpoints, and ArcGIS map tiles). When your browser retrieves these public files, standard anonymous HTTP request headers (such as IP address and user-agent) are processed by these upstream public CDNs strictly to deliver the map tiles and JSON packages.
            </p>
          </div>

          {/* Section 4 */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-7 shadow-xs">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-mono font-bold flex items-center justify-center">
                4
              </span>
              <span>GDPR &amp; CCPA / CalOPPA Compliance</span>
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Because Earthquake Update does not collect, store, or process Personally Identifiable Information (PII), we strictly adhere by design to the principles of data minimization specified under the European Union General Data Protection Regulation (GDPR) and California Consumer Privacy Act (CCPA).
            </p>
          </div>

          {/* Section 5 */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-7 shadow-xs">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-mono font-bold flex items-center justify-center">
                5
              </span>
              <span>Contact for Privacy Matters</span>
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
              If you have any questions or security feedback regarding our privacy practices, please contact our data governance team.
            </p>
            <button
              onClick={onOpenContact}
              className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition cursor-pointer"
            >
              Contact Data Protection Team
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
