import React, { useState, useMemo } from 'react';
import { Earthquake } from '../types/earthquake';
import { formatRelativeTime, getMagnitudeBadgeStyle } from '../services/earthquakeService';
import { Search, X, MapPin, SlidersHorizontal, Clock } from 'lucide-react';

interface SearchModalProps {
  earthquakes: Earthquake[];
  isOpen: boolean;
  onClose: () => void;
  onSelectEarthquake: (eq: Earthquake) => void;
}

export const SearchModal: React.FC<SearchModalProps> = ({
  earthquakes,
  isOpen,
  onClose,
  onSelectEarthquake,
}) => {
  const [query, setQuery] = useState('');
  const [minMag, setMinMag] = useState<number>(0);

  const searchResults = useMemo(() => {
    const q = query.toLowerCase().trim();
    if (!q && minMag === 0) return earthquakes.slice(0, 15);

    return earthquakes.filter((eq) => {
      if (eq.mag < minMag) return false;
      if (!q) return true;
      return (
        eq.place.toLowerCase().includes(q) ||
        eq.country.toLowerCase().includes(q) ||
        eq.locationName.toLowerCase().includes(q) ||
        eq.tectonicPlate.toLowerCase().includes(q) ||
        eq.code.toLowerCase().includes(q)
      );
    });
  }, [earthquakes, query, minMag]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center p-4 pt-16 sm:pt-24 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div
        className="relative w-full max-w-2xl bg-white dark:bg-[#131f37] border border-gray-200 dark:border-gray-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[80vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input Bar */}
        <div className="p-4 border-b border-gray-200 dark:border-gray-800 bg-gray-50/50 dark:bg-[#1a2744]">
          <div className="flex items-center gap-3">
            <Search className="w-5 h-5 text-gray-400 shrink-0" />
            <input
              type="text"
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by city, country (e.g. Indonesia, Japan, California), or fault..."
              className="w-full bg-transparent border-none outline-none text-sm sm:text-base text-gray-900 dark:text-white placeholder-gray-400 font-medium"
            />
            {query && (
              <button onClick={() => setQuery('')} className="p-1 text-gray-400 hover:text-gray-600">
                <X className="w-4 h-4" />
              </button>
            )}
            <button
              onClick={onClose}
              className="px-2.5 py-1 text-xs font-semibold rounded bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300"
            >
              ESC
            </button>
          </div>

          {/* Quick Filter Tags */}
          <div className="flex flex-wrap items-center gap-2 mt-3 text-xs">
            <span className="text-gray-400 text-[11px] font-semibold">Quick Filters:</span>
            {['Indonesia', 'Japan', 'Papua New Guinea', 'Vanuatu', 'United States', 'Chile'].map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setQuery(c)}
                className="px-2 py-0.5 rounded-full bg-gray-100 dark:bg-gray-800 hover:bg-blue-50 dark:hover:bg-blue-900/30 text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-700 text-[11px]"
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        {/* Results Body */}
        <div className="p-4 overflow-y-auto space-y-2">
          <div className="text-[11px] font-bold text-gray-400 uppercase tracking-wider px-2 mb-2">
            Matching Earthquakes ({searchResults.length})
          </div>

          {searchResults.map((eq) => {
            const badgeStyle = getMagnitudeBadgeStyle(eq.mag);
            return (
              <div
                key={eq.id}
                onClick={() => {
                  onSelectEarthquake(eq);
                  onClose();
                }}
                className="flex items-center justify-between p-3 rounded-xl hover:bg-gray-100 dark:hover:bg-[#1e2e4f] cursor-pointer transition border border-transparent hover:border-gray-200 dark:hover:border-gray-700"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`w-12 h-8 flex items-center justify-center rounded-lg text-xs font-bold font-mono shrink-0 ${badgeStyle.pillBg}`}
                  >
                    M {eq.mag.toFixed(1)}
                  </span>
                  <div className="min-w-0">
                    <div className="text-xs sm:text-sm font-bold text-gray-900 dark:text-white truncate flex items-center gap-1.5">
                      <span>{eq.flagEmoji}</span>
                      <span>{eq.locationName}</span>
                    </div>
                    <div className="text-[11px] text-gray-500 dark:text-gray-400 truncate">
                      {eq.place} • {eq.coordinates[2]} km depth
                    </div>
                  </div>
                </div>

                <div className="text-right shrink-0 pl-2 text-[11px] text-gray-400 font-mono">
                  {formatRelativeTime(eq.time)}
                </div>
              </div>
            );
          })}

          {searchResults.length === 0 && (
            <div className="text-center py-12 text-gray-500 text-xs">
              No earthquakes matched &quot;{query}&quot;. Try searching for another country or region.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
