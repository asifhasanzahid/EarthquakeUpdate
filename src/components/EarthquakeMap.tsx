import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet.heat';
import { Earthquake } from '../types/earthquake';
import {
  TECTONIC_PLATES_GEOJSON,
  MAJOR_FAULT_LINES_GEOJSON,
  FaultFeatureProperties,
} from '../data/tectonicPlates';
import {
  GSHAP_HAZARD_ZONES_GEOJSON,
  GSHAPFeatureProperties,
} from '../data/gshapSeismicHazard';
import {
  generateShakeHeatmapPoints,
  SHAKE_HEATMAP_GRADIENT,
  getMMIRadii,
  MMI_SCALE,
} from '../utils/shakeIntensity';
import {
  Layers,
  Maximize2,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Sliders,
  Check,
  Eye,
  EyeOff,
  Info,
  Waves,
  Zap,
  Activity,
  Flame,
  Globe2,
  ChevronDown,
  ChevronUp,
  X,
  AlertTriangle,
  Radio,
  FileText,
} from 'lucide-react';

interface EarthquakeMapProps {
  earthquakes: Earthquake[];
  selectedEarthquake: Earthquake | null;
  onSelectEarthquake: (eq: Earthquake) => void;
  onNavigateToDetail?: (eq: Earthquake) => void;
  darkMode: boolean;
}

