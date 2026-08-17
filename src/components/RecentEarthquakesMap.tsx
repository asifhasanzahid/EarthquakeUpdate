import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { Earthquake } from '../types/earthquake';
import {
  TECTONIC_PLATES_GEOJSON,
} from '../data/tectonicPlates';
import {
  Maximize2,
  Minimize2,
  RotateCcw,
  Layers,
  MapPin,
  Flame,
  Radio,
  ExternalLink,
} from 'lucide-react';

interface RecentEarthquakesMapProps {
  earthquakes: Earthquake[];
  selectedEarthquake: Earthquake | null;
  onSelectEarthquake: (eq: Earthquake) => void;
  darkMode: boolean;
}

export const RecentEarthquakesMap: React.FC<RecentEarthquakesMapProps> = ({
  earthquakes,
  selectedEarthquake,
  onSelectEarthquake,
  darkMode,
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const tectonicLayerRef = useRef<L.GeoJSON | null>(null);
  const [showTectonicPlates, setShowTectonicPlates] = useState<boolean>(true);
  const [mapStyle, setMapStyle] = useState<'satellite' | 'street' | 'dark'>('satellite');
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [isLayerMenuOpen, setIsLayerMenuOpen] = useState<boolean>(false);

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

    // Reference labels layer (Continents, Oceans, Boundaries)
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
      center: [28, -60],
      zoom: 2.3,
      minZoom: 1.8,
      maxZoom: 12,
      worldCopyJump: true,
      layers: [baseTileLayer, referenceTileLayer],
      zoomControl: false,
      attributionControl: false,
    });

    // Custom top-left zoom control
    L.control.zoom({ position: 'topleft' }).addTo(map);

    // Scale bar bottom-left
    L.control
      .scale({
        position: 'bottomleft',
        imperial: true,
        metric: true,
        maxWidth: 150,
      })
      .addTo(map);

    // Attribution bottom-right
    L.control
      .attribution({ position: 'bottomright', prefix: false })
      .addAttribution('Tiles © Esri — USGS Earthquake Hazards Program — PB2002')
      .addTo(map);

    const markersGroup = L.layerGroup().addTo(map);
    markersLayerRef.current = markersGroup;

    // Add Tectonic Plates layer (Red boundary lines)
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

    // ResizeObserver for responsive dimensions & device orientation changes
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

  // Render Earthquake Markers
  useEffect(() => {
    if (!mapInstanceRef.current || !markersLayerRef.current) return;

    markersLayerRef.current.clearLayers();

    earthquakes.forEach((eq) => {
      const [lon, lat, depth] = eq.coordinates;
      const isSelected = selectedEarthquake?.id === eq.id;
      const isRecent = Date.now() - eq.time < 60 * 60 * 1000; // Under 1 hr

      // Determine color and size
      let markerColor = '#22c55e'; // Green M1-4.9
      let pulseColor = 'rgba(34, 197, 94, 0.4)';
      let sizePx = Math.max(10, Math.min(26, eq.mag * 3.5 + 5));

      if (eq.mag >= 7.0) {
        markerColor = '#dc2626'; // Red
        pulseColor = 'rgba(220, 38, 38, 0.5)';
      } else if (eq.mag >= 6.0) {
        markerColor = '#ea580c'; // Orange
        pulseColor = 'rgba(234, 88, 12, 0.5)';
      } else if (eq.mag >= 5.0) {
        markerColor = '#eab308'; // Yellow
        pulseColor = 'rgba(234, 179, 8, 0.5)';
      } else if (eq.mag >= 3.0) {
        markerColor = '#16a34a'; // Green
        pulseColor = 'rgba(22, 163, 74, 0.4)';
      }

      const markerHtml = `
        <div class="relative flex items-center justify-center cursor-pointer group" style="width: ${sizePx * 2.2}px; height: ${sizePx * 2.2}px;">
          ${
            isRecent || eq.mag >= 5.0
              ? `<div class="absolute inset-0 rounded-full animate-ping" style="background-color: ${pulseColor}; animation-duration: ${eq.mag >= 5.0 ? '2s' : '3.5s'};"></div>`
              : ''
          }
          <div class="relative rounded-full flex items-center justify-center shadow-lg transition-transform duration-200 hover:scale-135 ${
            isSelected ? 'ring-4 ring-white ring-offset-2 scale-130 z-50' : ''
          }" style="width: ${sizePx * 1.5}px; height: ${sizePx * 1.5}px; background-color: ${markerColor}; border: 2px solid #ffffff; box-shadow: 0 0 8px ${markerColor};">
            <span class="text-[9px] font-black text-white leading-none select-none">${eq.mag >= 3.0 ? eq.mag.toFixed(1) : ''}</span>
          </div>
        </div>
      `;

      const customIcon = L.divIcon({
        html: markerHtml,
        className: 'custom-recent-eq-pin',
        iconSize: [sizePx * 2.2, sizePx * 2.2],
        iconAnchor: [sizePx * 1.1, sizePx * 1.1],
        popupAnchor: [0, -sizePx * 1.1],
      });

      const marker = L.marker([lat, lon], { icon: customIcon });

      const dateStr = new Date(eq.time).toUTCString().replace('GMT', 'UTC');
      const depthKm = Math.round(depth || 10);

      const popupContent = `
        <div class="p-3.5 max-w-xs font-sans text-slate-900 leading-snug">
          <div class="flex items-center justify-between gap-2 mb-2 pb-2 border-b border-slate-200">
            <span class="px-2.5 py-1 rounded text-xs font-black text-white" style="background-color: ${markerColor}">
              M ${eq.mag.toFixed(1)}
            </span>
            <span class="text-xs font-bold text-slate-500">${depthKm} km depth</span>
          </div>
          <h4 class="font-bold text-sm text-slate-900 mb-1.5 flex items-start gap-1">
            <span>${eq.flagEmoji || '📍'}</span>
            <span>${eq.place}</span>
          </h4>
          <div class="text-xs text-slate-600 mb-2 space-y-1">
            <div class="flex items-center gap-1.5">
              <span>🕒</span>
              <span>${dateStr}</span>
            </div>
            <div class="flex items-center gap-1.5 font-medium text-slate-700">
              <span>🌐</span>
              <span>${eq.coordinates[1].toFixed(3)}°N, ${eq.coordinates[0].toFixed(3)}°E</span>
            </div>
            ${eq.felt ? `<div class="text-emerald-700 font-semibold text-[11px]">• Felt by ${eq.felt} people</div>` : ''}
          </div>
          <button 
            id="popup-btn-${eq.id}" 
            class="w-full mt-1 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow"
          >
            <span>View Full Event Details</span>
            <span>→</span>
          </button>
        </div>
      `;

      marker.bindPopup(popupContent, {
        className: 'custom-eq-popup',
        closeButton: true,
      });

      marker.on('popupopen', () => {
        const btn = document.getElementById(`popup-btn-${eq.id}`);
        if (btn) {
          btn.onclick = () => {
            onSelectEarthquake(eq);
          };
        }
      });

      marker.on('click', () => {
        onSelectEarthquake(eq);
      });

      markersLayerRef.current?.addLayer(marker);
    });
  }, [earthquakes, selectedEarthquake, onSelectEarthquake]);

  // Pan to selected earthquake
  useEffect(() => {
    if (!mapInstanceRef.current || !selectedEarthquake) return;
    const [lon, lat] = selectedEarthquake.coordinates;
    mapInstanceRef.current.flyTo([lat, lon], 6, {
      duration: 1.2,
    });
  }, [selectedEarthquake]);

  const handleResetView = () => {
    if (!mapInstanceRef.current) return;
    mapInstanceRef.current.flyTo([28, -60], 2.3, { duration: 1 });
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
    <div
      id="recent-earthquakes-map-container"
      className="relative w-full rounded-2xl overflow-hidden shadow-xl border border-slate-200 dark:border-slate-800 bg-slate-900"
    >
      {/* Top Map Control Bar */}
      <div className="absolute top-3 right-3 z-[400] flex items-center gap-2">
        <div className="relative">
          <button
            id="toggle-tectonic-layers-btn"
            onClick={() => setShowTectonicPlates(!showTectonicPlates)}
            className={`w-9 h-9 rounded-lg flex items-center justify-center shadow-lg border transition-all cursor-pointer ${
              showTectonicPlates
                ? 'bg-blue-600 text-white border-blue-500 shadow-blue-500/20'
                : 'bg-white text-slate-800 border-slate-300 hover:bg-slate-50 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700'
            }`}
            title="Toggle Tectonic Plate Fault Boundaries"
          >
            <Layers className="w-4 h-4" />
          </button>
        </div>

        <button
          id="reset-recent-map-btn"
          onClick={handleResetView}
          className="h-9 px-3 rounded-lg bg-slate-900/85 backdrop-blur-md text-slate-200 hover:text-white hover:bg-slate-800 text-xs font-semibold border border-slate-700 shadow-lg flex items-center gap-1.5 cursor-pointer transition-colors"
          title="Reset Global View"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Reset</span>
        </button>

        <button
          id="fullscreen-recent-map-btn"
          onClick={toggleFullscreen}
          className="w-9 h-9 rounded-lg bg-slate-900/85 backdrop-blur-md text-slate-200 hover:text-white hover:bg-slate-800 flex items-center justify-center border border-slate-700 shadow-lg cursor-pointer transition-colors"
          title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen View'}
        >
          {isFullscreen ? (
            <Minimize2 className="w-4 h-4" />
          ) : (
            <Maximize2 className="w-4 h-4" />
          )}
        </button>
      </div>

      {/* Live Badge Overlay on Map */}
      <div className="absolute top-3 left-14 z-[400] hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-900/85 backdrop-blur-md border border-slate-700/80 shadow-lg text-slate-200 text-xs font-medium">
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
        </span>
        <span className="font-bold text-white">{earthquakes.length}</span>
        <span className="text-slate-300">Live Events on Map</span>
        <span className="text-slate-500">•</span>
        <span className="text-slate-400">USGS Feed</span>
      </div>

      {/* Map Element */}
      <div
        ref={mapContainerRef}
        className="w-full h-[480px] sm:h-[540px] md:h-[580px] lg:h-[620px] bg-slate-950"
      />
    </div>
  );
};
