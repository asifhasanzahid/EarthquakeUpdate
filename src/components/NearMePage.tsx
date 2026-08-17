import React, { useState, useMemo, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import L from 'leaflet';
import {
  Navigation,
  MapPin,
  Shield,
  Phone,
  Building2,
  Share2,
  Copy,
  Check,
  AlertTriangle,
  RotateCcw,
  Maximize2,
  Minimize2,
  Layers,
  ChevronRight,
  ExternalLink,
  LifeBuoy,
  Clock,
  Compass,
} from 'lucide-react';
import { Earthquake } from '../types/earthquake';
import {
  getEmergencyContactInfo,
  getNearestHelpCenter,
  calculateDistanceKm,
  DisasterHelpCenter,
} from '../data/emergencyContacts';
import { TECTONIC_PLATES_GEOJSON } from '../data/tectonicPlates';

interface NearMePageProps {
  earthquakes: Earthquake[];
  onSelectEarthquake: (eq: Earthquake) => void;
  onNavigateHome: () => void;
  onOpenRecent: () => void;
  darkMode: boolean;
}

export const NearMePage: React.FC<NearMePageProps> = ({
  earthquakes,
  onSelectEarthquake,
  onNavigateHome,
  onOpenRecent,
  darkMode,
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const userLayerRef = useRef<L.LayerGroup | null>(null);

  // User location state
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [isLocating, setIsLocating] = useState<boolean>(false);
  const [selectedRadiusKm, setSelectedRadiusKm] = useState<number>(500);
  const [hasCopiedSOS, setHasCopiedSOS] = useState<boolean>(false);
  const [showTectonicPlates, setShowTectonicPlates] = useState<boolean>(true);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  // Default initial location: San Francisco / Global if permission pending
  const activeLat = userLocation?.lat ?? 37.7749;
  const activeLng = userLocation?.lng ?? -122.4194;

  // Request user location
  const handleGetLocation = () => {
    if (!navigator.geolocation) {
      setLocationError('Geolocation is not supported by your browser.');
      return;
    }

    setIsLocating(true);
    setLocationError(null);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
        setIsLocating(false);
      },
      (error) => {
        console.warn('Geolocation error:', error.message);
        setLocationError('Location access was denied or timed out. You can still explore regional proximity.');
        setIsLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  // Run initial location request
  useEffect(() => {
    handleGetLocation();
  }, []);

  // Nearest official disaster response command center
  const nearestHelpCenter = useMemo(() => {
    return getNearestHelpCenter(activeLat, activeLng);
  }, [activeLat, activeLng]);

  // Local emergency contact info for active location
  const localEmergency = useMemo(() => {
    return getEmergencyContactInfo(nearestHelpCenter.country);
  }, [nearestHelpCenter]);

  // Earthquakes sorted by distance from user
  const earthquakesWithDistance = useMemo(() => {
    return earthquakes
      .map((eq) => {
        const [lon, lat] = eq.coordinates;
        const distKm = calculateDistanceKm(activeLat, activeLng, lat, lon);
        return {
          ...eq,
          distanceKm: distKm,
        };
      })
      .filter((eq) => eq.distanceKm <= selectedRadiusKm)
      .sort((a, b) => a.distanceKm - b.distanceKm);
  }, [earthquakes, activeLat, activeLng, selectedRadiusKm]);

  // Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (mapInstanceRef.current) {
      mapInstanceRef.current.remove();
      mapInstanceRef.current = null;
    }

    const baseTileUrl =
      'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';
    const baseTileLayer = L.tileLayer(baseTileUrl, {
      attribution: 'Tiles © Esri',
      maxZoom: 17,
      minZoom: 1.8,
    });

    const referenceTileUrl =
      'https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}';
    const referenceTileLayer = L.tileLayer(referenceTileUrl, {
      attribution: '',
      maxZoom: 17,
      minZoom: 1.8,
      opacity: 0.85,
    });

    const map = L.map(mapContainerRef.current, {
      center: [activeLat, activeLng],
      zoom: userLocation ? 6 : 4,
      minZoom: 1.8,
      maxZoom: 14,
      worldCopyJump: true,
      layers: [baseTileLayer, referenceTileLayer],
      zoomControl: false,
      attributionControl: false,
    });

    L.control.zoom({ position: 'topleft' }).addTo(map);

    if (TECTONIC_PLATES_GEOJSON) {
      const tectonicGeoJson = L.geoJSON(TECTONIC_PLATES_GEOJSON as any, {
        style: {
          color: '#ef4444',
          weight: 2,
          opacity: 0.85,
          dashArray: '4, 4',
        },
      });
      tectonicGeoJson.addTo(map);
    }

    const uGroup = L.layerGroup().addTo(map);
    userLayerRef.current = uGroup;

    mapInstanceRef.current = map;

    // ResizeObserver for responsive dimension changes
    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && mapContainerRef.current) {
      let timeoutId: any = null;
      resizeObserver = new ResizeObserver(() => {
        if (timeoutId) clearTimeout(timeoutId);
        timeoutId = setTimeout(() => {
          if (mapInstanceRef.current) {
            mapInstanceRef.current.invalidateSize();
          }
        }, 100);
      });
      resizeObserver.observe(mapContainerRef.current);
    }

    return () => {
      if (resizeObserver) {
        resizeObserver.disconnect();
      }
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // Update Map layers when location or radius changes
  useEffect(() => {
    if (!mapInstanceRef.current || !userLayerRef.current) return;

    userLayerRef.current.clearLayers();

    // 1. User Location Radar Pin
    const userPinHtml = `
      <div class="relative flex items-center justify-center cursor-pointer" style="width: 50px; height: 50px;">
        <div class="absolute inset-0 rounded-full animate-ping bg-blue-500/40"></div>
        <div class="relative w-9 h-9 rounded-full bg-blue-600 border-2 border-white shadow-2xl flex items-center justify-center text-white ring-4 ring-blue-400/40">
          <span class="text-sm">📍</span>
        </div>
      </div>
    `;

    const userIcon = L.divIcon({
      html: userPinHtml,
      className: 'user-radar-pin',
      iconSize: [50, 50],
      iconAnchor: [25, 25],
      popupAnchor: [0, -25],
    });

    const userMarker = L.marker([activeLat, activeLng], { icon: userIcon });
    userMarker.bindPopup(`
      <div class="p-2.5 font-sans text-slate-900 leading-snug">
        <div class="text-xs font-bold text-blue-600">Your Current Position</div>
        <div class="text-xs text-slate-600 font-mono mt-0.5">${activeLat.toFixed(4)}°N, ${activeLng.toFixed(4)}°E</div>
        <div class="text-[11px] text-slate-500 mt-1">Radar Radius: ${selectedRadiusKm} km</div>
      </div>
    `);
    userLayerRef.current.addLayer(userMarker);

    // 2. Concentric Radar Range Rings (100km, 250km, 500km)
    [100, 250, selectedRadiusKm].forEach((radiusKm) => {
      const radiusCircle = L.circle([activeLat, activeLng], {
        radius: radiusKm * 1000,
        color: '#3b82f6',
        weight: radiusKm === selectedRadiusKm ? 2 : 1,
        fillColor: '#3b82f6',
        fillOpacity: radiusKm === selectedRadiusKm ? 0.05 : 0.02,
        dashArray: radiusKm === selectedRadiusKm ? undefined : '4, 4',
      });
      userLayerRef.current?.addLayer(radiusCircle);
    });

    // 3. Nearest Help Center Pin
    const helpCenterHtml = `
      <div class="relative flex items-center justify-center cursor-pointer" style="width: 40px; height: 40px;" title="${nearestHelpCenter.name}">
        <div class="w-8 h-8 rounded-lg bg-amber-500 text-slate-950 border-2 border-white shadow-xl flex items-center justify-center text-sm font-bold hover:scale-125 transition-transform">
          🏛️
        </div>
      </div>
    `;

    const helpCenterIcon = L.divIcon({
      html: helpCenterHtml,
      className: 'help-center-pin',
      iconSize: [40, 40],
      iconAnchor: [20, 20],
      popupAnchor: [0, -20],
    });

    const helpMarker = L.marker([nearestHelpCenter.lat, nearestHelpCenter.lng], {
      icon: helpCenterIcon,
    });

    helpMarker.bindPopup(`
      <div class="p-3 max-w-xs font-sans text-slate-900 leading-snug">
        <div class="text-[11px] font-bold text-amber-600 uppercase tracking-wider mb-1">
          🏛️ Nearest Official Disaster Center (${nearestHelpCenter.distanceKm} km)
        </div>
        <h4 class="font-bold text-sm text-slate-900 mb-1">${nearestHelpCenter.name}</h4>
        <p class="text-xs text-slate-600 mb-2">${nearestHelpCenter.address}</p>
        <div class="p-2 rounded-lg bg-amber-50 border border-amber-200">
          <div class="text-[11px] font-bold text-amber-900">Direct Hotline:</div>
          <a href="tel:${nearestHelpCenter.hotline.replace(/[^0-9+]/g, '')}" class="text-sm font-black text-amber-700 hover:underline">
            📞 ${nearestHelpCenter.hotline}
          </a>
        </div>
      </div>
    `);

    userLayerRef.current.addLayer(helpMarker);

    // 4. Nearby Earthquakes Pins
    earthquakesWithDistance.forEach((eq) => {
      const [lon, lat] = eq.coordinates;
      const isClose = eq.distanceKm <= 100;
      const markerColor = eq.mag >= 6.0 ? '#ef4444' : eq.mag >= 4.5 ? '#f97316' : '#22c55e';

      const eqHtml = `
        <div class="relative flex items-center justify-center cursor-pointer group" style="width: 36px; height: 36px;">
          ${
            isClose
              ? `<div class="absolute inset-0 rounded-full animate-ping" style="background-color: ${markerColor}; opacity: 0.5;"></div>`
              : ''
          }
          <div class="w-7 h-7 rounded-full flex items-center justify-center border-2 border-white shadow-lg text-white font-bold text-[10px]" style="background-color: ${markerColor};">
            M${eq.mag.toFixed(1)}
          </div>
        </div>
      `;

      const eqIcon = L.divIcon({
        html: eqHtml,
        className: 'nearby-eq-pin',
        iconSize: [36, 36],
        iconAnchor: [18, 18],
        popupAnchor: [0, -18],
      });

      const eqMarker = L.marker([lat, lon], { icon: eqIcon });

      eqMarker.bindPopup(`
        <div class="p-3 max-w-xs font-sans text-slate-900 leading-snug">
          <div class="flex items-center justify-between gap-2 mb-1.5 pb-1.5 border-b border-slate-200">
            <span class="px-2 py-0.5 rounded text-xs font-bold text-white" style="background-color: ${markerColor}">
              M ${eq.mag.toFixed(1)}
            </span>
            <span class="text-xs font-bold text-blue-600 font-mono">${eq.distanceKm} km away</span>
          </div>
          <h4 class="font-bold text-sm text-slate-900 mb-1">${eq.place}</h4>
          <div class="text-xs text-slate-600 mb-2">
            <div>• Depth: ${Math.round(eq.coordinates[2])} km</div>
            <div>• Time: ${new Date(eq.time).toUTCString()}</div>
          </div>
          <button id="inspect-near-${eq.id}" class="w-full py-1.5 px-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-colors cursor-pointer shadow">
            Inspect Full Event Details →
          </button>
        </div>
      `);

      eqMarker.on('popupopen', () => {
        const btn = document.getElementById(`inspect-near-${eq.id}`);
        if (btn) {
          btn.onclick = () => onSelectEarthquake(eq);
        }
      });

      eqMarker.on('click', () => onSelectEarthquake(eq));

      userLayerRef.current?.addLayer(eqMarker);
    });

    mapInstanceRef.current.flyTo([activeLat, activeLng], userLocation ? 6 : 4, { duration: 1 });
  }, [activeLat, activeLng, selectedRadiusKm, earthquakesWithDistance, nearestHelpCenter, onSelectEarthquake]);

  // Copy SOS Location Message
  const handleCopySOSMessage = () => {
    const message = `EMERGENCY SEISMIC SOS: I am located at Coordinates: ${activeLat.toFixed(5)}°N, ${activeLng.toFixed(5)}°E. Nearest Disaster Command Center: ${nearestHelpCenter.name} (Hotline: ${nearestHelpCenter.hotline}). Local Emergency Service: ${localEmergency.emergencyNumber}. Please send search & rescue / check on me.`;
    navigator.clipboard.writeText(message);
    setHasCopiedSOS(true);
    setTimeout(() => setHasCopiedSOS(false), 3500);
  };

  const handleResetView = () => {
    if (!mapInstanceRef.current) return;
    mapInstanceRef.current.flyTo([activeLat, activeLng], 6, { duration: 1 });
  };

  const toggleFullscreen = () => {
    if (!mapContainerRef.current) return;
    if (!isFullscreen) {
      if (mapContainerRef.current.requestFullscreen) {
        mapContainerRef.current.requestFullscreen();
      }
      setIsFullscreen(true);
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      }
      setIsFullscreen(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-[#0b1120] dark:text-slate-100 font-sans transition-colors duration-300 bg-seismic-grid">
      {/* Header Bar */}
      <div className="border-b border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-[#0b1120]/90 backdrop-blur-md sticky top-14 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <button onClick={onNavigateHome} className="hover:text-blue-600 dark:hover:text-blue-400 font-medium transition-colors cursor-pointer">
              Home
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400 dark:text-slate-600" />
            <span className="text-slate-900 dark:text-slate-200 font-semibold">Near Me Seismic Radar & Emergency Centers</span>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleGetLocation}
              disabled={isLocating}
              className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-colors flex items-center gap-1.5 cursor-pointer shadow-xs shadow-blue-600/20"
            >
              <Navigation className={`w-3.5 h-3.5 ${isLocating ? 'animate-spin' : ''}`} />
              <span>{isLocating ? 'Detecting GPS...' : 'Refresh My Location'}</span>
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* Title Banner */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-100 dark:bg-blue-500/10 border border-blue-200 dark:border-blue-500/20 text-blue-700 dark:text-blue-400 text-xs font-semibold mb-2">
              <Compass className="w-3.5 h-3.5" />
              <span>Personalized Radius Proximity & Disaster Command Hub</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
              Near Me Earthquake Radar & Nearest Help Center
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-3xl">
              Real-time proximity radar scanning your immediate geographic radius for active seismic events,
              connected directly to your nearest official government disaster agency and civil defense hotlines.
            </p>
          </div>
        </div>

        {/* Location Permission Note if error */}
        {locationError && (
          <div className="p-3.5 rounded-xl bg-amber-100 dark:bg-amber-950/30 border border-amber-300 dark:border-amber-500/30 text-xs text-amber-800 dark:text-amber-200 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 flex-shrink-0" />
            <span>{locationError}</span>
          </div>
        )}

        {/* Interactive Near Me Radar Map */}
        <div
          id="near-me-map-container"
          className="relative w-full rounded-2xl overflow-hidden shadow-lg border border-slate-200 dark:border-slate-800 bg-slate-950"
        >
          {/* Top Map Control Bar */}
          <div className="absolute top-3 right-3 z-[400] flex items-center gap-2">
            <button
              onClick={handleResetView}
              className="h-9 px-3 rounded-lg bg-white/90 dark:bg-slate-900/85 backdrop-blur-md text-slate-700 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white hover:bg-white dark:hover:bg-slate-800 text-xs font-medium border border-slate-200 dark:border-slate-700 shadow-lg flex items-center gap-1.5 cursor-pointer"
              title="Center on My Location"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Center</span>
            </button>

            <button
              onClick={toggleFullscreen}
              className="w-9 h-9 rounded-lg bg-white/90 dark:bg-slate-900/85 backdrop-blur-md text-slate-700 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white hover:bg-white dark:hover:bg-slate-800 flex items-center justify-center border border-slate-200 dark:border-slate-700 shadow-lg cursor-pointer"
              title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>
          </div>

          {/* Map Overlay Badge */}
          <div className="absolute top-3 left-14 z-[400] hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/90 dark:bg-slate-900/85 backdrop-blur-md border border-slate-200 dark:border-slate-700 shadow-lg text-xs">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
            </span>
            <span className="text-slate-900 dark:text-white font-bold">{earthquakesWithDistance.length} Events</span>
            <span className="text-slate-400 dark:text-slate-500">•</span>
            <span className="text-slate-600 dark:text-slate-400 font-medium">within {selectedRadiusKm} km radius</span>
          </div>

          <div
            ref={mapContainerRef}
            className="w-full h-[400px] sm:h-[460px] md:h-[500px] bg-slate-950"
          />
        </div>

        {/* Radius Filter & SOS Trigger Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 p-4 rounded-xl bg-white dark:bg-[#131f37] border border-slate-200/90 dark:border-slate-800 shadow-xs items-center">
          <div className="sm:col-span-8 flex flex-wrap items-center gap-2">
            <span className="text-xs text-slate-600 dark:text-slate-400 font-medium mr-2">Radar Range:</span>
            {[50, 100, 250, 500, 1000].map((radius) => (
              <button
                key={radius}
                onClick={() => setSelectedRadiusKm(radius)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  selectedRadiusKm === radius
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'bg-slate-100 dark:bg-slate-950 text-slate-700 dark:text-slate-400 border border-slate-200 dark:border-slate-800 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {radius} km
              </button>
            ))}
          </div>

          <div className="sm:col-span-4 flex justify-end">
            <button
              onClick={handleCopySOSMessage}
              className="w-full sm:w-auto px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-bold transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-xs shadow-red-600/20"
            >
              {hasCopiedSOS ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              <span>{hasCopiedSOS ? 'SOS Message Copied!' : 'Copy GPS Emergency SOS'}</span>
            </button>
          </div>
        </div>

        {/* Split Grid: Nearest Help Center (Left) & Nearby Earthquakes (Right) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Nearest Disaster Help Center (5 cols) */}
          <div className="lg:col-span-5 space-y-4">
            <div className="p-6 rounded-2xl bg-amber-50/80 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-500/30 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-amber-700 dark:text-amber-400 text-xs font-bold uppercase tracking-wider">
                  <Building2 className="w-4 h-4" />
                  <span>Nearest Government Help Center</span>
                </div>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-500/40">
                  {nearestHelpCenter.distanceKm} km away
                </span>
              </div>

              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">{nearestHelpCenter.name}</h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">{nearestHelpCenter.address}</p>
              </div>

              {/* Direct Hotlines */}
              <div className="space-y-2 pt-2 border-t border-amber-200 dark:border-amber-500/20">
                <div className="p-3 rounded-xl bg-white dark:bg-slate-950/80 border border-amber-200/80 dark:border-slate-800 flex items-center justify-between shadow-2xs">
                  <div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">Official 24/7 Hotline</div>
                    <div className="text-sm font-bold text-amber-700 dark:text-amber-400 font-mono">{nearestHelpCenter.hotline}</div>
                  </div>
                  <a
                    href={`tel:${nearestHelpCenter.hotline.replace(/[^0-9+]/g, '')}`}
                    className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer shadow-2xs"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    <span>Call Center</span>
                  </a>
                </div>

                <div className="p-3 rounded-xl bg-white dark:bg-slate-950/80 border border-red-200/80 dark:border-slate-800 flex items-center justify-between shadow-2xs">
                  <div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">National Emergency Line</div>
                    <div className="text-base font-black text-red-600 dark:text-red-400 font-mono">{localEmergency.emergencyNumber}</div>
                  </div>
                  <a
                    href={`tel:${localEmergency.emergencyNumber.replace(/[^0-9]/g, '')}`}
                    className="px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer shadow-2xs"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    <span>SOS 911/112</span>
                  </a>
                </div>
              </div>

              {/* Services offered */}
              <div className="pt-2 border-t border-amber-200 dark:border-amber-500/20">
                <div className="text-xs text-slate-800 dark:text-slate-300 font-bold mb-1.5">Available Services:</div>
                <ul className="space-y-1 text-xs text-slate-600 dark:text-slate-400">
                  {nearestHelpCenter.services.map((svc, idx) => (
                    <li key={idx} className="flex items-center gap-1.5">
                      <span className="text-amber-600 dark:text-amber-400">•</span>
                      <span>{svc}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Right Column: List of Earthquakes in Selected Radius (7 cols) */}
          <div className="lg:col-span-7 space-y-3">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-medium px-1">
              <span>Nearby Earthquakes ({earthquakesWithDistance.length})</span>
              <span>Sorted by closest proximity</span>
            </div>

            {earthquakesWithDistance.length === 0 ? (
              <div className="p-8 rounded-2xl bg-white dark:bg-[#131f37] border border-slate-200/90 dark:border-slate-800 text-center space-y-2 shadow-xs">
                <Shield className="w-8 h-8 text-emerald-500 mx-auto" />
                <h4 className="text-base font-bold text-slate-900 dark:text-white">No Recent Earthquakes within {selectedRadiusKm} km</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                  Your current perimeter is quiet. Try increasing the radar range to 500 km or 1000 km to observe wider regional fault activity.
                </p>
              </div>
            ) : (
              <div className="space-y-3 max-h-[650px] overflow-y-auto pr-1">
                {earthquakesWithDistance.map((eq) => {
                  const isVeryClose = eq.distanceKm <= 100;
                  const magColor = eq.mag >= 6.0 ? '#ef4444' : eq.mag >= 4.5 ? '#f97316' : '#22c55e';

                  return (
                    <div
                      key={eq.id}
                      onClick={() => onSelectEarthquake(eq)}
                      className={`p-4 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-4 ${
                        isVeryClose
                          ? 'bg-red-50/70 dark:bg-red-950/20 border-red-300 dark:border-red-500/40 hover:border-red-500 shadow-2xs'
                          : 'bg-white dark:bg-[#131f37] border-slate-200/90 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/60 shadow-2xs'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-mono font-bold text-sm flex-shrink-0 shadow-2xs"
                          style={{ backgroundColor: magColor }}
                        >
                          M{eq.mag.toFixed(1)}
                        </div>
                        <div className="min-w-0">
                          <h4 className="text-sm font-bold text-slate-900 dark:text-white truncate">{eq.place}</h4>
                          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                            <Clock className="w-3 h-3 text-slate-400 dark:text-slate-500" />
                            <span>{new Date(eq.time).toUTCString().replace('GMT', 'UTC')}</span>
                            <span>•</span>
                            <span>Depth {Math.round(eq.coordinates[2])} km</span>
                          </div>
                        </div>
                      </div>

                      <div className="text-right flex-shrink-0">
                        <div className="text-xs font-mono font-bold text-blue-600 dark:text-blue-400">
                          {eq.distanceKm} km
                        </div>
                        <div className="text-[10px] text-slate-400 dark:text-slate-500">
                          away from you
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