export const EarthquakeMap: React.FC<EarthquakeMapProps> = ({
  earthquakes,
  selectedEarthquake,
  onSelectEarthquake,
  onNavigateToDetail,
  darkMode,
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markerGroupRef = useRef<L.FeatureGroup | null>(null);
  const markerMapRef = useRef<Map<string, L.CircleMarker>>(new Map());
  const gshapLayerRef = useRef<L.GeoJSON | null>(null);
  const plateLayerRef = useRef<L.GeoJSON | null>(null);
  const faultLayerRef = useRef<L.GeoJSON | null>(null);
  const currentTileLayerRef = useRef<L.TileLayer | null>(null);
  const shakeHeatmapLayerRef = useRef<any>(null);
  const shakeIsoseismalGroupRef = useRef<L.FeatureGroup | null>(null);

  // Basemap State
  const [activeBaseLayer, setActiveBaseLayer] = useState<'satellite' | 'street' | 'dark' | 'topo'>('satellite');

  // Overlay Visibility State
  const [showTectonicPlates, setShowTectonicPlates] = useState<boolean>(true);
  const [showFaultLines, setShowFaultLines] = useState<boolean>(true);
  const [showSubductionZones, setShowSubductionZones] = useState<boolean>(true);
  const [showGshapHazard, setShowGshapHazard] = useState<boolean>(true);
  const [showShakeHeatmap, setShowShakeHeatmap] = useState<boolean>(true);
  const [showMmiIsoseismals, setShowMmiIsoseismals] = useState<boolean>(true);
  const [shakeHeatmapRadius, setShakeHeatmapRadius] = useState<number>(34);
  const [gshapLevelFilter, setGshapLevelFilter] = useState<'all' | 'very_high' | 'high' | 'moderate' | 'low'>('all');
  const [gshapFillOpacity, setGshapFillOpacity] = useState<number>(0.28);
  const [overlayOpacity, setOverlayOpacity] = useState<number>(0.85);

  // Symbol Size & Animation Scaling State
  const [markerScale, setMarkerScale] = useState<number>(0.9);
  const [showSizeMenu, setShowSizeMenu] = useState<boolean>(false);

  // UI Panel State
  const [showLayerMenu, setShowLayerMenu] = useState<boolean>(false);
  const [showOverlayControlPanel, setShowOverlayControlPanel] = useState<boolean>(false);
  const [showGshapInfoModal, setShowGshapInfoModal] = useState<boolean>(false);
  const [showMmiLegendModal, setShowMmiLegendModal] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [quickZoomToast, setQuickZoomToast] = useState<{
    mag: number;
    place: string;
    depth: number;
  } | null>(null);

  // Identify highest magnitude earthquake currently displayed
  const highestEarthquake = React.useMemo(() => {
    if (!earthquakes || earthquakes.length === 0) return null;
    return earthquakes.reduce((max, eq) => (eq.mag > max.mag ? eq : max), earthquakes[0]);
  }, [earthquakes]);

  // Selected or active earthquake focus details
  const activeFocusEarthquake = selectedEarthquake || highestEarthquake;

  // Helper to sync layer z-indexes safely
  const reorderLayers = () => {
    // 1. GSHAP layer (bottom)
    if (gshapLayerRef.current && showGshapHazard && typeof gshapLayerRef.current.bringToFront === 'function') {
      gshapLayerRef.current.bringToFront();
    }
    // 2. Shake Heatmap layer
    // (Heatmap canvas renders at its pane)
    // 3. Plate boundaries
    if (plateLayerRef.current && showTectonicPlates && typeof plateLayerRef.current.bringToFront === 'function') {
      plateLayerRef.current.bringToFront();
    }
    // 4. Fault lines & Subduction trenches
    if (faultLayerRef.current && (showFaultLines || showSubductionZones) && typeof faultLayerRef.current.bringToFront === 'function') {
      faultLayerRef.current.bringToFront();
    }
    // 5. MMI Isoseismal concentric rings
    if (shakeIsoseismalGroupRef.current && typeof shakeIsoseismalGroupRef.current.bringToFront === 'function') {
      shakeIsoseismalGroupRef.current.bringToFront();
    }
    // 6. Earthquake markers (always on top)
    if (markerGroupRef.current) {
      if (typeof markerGroupRef.current.bringToFront === 'function') {
        markerGroupRef.current.bringToFront();
      } else if (typeof markerGroupRef.current.eachLayer === 'function') {
        markerGroupRef.current.eachLayer((layer: any) => {
          if (typeof layer.bringToFront === 'function') layer.bringToFront();
        });
      }
    }
  };

  // Initialize Leaflet Map
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    // Create map centered on global Pacific/Indo region
    const map = L.map(mapContainerRef.current, {
      center: [5, 130],
      zoom: 3,
      minZoom: 2,
      maxZoom: 14,
      zoomControl: false,
      attributionControl: false,
      worldCopyJump: true,
    });

    // Add zoom control top left
    L.control.zoom({ position: 'topleft' }).addTo(map);

    // Initial base layer: Esri Satellite
    const baseTile = L.tileLayer(
      'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
      {
        maxZoom: 18,
      }
    ).addTo(map);
    currentTileLayerRef.current = baseTile;

    // Helper for Fault/Plate popup content
    const createFaultPopup = (props: FaultFeatureProperties) => {
      return `
        <div class="p-2.5 font-sans max-w-[280px]">
          <div class="flex items-center gap-1.5 font-bold text-xs ${
            props.category === 'subduction_trench'
              ? 'text-rose-600 dark:text-rose-400'
              : props.category === 'fault_line'
              ? 'text-amber-600 dark:text-amber-400'
              : 'text-red-600 dark:text-red-400'
          } mb-1">
            <span class="w-2 h-2 rounded-full ${
              props.category === 'subduction_trench'
                ? 'bg-rose-600'
                : props.category === 'fault_line'
                ? 'bg-amber-500'
                : 'bg-red-600'
            }"></span>
            <span>${props.name}</span>
          </div>
          <div class="text-[11px] font-semibold text-gray-700 dark:text-gray-200 mb-1.5">
            ${props.typeLabel}
          </div>
          <div class="text-[11px] text-gray-600 dark:text-gray-300 space-y-1 mb-2 bg-gray-50 dark:bg-gray-800/80 p-2 rounded-md border border-gray-200 dark:border-gray-700">
            ${props.plateA ? `<div><strong>Plates:</strong> ${props.plateA} ↔ ${props.plateB || ''}</div>` : ''}
            ${props.slipRate ? `<div><strong>Slip Rate:</strong> ${props.slipRate}</div>` : ''}
            ${props.movementType ? `<div><strong>Movement:</strong> ${props.movementType}</div>` : ''}
            ${props.notableQuakes ? `<div><strong>Historical Events:</strong> ${props.notableQuakes}</div>` : ''}
          </div>
          <div class="text-[10px] text-gray-500 dark:text-gray-400 leading-tight">
            ${props.description}
          </div>
        </div>
      `;
    };

    // Helper for GSHAP Seismic Hazard Popup content
    const createGshapPopup = (props: GSHAPFeatureProperties) => {
      const isVeryHigh = props.hazardLevel === 'very_high';
      const isHigh = props.hazardLevel === 'high';
      const isMod = props.hazardLevel === 'moderate';

      const badgeBg = isVeryHigh
        ? 'bg-red-600 text-white'
        : isHigh
        ? 'bg-orange-500 text-white'
        : isMod
        ? 'bg-amber-500 text-black'
        : 'bg-emerald-600 text-white';

      return `
        <div class="p-2.5 font-sans max-w-[310px]">
          <div class="flex items-center justify-between gap-1 mb-1.5 border-b border-gray-200 dark:border-gray-700 pb-1.5">
            <span class="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wide ${badgeBg}">
              ${props.hazardLevelLabel}
            </span>
            <span class="text-[10px] text-gray-400 font-mono">GSHAP 50-Yr</span>
          </div>

          <div class="text-xs font-bold text-gray-900 dark:text-white mb-1">
            ${props.name}
          </div>
          <div class="text-[11px] text-gray-600 dark:text-gray-300 mb-2">
            <strong>Region:</strong> ${props.regionName}
          </div>

          <div class="space-y-1.5 text-[11px] bg-gray-50 dark:bg-gray-800/80 p-2 rounded-lg border border-gray-200 dark:border-gray-700 mb-2">
            <div><strong>Peak Ground Accel (PGA):</strong> <span class="font-mono text-amber-600 dark:text-amber-400">${props.pgaRange} (${props.pgaG})</span></div>
            <div><strong>Probability:</strong> ${props.probability}</div>
            <div><strong>Building Codes:</strong> ${props.buildingCodeImplication}</div>
            <div><strong>Notable Quakes:</strong> ${props.typicalQuakes}</div>
          </div>

          <div class="text-[10px] text-gray-500 dark:text-gray-400 leading-tight">
            ${props.description}
          </div>
        </div>
      `;
    };

    // 1. GSHAP Seismic Hazard Risk Zones GeoJSON Layer (Bottom overlay)
    const gshapGeoJson = L.geoJSON(GSHAP_HAZARD_ZONES_GEOJSON, {
      style: (feature) => {
        const props = feature?.properties as GSHAPFeatureProperties;
        const color = props?.color || '#dc2626';
        return {
          color: color,
          weight: 1.5,
          opacity: 0.65,
          fillColor: color,
          fillOpacity: gshapFillOpacity,
        };
      },
      onEachFeature: (feature, layer) => {
        const props = feature.properties as GSHAPFeatureProperties;
        if (props && props.name) {
          const tooltipClass =
            props.hazardLevel === 'very_high'
              ? 'gshap-very-high-tooltip'
              : props.hazardLevel === 'high'
              ? 'gshap-high-tooltip'
              : props.hazardLevel === 'moderate'
              ? 'gshap-moderate-tooltip'
              : 'gshap-low-tooltip';

          layer.bindTooltip(`<strong>GSHAP Risk:</strong> ${props.hazardLevelLabel} — ${props.name}`, {
            sticky: true,
            className: tooltipClass,
          });
          layer.bindPopup(createGshapPopup(props), { maxWidth: 330 });

          // Mouseover subtle highlight
          layer.on({
            mouseover: (e) => {
              const l = e.target;
              if (typeof l.setStyle === 'function') {
                l.setStyle({
                  weight: 2.5,
                  fillOpacity: Math.min(0.65, gshapFillOpacity + 0.2),
                });
              }
            },
            mouseout: (e) => {
              const l = e.target;
              if (typeof l.setStyle === 'function') {
                l.setStyle({
                  weight: 1.5,
                  fillOpacity: gshapFillOpacity,
                });
              }
            },
          });
        }
      },
    }).addTo(map);
    gshapLayerRef.current = gshapGeoJson;

    // 2. Tectonic Plates GeoJSON layer
    const plateGeoJson = L.geoJSON(TECTONIC_PLATES_GEOJSON, {
      style: {
        color: '#dc2626',
        weight: 2.5,
        opacity: overlayOpacity,
        dashArray: '5, 5',
      },
      onEachFeature: (feature, layer) => {
        const props = feature.properties as FaultFeatureProperties;
        if (props && props.name) {
          layer.bindTooltip(`Tectonic Plate Boundary: ${props.name}`, {
            sticky: true,
            className: 'plate-tooltip',
          });
          layer.bindPopup(createFaultPopup(props), { maxWidth: 300 });
        }
      },
    }).addTo(map);
    plateLayerRef.current = plateGeoJson;

    // 3. Major Fault Lines GeoJSON layer
    const faultGeoJson = L.geoJSON(MAJOR_FAULT_LINES_GEOJSON, {
      style: (feature) => {
        const props = feature?.properties as FaultFeatureProperties;
        const color = props?.color || '#f97316';
        const isSubduction = props?.category === 'subduction_trench';
        return {
          color,
          weight: isSubduction ? 3 : 2.5,
          opacity: overlayOpacity,
          dashArray: isSubduction ? '8, 3' : undefined,
        };
      },
      onEachFeature: (feature, layer) => {
        const props = feature.properties as FaultFeatureProperties;
        if (props && props.name) {
          const tooltipClass =
            props.category === 'subduction_trench'
              ? 'subduction-tooltip'
              : props.category === 'rift_ridge'
              ? 'ridge-tooltip'
              : 'fault-tooltip';

          layer.bindTooltip(`${props.typeLabel}: ${props.name}`, {
            sticky: true,
            className: tooltipClass,
          });
          layer.bindPopup(createFaultPopup(props), { maxWidth: 300 });
        }
      },
    }).addTo(map);
    faultLayerRef.current = faultGeoJson;

    // 4. Feature group for MMI Isoseismals
    const isoseismalGroup = L.featureGroup().addTo(map);
    shakeIsoseismalGroupRef.current = isoseismalGroup;

    // 5. Feature group for earthquake markers (Top layer)
    const markerGroup = L.featureGroup().addTo(map);
    markerGroupRef.current = markerGroup;

    mapInstanceRef.current = map;

    // Responsive ResizeObserver to handle device rotation, window resizing, and layout changes
    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && mapContainerRef.current) {
      let resizeTimeout: any = null;
      resizeObserver = new ResizeObserver(() => {
        if (resizeTimeout) clearTimeout(resizeTimeout);
        resizeTimeout = setTimeout(() => {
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
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // Update Base Layer
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (currentTileLayerRef.current) {
      map.removeLayer(currentTileLayerRef.current);
    }

    let url = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';

    if (activeBaseLayer === 'street') {
      url = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
    } else if (activeBaseLayer === 'dark') {
      url = 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png';
    } else if (activeBaseLayer === 'topo') {
      url = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}';
    }

    const newLayer = L.tileLayer(url, { maxZoom: 18 }).addTo(map);
    currentTileLayerRef.current = newLayer;

    reorderLayers();
  }, [activeBaseLayer]);

  // Update GSHAP Seismic Hazard Risk Zones Visibility, Opacity & Level Filter
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !gshapLayerRef.current) return;

    if (showGshapHazard) {
      if (!map.hasLayer(gshapLayerRef.current)) {
        gshapLayerRef.current.addTo(map);
      }
      gshapLayerRef.current.setStyle((feature) => {
        const props = feature?.properties as GSHAPFeatureProperties;
        if (!props) return { opacity: 0, fillOpacity: 0 };

        if (gshapLevelFilter !== 'all' && props.hazardLevel !== gshapLevelFilter) {
          return {
            opacity: 0,
            fillOpacity: 0,
            weight: 0,
          };
        }

        const color = props.color || '#dc2626';
        return {
          color: color,
          weight: 1.5,
          opacity: 0.65,
          fillColor: color,
          fillOpacity: gshapFillOpacity,
        };
      });

      reorderLayers();
    } else {
      if (map.hasLayer(gshapLayerRef.current)) {
        map.removeLayer(gshapLayerRef.current);
      }
    }
  }, [showGshapHazard, gshapFillOpacity, gshapLevelFilter]);

  // Update Tectonic Plate Boundaries Visibility and Opacity
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !plateLayerRef.current) return;

    if (showTectonicPlates) {
      if (!map.hasLayer(plateLayerRef.current)) {
        plateLayerRef.current.addTo(map);
      }
      plateLayerRef.current.setStyle({
        opacity: overlayOpacity,
      });
      reorderLayers();
    } else {
      if (map.hasLayer(plateLayerRef.current)) {
        map.removeLayer(plateLayerRef.current);
      }
    }
  }, [showTectonicPlates, overlayOpacity]);

  // Update Major Fault Lines & Subduction Visibility and Opacity
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !faultLayerRef.current) return;

    if (showFaultLines || showSubductionZones) {
      if (!map.hasLayer(faultLayerRef.current)) {
        faultLayerRef.current.addTo(map);
      }
      faultLayerRef.current.setStyle((feature) => {
        const props = feature?.properties as FaultFeatureProperties;
        const isSubduction = props?.category === 'subduction_trench';

        // Filter individual categories
        if (isSubduction && !showSubductionZones) {
          return { opacity: 0, weight: 0 };
        }
        if (!isSubduction && !showFaultLines) {
          return { opacity: 0, weight: 0 };
        }

        const color = props?.color || '#f97316';
        return {
          color,
          weight: isSubduction ? 3 : 2.5,
          opacity: overlayOpacity,
          dashArray: isSubduction ? '8, 3' : undefined,
        };
      });
      reorderLayers();
    } else {
      if (map.hasLayer(faultLayerRef.current)) {
        map.removeLayer(faultLayerRef.current);
      }
    }
  }, [showFaultLines, showSubductionZones, overlayOpacity]);

  // Update Shake Intensity Heatmap Layer (MMI Interpolation)
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (shakeHeatmapLayerRef.current) {
      map.removeLayer(shakeHeatmapLayerRef.current);
      shakeHeatmapLayerRef.current = null;
    }

    if (showShakeHeatmap && earthquakes.length > 0) {
      try {
        const targetEqs = selectedEarthquake ? [selectedEarthquake] : earthquakes;
        const points = generateShakeHeatmapPoints(targetEqs, {
          sampleRadiusMultiplier: selectedEarthquake ? 1.25 : 1.1,
        });

        if (points.length > 0 && typeof (L as any).heatLayer === 'function') {
          const heatLayer = (L as any).heatLayer(points, {
            radius: selectedEarthquake ? Math.round(shakeHeatmapRadius * 1.25) : shakeHeatmapRadius,
            blur: 24,
            maxZoom: 12,
            max: 1.0,
            minOpacity: 0.28,
            gradient: SHAKE_HEATMAP_GRADIENT,
          });

          heatLayer.addTo(map);
          shakeHeatmapLayerRef.current = heatLayer;
          reorderLayers();
        }
      } catch (e) {
        console.warn('Leaflet Heatmap layer error:', e);
      }
    }
  }, [showShakeHeatmap, earthquakes, selectedEarthquake, shakeHeatmapRadius]);

  // Update MMI Isoseismal concentric circles for selected or high magnitude event
  useEffect(() => {
    const map = mapInstanceRef.current;
    const isoseismalGroup = shakeIsoseismalGroupRef.current;
    if (!map || !isoseismalGroup) return;

    isoseismalGroup.clearLayers();

    if (!showMmiIsoseismals) return;

    const focusEq = selectedEarthquake || (highestEarthquake && highestEarthquake.mag >= 6.0 ? highestEarthquake : null);
    if (!focusEq) return;

    const [lon, lat, depth] = focusEq.coordinates;
    const mag = focusEq.mag;
    const { mmi7RadiusKm, mmi5RadiusKm, mmi3RadiusKm } = getMMIRadii(mag, depth);

    // 1. Weak/Light limit (MMI III+)
    if (mmi3RadiusKm > 0) {
      const circle3 = L.circle([lat, lon], {
        radius: mmi3RadiusKm * 1000,
        color: '#06b6d4',
        weight: 1.5,
        opacity: 0.65,
        fillColor: '#06b6d4',
        fillOpacity: 0.04,
        dashArray: '5, 5',
      });
      circle3.bindTooltip(
        `<div class="p-1 text-xs"><strong>MMI III (Weak Shaking Limit):</strong> ~${mmi3RadiusKm} km radius<br><span class="text-gray-400 font-mono">Perceptible shaking boundary</span></div>`,
        { sticky: true }
      );
      circle3.addTo(isoseismalGroup);
    }

    // 2. Moderate shaking zone (MMI V+)
    if (mmi5RadiusKm > 0) {
      const circle5 = L.circle([lat, lon], {
        radius: mmi5RadiusKm * 1000,
        color: '#f59e0b',
        weight: 2,
        opacity: 0.8,
        fillColor: '#f59e0b',
        fillOpacity: 0.08,
        dashArray: '6, 4',
      });
      circle5.bindTooltip(
        `<div class="p-1 text-xs"><strong>MMI V (Moderate Shaking):</strong> ~${mmi5RadiusKm} km radius<br><span class="text-amber-500 font-bold">Felt by nearly all residents</span></div>`,
        { sticky: true }
      );
      circle5.addTo(isoseismalGroup);
    }

    // 3. Heavy Damage zone (MMI VII+)
    if (mmi7RadiusKm > 0) {
      const circle7 = L.circle([lat, lon], {
        radius: mmi7RadiusKm * 1000,
        color: '#ef4444',
        weight: 2.5,
        opacity: 0.95,
        fillColor: '#ef4444',
        fillOpacity: 0.15,
      });
      circle7.bindTooltip(
        `<div class="p-1 text-xs"><strong>MMI VII+ (Severe Damage Zone):</strong> ~${mmi7RadiusKm} km radius<br><span class="text-red-500 font-black">High risk of structural failure</span></div>`,
        { sticky: true }
      );
      circle7.addTo(isoseismalGroup);
    }

    reorderLayers();
  }, [showMmiIsoseismals, selectedEarthquake, highestEarthquake]);

  // Render Earthquake Markers
  useEffect(() => {
    const map = mapInstanceRef.current;
    const markerGroup = markerGroupRef.current;
    if (!map || !markerGroup) return;

    markerGroup.clearLayers();
    markerMapRef.current.clear();

    earthquakes.forEach((eq) => {
      const [lon, lat, depth] = eq.coordinates;
      if (lat === undefined || lon === undefined) return;

      // Color scheme and animation class based on magnitude
      let fillColor = '#10b981'; // M < 4.0 Emerald Green
      let strokeColor = '#059669';
      let pulseAnimClass = 'pulse-quake-marker quake-pulse-green';
      let baseRadius = 4.2;

      if (eq.mag >= 8.0) {
        fillColor = '#a855f7'; // M8.0+ Violet/Purple
        strokeColor = '#7e22ce';
        pulseAnimClass = 'pulse-quake-marker quake-pulse-purple';
        baseRadius = 13.5;
      } else if (eq.mag >= 7.0) {
        fillColor = '#ef4444'; // M7.0 - 7.9 Bright Ruby Red
        strokeColor = '#b91c1c';
        pulseAnimClass = 'pulse-quake-marker quake-pulse-red';
        baseRadius = 11.0;
      } else if (eq.mag >= 6.0) {
        fillColor = '#f97316'; // M6.0 - 6.9 Radiant Orange
        strokeColor = '#c2410c';
        pulseAnimClass = 'pulse-quake-marker quake-pulse-orange';
        baseRadius = 8.8;
      } else if (eq.mag >= 5.0) {
        fillColor = '#f59e0b'; // M5.0 - 5.9 Solar Amber/Gold
        strokeColor = '#d97706';
        pulseAnimClass = 'pulse-quake-marker quake-pulse-amber';
        baseRadius = 6.8;
      } else if (eq.mag >= 4.0) {
        fillColor = '#06b6d4'; // M4.0 - 4.9 Cyan/Aqua
        strokeColor = '#0891b2';
        pulseAnimClass = 'pulse-quake-marker quake-pulse-cyan';
        baseRadius = 5.2;
      } else {
        fillColor = '#10b981'; // M < 4.0 Emerald
        strokeColor = '#059669';
        pulseAnimClass = 'pulse-quake-marker quake-pulse-green';
        baseRadius = 4.0;
      }

      // Controlled radius scaled with user preference multiplier
      const radius = Math.max(3.0, Math.min(22, baseRadius * markerScale));

      const circle = L.circleMarker([lat, lon], {
        radius,
        fillColor,
        color: '#ffffff',
        weight: 1.5,
        opacity: 0.95,
        fillOpacity: 0.88,
        className: pulseAnimClass,
      });

      // Simple tooltip on hover
      circle.bindTooltip(
        `<div class="font-sans text-xs">
          <strong>M ${eq.mag.toFixed(1)}</strong> — ${eq.locationName}
          <div class="text-[11px] text-gray-500">${depth} km depth • ${eq.country}</div>
          <div class="text-[10px] text-blue-500 font-semibold mt-0.5">Click to view full news &amp; map →</div>
        </div>`,
        { direction: 'top', offset: [0, -radius] }
      );

      // Popup on click
      const popupContent = document.createElement('div');
      popupContent.className = 'earthquake-popup text-gray-900 p-1 font-sans';
      popupContent.innerHTML = `
        <div class="flex items-center justify-between gap-2 border-b border-gray-200 pb-2 mb-2">
          <span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-bold ${
            eq.mag >= 7.0 ? 'bg-red-600 text-white' : eq.mag >= 6.0 ? 'bg-orange-500 text-white' : 'bg-amber-500 text-black'
          }">
            M ${eq.mag.toFixed(1)} ${eq.magType.toUpperCase()}
          </span>
          <span class="text-xs font-semibold flex items-center gap-1">
            ${eq.flagEmoji} ${eq.country}
          </span>
        </div>
        <div class="text-xs font-bold text-gray-800 mb-1">${eq.place}</div>
        <div class="grid grid-cols-2 gap-1 text-[11px] text-gray-600 mb-3">
          <div><span class="font-medium">Depth:</span> ${depth} km</div>
          <div><span class="font-medium">Type:</span> ${eq.isAftershock ? 'Aftershock' : 'Mainshock'}</div>
          <div class="col-span-2"><span class="font-medium">Plate:</span> ${eq.tectonicPlate}</div>
        </div>
        <button id="view-details-btn-${eq.id}" class="w-full bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold py-2 px-3 rounded-lg shadow-sm transition flex items-center justify-center gap-1.5 cursor-pointer">
          <span>Read Full News &amp; View Location Map</span>
          <span>→</span>
        </button>
      `;

      // Attach click listener for popup button
      circle.bindPopup(popupContent, { maxWidth: 290 });
      circle.on('popupopen', () => {
        const btn = document.getElementById(`view-details-btn-${eq.id}`);
        if (btn) {
          btn.onclick = () => {
            if (onNavigateToDetail) {
              onNavigateToDetail(eq);
            } else {
              onSelectEarthquake(eq);
            }
          };
        }
      });

      // Also allow double click or direct navigation
      circle.on('click', () => {
        onSelectEarthquake(eq);
      });

      circle.addTo(markerGroup);
      markerMapRef.current.set(eq.id, circle);
    });

    reorderLayers();
  }, [earthquakes, markerScale, onSelectEarthquake, onNavigateToDetail]);

  // Center map on selected earthquake
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !selectedEarthquake) return;

    const [lon, lat] = selectedEarthquake.coordinates;
    if (lat !== undefined && lon !== undefined) {
      map.flyTo([lat, lon], 6, {
        duration: 1.2,
      });
    }
  }, [selectedEarthquake]);

  // Quick Zoom to highest magnitude earthquake
  const handleQuickZoom = () => {
    if (!highestEarthquake) return;
    const [lon, lat, depth] = highestEarthquake.coordinates;
    const map = mapInstanceRef.current;
    if (map && lat !== undefined && lon !== undefined) {
      map.flyTo([lat, lon], 7, {
        duration: 1.5,
      });
    }
    onSelectEarthquake(highestEarthquake);

    // Open popup after map flies to location
    const marker = markerMapRef.current.get(highestEarthquake.id);
    if (marker) {
      setTimeout(() => {
        marker.openPopup();
      }, 1400);
    }

    setQuickZoomToast({
      mag: highestEarthquake.mag,
      place: highestEarthquake.locationName || highestEarthquake.place,
      depth: depth || 10,
    });
    setTimeout(() => {
      setQuickZoomToast(null);
    }, 4500);
  };

  const handleRecenter = () => {
    const map = mapInstanceRef.current;
    if (map) {
      map.flyTo([5, 130], 3, { duration: 1 });
    }
  };

  const toggleFullscreen = () => {
    setIsFullscreen(!isFullscreen);
    setTimeout(() => {
      mapInstanceRef.current?.invalidateSize();
    }, 200);
  };

  const enableAllOverlays = () => {
    setShowGshapHazard(true);
    setShowTectonicPlates(true);
    setShowFaultLines(true);
    setShowSubductionZones(true);
    setGshapLevelFilter('all');
  };

  const disableAllOverlays = () => {
    setShowGshapHazard(false);
    setShowTectonicPlates(false);
    setShowFaultLines(false);
    setShowSubductionZones(false);
  };

  return (
    <div
      className={`relative w-full transition-all duration-300 ${
        isFullscreen
          ? 'fixed inset-0 z-50 rounded-none bg-black'
          : 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-8'
      }`}
    >
      <div className="relative w-full h-[440px] sm:h-[500px] lg:h-[580px] rounded-2xl overflow-hidden shadow-xl border border-gray-200 dark:border-gray-800 bg-gray-950">
        {/* Leaflet Map Container */}
        <div ref={mapContainerRef} className="w-full h-full z-10" />

        {/* ========================================================================= */}
        {/* 1. FLOATING QUICK-TOGGLE OVERLAY BAR (Top Center / Left over Leaflet Map) */}
        {/* ========================================================================= */}
        <div className="absolute top-3 left-14 sm:left-16 z-20 flex flex-wrap items-center gap-1.5 max-w-[calc(100%-150px)]">
          {/* Quick Toggle: Shake Intensity Heatmap (MMI Scale) */}
          <button
            onClick={() => setShowShakeHeatmap(!showShakeHeatmap)}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold backdrop-blur-md shadow-md transition-all duration-150 border ${
              showShakeHeatmap
                ? 'bg-amber-950/90 text-amber-200 border-amber-500/80 shadow-amber-500/20 ring-1 ring-amber-500/50'
                : 'bg-black/60 text-gray-300 hover:text-white border-white/10 hover:bg-black/80'
            }`}
            title="Toggle Shake Intensity (MMI Heatmap Layer with Magnitude & Depth Attenuation)"
          >
            <Flame className={`w-3.5 h-3.5 ${showShakeHeatmap ? 'text-amber-400 animate-pulse' : 'text-gray-400'}`} />
            <span className="whitespace-nowrap font-bold">Shake Intensity</span>
            <span className="hidden md:inline text-[10px] opacity-80 font-mono">(MMI)</span>
          </button>

          {/* Quick Toggle: GSHAP Seismic Hazard Risk Zones */}
          <button
            onClick={() => setShowGshapHazard(!showGshapHazard)}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold backdrop-blur-md shadow-md transition-all duration-150 border ${
              showGshapHazard
                ? 'bg-rose-950/90 text-rose-200 border-rose-500/80 shadow-rose-500/20 ring-1 ring-rose-500/50'
                : 'bg-black/60 text-gray-300 hover:text-white border-white/10 hover:bg-black/80'
            }`}
            title="Toggle GSHAP Global Seismic Hazard Risk Zones (High vs Low Probability Zones)"
          >
            <ShieldAlert className={`w-3.5 h-3.5 ${showGshapHazard ? 'text-rose-400 animate-pulse' : 'text-gray-400'}`} />
            <span className="whitespace-nowrap font-bold">Hazard Zones</span>
          </button>

          {/* Quick Toggle: Plate Boundaries */}
          <button
            onClick={() => setShowTectonicPlates(!showTectonicPlates)}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold backdrop-blur-md shadow-md transition-all duration-150 border ${
              showTectonicPlates
                ? 'bg-red-950/85 text-red-200 border-red-500/70 shadow-red-500/10'
                : 'bg-black/60 text-gray-300 hover:text-white border-white/10 hover:bg-black/80'
            }`}
            title="Toggle Tectonic Plate Boundaries (PB2002 standard)"
          >
            <span
              className={`w-2 h-2 rounded-full ${
                showTectonicPlates ? 'bg-red-500 animate-pulse ring-2 ring-red-400/40' : 'bg-gray-500'
              }`}
            />
            <span className="whitespace-nowrap">Plates</span>
          </button>

          {/* Quick Toggle: Major Fault Lines */}
          <button
            onClick={() => setShowFaultLines(!showFaultLines)}
            className={`hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold backdrop-blur-md shadow-md transition-all duration-150 border ${
              showFaultLines
                ? 'bg-amber-950/85 text-amber-200 border-amber-500/70 shadow-amber-500/10'
                : 'bg-black/60 text-gray-300 hover:text-white border-white/10 hover:bg-black/80'
            }`}
            title="Toggle Major Active Fault Lines (San Andreas, Anatolian, Alpine, etc.)"
          >
            <span
              className={`w-2 h-2 rounded-full ${
                showFaultLines ? 'bg-amber-500 animate-pulse ring-2 ring-amber-400/40' : 'bg-gray-500'
              }`}
            />
            <span className="whitespace-nowrap">Faults</span>
          </button>

          {/* Overlay Configuration Controls / Master Switch Dropdown */}
          <div className="relative">
            <button
              onClick={() => setShowOverlayControlPanel(!showOverlayControlPanel)}
              className={`p-1.5 rounded-lg text-xs font-semibold backdrop-blur-md shadow-md transition-all duration-150 border flex items-center gap-1 ${
                showOverlayControlPanel
                  ? 'bg-blue-600 text-white border-blue-400'
                  : 'bg-black/60 text-gray-200 hover:text-white border-white/10 hover:bg-black/80'
              }`}
              title="Custom Overlay Settings, Shake Heatmap & GSHAP Filters"
            >
              <Sliders className="w-3.5 h-3.5" />
              <span className="hidden lg:inline text-[11px]">Layers</span>
            </button>

            {/* Floating Overlay Settings Popover */}
            {showOverlayControlPanel && (
              <div
                className="absolute left-0 mt-2 w-80 rounded-xl bg-gray-900/95 backdrop-blur-md shadow-2xl border border-gray-700/80 p-3.5 text-xs text-gray-200 font-medium z-30 animate-in fade-in zoom-in-95 duration-150 max-h-[80vh] overflow-y-auto"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center justify-between border-b border-gray-700/80 pb-2 mb-3">
                  <div className="font-bold text-white flex items-center gap-1.5">
                    <Layers className="w-4 h-4 text-blue-400" />
                    <span>Map Layers &amp; Seismic Hazard</span>
                  </div>
                  <button
                    onClick={() => setShowOverlayControlPanel(false)}
                    className="text-gray-400 hover:text-white"
                  >
                    ✕
                  </button>
                </div>

                {/* 1. Shake Intensity Heatmap (MMI) Section */}
                <div className="bg-amber-950/40 rounded-lg p-2.5 mb-3 border border-amber-500/40">
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="flex items-center gap-2 cursor-pointer font-bold text-amber-300">
                      <input
                        type="checkbox"
                        checked={showShakeHeatmap}
                        onChange={(e) => setShowShakeHeatmap(e.target.checked)}
                        className="w-4 h-4 rounded text-amber-600 focus:ring-amber-500 bg-gray-800 border-gray-600 cursor-pointer"
                      />
                      <span>Shake Intensity Heatmap (MMI)</span>
                    </label>
                    <button
                      onClick={() => setShowMmiLegendModal(true)}
                      className="text-amber-400 hover:text-amber-300 p-0.5"
                      title="MMI Scale Guide"
                    >
                      <Info className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <p className="text-[10px] text-gray-300 mb-2 leading-tight">
                    Interpolates ground motion impact radius using depth-attenuation empirical equations (MMI I–X+).
                  </p>

                  {showShakeHeatmap && (
                    <div className="space-y-2 pt-1 border-t border-amber-500/20">
                      <label className="flex items-center justify-between cursor-pointer text-[11px] text-gray-200">
                        <span>Isoseismal Impact Rings</span>
                        <input
                          type="checkbox"
                          checked={showMmiIsoseismals}
                          onChange={(e) => setShowMmiIsoseismals(e.target.checked)}
                          className="w-3.5 h-3.5 rounded text-amber-500 focus:ring-amber-400 bg-gray-800 border-gray-600 cursor-pointer"
                        />
                      </label>

                      <div>
                        <div className="flex items-center justify-between text-[10px] text-gray-400 mb-1">
                          <span>Heatmap Radius Sampling</span>
                          <span className="font-mono text-amber-300">{shakeHeatmapRadius}px</span>
                        </div>
                        <input
                          type="range"
                          min="20"
                          max="50"
                          step="2"
                          value={shakeHeatmapRadius}
                          onChange={(e) => setShakeHeatmapRadius(parseInt(e.target.value))}
                          className="w-full h-1.5 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-amber-500"
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* 2. GSHAP Hazard Zone Section */}
                <div className="bg-gray-800/60 rounded-lg p-2.5 mb-3 border border-gray-700/50">
                  <div className="flex items-center justify-between mb-2">
                    <label className="flex items-center gap-2 cursor-pointer font-bold text-rose-300">
                      <input
                        type="checkbox"
                        checked={showGshapHazard}
                        onChange={(e) => setShowGshapHazard(e.target.checked)}
                        className="w-4 h-4 rounded text-rose-600 focus:ring-rose-500 bg-gray-800 border-gray-600 cursor-pointer"
                      />
                      <span>GSHAP Seismic Risk Zones</span>
                    </label>
                    <button
                      onClick={() => setShowGshapInfoModal(true)}
                      className="text-gray-400 hover:text-blue-400 p-0.5"
                      title="GSHAP Program Guide"
                    >
                      <Info className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {showGshapHazard && (
                    <div className="space-y-2 pt-1">
                      {/* Filter by Hazard Level */}
                      <div>
                        <div className="text-[10px] font-semibold text-gray-400 mb-1">Filter Risk Category:</div>
                        <div className="grid grid-cols-3 gap-1 text-[10px]">
                          <button
                            onClick={() => setGshapLevelFilter('all')}
                            className={`py-1 px-1.5 rounded text-center font-medium transition ${
                              gshapLevelFilter === 'all'
                                ? 'bg-blue-600 text-white font-bold'
                                : 'bg-gray-700/70 text-gray-300 hover:bg-gray-700'
                            }`}
                          >
                            All Zones
                          </button>
                          <button
                            onClick={() => setGshapLevelFilter('very_high')}
                            className={`py-1 px-1.5 rounded text-center font-medium transition ${
                              gshapLevelFilter === 'very_high'
                                ? 'bg-red-600 text-white font-bold'
                                : 'bg-gray-700/70 text-red-300 hover:bg-gray-700'
                            }`}
                          >
                            Very High
                          </button>
                          <button
                            onClick={() => setGshapLevelFilter('high')}
                            className={`py-1 px-1.5 rounded text-center font-medium transition ${
                              gshapLevelFilter === 'high'
                                ? 'bg-orange-600 text-white font-bold'
                                : 'bg-gray-700/70 text-orange-300 hover:bg-gray-700'
                            }`}
                          >
                            High
                          </button>
                          <button
                            onClick={() => setGshapLevelFilter('moderate')}
                            className={`py-1 px-1.5 rounded text-center font-medium transition ${
                              gshapLevelFilter === 'moderate'
                                ? 'bg-amber-600 text-white font-bold'
                                : 'bg-gray-700/70 text-amber-300 hover:bg-gray-700'
                            }`}
                          >
                            Moderate
                          </button>
                          <button
                            onClick={() => setGshapLevelFilter('low')}
                            className={`py-1 px-1.5 rounded text-center font-medium transition ${
                              gshapLevelFilter === 'low'
                                ? 'bg-emerald-600 text-white font-bold'
                                : 'bg-gray-700/70 text-emerald-300 hover:bg-gray-700'
                            }`}
                          >
                            Low / Stable
                          </button>
                        </div>
                      </div>

                      {/* GSHAP Fill Opacity */}
                      <div className="pt-1.5">
                        <div className="flex items-center justify-between text-[10px] text-gray-400 mb-1">
                          <span>Hazard Zone Fill Tint</span>
                          <span className="font-mono text-white">{Math.round(gshapFillOpacity * 100)}%</span>
                        </div>
                        <input
                          type="range"
                          min="0.1"
                          max="0.6"
                          step="0.05"
                          value={gshapFillOpacity}
                          onChange={(e) => setGshapFillOpacity(parseFloat(e.target.value))}
                          className="w-full h-1.5 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-rose-500"
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* 3. Structural Fault & Boundary Overlays */}
                <div className="space-y-2 mb-3">
                  <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                    Geological Features
                  </div>

                  {/* Plate Boundaries */}
                  <label className="flex items-center justify-between p-1.5 rounded-lg hover:bg-gray-800/80 cursor-pointer transition">
                    <div className="flex items-center gap-2">
                      <span className="w-3 h-0.5 border-t-2 border-dashed border-red-500"></span>
                      <span className="text-gray-200">Plate Boundaries (PB2002)</span>
                    </div>
                    <input
                      type="checkbox"
                      checked={showTectonicPlates}
                      onChange={(e) => setShowTectonicPlates(e.target.checked)}
                      className="w-4 h-4 rounded text-red-600 focus:ring-red-500 bg-gray-800 border-gray-600 cursor-pointer"
                    />
                  </label>

                  {/* Major Fault Lines */}
                  <label className="flex items-center justify-between p-1.5 rounded-lg hover:bg-gray-800/80 cursor-pointer transition">
                    <div className="flex items-center gap-2">
                      <span className="w-3 h-0.5 bg-amber-500 rounded"></span>
                      <span className="text-gray-200">Major Strike-Slip Faults</span>
                    </div>
                    <input
                      type="checkbox"
                      checked={showFaultLines}
                      onChange={(e) => setShowFaultLines(e.target.checked)}
                      className="w-4 h-4 rounded text-amber-500 focus:ring-amber-400 bg-gray-800 border-gray-600 cursor-pointer"
                    />
                  </label>

                  {/* Subduction Trenches */}
                  <label className="flex items-center justify-between p-1.5 rounded-lg hover:bg-gray-800/80 cursor-pointer transition">
                    <div className="flex items-center gap-2">
                      <span className="w-3 h-0.5 border-t-2 border-dotted border-rose-500"></span>
                      <span className="text-gray-200">Subduction Megathrusts</span>
                    </div>
                    <input
                      type="checkbox"
                      checked={showSubductionZones}
                      onChange={(e) => setShowSubductionZones(e.target.checked)}
                      className="w-4 h-4 rounded text-rose-600 focus:ring-rose-500 bg-gray-800 border-gray-600 cursor-pointer"
                    />
                  </label>
                </div>

                {/* Line Opacity Slider */}
                <div className="border-t border-gray-700/80 pt-2.5 mb-3">
                  <div className="flex items-center justify-between text-[11px] text-gray-400 mb-1">
                    <span>Fault Line Opacity</span>
                    <span className="font-mono text-white">{Math.round(overlayOpacity * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min="0.2"
                    max="1"
                    step="0.05"
                    value={overlayOpacity}
                    onChange={(e) => setOverlayOpacity(parseFloat(e.target.value))}
                    className="w-full h-1.5 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
                  />
                </div>

                {/* 4. Earthquake Symbol Size & Animation Scaling */}
                <div className="border-t border-gray-700/80 pt-2.5 mb-3">
                  <div className="flex items-center justify-between text-[11px] text-gray-300 font-bold mb-1.5">
                    <span className="flex items-center gap-1">
                      <Activity className="w-3.5 h-3.5 text-amber-400" />
                      <span>Symbol Size Multiplier</span>
                    </span>
                    <span className="font-mono text-amber-300">{Math.round(markerScale * 100)}%</span>
                  </div>
                  <div className="grid grid-cols-3 gap-1 mb-2">
                    <button
                      onClick={() => setMarkerScale(0.7)}
                      className={`py-1 px-1 rounded text-center text-[10px] font-bold transition ${
                        markerScale === 0.7 ? 'bg-amber-500 text-black' : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                      }`}
                    >
                      Compact
                    </button>
                    <button
                      onClick={() => setMarkerScale(0.9)}
                      className={`py-1 px-1 rounded text-center text-[10px] font-bold transition ${
                        markerScale === 0.9 ? 'bg-amber-500 text-black' : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                      }`}
                    >
                      Normal
                    </button>
                    <button
                      onClick={() => setMarkerScale(1.25)}
                      className={`py-1 px-1 rounded text-center text-[10px] font-bold transition ${
                        markerScale === 1.25 ? 'bg-amber-500 text-black' : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                      }`}
                    >
                      Large
                    </button>
                  </div>
                  <input
                    type="range"
                    min="0.5"
                    max="1.5"
                    step="0.05"
                    value={markerScale}
                    onChange={(e) => setMarkerScale(parseFloat(e.target.value))}
                    className="w-full h-1.5 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-amber-500"
                  />
                </div>

                {/* Quick Action Presets */}
                <div className="flex items-center gap-2 pt-1 border-t border-gray-700/80">
                  <button
                    onClick={enableAllOverlays}
                    className="flex-1 py-1 px-2 rounded bg-blue-600/80 hover:bg-blue-600 text-white text-[11px] font-semibold text-center transition"
                  >
                    Show All
                  </button>
                  <button
                    onClick={disableAllOverlays}
                    className="flex-1 py-1 px-2 rounded bg-gray-800 hover:bg-gray-700 text-gray-300 text-[11px] font-semibold text-center transition"
                  >
                    Hide All
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ========================================================================= */}
        {/* 2. TOP RIGHT CONTROLS (Quick Zoom, Symbol Size, Basemap, Recenter, Fullscreen) */}
        {/* ========================================================================= */}
        <div className="absolute top-3 right-3 z-20 flex items-center gap-1.5 sm:gap-2">
          {/* Quick Zoom Button */}
          <button
            onClick={handleQuickZoom}
            disabled={!highestEarthquake}
            title={
              highestEarthquake
                ? `Quick Zoom to Highest Magnitude: M ${highestEarthquake.mag.toFixed(1)} (${highestEarthquake.locationName || highestEarthquake.place})`
                : 'Quick Zoom to highest magnitude earthquake'
            }
            className={`group relative flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs sm:text-sm font-black transition-all duration-200 shadow-md cursor-pointer ${
              highestEarthquake
                ? 'bg-gradient-to-r from-red-600 via-red-500 to-amber-500 hover:from-red-500 hover:to-amber-400 text-white shadow-red-500/25 border border-white/20 hover:scale-[1.02] active:scale-95'
                : 'bg-gray-800 text-gray-400 border border-gray-700 cursor-not-allowed opacity-60'
            }`}
          >
            <Zap className="w-4 h-4 fill-white text-white animate-pulse shrink-0" />
            <span className="whitespace-nowrap font-extrabold hidden sm:inline">Quick Zoom</span>
            {highestEarthquake && (
              <span className="px-1.5 py-0.5 rounded-md bg-black/40 font-mono text-[11px] font-black border border-white/20 text-white tracking-tight">
                M {highestEarthquake.mag.toFixed(1)}
              </span>
            )}
          </button>

          {/* Symbol Size Controller Menu */}
          <div className="relative">
            <button
              onClick={() => setShowSizeMenu(!showSizeMenu)}
              title="Control Earthquake Symbol Size & Animations"
              className={`flex items-center gap-1.5 px-2.5 py-2 rounded-xl text-xs font-bold backdrop-blur-md shadow-md border transition cursor-pointer ${
                showSizeMenu
                  ? 'bg-amber-600 text-white border-amber-400'
                  : 'bg-gray-900/85 text-gray-200 hover:text-white border-white/10 hover:bg-gray-800'
              }`}
            >
              <Activity className="w-3.5 h-3.5 text-amber-400" />
              <span className="hidden md:inline text-xs font-bold">Size</span>
              <span className="text-[10px] px-1.5 py-0.5 bg-black/40 rounded-md font-mono font-bold text-amber-300 border border-white/10">
                {markerScale <= 0.75 ? 'Compact' : markerScale >= 1.15 ? 'Large' : 'Normal'}
              </span>
            </button>

            {showSizeMenu && (
              <div
                className="absolute right-0 mt-2 w-64 rounded-xl bg-gray-900/95 backdrop-blur-md shadow-2xl border border-gray-700/80 p-3.5 text-xs text-gray-200 font-medium z-30 animate-in fade-in zoom-in-95 duration-150"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center justify-between border-b border-gray-700/80 pb-2 mb-3">
                  <div className="font-bold text-white flex items-center gap-1.5">
                    <Activity className="w-4 h-4 text-amber-400" />
                    <span>Symbol Size & Scale</span>
                  </div>
                  <button
                    onClick={() => setShowSizeMenu(false)}
                    className="text-gray-400 hover:text-white"
                  >
                    ✕
                  </button>
                </div>

                <div className="text-[10px] font-semibold text-gray-400 mb-1.5">Preset Scale:</div>
                <div className="grid grid-cols-3 gap-1.5 mb-3">
                  <button
                    onClick={() => setMarkerScale(0.7)}
                    className={`py-1.5 px-2 rounded-lg text-center font-bold text-xs transition ${
                      markerScale === 0.7
                        ? 'bg-amber-500 text-black font-extrabold shadow-sm'
                        : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                    }`}
                  >
                    Compact
                  </button>
                  <button
                    onClick={() => setMarkerScale(0.9)}
                    className={`py-1.5 px-2 rounded-lg text-center font-bold text-xs transition ${
                      markerScale === 0.9
                        ? 'bg-amber-500 text-black font-extrabold shadow-sm'
                        : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                    }`}
                  >
                    Normal
                  </button>
                  <button
                    onClick={() => setMarkerScale(1.25)}
                    className={`py-1.5 px-2 rounded-lg text-center font-bold text-xs transition ${
                      markerScale === 1.25
                        ? 'bg-amber-500 text-black font-extrabold shadow-sm'
                        : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                    }`}
                  >
                    Large
                  </button>
                </div>

                <div className="border-t border-gray-700/80 pt-2.5">
                  <div className="flex items-center justify-between text-[11px] text-gray-400 mb-1">
                    <span>Fine Size Multiplier</span>
                    <span className="font-mono font-bold text-amber-300">{Math.round(markerScale * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min="0.5"
                    max="1.5"
                    step="0.05"
                    value={markerScale}
                    onChange={(e) => setMarkerScale(parseFloat(e.target.value))}
                    className="w-full h-1.5 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-amber-500"
                  />
                  <div className="flex justify-between text-[9px] text-gray-500 mt-1 font-mono">
                    <span>50% (Micro)</span>
                    <span>100% (Default)</span>
                    <span>150% (Max)</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Basemap Style Selector */}
          <div className="relative">
            <button
              onClick={() => setShowLayerMenu(!showLayerMenu)}
              title="Basemap Style"
              className="p-2.5 rounded-lg bg-gray-900/85 text-gray-200 backdrop-blur-md shadow-md hover:bg-gray-800 border border-white/10 transition"
            >
              <Layers className="w-4 h-4" />
            </button>

            {showLayerMenu && (
              <div className="absolute right-0 mt-2 w-52 rounded-xl bg-gray-900/95 backdrop-blur-md shadow-2xl border border-gray-700/80 p-2 text-xs text-gray-200 font-medium z-30">
                <div className="px-2 py-1 text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                  Basemap Theme
                </div>
                <button
                  onClick={() => {
                    setActiveBaseLayer('satellite');
                    setShowLayerMenu(false);
                  }}
                  className={`w-full text-left px-2.5 py-1.5 rounded-lg flex items-center justify-between transition ${
                    activeBaseLayer === 'satellite'
                      ? 'bg-blue-600/30 text-blue-400 font-bold border border-blue-500/40'
                      : 'hover:bg-gray-800 text-gray-300'
                  }`}
                >
                  <span>Esri Satellite</span>
                  {activeBaseLayer === 'satellite' && <Check className="w-3.5 h-3.5 text-blue-400" />}
                </button>
                <button
                  onClick={() => {
                    setActiveBaseLayer('topo');
                    setShowLayerMenu(false);
                  }}
                  className={`w-full text-left px-2.5 py-1.5 rounded-lg flex items-center justify-between transition ${
                    activeBaseLayer === 'topo'
                      ? 'bg-blue-600/30 text-blue-400 font-bold border border-blue-500/40'
                      : 'hover:bg-gray-800 text-gray-300'
                  }`}
                >
                  <span>Topographic</span>
                  {activeBaseLayer === 'topo' && <Check className="w-3.5 h-3.5 text-blue-400" />}
                </button>
                <button
                  onClick={() => {
                    setActiveBaseLayer('dark');
                    setShowLayerMenu(false);
                  }}
                  className={`w-full text-left px-2.5 py-1.5 rounded-lg flex items-center justify-between transition ${
                    activeBaseLayer === 'dark'
                      ? 'bg-blue-600/30 text-blue-400 font-bold border border-blue-500/40'
                      : 'hover:bg-gray-800 text-gray-300'
                  }`}
                >
                  <span>Carto Dark</span>
                  {activeBaseLayer === 'dark' && <Check className="w-3.5 h-3.5 text-blue-400" />}
                </button>
                <button
                  onClick={() => {
                    setActiveBaseLayer('street');
                    setShowLayerMenu(false);
                  }}
                  className={`w-full text-left px-2.5 py-1.5 rounded-lg flex items-center justify-between transition ${
                    activeBaseLayer === 'street'
                      ? 'bg-blue-600/30 text-blue-400 font-bold border border-blue-500/40'
                      : 'hover:bg-gray-800 text-gray-300'
                  }`}
                >
                  <span>OpenStreetMap</span>
                  {activeBaseLayer === 'street' && <Check className="w-3.5 h-3.5 text-blue-400" />}
                </button>
              </div>
            )}
          </div>

          {/* Recenter Button */}
          <button
            onClick={handleRecenter}
            title="Reset Global View"
            className="p-2.5 rounded-lg bg-gray-900/85 text-gray-200 backdrop-blur-md shadow-md hover:bg-gray-800 border border-white/10 transition"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          {/* Fullscreen Button */}
          <button
            onClick={toggleFullscreen}
            title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
            className="p-2.5 rounded-lg bg-gray-900/85 text-gray-200 backdrop-blur-md shadow-md hover:bg-gray-800 border border-white/10 transition"
          >
            <Maximize2 className="w-4 h-4" />
          </button>
        </div>

        {/* ========================================================================= */}
        {/* 2.5 QUICK ZOOM NOTIFICATION TOAST                                         */}
        {/* ========================================================================= */}
        {quickZoomToast && (
          <div className="absolute top-16 left-1/2 -translate-x-1/2 z-30 flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-slate-950/95 text-white border border-amber-500/80 shadow-2xl backdrop-blur-md animate-in fade-in slide-in-from-top-3 duration-200">
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
            </span>
            <div className="flex items-center gap-2">
              <span className="font-mono font-black text-amber-400 text-sm sm:text-base">
                M {quickZoomToast.mag.toFixed(1)}
              </span>
              <span className="text-xs sm:text-sm font-bold text-slate-200">
                Quick Zoomed to {quickZoomToast.place}
              </span>
              <span className="text-[11px] font-mono text-slate-400">
                ({quickZoomToast.depth} km depth)
              </span>
            </div>
            <button
              onClick={() => setQuickZoomToast(null)}
              className="text-slate-400 hover:text-white ml-2 p-1 rounded-md hover:bg-slate-800 transition"
              aria-label="Dismiss notification"
            >
              ✕
            </button>
          </div>
        )}

        {/* ========================================================================= */}
        {/* 3. DYNAMIC BOTTOM MAP LEGEND & GSHAP HAZARD KEY                           */}
        {/* ========================================================================= */}
        <div className="absolute bottom-2.5 left-2.5 z-20 flex flex-wrap items-center gap-2 bg-gray-950/90 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white/10 text-[11px] text-white shadow-xl max-w-[calc(100%-120px)]">
          {/* Animated Magnitude Legend */}
          <div className="flex items-center gap-2 pr-2 border-r border-white/15">
            <span className="font-bold text-gray-300 flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-amber-400" />
              <span>Mag:</span>
            </span>
            <span className="flex items-center gap-1" title="Minor < 4.0 - Emerald Shimmer">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-emerald-400/40 animate-pulse inline-block" /> &lt;4.0
            </span>
            <span className="flex items-center gap-1" title="Light 4.0-4.9 - Cyan Pulse">
              <span className="w-2.5 h-2.5 rounded-full bg-cyan-500 ring-2 ring-cyan-400/40 animate-pulse inline-block" /> 4.0-4.9
            </span>
            <span className="flex items-center gap-1" title="Moderate 5.0-5.9 - Amber Flare">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400 ring-2 ring-amber-300/40 animate-pulse inline-block" /> 5.0-5.9
            </span>
            <span className="flex items-center gap-1" title="Strong 6.0-6.9 - Orange Ripple">
              <span className="w-2.5 h-2.5 rounded-full bg-orange-500 ring-2 ring-orange-400/40 animate-pulse inline-block" /> 6.0-6.9
            </span>
            <span className="flex items-center gap-1" title="Major 7.0-7.9 - Ruby Red Shockwave">
              <span className="w-2.5 h-2.5 rounded-full bg-red-500 ring-2 ring-red-400/60 animate-ping inline-block" /> 7.0-7.9
            </span>
            <span className="hidden sm:flex items-center gap-1" title="Catastrophic 8.0+ - Violet Rapid Shockwave">
              <span className="w-2.5 h-2.5 rounded-full bg-purple-500 ring-2 ring-purple-400/60 animate-ping inline-block" /> 8.0+
            </span>
          </div>

          {/* Shake Intensity MMI Legend Key */}
          {showShakeHeatmap && (
            <button
              onClick={() => setShowMmiLegendModal(true)}
              className="flex items-center gap-1.5 pr-2 border-r border-white/15 hover:text-amber-300 transition cursor-pointer"
              title="Click to view full Modified Mercalli Intensity (MMI) Scale Guide"
            >
              <Flame className="w-3 h-3 text-amber-400" />
              <span className="font-bold text-amber-300">MMI Scale:</span>
              <div className="flex items-center h-2.5 rounded overflow-hidden shadow-inner border border-white/20">
                <span className="w-3 h-full bg-[#06b6d4]" title="I-II: Not felt / Micro" />
                <span className="w-3 h-full bg-[#22c55e]" title="III-IV: Weak / Light" />
                <span className="w-3 h-full bg-[#eab308]" title="V-VI: Moderate / Strong" />
                <span className="w-3 h-full bg-[#f97316]" title="VII-VIII: Very Strong / Severe" />
                <span className="w-3 h-full bg-[#dc2626]" title="IX: Violent" />
                <span className="w-3 h-full bg-[#7e22ce]" title="X+: Extreme / Catastrophic" />
              </div>
              <span className="text-[10px] text-gray-400 font-mono hidden md:inline">I→X+</span>
            </button>
          )}

          {/* GSHAP Hazard Scale */}
          {showGshapHazard && (
            <div className="flex items-center gap-2 pr-2 border-r border-white/15">
              <span className="font-bold text-rose-300 flex items-center gap-1">
                <ShieldAlert className="w-3 h-3 text-rose-400" />
                <span>GSHAP:</span>
              </span>
              <span className="flex items-center gap-1 text-red-400" title="PGA > 4.8 m/s²">
                <span className="w-2.5 h-2.5 rounded-sm bg-red-600 border border-red-400 inline-block" /> Very High
              </span>
              <span className="hidden sm:flex items-center gap-1 text-orange-400" title="PGA 2.4 - 4.8 m/s²">
                <span className="w-2.5 h-2.5 rounded-sm bg-orange-500 border border-orange-300 inline-block" /> High
              </span>
              <span className="hidden md:flex items-center gap-1 text-amber-300" title="PGA 0.8 - 2.4 m/s²">
                <span className="w-2.5 h-2.5 rounded-sm bg-amber-500 border border-amber-300 inline-block" /> Mod
              </span>
              <span className="hidden lg:flex items-center gap-1 text-emerald-300" title="PGA < 0.8 m/s²">
                <span className="w-2.5 h-2.5 rounded-sm bg-emerald-600 border border-emerald-400 inline-block" /> Low
              </span>
            </div>
          )}

          {/* Overlays Legend Entries */}
          {showTectonicPlates && (
            <span className="hidden xl:flex items-center gap-1.5 text-red-400">
              <span className="w-3 border-t-2 border-dashed border-red-500 inline-block" /> Plates
            </span>
          )}
          {showFaultLines && (
            <span className="hidden 2xl:flex items-center gap-1.5 text-amber-400">
              <span className="w-3 h-0.5 bg-amber-500 inline-block" /> Faults
            </span>
          )}
        </div>

        {/* Attribution Badge */}
        <div className="absolute bottom-2.5 right-2.5 z-20 text-[10px] text-white/70 bg-gray-950/85 backdrop-blur-sm px-2 py-0.5 rounded-md border border-white/10 pointer-events-none select-none">
          USGS • EMSC • GSHAP
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 3.5 MMI SHAKE INTENSITY EDUCATIONAL MODAL                                 */}
      {/* ========================================================================= */}
      {showMmiLegendModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-200">
          <div
            className="bg-gray-900 border border-gray-700 rounded-2xl max-w-2xl w-full p-6 text-gray-200 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-gray-700 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2.5 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30">
                  <Flame className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-white text-base">Modified Mercalli Intensity (MMI) Scale</h3>
                  <p className="text-xs text-gray-400">Ground Shaking Severity, Peak Ground Acceleration &amp; Impact Radius</p>
                </div>
              </div>
              <button
                onClick={() => setShowMmiLegendModal(false)}
                className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs leading-relaxed text-gray-300">
              <p>
                Unlike Richter/Moment Magnitude (which measures total seismic energy released at the hypocenter), the <strong>Modified Mercalli Intensity (MMI) Scale</strong> quantifies the actual severity of shaking felt at any given surface location, accounting for depth decay and distance attenuation.
              </p>

              {/* MMI Classification Table */}
              <div className="space-y-2 pt-1">
                {Object.values(MMI_SCALE).map((level) => (
                  <div
                    key={level.numeric}
                    className="flex items-start gap-3 p-2.5 rounded-xl border transition"
                    style={{
                      backgroundColor: `${level.color}10`,
                      borderColor: `${level.color}40`,
                    }}
                  >
                    <div
                      className="w-12 h-9 rounded-lg flex items-center justify-center font-serif font-black text-sm text-white shrink-0 shadow-sm"
                      style={{ backgroundColor: level.color }}
                    >
                      {level.roman}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2 flex-wrap mb-0.5">
                        <span className="font-bold text-white text-xs">
                          {level.shaking} Shaking ({level.label})
                        </span>
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-black/40 text-gray-300 border border-white/10">
                          PGA: {level.pgaRange}
                        </span>
                      </div>
                      <p className="text-[11px] text-gray-300 leading-tight mb-1">
                        {level.potentialDamage}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Physics & Calculation methodology */}
              <div className="bg-gray-800/80 p-3 rounded-xl border border-gray-700 space-y-1.5">
                <div className="font-semibold text-white flex items-center gap-1.5">
                  <Activity className="w-3.5 h-3.5 text-blue-400" />
                  <span>Ground Motion Prediction (GMPE) Interpolation:</span>
                </div>
                <p className="text-[11px] text-gray-300">
                  Our interactive heatmap uses empirical attenuation formulas calibrated against USGS ShakeMap standards:
                  <span className="font-mono text-amber-300 block my-1 bg-black/50 p-1.5 rounded border border-gray-700">
                    MMI(R) = c₁·M - c₂·ln(√(R² + D²)) - c₃·√(R² + D²) + c₄
                  </span>
                  where <span className="font-mono text-white">M</span> is moment magnitude, <span className="font-mono text-white">D</span> is focal depth (km), and <span className="font-mono text-white">R</span> is epicentral distance.
                </p>
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                onClick={() => setShowMmiLegendModal(false)}
                className="px-4 py-2 bg-amber-600 hover:bg-amber-500 text-white font-semibold text-xs rounded-xl shadow transition"
              >
                Close Guide
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 4. GSHAP SEISMIC HAZARD PROGRAM EDUCATIONAL MODAL                         */}
      {/* ========================================================================= */}
      {showGshapInfoModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
          <div
            className="bg-gray-900 border border-gray-700 rounded-2xl max-w-lg w-full p-6 text-gray-200 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-gray-700 pb-3">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-lg bg-rose-500/20 text-rose-400">
                  <ShieldAlert className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-white text-base">Global Seismic Hazard Program (GSHAP)</h3>
                  <p className="text-xs text-gray-400">Standardized Global Probabilistic Seismic Hazard Map</p>
                </div>
              </div>
              <button
                onClick={() => setShowGshapInfoModal(false)}
                className="p-1 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs leading-relaxed text-gray-300">
              <p>
                The <strong>Global Seismic Hazard Assessment Program (GSHAP)</strong> was launched by the International Council of Scientific Unions and the United Nations to calculate standardized probabilistic seismic ground motion across all continents.
              </p>

              <div className="bg-gray-800/80 p-3 rounded-xl border border-gray-700 space-y-2">
                <div className="font-semibold text-white">How Seismic Hazard is Measured:</div>
                <p className="text-gray-300">
                  GSHAP expresses seismic hazard as <strong>Peak Ground Acceleration (PGA)</strong> with a <strong>10% probability of exceedance in 50 years</strong> (corresponding to a 475-year return period).
                </p>
              </div>

              <div className="space-y-1.5 pt-1">
                <div className="font-semibold text-white">Hazard Classification Levels:</div>
                <div className="grid grid-cols-1 gap-2">
                  <div className="flex items-start gap-2.5 p-2 rounded-lg bg-red-950/40 border border-red-500/30">
                    <span className="w-3 h-3 rounded-sm bg-red-600 shrink-0 mt-0.5"></span>
                    <div>
                      <strong className="text-red-400">Very High Hazard (&gt; 4.8 m/s² / &gt;0.48g):</strong>
                      <div className="text-[11px] text-gray-400">Subduction megathrust arcs (Japan, Cascadia, Chile, Sunda) & active collision zones (Himalayas, Turkey). Severe dynamic building reinforcement mandatory.</div>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5 p-2 rounded-lg bg-orange-950/40 border border-orange-500/30">
                    <span className="w-3 h-3 rounded-sm bg-orange-500 shrink-0 mt-0.5"></span>
                    <div>
                      <strong className="text-orange-400">High Hazard (2.4 - 4.8 m/s² / 0.24 - 0.48g):</strong>
                      <div className="text-[11px] text-gray-400">Intermountain seismic belts (Nevada/Utah), Mediterranean (Italy/Balkans), Iranian Plateau, Caribbean arc.</div>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5 p-2 rounded-lg bg-amber-950/40 border border-amber-500/30">
                    <span className="w-3 h-3 rounded-sm bg-amber-500 shrink-0 mt-0.5"></span>
                    <div>
                      <strong className="text-amber-400">Moderate Hazard (0.8 - 2.4 m/s² / 0.08 - 0.24g):</strong>
                      <div className="text-[11px] text-gray-400">Intraplate seismic zones (New Madrid, Rhine Graben, East African Rift, SE Australia).</div>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5 p-2 rounded-lg bg-emerald-950/40 border border-emerald-500/30">
                    <span className="w-3 h-3 rounded-sm bg-emerald-600 shrink-0 mt-0.5"></span>
                    <div>
                      <strong className="text-emerald-400">Low / Stable Hazard (&lt; 0.8 m/s² / &lt;0.08g):</strong>
                      <div className="text-[11px] text-gray-400">Stable continental cratonic shields (Canadian, Baltic, Siberian, Western Australian, Brazilian). Minimal expected ground motion.</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                onClick={() => setShowGshapInfoModal(false)}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs rounded-xl shadow transition"
              >
                Close Guide
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
