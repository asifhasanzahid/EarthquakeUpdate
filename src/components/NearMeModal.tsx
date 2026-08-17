import React, { useState, useEffect } from 'react';
import { Earthquake } from '../types/earthquake';
import { calculateDistanceKm, formatRelativeTime, getMagnitudeBadgeStyle } from '../services/earthquakeService';
import { MapPin, Navigation, X, AlertCircle, Compass, CheckCircle2 } from 'lucide-react';

interface NearMeModalProps {
  earthquakes: Earthquake[];
  isOpen: boolean;
  onClose: () => void;
  onSelectEarthquake: (eq: Earthquake) => void;
}

export const NearMeModal: React.FC<NearMeModalProps> = ({
  earthquakes,
  isOpen,
  onClose,
  onSelectEarthquake,
}) => {
  const [userLocation, setUserLocation] = useState<{ lat: number; lon: number; name: string } | null>(null);
  const [isLoadingLocation, setIsLoadingLocation] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [maxDistanceRadius, setMaxDistanceRadius] = useState<number>(3000);

  const requestGeolocation = () => {
    setIsLoadingLocation(true);
    setErrorMsg(null);

    if (!navigator.geolocation) {
      setErrorMsg('Geolocation is not supported by your browser.');
      setIsLoadingLocation(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserLocation({
          lat: pos.coords.latitude,
          lon: pos.coords.longitude,
          name: 'Your Current Location',
        });
        setIsLoadingLocation(false);
      },
      (err) => {
        console.warn('Geolocation error:', err);
        setErrorMsg('Location access was denied. You can select a quick preset city below.');
        setIsLoadingLocation(false);
      },
      { timeout: 8000 }
    );
  };

  const setPresetLocation = (name: string, lat: number, lon: number) => {
    setUserLocation({ name, lat, lon });
    setErrorMsg(null);
  };

  // Calculate distances for earthquakes
  const nearbyQuakes = React.useMemo(() => {
    if (!userLocation) return [];

    return earthquakes
      .map((eq) => {
        const [lon, lat] = eq.coordinates;
        const dist = calculateDistanceKm(userLocation.lat, userLocation.lon, lat, lon);
        return {
          ...eq,
          distanceFromUserKm: dist,
        };
      })
      .filter((eq) => eq.distanceFromUserKm <= maxDistanceRadius)
      .sort((a, b) => (a.distanceFromUserKm || 0) - (b.distanceFromUserKm || 0));
  }, [earthquakes, userLocation, maxDistanceRadius]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div
        className="relative w-full max-w-2xl bg-white dark:bg-[#131f37] border border-gray-200 dark:border-gray-800 rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-800 bg-gray-50/50 dark:bg-[#1a2744]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-red-500/10 text-red-600 dark:text-red-400 flex items-center justify-center">
              <MapPin className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-gray-900 dark:text-white">
                Earthquakes Near Me
              </h3>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Find seismic activity closest to your exact location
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

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-6 text-gray-800 dark:text-gray-200">
          {/* Location Action Bar */}
          <div className="bg-gray-50 dark:bg-[#1a2744] p-4 rounded-xl border border-gray-200 dark:border-gray-700/60 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="text-center sm:text-left">
              <div className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">
                Active Location Reference
              </div>
              <div className="text-sm font-bold text-gray-900 dark:text-white flex items-center justify-center sm:justify-start gap-1.5 mt-0.5">
                <Compass className="w-4 h-4 text-red-500" />
                <span>
                  {userLocation
                    ? `${userLocation.name} (${userLocation.lat.toFixed(2)}°, ${userLocation.lon.toFixed(2)}°)`
                    : 'No location selected yet'}
                </span>
              </div>
            </div>

            <button
              onClick={requestGeolocation}
              disabled={isLoadingLocation}
              className="w-full sm:w-auto px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-bold flex items-center justify-center gap-2 shadow-sm transition shrink-0"
            >
              <Navigation className={`w-4 h-4 ${isLoadingLocation ? 'animate-spin' : ''}`} />
              <span>{isLoadingLocation ? 'Locating...' : 'Use My GPS Location'}</span>
            </button>
          </div>

          {errorMsg && (
            <div className="flex items-center gap-2 p-3 bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-900 rounded-lg text-xs">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Quick City Presets */}
          <div>
            <div className="text-xs font-semibold text-gray-500 dark:text-gray-400 mb-2">
              Or pick a major seismic zone:
            </div>
            <div className="flex flex-wrap gap-2">
              {[
                { name: 'Tokyo, Japan', lat: 35.6762, lon: 139.6503, flag: '🇯🇵' },
                { name: 'Jakarta, Indonesia', lat: -6.2088, lon: 106.8456, flag: '🇮🇩' },
                { name: 'Los Angeles, USA', lat: 34.0522, lon: -118.2437, flag: '🇺🇸' },
                { name: 'San Francisco, USA', lat: 37.7749, lon: -122.4194, flag: '🇺🇸' },
                { name: 'Manila, Philippines', lat: 14.5995, lon: 120.9842, flag: '🇵🇭' },
                { name: 'Santiago, Chile', lat: -33.4489, lon: -70.6693, flag: '🇨🇱' },
                { name: 'Istanbul, Turkey', lat: 41.0082, lon: 28.9784, flag: '🇹🇷' },
                { name: 'Wellington, NZ', lat: -41.2865, lon: 174.7762, flag: '🇳🇿' },
              ].map((city) => (
                <button
                  key={city.name}
                  onClick={() => setPresetLocation(city.name, city.lat, city.lon)}
                  className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-800 dark:text-gray-200 border border-gray-200 dark:border-gray-700 transition flex items-center gap-1.5"
                >
                  <span>{city.flag}</span>
                  <span>{city.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Results List */}
          {userLocation && (
            <div>
              <div className="flex items-center justify-between mb-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                  Closest Earthquakes ({nearbyQuakes.length} detected within {maxDistanceRadius} km)
                </h4>
                <select
                  value={maxDistanceRadius}
                  onChange={(e) => setMaxDistanceRadius(Number(e.target.value))}
                  className="text-xs bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded px-2 py-1"
                >
                  <option value="500">Within 500 km</option>
                  <option value="1500">Within 1,500 km</option>
                  <option value="3000">Within 3,000 km</option>
                  <option value="8000">Within 8,000 km</option>
                  <option value="20000">Worldwide (All)</option>
                </select>
              </div>

              <div className="space-y-2.5 max-h-[300px] overflow-y-auto pr-1">
                {nearbyQuakes.map((eq) => {
                  const badgeStyle = getMagnitudeBadgeStyle(eq.mag);
                  const isFeltLikely =
                    (eq.distanceFromUserKm || 0) <= 250 ||
                    (eq.mag >= 6.5 && (eq.distanceFromUserKm || 0) <= 800);

                  return (
                    <div
                      key={eq.id}
                      onClick={() => {
                        onSelectEarthquake(eq);
                        onClose();
                      }}
                      className="flex items-center justify-between p-3 bg-gray-50 dark:bg-[#1a2744] hover:bg-gray-100 dark:hover:bg-[#233355] rounded-xl border border-gray-200 dark:border-gray-700/80 cursor-pointer transition"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={`w-12 h-9 flex items-center justify-center rounded-lg text-xs font-bold font-mono shrink-0 ${badgeStyle.pillBg}`}
                        >
                          M {eq.mag.toFixed(1)}
                        </span>
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-gray-900 dark:text-white truncate flex items-center gap-1.5">
                            <span>{eq.flagEmoji}</span>
                            <span>{eq.locationName}</span>
                          </div>
                          <div className="text-[11px] text-gray-500 dark:text-gray-400 mt-0.5">
                            {formatRelativeTime(eq.time)} • {eq.coordinates[2]} km depth
                          </div>
                        </div>
                      </div>

                      <div className="text-right shrink-0 pl-3">
                        <div className="text-xs font-bold text-blue-600 dark:text-blue-400 font-mono">
                          {eq.distanceFromUserKm?.toLocaleString()} km away
                        </div>
                        <div className="text-[10px] mt-0.5 font-semibold">
                          {isFeltLikely ? (
                            <span className="text-amber-500">Shaking likely felt</span>
                          ) : (
                            <span className="text-gray-400">Unlikely felt</span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}

                {nearbyQuakes.length === 0 && (
                  <div className="text-center py-8 text-xs text-gray-500">
                    No recent earthquakes within {maxDistanceRadius} km of your selected location.
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
