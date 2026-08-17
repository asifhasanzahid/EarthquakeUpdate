import React, { useState } from 'react';
import {
  Server,
  Database,
  Radio,
  ExternalLink,
  Code2,
  Cpu,
  Layers,
  Activity,
  Waves,
  Globe2,
  Clock,
  CheckCircle2,
  Copy,
  Check,
} from 'lucide-react';

interface DataSourcesPageProps {
  onNavigateHome: () => void;
  onOpenAbout: () => void;
  onOpenContact: () => void;
}

export const DataSourcesPage: React.FC<DataSourcesPageProps> = ({
  onNavigateHome,
  onOpenAbout,
  onOpenContact,
}) => {
  const [copiedEndpoint, setCopiedEndpoint] = useState<string | null>(null);

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedEndpoint(id);
    setTimeout(() => setCopiedEndpoint(null), 2000);
  };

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
            <span className="text-slate-900 dark:text-white font-bold">Data Sources &amp; API Feeds</span>
          </div>

          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20">
              <Database className="w-3.5 h-3.5" />
              Open Science Telemetry
            </span>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
        {/* Header Title */}
        <div className="mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400 text-xs font-bold mb-3 border border-blue-500/20">
            <Server className="w-3.5 h-3.5" />
            <span>Real-Time Sensor Telemetry Protocols</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-slate-900 dark:text-white mb-3">
            Seismic Data Sources &amp; Ingestion Architecture
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            Detailed technical documentation on upstream geophysical networks, automated JSON feeds, ShakeMap intensity algorithms, and sub-second polling mechanisms powering <strong>Earthquake Update</strong>.
          </p>
        </div>

        {/* Primary Data Providers Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-10">
          {/* USGS Card */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xs flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold">
                  <Globe2 className="w-5 h-5" />
                </div>
                <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-800">
                  Every 60s
                </span>
              </div>
              <h3 className="font-bold text-base text-slate-900 dark:text-white mb-1">
                USGS Earthquake Hazards Program
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed mb-4">
                The global benchmark for seismic monitoring. Provides continuous real-time GeoJSON feeds, moment tensors, focal mechanisms, and PAGER loss models.
              </p>
            </div>
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <span className="text-[11px] text-slate-500 font-mono">Format: GeoJSON / QuakeML</span>
              <a
                href="https://earthquake.usgs.gov/earthquakes/feed/"
                target="_blank"
                rel="noreferrer"
                className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline inline-flex items-center gap-1"
              >
                Docs <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>

          {/* EMSC Card */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xs flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold">
                  <Activity className="w-5 h-5" />
                </div>
                <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800">
                  Real-time
                </span>
              </div>
              <h3 className="font-bold text-base text-slate-900 dark:text-white mb-1">
                EMSC-CSEM Euro-Med Seismology
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed mb-4">
                Federation of 84 seismological institutes across Europe and the Mediterranean. Pioneer in rapid citizen felt seismology and witness earthquake detection.
              </p>
            </div>
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <span className="text-[11px] text-slate-500 font-mono">Format: REST / WebSocket</span>
              <a
                href="https://www.emsc-csem.org/service/api/"
                target="_blank"
                rel="noreferrer"
                className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline inline-flex items-center gap-1"
              >
                Docs <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>

          {/* NOAA PTWC Card */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xs flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <div className="w-10 h-10 rounded-xl bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 flex items-center justify-center font-bold">
                  <Waves className="w-5 h-5" />
                </div>
                <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-cyan-50 dark:bg-cyan-950 text-cyan-600 dark:text-cyan-400 border border-cyan-200 dark:border-cyan-800">
                  Sub-minute
                </span>
              </div>
              <h3 className="font-bold text-base text-slate-900 dark:text-white mb-1">
                NOAA National Tsunami Center
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed mb-4">
                Continuous oceanic DART II sensor stations, coastal tidal gauges, and hydrodynamic wave modeling for immediate coastal tsunami threat bulletins.
              </p>
            </div>
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <span className="text-[11px] text-slate-500 font-mono">Format: CAP / XML / RSS</span>
              <a
                href="https://www.tsunami.gov/"
                target="_blank"
                rel="noreferrer"
                className="text-xs font-bold text-cyan-600 dark:text-cyan-400 hover:underline inline-flex items-center gap-1"
              >
                Docs <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
        </div>

        {/* API Endpoint Endpoints Reference Box */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 mb-10 shadow-xs">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white flex items-center gap-2">
              <Code2 className="w-5 h-5 text-blue-500" />
              <span>Public Live Seismic Endpoints Ingested</span>
            </h2>
            <span className="text-xs font-bold text-slate-500 font-mono">HTTP GET / CORS Enabled</span>
          </div>

          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 font-mono">
                  All Earthquakes Past Day (M1.0+)
                </span>
                <button
                  onClick={() =>
                    copyToClipboard(
                      'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_day.geojson',
                      'ep1'
                    )
                  }
                  className="text-xs text-slate-500 hover:text-slate-900 dark:hover:text-white flex items-center gap-1 cursor-pointer font-mono"
                >
                  {copiedEndpoint === 'ep1' ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-500" /> Copied!
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" /> Copy URL
                    </>
                  )}
                </button>
              </div>
              <code className="text-xs text-slate-800 dark:text-slate-200 font-mono break-all block bg-white dark:bg-slate-900 p-2.5 rounded-lg border border-slate-200 dark:border-slate-800">
                https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_day.geojson
              </code>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-amber-600 dark:text-amber-400 font-mono">
                  Significant Global Earthquakes Past 30 Days (M4.5+ &amp; High Impact)
                </span>
                <button
                  onClick={() =>
                    copyToClipboard(
                      'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/significant_month.geojson',
                      'ep2'
                    )
                  }
                  className="text-xs text-slate-500 hover:text-slate-900 dark:hover:text-white flex items-center gap-1 cursor-pointer font-mono"
                >
                  {copiedEndpoint === 'ep2' ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-500" /> Copied!
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" /> Copy URL
                    </>
                  )}
                </button>
              </div>
              <code className="text-xs text-slate-800 dark:text-slate-200 font-mono break-all block bg-white dark:bg-slate-900 p-2.5 rounded-lg border border-slate-200 dark:border-slate-800">
                https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/significant_month.geojson
              </code>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400 font-mono">
                  Major Global Earthquakes Past 7 Days (M4.5+)
                </span>
                <button
                  onClick={() =>
                    copyToClipboard(
                      'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/4.5_week.geojson',
                      'ep3'
                    )
                  }
                  className="text-xs text-slate-500 hover:text-slate-900 dark:hover:text-white flex items-center gap-1 cursor-pointer font-mono"
                >
                  {copiedEndpoint === 'ep3' ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-500" /> Copied!
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" /> Copy URL
                    </>
                  )}
                </button>
              </div>
              <code className="text-xs text-slate-800 dark:text-slate-200 font-mono break-all block bg-white dark:bg-slate-900 p-2.5 rounded-lg border border-slate-200 dark:border-slate-800">
                https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/4.5_week.geojson
              </code>
            </div>
          </div>
        </div>

        {/* Scientific Magnitude Calculations Reference */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xs mb-10">
          <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white mb-4 flex items-center gap-2">
            <Cpu className="w-5 h-5 text-indigo-500" />
            <span>Seismic Measurement &amp; Intensity Mathematics</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-800">
              <h4 className="font-bold text-slate-900 dark:text-white mb-1.5 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-rose-500" />
                Moment Magnitude ($M_w$)
              </h4>
              <p className="leading-relaxed">
                Calculated directly from the seismic moment $M_0 = \mu A D$, measuring the rigidity of the rock ($\mu$), rupture area ($A$), and slip displacement ($D$). The only magnitude scale that does not saturate for mega-earthquakes ($M &gt; 8.0$).
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-800">
              <h4 className="font-bold text-slate-900 dark:text-white mb-1.5 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-amber-500" />
                Modified Mercalli Intensity (MMI)
              </h4>
              <p className="leading-relaxed">
                Measures the observed shaking intensity and destructive power at specific ground locations from I (Not Felt) to XII (Total Destruction), factoring in hypocenter depth attenuation and local geological soil amplification.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-800">
              <h4 className="font-bold text-slate-900 dark:text-white mb-1.5 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-blue-500" />
                P-Wave &amp; S-Wave Velocity
              </h4>
              <p className="leading-relaxed">
                Primary compressional waves travel at approximately 5.5 to 7.0 km/s, followed by secondary shear waves at approximately 3.0 to 4.0 km/s. The differential arrival time (tS - tP) allows triangulation of the epicenter.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-800">
              <h4 className="font-bold text-slate-900 dark:text-white mb-1.5 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                PAGER Loss Modeling
              </h4>
              <p className="leading-relaxed">
                Prompt Assessment of Global Earthquakes for Response integrates global population density maps with structural vulnerability curves to generate Green, Yellow, Orange, and Red alert tiers.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
