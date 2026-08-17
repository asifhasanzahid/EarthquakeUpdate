import React from 'react';
import { Map, BarChart3, MapPin, Compass, ShieldCheck, Flame, Layers, Radio, Sparkles } from 'lucide-react';

interface TrackerExplainerSectionProps {
  onOpenNearMe: () => void;
  onOpenLearn: () => void;
  onOpenAlerts: () => void;
  onOpenCountries: () => void;
}

export const TrackerExplainerSection: React.FC<TrackerExplainerSectionProps> = ({
  onOpenNearMe,
  onOpenLearn,
  onOpenAlerts,
  onOpenCountries,
}) => {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-18">
      <div className="bg-slate-50 dark:bg-[#131f37] border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-10 lg:p-12 shadow-sm">
        {/* Main Title */}
        <h2 className="text-2xl sm:text-3xl lg:text-4xl font-semibold text-slate-950 dark:text-white tracking-tight mb-4">
          Earthquake Update — Real-Time World Seismic Activity &amp; Alerts
        </h2>

        {/* Intro paragraph */}
        <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed mb-8 font-normal">
          <strong className="font-semibold text-slate-950 dark:text-white">Earthquake Update</strong> is your premier global monitoring network for{' '}
          <strong className="font-semibold text-slate-950 dark:text-white">real-time earthquake detection</strong>{' '}
          across the world. Our interactive map and live feed display every significant seismic event as it
          happens, streaming verified telemetry directly from the{' '}
          <strong className="font-semibold text-slate-950 dark:text-white">U.S. Geological Survey (USGS)</strong> and the{' '}
          <strong className="font-semibold text-slate-950 dark:text-white">European-Mediterranean Seismological Centre (EMSC)</strong>.
          Whether you felt an earth tremor in your city or you are conducting seismological research,
          this dashboard provides complete live coverage — updated every 60 seconds.
        </p>

        {/* 3 Feature Boxes */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
          {/* Card 1: Interactive Map */}
          <div className="bg-white dark:bg-[#1e293b] border border-slate-200 dark:border-slate-700/80 rounded-2xl p-6 shadow-xs seismic-card">
            <div className="flex items-center gap-2.5 mb-3 text-blue-600 dark:text-blue-400 font-semibold text-base">
              <Map className="w-5 h-5" />
              <span>Interactive World Map</span>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-normal">
              Visualize worldwide earthquakes on a satellite map with magnitude-coded animated shockwaves, plate boundaries, and fault line overlays.
            </p>
          </div>

          {/* Card 2: Live Statistics */}
          <div className="bg-white dark:bg-[#1e293b] border border-slate-200 dark:border-slate-700/80 rounded-2xl p-6 shadow-xs seismic-card">
            <div className="flex items-center gap-2.5 mb-3 text-emerald-600 dark:text-emerald-400 font-semibold text-base">
              <BarChart3 className="w-5 h-5" />
              <span>Live Statistics &amp; Metrics</span>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-normal">
              Track 24-hour quake totals, the largest event of the day, hypocenter focal depths, and 30-day seismicity trends.
            </p>
          </div>

          {/* Card 3: Near Me */}
          <div
            onClick={onOpenNearMe}
            className="bg-white dark:bg-[#1e293b] border border-slate-200 dark:border-slate-700/80 rounded-2xl p-6 shadow-xs cursor-pointer hover:border-red-400 dark:hover:border-red-500 transition group seismic-card"
          >
            <div className="flex items-center gap-2.5 mb-3 text-red-600 dark:text-red-400 font-semibold text-base group-hover:underline">
              <MapPin className="w-5 h-5" />
              <span>Near Me Local Tracker</span>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-normal">
              Use GPS geolocation to calculate your distance to recent earthquakes and find local tremors with one click.
            </p>
          </div>
        </div>

        {/* Detailed context paragraphs */}
        <div className="space-y-4 text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed font-normal">
          <p>
            Every earthquake listed includes its{' '}
            <strong className="font-semibold text-slate-900 dark:text-white">
              magnitude, focal depth, exact GPS coordinates, and review status
            </strong>
            . Filter events effortlessly by minimum magnitude (M2.5+ up to M7.0+ major shocks) and time intervals. Clicking any event takes you to the full dedicated news article and satellite map.
          </p>

          <p>
            Our worldwide coverage spans high-risk seismic zones including the{' '}
            <button onClick={onOpenCountries} className="text-blue-600 dark:text-blue-400 hover:underline font-semibold">
              Pacific Ring of Fire (Japan, Indonesia, Philippines, Chile, Peru)
            </button>
            , the{' '}
            <button onClick={onOpenCountries} className="text-blue-600 dark:text-blue-400 hover:underline font-semibold">
              San Andreas Fault &amp; Cascadia Subduction Zone (California, Alaska, Oregon, Washington)
            </button>
            , the{' '}
            <button onClick={onOpenCountries} className="text-blue-600 dark:text-blue-400 hover:underline font-semibold">
              East Anatolian Fault (Turkey &amp; Syria)
            </button>
            , and the{' '}
            <button onClick={onOpenCountries} className="text-blue-600 dark:text-blue-400 hover:underline font-semibold">
              Himalayan Collision Belt (Nepal, India, China)
            </button>
            .
          </p>
        </div>
      </div>
    </section>
  );
};
