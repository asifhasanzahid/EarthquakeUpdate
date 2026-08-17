import React, { useEffect, useRef, useState, useCallback } from 'react';
import L from 'leaflet';
import { HistoricalMegaEarthquake } from '../data/biggestHistoricalEarthquakes';
import { TECTONIC_PLATES_GEOJSON } from '../data/tectonicPlates';
import {
  Maximize2,
  Minimize2,
  RotateCcw,
  Layers,
  Flame,
  Crown,
  Play,
  Pause,
  ChevronRight,
  Info,
  MapPin,
  Clock,
  Waves,
  Compass,
  Copy,
  Check,
  ExternalLink,
  X,
  FileText,
  Activity,
} from 'lucide-react';

interface BiggestEarthquakesMapProps {
  earthquakes: HistoricalMegaEarthquake[];
  selectedEarthquake: HistoricalMegaEarthquake | null;
  onSelectEarthquake: (eq: HistoricalMegaEarthquake | null) => void;
  onOpenDetail?: (eq: HistoricalMegaEarthquake) => void;
  darkMode: boolean;
}

export const BiggestEarthquakesMap: React.FC<BiggestEarthquakesMapProps> = ({
  earthquakes,
  selectedEarthquake,
  onSelectEarthquake,
  onOpenDetail,
  darkMode,
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const markerInstancesRef = useRef<Map<string, L.Marker>>(new Map());
  const tectonicLayerRef = useRef<L.GeoJSON | null>(null);
  const [showTectonicPlates, setShowTectonicPlates] = useState<boolean>(true);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [isAutoTouring, setIsAutoTouring] = useState<boolean>(false);
  const [copiedCoords, setCopiedCoords] = useState<boolean>(false);
  const autoTourIndexRef = useRef<number>(0);

  // Compute all-time ranks for earthquakes across dataset
  const sortedRanks = React.useMemo(() => {
    const sorted = [...earthquakes].sort((a, b) => b.mag - a.mag || a.time - b.time);
    const rankMap = new Map<string, number>();
    sorted.forEach((eq, index) => {
      rankMap.set(eq.id, index + 1);
    });
    return rankMap;
  }, [earthquakes]);

  // Helper to create custom marker icon
  const createMarkerIcon = useCallback(
    (eq: HistoricalMegaEarthquake, isSelected: boolean) => {
      const rank = sortedRanks.get(eq.id) || 99;
      const isSuperGiant = eq.mag >= 9.0;
      const isTopTen = rank <= 10;

      let primaryColor = '#ef4444'; // Red
      let pingColor = 'rgba(239, 68, 68, 0.75)';
      let badgeBg = '#dc2626';

      if (isSuperGiant) {
        primaryColor = '#9333ea'; // Purple
        pingColor = 'rgba(168, 85, 247, 0.85)';
        badgeBg = '#7e22ce';
      } else if (eq.mag >= 8.5) {
        primaryColor = '#e11d48'; // Rose-red
        pingColor = 'rgba(225, 29, 72, 0.8)';
        badgeBg = '#be123c';
      } else {
        primaryColor = '#ea580c'; // Orange-red
        pingColor = 'rgba(234, 88, 12, 0.75)';
        badgeBg = '#c2410c';
      }

      const sizePx = isSelected ? 38 : isSuperGiant ? 34 : isTopTen ? 30 : 24;

      const markerHtml = `
        <div class="relative flex items-center justify-center cursor-pointer group select-none transition-transform duration-300" style="width: ${
          sizePx * 2.5
        }px; height: ${sizePx * 2.5}px;">
          <!-- Concentric Outer Ping Shockwave -->
          <div class="absolute inset-0 rounded-full ${
            isSelected ? 'animate-ping' : isSuperGiant ? 'animate-ping' : ''
          } opacity-75" style="background-color: ${pingColor}; animation-duration: ${
        isSelected ? '1.1s' : isSuperGiant ? '1.6s' : '3.0s'
      };"></div>

          <!-- Secondary Active Glow Ring when selected -->
          ${
            isSelected
              ? `<div class="absolute -inset-2 rounded-full animate-pulse" style="border: 3px solid #60a5fa; box-shadow: 0 0 20px #3b82f6; animation-duration: 0.9s;"></div>`
              : isSuperGiant
              ? `<div class="absolute -inset-1 rounded-full animate-pulse opacity-60" style="border: 2px solid ${primaryColor}; animation-duration: 1.4s;"></div>`
              : ''
          }

          <!-- Solid Center Disc with Rank & Mag -->
          <div class="relative rounded-full flex flex-col items-center justify-center shadow-2xl transition-all duration-300 group-hover:scale-125 ${
            isSelected
              ? 'ring-4 ring-white ring-offset-2 ring-offset-blue-600 scale-125 z-50 shadow-blue-500/60'
              : ''
          }" style="width: ${sizePx}px; height: ${sizePx}px; background: radial-gradient(circle, ${badgeBg} 0%, #090e17 125%); border: 2.4px solid ${
        isSelected ? '#60a5fa' : '#ffffff'
      }; box-shadow: 0 0 18px ${primaryColor};">
            <span class="font-black text-[10px] sm:text-[11px] leading-none text-white tracking-tighter font-mono">
              ${isTopTen ? `#${rank}` : `${eq.mag.toFixed(1)}`}
            </span>
            <span class="text-[7.5px] font-bold text-amber-300 leading-none mt-0.5 font-mono">
              ${isTopTen ? `M${eq.mag.toFixed(1)}` : ''}
            </span>
          </div>

          <!-- Super Giant Crown Badge -->
          ${
            isSuperGiant
              ? `<div class="absolute -top-2.5 bg-amber-400 text-slate-950 font-black text-[8px] px-1.5 py-0.2 rounded-full shadow-md border border-white flex items-center gap-0.5">
                  ★ #${rank}
                 </div>`
              : ''
          }
        </div>
      `;

      return L.divIcon({
        html: markerHtml,
        className: 'custom-mega-quake-pin',
        iconSize: [sizePx * 2.5, sizePx * 2.5],
        iconAnchor: [sizePx * 1.25, sizePx * 1.25],
        popupAnchor: [0, -sizePx * 1.25],
      });
    },
    [sortedRanks]
  );

  // Initialize map
  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (mapInstanceRef.current) {
      mapInstanceRef.current.remove();
      mapInstanceRef.current = null;
    }

    // World imagery / satellite base layer
    const baseTileUrl =
      'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';
    const baseTileLayer = L.tileLayer(baseTileUrl, {
      attribution: 'Tiles © Esri',
      maxZoom: 17,
      minZoom: 1.8,
      noWrap: false,
    });

    // Reference labels layer
    const referenceTileUrl =
      'https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}';
    const referenceTileLayer = L.tileLayer(referenceTileUrl, {
      attribution: '',
      maxZoom: 17,
      minZoom: 1.8,
      noWrap: false,
      opacity: 0.9,
    });

    const map = L.map(mapContainerRef.current, {
      center: [18, 150],
      zoom: 2.2,
      minZoom: 1.8,
      maxZoom: 12,
      worldCopyJump: true,
      layers: [baseTileLayer, referenceTileLayer],
      zoomControl: false,
      attributionControl: false,
    });

    // Custom top-left zoom control
    L.control.zoom({ position: 'topleft' }).addTo(map);

    // Scale bar
    L.control
      .scale({
        position: 'bottomleft',
        imperial: true,
        metric: true,
        maxWidth: 150,
      })
      .addTo(map);

    // Attribution
    L.control
      .attribution({ position: 'bottomright', prefix: false })
      .addAttribution('Tiles © Esri — Global Fault Lines')
      .addTo(map);

    const markersGroup = L.layerGroup().addTo(map);
    markersLayerRef.current = markersGroup;

    // Add Tectonic Plates layer
    if (TECTONIC_PLATES_GEOJSON) {
      const tectonicGeoJson = L.geoJSON(TECTONIC_PLATES_GEOJSON as any, {
        style: {
          color: '#ef4444',
          weight: 2,
          opacity: 0.85,
          dashArray: '4, 4',
          lineCap: 'round',
          lineJoin: 'round',
        },
      });
      tectonicGeoJson.addTo(map);
      tectonicLayerRef.current = tectonicGeoJson;
    }

    mapInstanceRef.current = map;

    // ResizeObserver for responsive dimensioning and viewport shifts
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

  // Toggle tectonic plates layer
  useEffect(() => {
    if (!mapInstanceRef.current || !tectonicLayerRef.current) return;
    if (showTectonicPlates) {
      if (!mapInstanceRef.current.hasLayer(tectonicLayerRef.current)) {
        tectonicLayerRef.current.addTo(mapInstanceRef.current);
      }
    } else {
      if (mapInstanceRef.current.hasLayer(tectonicLayerRef.current)) {
        mapInstanceRef.current.removeLayer(tectonicLayerRef.current);
      }
    }
  }, [showTectonicPlates]);

  // Render or update Markers
  useEffect(() => {
    if (!mapInstanceRef.current || !markersLayerRef.current) return;

    markersLayerRef.current.clearLayers();
    markerInstancesRef.current.clear();

    earthquakes.forEach((eq) => {
      const [lon, lat, depth] = eq.coordinates;
      const isSelected = selectedEarthquake?.id === eq.id;
      const rank = sortedRanks.get(eq.id) || 99;
      const isSuperGiant = eq.mag >= 9.0;

      const customIcon = createMarkerIcon(eq, isSelected);
      const marker = L.marker([lat, lon], { icon: customIcon });

      const popupContent = `
        <div class="p-3.5 max-w-xs font-sans text-slate-900 leading-normal">
          <div class="flex items-center justify-between gap-2 mb-2 pb-1.5 border-b border-slate-200">
            <div class="flex items-center gap-1.5">
              <span class="px-2 py-0.5 rounded-md text-xs font-black text-white ${
                isSuperGiant ? 'bg-purple-600' : 'bg-red-600'
              } font-mono shadow-xs">
                M ${eq.mag.toFixed(1)} ${eq.magType.toUpperCase()}
              </span>
              <span class="text-[11px] font-extrabold text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200">
                Rank #${rank} in History
              </span>
            </div>
            <span class="text-xs font-bold text-slate-500 font-mono">${eq.depthKm} km depth</span>
          </div>

          <h4 class="font-extrabold text-sm text-slate-900 leading-snug mb-1">
            ${eq.locationName}
          </h4>

          <div class="text-xs text-slate-600 mb-2 flex items-center gap-1">
            <span>🕒 ${eq.formattedTime} (${eq.relativeYearsAgo})</span>
          </div>

          <p class="text-xs text-slate-700 bg-slate-50 p-2 rounded-lg border border-slate-200 mb-2.5">
            ${eq.significance || 'Historical mega-earthquake rupture along subduction plate boundary.'}
          </p>

          <div class="flex items-center justify-between text-xs font-bold text-slate-600 pt-1 border-t border-slate-100">
            <span class="flex items-center gap-1">
              <span>${eq.flagEmoji || '🌐'}</span>
              <span>${eq.country}</span>
            </span>
            <span class="text-rose-600 font-semibold">
              ${eq.tsunami ? '🌊 Megatsunami' : '⚡ Subduction Rupture'}
            </span>
          </div>
        </div>
      `;

      marker.bindPopup(popupContent, {
        className: 'custom-eq-popup',
        closeButton: true,
      });

      marker.on('click', () => {
        onSelectEarthquake(eq);
      });

      markersLayerRef.current?.addLayer(marker);
      markerInstancesRef.current.set(eq.id, marker);
    });
  }, [earthquakes, sortedRanks, createMarkerIcon, onSelectEarthquake, selectedEarthquake?.id]);

  // Handle flyTo and popup opening when selected earthquake changes
  useEffect(() => {
    if (!mapInstanceRef.current || !selectedEarthquake) return;
    const [lon, lat] = selectedEarthquake.coordinates;

    mapInstanceRef.current.flyTo([lat, lon], 5.2, {
      duration: 1.2,
    });

    const marker = markerInstancesRef.current.get(selectedEarthquake.id);
    if (marker) {
      setTimeout(() => {
        if (mapInstanceRef.current && marker) {
          marker.openPopup();
        }
      }, 400);
    }
  }, [selectedEarthquake]);

  // Auto-tour sequence of top largest earthquakes
  useEffect(() => {
    if (!isAutoTouring || earthquakes.length === 0) return;

    const topQuakes = [...earthquakes].sort((a, b) => b.mag - a.mag).slice(0, 10);
    const interval = setInterval(() => {
      autoTourIndexRef.current = (autoTourIndexRef.current + 1) % topQuakes.length;
      const target = topQuakes[autoTourIndexRef.current];
      onSelectEarthquake(target);
    }, 4800);

    return () => clearInterval(interval);
  }, [isAutoTouring, earthquakes, onSelectEarthquake]);

  const handleResetView = () => {
    onSelectEarthquake(null);
    if (!mapInstanceRef.current) return;
    mapInstanceRef.current.closePopup();
    mapInstanceRef.current.flyTo([18, 150], 2.2, { duration: 1.2 });
  };

  const handleCopyCoordinates = () => {
    if (!selectedEarthquake) return;
    const [lon, lat] = selectedEarthquake.coordinates;
    const coordStr = `${lat.toFixed(4)}, ${lon.toFixed(4)}`;
    navigator.clipboard.writeText(coordStr);
    setCopiedCoords(true);
    setTimeout(() => setCopiedCoords(false), 2000);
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
    <div className="space-y-4">
      {/* Map Card */}
      <div className="relative w-full rounded-2xl overflow-hidden shadow-2xl border border-slate-300 dark:border-slate-800 bg-slate-950">
        {/* Top Floating Control Bar */}
        <div className="absolute top-3 right-3 z-[400] flex items-center gap-1.5 sm:gap-2">
          {/* Auto Tour Play/Pause */}
          <button
            onClick={() => setIsAutoTouring(!isAutoTouring)}
            className={`h-8 px-2.5 rounded-lg backdrop-blur-md text-xs font-bold border shadow-md flex items-center gap-1.5 transition-all cursor-pointer ${
              isAutoTouring
                ? 'bg-amber-500 text-slate-950 border-amber-400 font-extrabold animate-pulse'
                : 'bg-slate-900/85 text-slate-200 hover:bg-slate-800 border-slate-700'
            }`}
            title="Auto-tour top 10 mega-earthquakes in sequence"
          >
            {isAutoTouring ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 text-amber-400" />}
            <span className="hidden sm:inline">{isAutoTouring ? 'Touring...' : 'Auto Tour'}</span>
          </button>

          {/* Tectonic Plate Boundaries Toggle */}
          <button
            onClick={() => setShowTectonicPlates(!showTectonicPlates)}
            className={`h-8 px-2.5 rounded-lg backdrop-blur-md text-xs font-bold border shadow-md flex items-center gap-1.5 transition-all cursor-pointer ${
              showTectonicPlates
                ? 'bg-red-600/90 text-white border-red-500'
                : 'bg-slate-900/85 text-slate-300 hover:bg-slate-800 border-slate-700'
            }`}
            title="Toggle Tectonic Plate Boundaries & Subduction Faults"
          >
            <Layers className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Faults</span>
          </button>

          {/* Reset View */}
          <button
            onClick={handleResetView}
            className="h-8 px-2.5 rounded-lg bg-slate-900/85 backdrop-blur-md text-slate-300 hover:text-white hover:bg-slate-800 text-xs font-bold border border-slate-700 shadow-md flex items-center gap-1 cursor-pointer"
            title="Reset Global View"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Reset</span>
          </button>

          {/* Fullscreen */}
          <button
            onClick={toggleFullscreen}
            className="w-8 h-8 rounded-lg bg-slate-900/85 backdrop-blur-md text-slate-300 hover:text-white hover:bg-slate-800 flex items-center justify-center border border-slate-700 shadow-md transition-all cursor-pointer"
            title="Toggle Fullscreen Map"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>

        {/* Map Canvas */}
        <div
          ref={mapContainerRef}
          className="w-full h-[450px] sm:h-[540px] lg:h-[580px] relative z-10"
        />

        {/* Floating Mini Overlay on Map Canvas */}
        {!selectedEarthquake && (
          <div className="absolute bottom-3 left-3 z-[400] bg-slate-900/90 backdrop-blur-md px-3 py-1.5 rounded-lg border border-slate-700/80 text-[11px] font-mono text-slate-300 flex items-center gap-3 shadow-lg">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-purple-500 animate-ping"></span>
              <span>M9.0+ Superquakes</span>
            </div>
            <div className="hidden sm:block text-slate-600">|</div>
            <div className="hidden sm:flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-red-500"></span>
              <span>M8.0–M8.9 Megaquakes</span>
            </div>
            <div className="hidden md:block text-slate-600">|</div>
            <div className="hidden md:flex items-center gap-1.5">
              <span className="w-2.5 h-0.5 bg-red-500"></span>
              <span>Subduction Faults</span>
            </div>
          </div>
        )}
      </div>

      {/* Selected Historical Earthquake Telemetry & Geological Inspector Panel */}
      {selectedEarthquake && (
        <div className="bg-white dark:bg-slate-900 border-2 border-blue-500/80 rounded-2xl p-5 shadow-xl animate-in fade-in slide-in-from-top-2 duration-300">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
            {/* Header / Badges */}
            <div className="flex items-start gap-3.5">
              <div className="relative shrink-0">
                <div
                  className={`w-16 h-16 rounded-2xl flex flex-col items-center justify-center text-white shadow-md ${
                    selectedEarthquake.mag >= 9.0
                      ? 'bg-gradient-to-br from-purple-600 to-indigo-700'
                      : 'bg-gradient-to-br from-red-600 to-rose-700'
                  }`}
                >
                  <span className="text-xl font-black font-mono leading-none">
                    M {selectedEarthquake.mag.toFixed(1)}
                  </span>
                  <span className="text-[10px] uppercase font-bold tracking-wider opacity-90 mt-0.5 font-mono">
                    {selectedEarthquake.magType.toUpperCase()}
                  </span>
                </div>
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 text-xs font-black font-mono">
                    <Crown className="w-3 h-3 text-amber-500" />
                    <span>Rank #{sortedRanks.get(selectedEarthquake.id) || 1} in Recorded History</span>
                  </span>

                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold">
                    <span>{selectedEarthquake.flagEmoji || '🌐'}</span>
                    <span>{selectedEarthquake.country}</span>
                  </span>

                  {selectedEarthquake.tsunami === 1 && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20 text-xs font-bold">
                      <Waves className="w-3 h-3" />
                      <span>Trans-Ocean Tsunami</span>
                    </span>
                  )}
                </div>

                <h3 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white leading-tight">
                  {selectedEarthquake.locationName}
                </h3>
              </div>
            </div>

            {/* Actions: Center Map, Copy Coords, Full Dossier, Deselect */}
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                onClick={() => {
                  if (mapInstanceRef.current) {
                    const [lon, lat] = selectedEarthquake.coordinates;
                    mapInstanceRef.current.flyTo([lat, lon], 6, { duration: 1 });
                  }
                }}
                className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-bold flex items-center gap-1.5 transition cursor-pointer border border-slate-200 dark:border-slate-700"
                title="Zoom into Epicenter"
              >
                <Compass className="w-3.5 h-3.5 text-blue-500" />
                <span>Center Map</span>
              </button>

              <button
                onClick={handleCopyCoordinates}
                className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-bold flex items-center gap-1.5 transition cursor-pointer border border-slate-200 dark:border-slate-700"
                title="Copy Coordinates"
              >
                {copiedCoords ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedCoords ? 'Copied' : 'Coordinates'}</span>
              </button>

              {onOpenDetail && (
                <button
                  onClick={() => onOpenDetail(selectedEarthquake)}
                  className="px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-1.5 transition cursor-pointer shadow-xs"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>Full Seismological Report</span>
                </button>
              )}

              <button
                onClick={() => onSelectEarthquake(null)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
                title="Close Inspector"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Grid Telemetry Details */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 py-3 border-b border-slate-100 dark:border-slate-800 text-xs">
            <div className="bg-slate-50 dark:bg-slate-800/60 p-2.5 rounded-xl border border-slate-100 dark:border-slate-800">
              <span className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 block mb-0.5">
                UTC Origin Time
              </span>
              <span className="font-mono font-bold text-slate-900 dark:text-white flex items-center gap-1">
                <Clock className="w-3 h-3 text-slate-400" />
                <span>{selectedEarthquake.formattedTime}</span>
              </span>
              <span className="text-[11px] text-slate-500 block mt-0.5">
                {selectedEarthquake.relativeYearsAgo}
              </span>
            </div>

            <div className="bg-slate-50 dark:bg-slate-800/60 p-2.5 rounded-xl border border-slate-100 dark:border-slate-800">
              <span className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 block mb-0.5">
                Focal Depth
              </span>
              <span className="font-mono font-bold text-slate-900 dark:text-white block">
                {selectedEarthquake.depthKm} km depth
              </span>
              <span className="text-[11px] text-slate-500 block mt-0.5">
                {selectedEarthquake.depthKm <= 35 ? 'Shallow Crustal Rupture' : 'Intermediate Subduction'}
              </span>
            </div>

            <div className="bg-slate-50 dark:bg-slate-800/60 p-2.5 rounded-xl border border-slate-100 dark:border-slate-800">
              <span className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 block mb-0.5">
                Epicenter Coordinates
              </span>
              <span className="font-mono font-bold text-slate-900 dark:text-white block">
                {selectedEarthquake.coordinates[1].toFixed(2)}°, {selectedEarthquake.coordinates[0].toFixed(2)}°
              </span>
              <span className="text-[11px] text-slate-500 block mt-0.5 font-mono">
                WGS84 Spherical Mercator
              </span>
            </div>

            <div className="bg-slate-50 dark:bg-slate-800/60 p-2.5 rounded-xl border border-slate-100 dark:border-slate-800">
              <span className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 block mb-0.5">
                Tectonic Setting
              </span>
              <span className="font-bold text-slate-900 dark:text-white block truncate" title={selectedEarthquake.faultSystem}>
                {selectedEarthquake.faultSystem || 'Megathrust Subduction Zone'}
              </span>
              <span className="text-[11px] text-rose-500 font-semibold block mt-0.5">
                Convergent Plate Boundary
              </span>
            </div>
          </div>

          {/* Geological & Historical Narrative */}
          <div className="pt-3">
            <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1 flex items-center gap-1.5">
              <Info className="w-3.5 h-3.5 text-blue-500" />
              <span>Historical Significance &amp; Rupture Dynamics</span>
            </h4>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed bg-blue-50/50 dark:bg-blue-950/20 p-3 rounded-xl border border-blue-100 dark:border-blue-900/40">
              {selectedEarthquake.significance ||
                'Major megathrust subduction earthquake along the tectonic plate interface resulting in massive regional crustal displacement and tsunami wave generation.'}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
