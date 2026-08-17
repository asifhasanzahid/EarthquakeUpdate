import React from 'react';
import { Earthquake } from '../types/earthquake';
import {
  X,
  Globe2,
  ShieldAlert,
  Flame,
  Activity,
  Layers,
  MapPin,
  ExternalLink,
} from 'lucide-react';
import { getMagnitudeBadgeStyle, formatRelativeTime } from '../services/earthquakeService';

interface CountryDetailModalProps {
  countryName: string | null;
  earthquakes: Earthquake[];
  isOpen: boolean;
  onClose: () => void;
  onSelectEarthquake: (eq: Earthquake) => void;
}

const COUNTRY_PROFILES: Record<
  string,
  {
    flag: string;
    historicalM7Count: number;
    highestRecordedMag: number;
    recordEvent: string;
    majorPlates: string[];
    riskSummary: string;
  }
> = {
  Indonesia: {
    flag: '🇮🇩',
    historicalM7Count: 183,
    highestRecordedMag: 9.1,
    recordEvent: '2004 Indian Ocean Megathrust (M9.1)',
    majorPlates: ['Indo-Australian Plate', 'Sunda Plate', 'Banda Sea Plate', 'Molucca Sea Plate'],
    riskSummary:
      'Indonesia sits atop the Pacific Ring of Fire and the Sunda megathrust subduction trench, making it the most seismically active nation on Earth with frequent explosive volcanism and major earthquakes.',
  },
  Japan: {
    flag: '🇯🇵',
    historicalM7Count: 156,
    highestRecordedMag: 9.1,
    recordEvent: '2011 Great East Japan Tohoku Earthquake (M9.1)',
    majorPlates: ['Pacific Plate', 'Philippine Sea Plate', 'Eurasian Plate', 'Okhotsk Plate'],
    riskSummary:
      'Japan is positioned over a quadruple tectonic plate junction. The subduction of the Pacific and Philippine plates creates immense megathrust seismic hazards and tsunami potential along the Nankai and Japan trenches.',
  },
  Russia: {
    flag: '🇷🇺',
    highestRecordedMag: 9.0,
    historicalM7Count: 127,
    recordEvent: '1952 Kamchatka Peninsula Megathrust (M9.0)',
    majorPlates: ['Okhotsk Plate', 'Pacific Plate', 'North American Plate', 'Bering Plate'],
    riskSummary:
      'The Kuril-Kamchatka Trench in eastern Russia is one of the deepest and most violent subduction zones in the world, capable of generating M8.5+ mega-earthquakes and trans-oceanic tsunamis.',
  },
  'United States': {
    flag: '🇺🇸',
    highestRecordedMag: 9.2,
    historicalM7Count: 118,
    recordEvent: '1964 Great Alaska Good Friday Earthquake (M9.2)',
    majorPlates: ['North American Plate', 'Pacific Plate', 'Juan de Fuca Plate'],
    riskSummary:
      'Major seismic hazards in the US include the Aleutian Megathrust in Alaska, the San Andreas strike-slip fault system in California, and the Cascadia Subduction Zone in the Pacific Northwest.',
  },
  'Papua New Guinea': {
    flag: '🇵🇬',
    highestRecordedMag: 8.0,
    historicalM7Count: 107,
    recordEvent: '2000 New Ireland Earthquake (M8.0)',
    majorPlates: ['Pacific Plate', 'Australian Plate', 'Bismarck Sea Microplate', 'Solomon Sea Plate'],
    riskSummary:
      'Extremely complex tectonic boundary where rapid convergence between the Australian and Pacific plates creates intense intermediate and deep focus seismicity.',
  },
  Vanuatu: {
    flag: '🇻🇺',
    highestRecordedMag: 7.8,
    historicalM7Count: 81,
    recordEvent: '2009 Vanuatu Islands Earthquake (M7.8)',
    majorPlates: ['New Hebrides Plate', 'Pacific Plate', 'Australian Plate'],
    riskSummary:
      'The New Hebrides Trench generates dozens of M5.0+ earthquakes annually due to steep subduction of the Indo-Australian plate under the North Fiji Basin.',
  },
  Tonga: {
    flag: '🇹🇴',
    highestRecordedMag: 8.0,
    historicalM7Count: 81,
    recordEvent: '2006 Tonga Megathrust (M8.0)',
    majorPlates: ['Tonga Plate', 'Pacific Plate', 'Australian Plate'],
    riskSummary:
      'The Tonga Trench is the second deepest trench on Earth, hosting extremely fast subduction velocities (up to 24 cm/year) and deep hypocenters.',
  },
  Chile: {
    flag: '🇨🇱',
    highestRecordedMag: 9.5,
    historicalM7Count: 78,
    recordEvent: '1960 Valdivia Earthquake (M9.5 - Largest in World History)',
    majorPlates: ['Nazca Plate', 'South American Plate'],
    riskSummary:
      'Chile experiences intense megathrust subduction along the Peru-Chile Trench where the dense oceanic Nazca plate pushes directly beneath the Andes mountain belt.',
  },
  Philippines: {
    flag: '🇵🇭',
    highestRecordedMag: 8.0,
    historicalM7Count: 77,
    recordEvent: '1976 Moro Gulf Earthquake (M8.0)',
    majorPlates: ['Philippine Sea Plate', 'Eurasian Plate', 'Sunda Plate'],
    riskSummary:
      'Trapped between the Manila Trench to the west and the Philippine Trench to the east, crisscrossed by the 1,200 km long Philippine Fault System.',
  },
  Mexico: {
    flag: '🇲🇽',
    highestRecordedMag: 8.2,
    historicalM7Count: 70,
    recordEvent: '2017 Chiapas Offshore Earthquake (M8.2)',
    majorPlates: ['Cocos Plate', 'North American Plate', 'Rivera Plate'],
    riskSummary:
      'The Middle America Trench along Mexico’s Pacific coast produces frequent M7+ shallow subduction earthquakes that can resonate severely in the soft clay basin of Mexico City.',
  },
  'Solomon Islands': {
    flag: '🇸🇧',
    highestRecordedMag: 8.1,
    historicalM7Count: 64,
    recordEvent: '2007 Solomon Islands Earthquake (M8.1)',
    majorPlates: ['Solomon Sea Plate', 'Pacific Plate', 'Australian Plate'],
    riskSummary:
      'High-velocity convergence between microplates creates intense shallow seismic clusters and tsunami risks for low-lying Pacific atolls.',
  },
  Peru: {
    flag: '🇵🇪',
    highestRecordedMag: 8.4,
    historicalM7Count: 49,
    recordEvent: '2001 Southern Peru Earthquake (M8.4)',
    majorPlates: ['Nazca Plate', 'South American Plate'],
    riskSummary:
      'Continuous subduction of the Nazca Plate under western South America produces both shallow coastal megathrusts and deep inland intraplate earthquakes.',
  },
};

