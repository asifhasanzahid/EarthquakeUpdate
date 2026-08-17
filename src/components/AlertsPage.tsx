import React, { useState, useMemo, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import L from 'leaflet';
import {
  Bell,
  Radio,
  Zap,
  Volume2,
  VolumeX,
  ShieldAlert,
  AlertTriangle,
  Waves,
  Phone,
  Layers,
  RotateCcw,
  Maximize2,
  Minimize2,
  ChevronRight,
  ExternalLink,
  Info,
  Clock,
  MapPin,
} from 'lucide-react';
import { Earthquake } from '../types/earthquake';
import { TECTONIC_PLATES_GEOJSON } from '../data/tectonicPlates';
import { getEmergencyContactInfo } from '../data/emergencyContacts';

interface AlertsPageProps {
  earthquakes: Earthquake[];
  onSelectEarthquake: (eq: Earthquake) => void;
  onNavigateHome: () => void;
  onOpenRecent: () => void;
  darkMode: boolean;
}

export const AlertsPage: React.FC<AlertsPageProps> = ({
  earthquakes,
  onSelectEarthquake,
  onNavigateHome,
  onOpenRecent,
  darkMode,
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const alertLayersRef = useRef<L.LayerGroup | null>(null);

  const [minAlertMag, setMinAlertMag] = useState<number>(4.5);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(false);
  const [simulatedAlertActive, setSimulatedAlertActive] = useState<boolean>(false);
  const [simulatedCountdown, setSimulatedCountdown] = useState<number>(18);
  const [activeAlertFilter, setActiveAlertFilter] = useState<'all' | 'severe' | 'tsunami'>('all');
  const [showTectonicPlates, setShowTectonicPlates] = useState<boolean>(true);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  // Filter significant events that qualify for public early alerts (Mag >= minAlertMag)
  const alertEarthquakes = useMemo(() => {
    return earthquakes
      .filter((eq) => {
        if (eq.mag < minAlertMag) return false;
        if (activeAlertFilter === 'severe') return eq.mag >= 6.0;
        if (activeAlertFilter === 'tsunami') return eq.tsunami === 1 || eq.mag >= 6.5;
        return true;
      })
      .sort((a, b) => b.time - a.time);
  }, [earthquakes, minAlertMag, activeAlertFilter]);

  // Audio Beep using standard Web Audio API
  const playAlertSiren = () => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(880, audioCtx.currentTime); // A5
      osc.frequency.exponentialRampToValueAtTime(440, audioCtx.currentTime + 0.4);

      gain.gain.setValueAtTime(0.3, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.5);

      osc.connect(gain);
      gain.connect(audioCtx.destination);

      osc.start();
      osc.stop(audioCtx.currentTime + 0.5);
    } catch (err) {
      console.warn('AudioContext not allowed without user gesture');
    }
  };

  // Trigger Simulated EEW Broadcast
  const handleTriggerSimulatedEEW = () => {
    setSimulatedAlertActive(true);
    setSimulatedCountdown(22);
    if (soundEnabled) {
      playAlertSiren();
    }

    const interval = setInterval(() => {
      setSimulatedCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          setSimulatedAlertActive(false);
          return 0;
        }
        if (soundEnabled && prev % 4 === 0) {
          playAlertSiren();
        }
        return prev - 1;
      });
    }, 1000);
  };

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
      center: [20, 0],
      zoom: 2.2,
      minZoom: 1.8,
      maxZoom: 12,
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

    const alertGroup = L.layerGroup().addTo(map);
    alertLayersRef.current = alertGroup;

    mapInstanceRef.current = map;

    // ResizeObserver for responsive map sizing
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

  // Render Alert Markers & Expanding Warning Radii on Map
  useEffect(() => {
    if (!mapInstanceRef.current || !alertLayersRef.current) return;

    alertLayersRef.current.clearLayers();

    alertEarthquakes.forEach((eq) => {
      const [lon, lat, depth] = eq.coordinates;
      const isSevere = eq.mag >= 6.0;
      const hasTsunami = eq.tsunami === 1;

      const ringColor = isSevere ? '#ef4444' : hasTsunami ? '#06b6d4' : '#f59e0b';
      const warningRadiusMeters = eq.mag * 45000; // ~200-400km shake radius

      // 1. Shake Warning Area Ring
      const warningCircle = L.circle([lat, lon], {
        radius: warningRadiusMeters,
        color: ringColor,
        weight: 1.5,
        fillColor: ringColor,
        fillOpacity: isSevere ? 0.15 : 0.08,
        dashArray: '4, 4',
      });
      alertLayersRef.current?.addLayer(warningCircle);

      // 2. Center Alert Pin
      const iconHtml = `
        <div class="relative flex items-center justify-center cursor-pointer group" style="width: 44px; height: 44px;">
          <div class="absolute inset-0 rounded-full animate-ping" style="background-color: ${ringColor}; opacity: 0.5;"></div>
          <div class="relative w-8 h-8 rounded-full flex items-center justify-center border-2 border-white shadow-xl ${
            isSevere ? 'bg-red-600 ring-4 ring-red-500/50' : hasTsunami ? 'bg-cyan-600 ring-4 ring-cyan-500/50' : 'bg-amber-600'
          }">
            <span class="text-[10px] font-bold text-white leading-none select-none">M${eq.mag.toFixed(1)}</span>
          </div>
        </div>
      `;

      const customIcon = L.divIcon({
        html: iconHtml,
        className: 'alert-pulse-pin',
        iconSize: [44, 44],
        iconAnchor: [22, 22],
        popupAnchor: [0, -22],
      });

      const marker = L.marker([lat, lon], { icon: customIcon });

      const emergency = getEmergencyContactInfo(eq.place, eq.countryCode);

      const popupHtml = `
        <div class="p-3 max-w-xs font-sans text-slate-900 leading-snug">
          <div class="flex items-center justify-between gap-2 mb-2 pb-2 border-b border-slate-200">
            <span class="px-2.5 py-0.5 rounded text-xs font-bold text-white ${
              isSevere ? 'bg-red-600' : 'bg-amber-600'
            }">
              🚨 M ${eq.mag.toFixed(1)} Alert
            </span>
            <span class="text-xs text-slate-500">${Math.round(depth)} km depth</span>
          </div>
          <h4 class="font-bold text-sm text-slate-900 mb-1">${eq.place}</h4>
          <div class="text-xs text-slate-600 mb-2">
            <div>• Time: ${new Date(eq.time).toUTCString()}</div>
            ${hasTsunami ? '<div class="text-cyan-700 font-bold">• 🌊 Tsunami Warning Active</div>' : ''}
          </div>
          <div class="p-2 rounded-lg bg-red-50 border border-red-200 mb-2">
            <div class="text-[11px] font-bold text-red-900">National Emergency: ${emergency.emergencyNumber}</div>
            <div class="text-[11px] text-red-700 font-mono">Agency: ${emergency.disasterAgency.acronym}</div>
          </div>
          <button id="alert-inspect-${eq.id}" class="w-full py-1.5 px-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-colors cursor-pointer shadow">
            Inspect Full Seismic Telemetry →
          </button>
        </div>
      `;

      marker.bindPopup(popupHtml);

      marker.on('popupopen', () => {
        const btn = document.getElementById(`alert-inspect-${eq.id}`);
        if (btn) {
          btn.onclick = () => {
            onSelectEarthquake(eq);
          };
        }
      });

      marker.on('click', () => {
        onSelectEarthquake(eq);
      });

      alertLayersRef.current?.addLayer(marker);
    });
  }, [alertEarthquakes, onSelectEarthquake]);

  const handleResetMap = () => {
    if (!mapInstanceRef.current) return;
    mapInstanceRef.current.flyTo([20, 0], 2.2, { duration: 1 });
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
            <span className="text-slate-900 dark:text-slate-200 font-semibold">Real-Time Seismic Alerts & Tsunami Warnings</span>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setSoundEnabled(!soundEnabled)}
              className={`px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer shadow-2xs ${
                soundEnabled
                  ? 'bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-500/40'
                  : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
              title="Toggle Audio Siren for Critical Warnings"
            >
              {soundEnabled ? <Volume2 className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" /> : <VolumeX className="w-3.5 h-3.5" />}
              <span>Audio Alert {soundEnabled ? 'ON' : 'OFF'}</span>
            </button>

            <button
              onClick={handleTriggerSimulatedEEW}
              className="px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-bold transition-colors flex items-center gap-1.5 cursor-pointer shadow-xs shadow-red-600/20"
            >
              <Zap className="w-3.5 h-3.5" />
              <span>Simulate EEW Broadcast</span>
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* Simulated EEW Banner if active */}
        <AnimatePresence>
          {simulatedAlertActive && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="p-5 rounded-2xl bg-red-950/90 border-2 border-red-500 shadow-2xl shadow-red-500/20 text-white space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-red-600 flex items-center justify-center animate-bounce shadow-lg">
                    <ShieldAlert className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <div className="text-xs font-mono font-bold text-red-300 uppercase tracking-wider">
                      EARTHQUAKE EARLY WARNING (EEW)
                    </div>
                    <h2 className="text-lg font-bold text-white">
                      Violent Ground Motion Expected in {simulatedCountdown} Seconds
                    </h2>
                  </div>
                </div>

                <div className="text-right">
                  <div className="text-3xl font-mono font-black text-red-400">{simulatedCountdown}s</div>
                  <div className="text-[11px] text-red-300 font-medium">Estimated S-Wave Arrival</div>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-black/40 border border-red-500/40 text-xs text-red-100 font-medium flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-red-400 flex-shrink-0" />
                <span>DROP, COVER, AND HOLD ON IMMEDIATELY. Protect your head and neck. Extinguish open flames.</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Title Banner */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-100 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 text-red-700 dark:text-red-400 text-xs font-semibold mb-2">
              <Radio className="w-3.5 h-3.5 animate-pulse" />
              <span>Real-Time International Alert Network (USGS / PTWC / EMSC)</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
              Seismic Warning Center & Rapid Bulletins
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-3xl">
              Live automated detection of high-magnitude earthquakes (M4.5+), coastal tsunami advisories,
              and calculated strong shaking radii across the globe.
            </p>
          </div>
        </div>

        {/* Interactive Global Alerts Map */}
        <div
          id="alerts-global-map-container"
          className="relative w-full rounded-2xl overflow-hidden shadow-lg border border-slate-200 dark:border-slate-800 bg-slate-950"
        >
          {/* Top Map Control Bar */}
          <div className="absolute top-3 right-3 z-[400] flex items-center gap-2">
            <button
              onClick={handleResetMap}
              className="h-9 px-3 rounded-lg bg-white/90 dark:bg-slate-900/85 backdrop-blur-md text-slate-700 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white hover:bg-white dark:hover:bg-slate-800 text-xs font-medium border border-slate-200 dark:border-slate-700 shadow-lg flex items-center gap-1.5 cursor-pointer"
              title="Reset World View"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Reset</span>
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
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
            </span>
            <span className="text-slate-900 dark:text-white font-bold">{alertEarthquakes.length} Active Bulletins</span>
            <span className="text-slate-400 dark:text-slate-500">•</span>
            <span className="text-slate-600 dark:text-slate-400 font-medium">Calculated Shake Radius Circles</span>
          </div>

          <div
            ref={mapContainerRef}
            className="w-full h-[400px] sm:h-[460px] md:h-[500px] bg-slate-950"
          />
        </div>

        {/* Filter Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 rounded-xl bg-white dark:bg-[#131f37] border border-slate-200/90 dark:border-slate-800 shadow-xs">
          <div>
            <label className="text-xs text-slate-600 dark:text-slate-400 font-medium block mb-1.5">
              Minimum Alert Magnitude: <strong className="text-slate-900 dark:text-white font-bold">M {minAlertMag.toFixed(1)}</strong>
            </label>
            <input
              type="range"
              min="3.0"
              max="7.0"
              step="0.5"
              value={minAlertMag}
              onChange={(e) => setMinAlertMag(parseFloat(e.target.value))}
              className="w-full accent-blue-600 cursor-pointer"
            />
          </div>

          <div className="sm:col-span-2 flex flex-wrap items-end gap-2">
            <button
              onClick={() => setActiveAlertFilter('all')}
              className={`px-3 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                activeAlertFilter === 'all'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-slate-100 dark:bg-slate-950 text-slate-700 dark:text-slate-400 border border-slate-200 dark:border-slate-800 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              All Alerts (M{minAlertMag}+)
            </button>

            <button
              onClick={() => setActiveAlertFilter('severe')}
              className={`px-3 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                activeAlertFilter === 'severe'
                  ? 'bg-red-600 text-white shadow-xs'
                  : 'bg-slate-100 dark:bg-slate-950 text-slate-700 dark:text-slate-400 border border-slate-200 dark:border-slate-800 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Severe Events (M6.0+)
            </button>

            <button
              onClick={() => setActiveAlertFilter('tsunami')}
              className={`px-3 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                activeAlertFilter === 'tsunami'
                  ? 'bg-cyan-600 text-white shadow-xs'
                  : 'bg-slate-100 dark:bg-slate-950 text-slate-700 dark:text-slate-400 border border-slate-200 dark:border-slate-800 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              🌊 Tsunami Watches
            </button>
          </div>
        </div>

        {/* Live Alert Cards Feed */}
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-medium px-1">
            <span>Active Warning Bulletins ({alertEarthquakes.length})</span>
            <span>Click any bulletin to inspect full hypocenter analysis</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {alertEarthquakes.map((eq) => {
              const [lon, lat, depth] = eq.coordinates;
              const isSevere = eq.mag >= 6.0;
              const hasTsunami = eq.tsunami === 1;
              const emergency = getEmergencyContactInfo(eq.place, eq.countryCode);

              return (
                <div
                  key={eq.id}
                  onClick={() => onSelectEarthquake(eq)}
                  className={`p-4 rounded-2xl border transition-all cursor-pointer space-y-3 ${
                    isSevere
                      ? 'bg-red-50/70 dark:bg-red-950/20 border-red-300 dark:border-red-500/40 hover:border-red-500 shadow-xs'
                      : 'bg-white dark:bg-[#131f37] border-slate-200/90 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/60 shadow-2xs'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-11 h-11 rounded-xl flex items-center justify-center text-white font-mono font-bold text-base shadow-xs ${
                          isSevere ? 'bg-red-600' : 'bg-amber-600'
                        }`}
                      >
                        M{eq.mag.toFixed(1)}
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-slate-900 dark:text-white line-clamp-1">{eq.place}</h3>
                        <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                          <Clock className="w-3 h-3 text-slate-400 dark:text-slate-500" />
                          <span>{new Date(eq.time).toUTCString().replace('GMT', 'UTC')}</span>
                        </div>
                      </div>
                    </div>

                    {hasTsunami && (
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-cyan-100 dark:bg-cyan-500/20 text-cyan-800 dark:text-cyan-300 border border-cyan-300 dark:border-cyan-500/40 flex items-center gap-1">
                        <Waves className="w-3 h-3" />
                        <span>Tsunami Alert</span>
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-xs text-slate-600 dark:text-slate-300 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <div>
                      <span className="text-[10px] text-slate-400 dark:text-slate-500 block">Depth</span>
                      <span className="font-mono font-bold text-slate-800 dark:text-slate-200">{Math.round(depth || 10)} km</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 dark:text-slate-500 block">Shake Radius</span>
                      <span className="font-mono font-bold text-slate-800 dark:text-slate-200">~{Math.round(eq.mag * 45)} km</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 dark:text-slate-500 block">Felt Reports</span>
                      <span className="font-mono font-bold text-slate-800 dark:text-slate-200">{eq.felt || 'Assessing'}</span>
                    </div>
                  </div>

                  {/* Quick Emergency Hotline Bar */}
                  <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 flex items-center justify-between">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="text-slate-500 dark:text-slate-400 font-medium">Local Civil Defense:</span>
                      <span className="font-bold text-slate-900 dark:text-white">{emergency.disasterAgency.acronym}</span>
                      <span className="text-slate-400 dark:text-slate-500">•</span>
                      <span className="font-mono text-red-600 dark:text-red-400 font-bold">{emergency.emergencyNumber}</span>
                    </div>

                    <a
                      href={`tel:${emergency.emergencyNumber.replace(/[^0-9]/g, '')}`}
                      onClick={(e) => e.stopPropagation()}
                      className="px-2.5 py-1 rounded bg-red-600 hover:bg-red-700 text-white text-[11px] font-bold flex items-center gap-1 transition-colors shadow-2xs"
                    >
                      <Phone className="w-3 h-3" />
                      <span>SOS Dial</span>
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