export const CountryDetailModal: React.FC<CountryDetailModalProps> = ({
  countryName,
  earthquakes,
  isOpen,
  onClose,
  onSelectEarthquake,
}) => {
  if (!isOpen || !countryName) return null;

  const profile =
    COUNTRY_PROFILES[countryName] || {
      flag: '🌐',
      historicalM7Count: 15,
      highestRecordedMag: 7.5,
      recordEvent: 'Historical Seismic Activity',
      majorPlates: ['Regional Tectonic Fault System'],
      riskSummary: `${countryName} has documented seismic activity along active tectonic faults.`,
    };

  const countryQuakes = earthquakes.filter(
    (eq) =>
      eq.country.toLowerCase().includes(countryName.toLowerCase()) ||
      eq.place.toLowerCase().includes(countryName.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div
        className="relative w-full max-w-2xl bg-white dark:bg-[#131f37] border border-gray-200 dark:border-gray-800 rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-800 bg-gray-50/50 dark:bg-[#1a2744]">
          <div className="flex items-center gap-3">
            <span className="text-2xl select-none">{profile.flag}</span>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-gray-900 dark:text-white">
                {countryName} Seismic Profile
              </h3>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Tectonic fault lines, historical records & today&apos;s activity
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-5 text-gray-800 dark:text-gray-200 text-xs sm:text-sm">
          {/* Key Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div className="bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/40 p-3 rounded-xl">
              <div className="text-[11px] font-bold text-red-700 dark:text-red-300 uppercase">
                Historical M7+ Quakes
              </div>
              <div className="text-xl font-mono font-extrabold text-red-600 dark:text-red-400 mt-0.5">
                {profile.historicalM7Count}
              </div>
              <div className="text-[10px] text-red-800/80 dark:text-red-200/80">In recorded history</div>
            </div>

            <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/40 p-3 rounded-xl">
              <div className="text-[11px] font-bold text-amber-700 dark:text-amber-300 uppercase">
                Max Recorded Mag
              </div>
              <div className="text-xl font-mono font-extrabold text-amber-600 dark:text-amber-400 mt-0.5">
                M {profile.highestRecordedMag.toFixed(1)}
              </div>
              <div className="text-[10px] text-amber-800/80 dark:text-amber-200/80">Historical Record</div>
            </div>

            <div className="col-span-2 sm:col-span-1 bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900/40 p-3 rounded-xl">
              <div className="text-[11px] font-bold text-blue-700 dark:text-blue-300 uppercase">
                Today&apos;s Active Quakes
              </div>
              <div className="text-xl font-mono font-extrabold text-blue-600 dark:text-blue-400 mt-0.5">
                {countryQuakes.length}
              </div>
              <div className="text-[10px] text-blue-800/80 dark:text-blue-200/80">Last 24 hours</div>
            </div>
          </div>

          {/* Record Event */}
          <div className="p-3.5 bg-gray-50 dark:bg-[#1a2744] rounded-xl border border-gray-200 dark:border-gray-700/60">
            <div className="text-[11px] font-bold text-gray-500 dark:text-gray-400 uppercase mb-1">
              Most Significant Historical Quake
            </div>
            <div className="font-bold text-gray-900 dark:text-white text-xs sm:text-sm">
              {profile.recordEvent}
            </div>
          </div>

          {/* Summary & Tectonics */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
              Tectonic Profile & Seismic Hazard Analysis
            </h4>
            <p className="text-xs leading-relaxed text-gray-600 dark:text-gray-300">
              {profile.riskSummary}
            </p>

            <div className="flex flex-wrap gap-1.5 pt-1">
              {profile.majorPlates.map((plate) => (
                <span
                  key={plate}
                  className="px-2.5 py-1 rounded-md text-[11px] font-medium bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-700"
                >
                  {plate}
                </span>
              ))}
            </div>
          </div>

          {/* Today's Earthquakes in this country */}
          <div className="space-y-2 pt-2 border-t border-gray-200 dark:border-gray-800">
            <h4 className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
              Recent Seismic Activity in {countryName} ({countryQuakes.length})
            </h4>

            <div className="space-y-2 max-h-[180px] overflow-y-auto pr-1">
              {countryQuakes.map((eq) => {
                const badgeStyle = getMagnitudeBadgeStyle(eq.mag);
                return (
                  <div
                    key={eq.id}
                    onClick={() => {
                      onSelectEarthquake(eq);
                      onClose();
                    }}
                    className="flex items-center justify-between p-2.5 bg-gray-50 dark:bg-[#1a2744] hover:bg-gray-100 dark:hover:bg-[#223355] rounded-lg cursor-pointer transition"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={`w-10 h-7 flex items-center justify-center rounded text-xs font-bold font-mono shrink-0 ${badgeStyle.pillBg}`}
                      >
                        M {eq.mag.toFixed(1)}
                      </span>
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-gray-900 dark:text-white truncate">
                          {eq.locationName}
                        </div>
                        <div className="text-[10px] text-gray-500 dark:text-gray-400">
                          {eq.coordinates[2]} km depth • {formatRelativeTime(eq.time)}
                        </div>
                      </div>
                    </div>

                    <span className="text-[11px] text-blue-600 dark:text-blue-400 font-medium">
                      Inspect
                    </span>
                  </div>
                );
              })}

              {countryQuakes.length === 0 && (
                <div className="text-center py-4 text-xs text-gray-500">
                  No major (M4.5+) earthquakes recorded in {countryName} in the last 24 hours.
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end px-6 py-4 border-t border-gray-200 dark:border-gray-800 bg-gray-50/50 dark:bg-[#1a2744]">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-lg bg-gray-200 dark:bg-gray-800 hover:bg-gray-300 dark:hover:bg-gray-700 text-xs font-semibold text-gray-800 dark:text-gray-200 transition"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
