import React, { useState, useMemo, useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import L from 'leaflet';
import {
  Globe,
  Search,
  Phone,
  Building2,
  ExternalLink,
  ShieldAlert,
  Radio,
  Flame,
  LifeBuoy,
  Layers,
  RotateCcw,
  Maximize2,
  Minimize2,
  ChevronRight,
  Info,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import { Earthquake } from '../types/earthquake';
import {
  REGIONAL_EMERGENCY_DATA,
  GLOBAL_HELP_CENTERS,
  EmergencyContactInfo,
  calculateDistanceKm,
} from '../data/emergencyContacts';
import { TECTONIC_PLATES_GEOJSON } from '../data/tectonicPlates';
import { CountryFlag } from './CountryFlag';

interface CountriesPageProps {
  earthquakes: Earthquake[];
  onSelectEarthquake: (eq: Earthquake) => void;
  onNavigateHome: () => void;
  onOpenRecent: () => void;
  darkMode: boolean;
}

// Country seismic metadata list
interface CountrySeismicProfile {
  countryCode: string;
  name: string;
  flagEmoji: string;
  riskLevel: 'Extreme' | 'High' | 'Moderate' | 'Low';
  majorFaults: string[];
  historicalMaxMag: number;
  historicalMaxYear: number;
  annualAvgQuakes: number;
  lat: number;
  lng: number;
  description: string;
}

const COUNTRY_PROFILES: CountrySeismicProfile[] = [
  {
    countryCode: 'jp',
    name: 'Japan',
    flagEmoji: '🇯🇵',
    riskLevel: 'Extreme',
    majorFaults: ['Nankai Trough', 'Japan Trench', 'Sagami Trough', 'Itoigawa-Shizuoka Tectonic Line'],
    historicalMaxMag: 9.1,
    historicalMaxYear: 2011,
    annualAvgQuakes: 1500,
    lat: 36.2048,
    lng: 138.2529,
    description: 'Situated at the junction of 4 tectonic plates (Pacific, Philippine Sea, Eurasian, North American). World leader in seismic early warning (EEW).',
  },
  {
    countryCode: 'id',
    name: 'Indonesia',
    flagEmoji: '🇮🇩',
    riskLevel: 'Extreme',
    majorFaults: ['Sunda Megathrust', 'Great Sumatran Fault', 'Palu-Koro Fault', 'Sorong Fault'],
    historicalMaxMag: 9.1,
    historicalMaxYear: 2004,
    annualAvgQuakes: 1200,
    lat: -0.7893,
    lng: 113.9213,
    description: 'Heart of the Pacific Ring of Fire where the Indo-Australian Plate subducts beneath the Sunda Plate. High tsunami risk in coastal provinces.',
  },
  {
    countryCode: 'cl',
    name: 'Chile',
    flagEmoji: '🇨🇱',
    riskLevel: 'Extreme',
    majorFaults: ['Peru-Chile Trench (Nazca Subduction)', 'Atacama Fault Zone', 'Liquiñe-Ofqui Fault'],
    historicalMaxMag: 9.5,
    historicalMaxYear: 1960,
    annualAvgQuakes: 850,
    lat: -35.6751,
    lng: -71.543,
    description: 'Site of the largest earthquake ever recorded in human history (1960 Valdivia M9.5). Advanced anti-seismic building codes strictly enforced.',
  },
  {
    countryCode: 'us',
    name: 'United States',
    flagEmoji: '🇺🇸',
    riskLevel: 'High',
    majorFaults: ['San Andreas Fault', 'Cascadia Subduction Zone', 'Aleutian Trench (Alaska)', 'New Madrid Seismic Zone'],
    historicalMaxMag: 9.2,
    historicalMaxYear: 1964,
    annualAvgQuakes: 1100,
    lat: 37.0902,
    lng: -95.7129,
    description: 'Major transpressional and subduction zones in California, Alaska, Pacific Northwest, and Hawaii. Monitored 24/7 by USGS and ShakeAlert.',
  },
  {
    countryCode: 'tr',
    name: 'Turkey',
    flagEmoji: '🇹🇷',
    riskLevel: 'High',
    majorFaults: ['North Anatolian Fault Zone', 'East Anatolian Fault Zone', 'Hellenic Arc'],
    historicalMaxMag: 7.8,
    historicalMaxYear: 2023,
    annualAvgQuakes: 750,
    lat: 38.9637,
    lng: 35.2433,
    description: 'Squeezed between the Arabian, African, and Eurasian plates along rapid strike-slip fault systems. Coordinated by AFAD and Kandilli Observatory.',
  },
  {
    countryCode: 'ph',
    name: 'Philippines',
    flagEmoji: '🇵🇭',
    riskLevel: 'High',
    majorFaults: ['Philippine Fault System', 'Manila Trench', 'Philippine Trench', 'Cotabato Trench'],
    historicalMaxMag: 8.0,
    historicalMaxYear: 1976,
    annualAvgQuakes: 900,
    lat: 12.8797,
    lng: 121.774,
    description: 'Mobile belt surrounded by active subduction trenches with high volcanic and seismic hazard. Monitored by PHIVOLCS and NDRRMC.',
  },
  {
    countryCode: 'mx',
    name: 'Mexico',
    flagEmoji: '🇲🇽',
    riskLevel: 'High',
    majorFaults: ['Middle America Trench (Cocos Subduction)', 'Rivera Plate Zone', 'San Andreas Extension (Baja)'],
    historicalMaxMag: 8.2,
    historicalMaxYear: 2017,
    annualAvgQuakes: 700,
    lat: 23.6345,
    lng: -102.5528,
    description: 'Subject to intense subduction earthquakes along Guerrero, Oaxaca, and Chiapas. Protected by SASMEX early warning network.',
  },
  {
    countryCode: 'nz',
    name: 'New Zealand',
    flagEmoji: '🇳🇿',
    riskLevel: 'High',
    majorFaults: ['Alpine Fault', 'Hikurangi Subduction Zone', 'Kermadec Trench', 'Marlborough Fault System'],
    historicalMaxMag: 8.2,
    historicalMaxYear: 1855,
    annualAvgQuakes: 600,
    lat: -40.9006,
    lng: 174.886,
    description: 'Lies directly across the boundary between the Australian and Pacific tectonic plates. Monitored closely by GeoNet and NEMA.',
  },
  {
    countryCode: 'it',
    name: 'Italy',
    flagEmoji: '🇮🇹',
    riskLevel: 'Moderate',
    majorFaults: ['Apennine Fault System', 'Calabrian Arc Subduction', 'Friuli Thrust Belt'],
    historicalMaxMag: 7.5,
    historicalMaxYear: 1908,
    annualAvgQuakes: 400,
    lat: 41.8719,
    lng: 12.5674,
    description: 'Complex collision between the African and Eurasian plates causing active extensional faulting across central and southern Italy.',
  },
  {
    countryCode: 'gr',
    name: 'Greece',
    flagEmoji: '🇬🇷',
    riskLevel: 'High',
    majorFaults: ['Hellenic Arc Subduction', 'Gulf of Corinth Rift', 'North Aegean Trough'],
    historicalMaxMag: 7.7,
    historicalMaxYear: 1956,
    annualAvgQuakes: 650,
    lat: 39.0742,
    lng: 21.8243,
    description: 'The most seismically active country in Europe due to the subduction of the African plate under the Aegean Sea microplate.',
  },
  {
    countryCode: 'pe',
    name: 'Peru',
    flagEmoji: '🇵🇪',
    riskLevel: 'Extreme',
    majorFaults: ['Peru-Chile Trench (Nazca Subduction)', 'Cordillera Blanca Fault', 'Huaytapallana Fault'],
    historicalMaxMag: 8.6,
    historicalMaxYear: 1746,
    annualAvgQuakes: 550,
    lat: -9.19,
    lng: -75.0152,
    description: 'Continuous megathrust earthquake threat along the Pacific coast with severe tsunami vulnerability. INDECI oversees nationwide civil defense.',
  },
  {
    countryCode: 'tw',
    name: 'Taiwan',
    flagEmoji: '🇹🇼',
    riskLevel: 'High',
    majorFaults: ['Longqi Fault', 'Chelungpu Fault', 'Ryukyu Trench', 'Manila Trench'],
    historicalMaxMag: 7.7,
    historicalMaxYear: 1999,
    annualAvgQuakes: 500,
    lat: 23.6978,
    lng: 120.9605,
    description: 'Dynamic convergence of the Philippine Sea Plate with the Eurasian Plate at ~8 cm per year. Integrated PWS cell broadcast network.',
  },
  {
    countryCode: 'in',
    name: 'India',
    flagEmoji: '🇮🇳',
    riskLevel: 'High',
    majorFaults: ['Main Himalayan Thrust (MHT)', 'Kutch Mainland Fault', 'Andaman-Sumatra Trench'],
    historicalMaxMag: 8.6,
    historicalMaxYear: 1950,
    annualAvgQuakes: 450,
    lat: 20.5937,
    lng: 78.9629,
    description: 'Collisional zone where the Indian Plate moves northward into Eurasia at ~5 cm/year, building high stress across the Himalayas.',
  },
  {
    countryCode: 'bd',
    name: 'Bangladesh',
    flagEmoji: '🇧🇩',
    riskLevel: 'High',
    majorFaults: ['Dauki Fault', 'Madhupur Blind Fault', 'Chittagong-Tripura Fold Belt', 'Megathrust Subduction'],
    historicalMaxMag: 8.1,
    historicalMaxYear: 1897,
    annualAvgQuakes: 120,
    lat: 23.685,
    lng: 90.3563,
    description: 'Situated at the junction of the Indian Plate, Eurasian Plate, and Burma microplate with thick alluvial sediments prone to liquefaction.',
  },
  {
    countryCode: 'pk',
    name: 'Pakistan',
    flagEmoji: '🇵🇰',
    riskLevel: 'High',
    majorFaults: ['Chaman Fault', 'Main Boundary Thrust (MBT)', 'Makran Subduction Zone'],
    historicalMaxMag: 7.7,
    historicalMaxYear: 2013,
    annualAvgQuakes: 380,
    lat: 30.3753,
    lng: 69.3451,
    description: 'Complex junction of Indian, Eurasian, and Arabian plates with deep inland transform faults and coastal tsunami risk in Makran.',
  },
  {
    countryCode: 'is',
    name: 'Iceland',
    flagEmoji: '🇮🇸',
    riskLevel: 'Moderate',
    majorFaults: ['Mid-Atlantic Ridge', 'Tjörnes Fracture Zone', 'Reykjanes Volcanic Belt'],
    historicalMaxMag: 7.1,
    historicalMaxYear: 1912,
    annualAvgQuakes: 800,
    lat: 64.9631,
    lng: -19.0208,
    description: 'Divergent plate boundary between the North American and Eurasian plates characterized by intense tectonic swarms and rift eruptions.',
  },
];

export const CountriesPage: React.FC<CountriesPageProps> = ({
  earthquakes,
  onSelectEarthquake,
  onNavigateHome,
  onOpenRecent,
  darkMode,
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const tectonicLayerRef = useRef<L.GeoJSON | null>(null);

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedRiskFilter, setSelectedRiskFilter] = useState<string>('all');
  const [activeCountryCode, setActiveCountryCode] = useState<string>('jp');
  const [showTectonicPlates, setShowTectonicPlates] = useState<boolean>(true);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  // Filtered countries
  const filteredCountries = useMemo(() => {
    return COUNTRY_PROFILES.filter((c) => {
      const matchesSearch =
        c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.countryCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.majorFaults.some((f) => f.toLowerCase().includes(searchQuery.toLowerCase()));
      const matchesRisk =
        selectedRiskFilter === 'all' || c.riskLevel.toLowerCase() === selectedRiskFilter.toLowerCase();
      return matchesSearch && matchesRisk;
    });
  }, [searchQuery, selectedRiskFilter]);

  // Selected Country Details
  const activeCountryProfile = useMemo(() => {
    return (
      COUNTRY_PROFILES.find((c) => c.countryCode === activeCountryCode) ||
      COUNTRY_PROFILES[0]
    );
  }, [activeCountryCode]);

  const activeEmergencyContact = useMemo(() => {
    return REGIONAL_EMERGENCY_DATA[activeCountryProfile.countryCode] || null;
  }, [activeCountryProfile]);

  // Earthquakes in selected country
  const countryLiveEarthquakes = useMemo(() => {
    return earthquakes.filter((eq) => {
      const place = eq.place.toLowerCase();
      return (
        place.includes(activeCountryProfile.name.toLowerCase()) ||
        eq.countryCode?.toLowerCase() === activeCountryProfile.countryCode.toLowerCase()
      );
    });
  }, [earthquakes, activeCountryProfile]);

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
      opacity: 0.9,
    });

    const map = L.map(mapContainerRef.current, {
      center: [25, 10],
      zoom: 2.2,
      minZoom: 1.8,
      maxZoom: 12,
      worldCopyJump: true,
      layers: [baseTileLayer, referenceTileLayer],
      zoomControl: false,
      attributionControl: false,
    });

    L.control.zoom({ position: 'topleft' }).addTo(map);

    L.control
      .scale({
        position: 'bottomleft',
        imperial: true,
        metric: true,
        maxWidth: 140,
      })
      .addTo(map);

    const markersGroup = L.layerGroup().addTo(map);
    markersLayerRef.current = markersGroup;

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
      tectonicLayerRef.current = tectonicGeoJson;
    }

    mapInstanceRef.current = map;

    // ResizeObserver for responsive dimensioning and device rotation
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

  // Toggle tectonic lines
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

  // Render country pins and emergency help center markers on map
  useEffect(() => {
    if (!mapInstanceRef.current || !markersLayerRef.current) return;

    markersLayerRef.current.clearLayers();

    // 1. Render Country Headquarters and Seismicity Pins
    COUNTRY_PROFILES.forEach((profile) => {
      const isActive = profile.countryCode === activeCountryCode;
      const riskColor =
        profile.riskLevel === 'Extreme'
          ? '#ef4444'
          : profile.riskLevel === 'High'
          ? '#f97316'
          : '#eab308';

      const iconHtml = `
        <div class="relative flex items-center justify-center cursor-pointer group" style="width: 44px; height: 44px;">
          ${
            isActive
              ? `<div class="absolute inset-0 rounded-full animate-ping bg-blue-500/40"></div>`
              : ''
          }
          <div class="relative w-9 h-9 rounded-full flex items-center justify-center border-2 ${
            isActive
              ? 'border-white bg-blue-600 shadow-xl ring-4 ring-blue-400/50 scale-125 z-40'
              : 'border-slate-800 bg-slate-900/90 shadow-md hover:scale-115'
          } transition-all duration-200">
            <span class="text-base select-none">${profile.flagEmoji}</span>
          </div>
        </div>
      `;

      const customIcon = L.divIcon({
        html: iconHtml,
        className: 'country-marker-pin',
        iconSize: [44, 44],
        iconAnchor: [22, 22],
        popupAnchor: [0, -22],
      });

      const marker = L.marker([profile.lat, profile.lng], { icon: customIcon });

      const popupHtml = `
        <div class="p-3 max-w-xs font-sans text-slate-900 leading-snug">
          <div class="flex items-center gap-2 mb-2 pb-2 border-b border-slate-200">
            <span class="text-2xl">${profile.flagEmoji}</span>
            <div>
              <h4 class="font-bold text-sm text-slate-900">${profile.name}</h4>
              <span class="text-[11px] font-semibold px-2 py-0.5 rounded text-white" style="background-color: ${riskColor}">
                ${profile.riskLevel} Seismic Hazard
              </span>
            </div>
          </div>
          <p class="text-xs text-slate-600 mb-2.5">${profile.description}</p>
          <div class="text-[11px] text-slate-500 mb-2">
            <div>• Historical Max: <strong>M ${profile.historicalMaxMag}</strong> (${profile.historicalMaxYear})</div>
            <div>• Annual Quakes: <strong>~${profile.annualAvgQuakes}+</strong></div>
          </div>
          <button id="view-country-${profile.countryCode}" class="w-full py-1.5 px-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-colors cursor-pointer shadow">
            Inspect Country Civil Defense & Hotlines →
          </button>
        </div>
      `;

      marker.bindPopup(popupHtml);

      marker.on('popupopen', () => {
        const btn = document.getElementById(`view-country-${profile.countryCode}`);
        if (btn) {
          btn.onclick = () => {
            setActiveCountryCode(profile.countryCode);
          };
        }
      });

      marker.on('click', () => {
        setActiveCountryCode(profile.countryCode);
      });

      markersLayerRef.current?.addLayer(marker);
    });

    // 2. Render Live Help Centers on Map
    GLOBAL_HELP_CENTERS.forEach((center) => {
      const centerHtml = `
        <div class="relative flex items-center justify-center cursor-pointer group" style="width: 32px; height: 32px;" title="${center.name}">
          <div class="w-6 h-6 rounded-md bg-amber-500 text-slate-950 font-black flex items-center justify-center border border-white shadow-lg text-[10px] hover:scale-125 transition-transform">
            🏛️
          </div>
        </div>
      `;

      const centerIcon = L.divIcon({
        html: centerHtml,
        className: 'disaster-center-pin',
        iconSize: [32, 32],
        iconAnchor: [16, 16],
        popupAnchor: [0, -16],
      });

      const centerMarker = L.marker([center.lat, center.lng], { icon: centerIcon });

      const centerPopup = `
        <div class="p-3 max-w-xs font-sans text-slate-900 leading-snug">
          <div class="flex items-center gap-1.5 mb-1.5 text-amber-600 font-bold text-[11px] uppercase tracking-wider">
            <span>🏛️ Official Emergency Center</span>
          </div>
          <h4 class="font-bold text-sm text-slate-900 mb-1">${center.name}</h4>
          <p class="text-xs text-slate-600 mb-2">${center.address}</p>
          <div class="p-2 rounded-lg bg-amber-50 border border-amber-200 mb-2">
            <div class="text-xs font-bold text-amber-900">Direct Emergency Line:</div>
            <a href="tel:${center.hotline.replace(/[^0-9+]/g, '')}" class="text-sm font-black text-amber-700 hover:underline">
              📞 ${center.hotline}
            </a>
          </div>
        </div>
      `;

      centerMarker.bindPopup(centerPopup);
      markersLayerRef.current?.addLayer(centerMarker);
    });
  }, [activeCountryCode]);

  // Pan to selected country
  useEffect(() => {
    if (!mapInstanceRef.current || !activeCountryProfile) return;
    mapInstanceRef.current.flyTo([activeCountryProfile.lat, activeCountryProfile.lng], 4.5, {
      duration: 1.2,
    });
  }, [activeCountryCode]);

  const handleResetMap = () => {
    if (!mapInstanceRef.current) return;
    mapInstanceRef.current.flyTo([25, 10], 2.2, { duration: 1 });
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
      {/* Header Breadcrumbs & Title */}
      <div className="border-b border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-[#0b1120]/90 backdrop-blur-md sticky top-14 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <button
              onClick={onNavigateHome}
              className="hover:text-blue-600 dark:hover:text-blue-400 font-medium transition-colors cursor-pointer"
            >
              Home
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400 dark:text-slate-600" />
            <span className="text-slate-900 dark:text-slate-200 font-semibold">Countries & Emergency Centers</span>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={onOpenRecent}
              className="px-3 py-1.5 rounded-lg bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-medium transition-colors flex items-center gap-1.5 cursor-pointer border border-slate-200 dark:border-slate-700 shadow-2xs"
            >
              <Radio className="w-3.5 h-3.5 text-red-500 animate-pulse" />
              <span>Live Global Feed</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Body */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* Title Banner */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-100 dark:bg-blue-500/10 border border-blue-200 dark:border-blue-500/20 text-blue-700 dark:text-blue-400 text-xs font-semibold mb-2">
              <Globe className="w-3.5 h-3.5" />
              <span>Global Seismicity & Disaster Assistance Network</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
              Countries Seismology & Emergency Help Centers
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-3xl">
              Explore country-by-country geological hazard profiles, active tectonic plate boundaries,
              and direct hotlines to national civil defense and disaster response command centers worldwide.
            </p>
          </div>
        </div>

        {/* Global Interactive Countries Map */}
        <div
          id="countries-global-map-container"
          className="relative w-full rounded-2xl overflow-hidden shadow-lg border border-slate-200 dark:border-slate-800 bg-slate-950"
        >
          {/* Top Map Control Bar */}
          <div className="absolute top-3 right-3 z-[400] flex items-center gap-2">
            <button
              onClick={() => setShowTectonicPlates(!showTectonicPlates)}
              className={`w-9 h-9 rounded-lg flex items-center justify-center shadow-lg border transition-all cursor-pointer ${
                showTectonicPlates
                  ? 'bg-blue-600 text-white border-blue-500'
                  : 'bg-white/90 dark:bg-slate-900/85 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-white dark:hover:bg-slate-800'
              }`}
              title="Toggle Red Tectonic Plate Boundaries"
            >
              <Layers className="w-4 h-4" />
            </button>

            <button
              onClick={handleResetMap}
              className="h-9 px-3 rounded-lg bg-white/90 dark:bg-slate-900/85 backdrop-blur-md text-slate-700 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white hover:bg-white dark:hover:bg-slate-800 text-xs font-medium border border-slate-200 dark:border-slate-700 shadow-lg flex items-center gap-1.5 cursor-pointer transition-colors"
              title="Reset World View"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Reset</span>
            </button>

            <button
              onClick={toggleFullscreen}
              className="w-9 h-9 rounded-lg bg-white/90 dark:bg-slate-900/85 backdrop-blur-md text-slate-700 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white hover:bg-white dark:hover:bg-slate-800 flex items-center justify-center border border-slate-200 dark:border-slate-700 shadow-lg cursor-pointer transition-colors"
              title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>
          </div>

          {/* Map Overlay Badge */}
          <div className="absolute top-3 left-14 z-[400] hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/90 dark:bg-slate-900/85 backdrop-blur-md border border-slate-200 dark:border-slate-700 shadow-lg text-xs">
            <span className="text-base select-none">{activeCountryProfile.flagEmoji}</span>
            <span className="text-slate-900 dark:text-slate-200 font-semibold">{activeCountryProfile.name}</span>
            <span className="text-slate-400 dark:text-slate-500">•</span>
            <span className="text-slate-600 dark:text-slate-400">Selected Country Profile</span>
          </div>

          <div
            ref={mapContainerRef}
            className="w-full h-[400px] sm:h-[450px] md:h-[500px] bg-slate-950"
          />
        </div>

        {/* Search & Filter Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 rounded-xl bg-white dark:bg-[#131f37] border border-slate-200/90 dark:border-slate-800 shadow-xs">
          <div className="relative sm:col-span-2">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search by country name, code, or major fault line (e.g., Japan, San Andreas, Sunda)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 text-sm text-slate-800 dark:text-slate-200 placeholder-slate-400 focus:outline-none focus:border-blue-500 font-normal"
            />
          </div>

          <div>
            <select
              value={selectedRiskFilter}
              onChange={(e) => setSelectedRiskFilter(e.target.value)}
              className="w-full px-3 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 text-sm text-slate-800 dark:text-slate-200 focus:outline-none focus:border-blue-500 font-normal"
            >
              <option value="all">All Seismic Hazard Tiers</option>
              <option value="extreme">Extreme Hazard</option>
              <option value="high">High Hazard</option>
              <option value="moderate">Moderate Hazard</option>
            </select>
          </div>
        </div>

        {/* Split Grid: Country List & Active Country Deep Dive */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Country Selector List (5 cols) */}
          <div className="lg:col-span-5 space-y-3">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-medium px-1">
              <span>Matching Countries ({filteredCountries.length})</span>
              <span>Select to inspect emergency data</span>
            </div>

            <div className="space-y-2 max-h-[640px] overflow-y-auto pr-1">
              {filteredCountries.map((profile) => {
                const isSelected = profile.countryCode === activeCountryCode;
                const riskBadgeClass =
                  profile.riskLevel === 'Extreme'
                    ? 'bg-red-100 dark:bg-red-500/10 text-red-700 dark:text-red-400 border-red-200 dark:border-red-500/20'
                    : profile.riskLevel === 'High'
                    ? 'bg-amber-100 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-500/20'
                    : 'bg-yellow-100 dark:bg-yellow-500/10 text-yellow-700 dark:text-yellow-400 border-yellow-200 dark:border-yellow-500/20';

                return (
                  <div
                    key={profile.countryCode}
                    onClick={() => setActiveCountryCode(profile.countryCode)}
                    className={`p-3.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                      isSelected
                        ? 'bg-blue-50/90 dark:bg-blue-950/40 border-blue-500/80 dark:border-blue-500/50 shadow-xs ring-1 ring-blue-500/30'
                        : 'bg-white dark:bg-[#131f37] border-slate-200/90 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/60 shadow-2xs'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="text-2xl select-none flex-shrink-0">{profile.flagEmoji}</span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <h3 className="text-sm font-bold text-slate-900 dark:text-white truncate">{profile.name}</h3>
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${riskBadgeClass}`}
                          >
                            {profile.riskLevel}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                          Faults: {profile.majorFaults.slice(0, 2).join(', ')}
                        </p>
                      </div>
                    </div>

                    <div className="text-right flex-shrink-0">
                      <span className="text-xs font-mono font-bold text-slate-800 dark:text-slate-300">
                        M {profile.historicalMaxMag.toFixed(1)}
                      </span>
                      <div className="text-[10px] text-slate-400 dark:text-slate-500 font-medium">
                        Max Rec.
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Column: Deep Seismological & Emergency Profile (7 cols) */}
          <div className="lg:col-span-7 space-y-6">
            {/* Active Country Overview Card */}
            <div className="p-6 rounded-2xl bg-white dark:bg-[#131f37] border border-slate-200/90 dark:border-slate-800 shadow-sm space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-3">
                  <span className="text-4xl select-none">{activeCountryProfile.flagEmoji}</span>
                  <div>
                    <h2 className="text-xl font-black text-slate-900 dark:text-white">{activeCountryProfile.name}</h2>
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      Geological Seismicity & Disaster Preparedness Profile
                    </span>
                  </div>
                </div>

                <span className="px-3 py-1 rounded-full text-xs font-bold bg-red-100 dark:bg-red-500/10 text-red-700 dark:text-red-400 border border-red-200 dark:border-red-500/20">
                  {activeCountryProfile.riskLevel} Hazard Zone
                </span>
              </div>

              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {activeCountryProfile.description}
              </p>

              {/* Stats Row */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">Historical Max</div>
                  <div className="text-lg font-bold text-red-600 dark:text-red-400 font-mono mt-0.5">
                    M {activeCountryProfile.historicalMaxMag}
                  </div>
                  <div className="text-[10px] text-slate-400 dark:text-slate-500">Year {activeCountryProfile.historicalMaxYear}</div>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">Annual Activity</div>
                  <div className="text-lg font-bold text-amber-600 dark:text-amber-400 font-mono mt-0.5">
                    ~{activeCountryProfile.annualAvgQuakes}+
                  </div>
                  <div className="text-[10px] text-slate-400 dark:text-slate-500">Recorded events/yr</div>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 col-span-2 sm:col-span-1">
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">Live Active Today</div>
                  <div className="text-lg font-bold text-emerald-600 dark:text-emerald-400 font-mono mt-0.5">
                    {countryLiveEarthquakes.length} Events
                  </div>
                  <div className="text-[10px] text-slate-400 dark:text-slate-500">In current USGS feed</div>
                </div>
              </div>

              {/* Major Fault Systems */}
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400 font-semibold mb-2">Major Fault Systems & Trenches:</div>
                <div className="flex flex-wrap gap-2">
                  {activeCountryProfile.majorFaults.map((fault, idx) => (
                    <span
                      key={idx}
                      className="px-2.5 py-1 rounded-lg bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300 font-medium"
                    >
                      🌋 {fault}
                    </span>
                  ))}
                </div>
              </div>

              {/* Official Emergency Contact Directory & Hotline Card */}
              {activeEmergencyContact && (
                <div className="p-4 rounded-xl bg-blue-50/70 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-500/30 space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-blue-700 dark:text-blue-400 text-xs font-bold uppercase tracking-wider">
                      <LifeBuoy className="w-4 h-4" />
                      <span>Official Emergency & Disaster Assistance</span>
                    </div>
                    <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                      National Direct Response
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {/* Primary Emergency Line */}
                    <div className="p-3 rounded-lg bg-white dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 flex items-center justify-between shadow-2xs">
                      <div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">National Emergency</div>
                        <div className="text-base font-black text-slate-900 dark:text-white font-mono">
                          {activeEmergencyContact.emergencyNumber}
                        </div>
                      </div>
                      <a
                        href={`tel:${activeEmergencyContact.emergencyNumber.replace(/[^0-9]/g, '')}`}
                        className="px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
                      >
                        <Phone className="w-3 h-3" />
                        <span>Call</span>
                      </a>
                    </div>

                    {/* National Disaster Agency */}
                    <div className="p-3 rounded-lg bg-white dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 flex items-center justify-between shadow-2xs">
                      <div className="min-w-0 pr-2">
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 font-medium truncate">
                          {activeEmergencyContact.disasterAgency.acronym}
                        </div>
                        <div className="text-xs font-bold text-blue-600 dark:text-blue-400 font-mono truncate">
                          {activeEmergencyContact.disasterAgency.hotline}
                        </div>
                      </div>
                      <a
                        href={`tel:${activeEmergencyContact.disasterAgency.hotline.replace(/[^0-9+]/g, '')}`}
                        className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer flex-shrink-0 shadow-xs"
                      >
                        <Phone className="w-3 h-3" />
                        <span>Hotline</span>
                      </a>
                    </div>

                    {/* Red Cross */}
                    {activeEmergencyContact.redCross && (
                      <div className="p-3 rounded-lg bg-white dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 flex items-center justify-between shadow-2xs">
                        <div className="min-w-0 pr-2">
                          <div className="text-[11px] text-slate-500 dark:text-slate-400 font-medium truncate">
                            Red Cross / Red Crescent
                          </div>
                          <div className="text-xs font-semibold text-slate-800 dark:text-slate-200 font-mono truncate">
                            {activeEmergencyContact.redCross.hotline}
                          </div>
                        </div>
                        <a
                          href={`tel:${activeEmergencyContact.redCross.hotline.replace(/[^0-9+]/g, '')}`}
                          className="px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-medium transition-colors flex-shrink-0"
                        >
                          Dial
                        </a>
                      </div>
                    )}

                    {/* Tsunami Center if available */}
                    {activeEmergencyContact.tsunamiCenter && (
                      <div className="p-3 rounded-lg bg-white dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 flex items-center justify-between shadow-2xs">
                        <div className="min-w-0 pr-2">
                          <div className="text-[11px] text-slate-500 dark:text-slate-400 font-medium truncate">
                            Tsunami Warning Center
                          </div>
                          <div className="text-xs font-semibold text-cyan-600 dark:text-cyan-400 font-mono truncate">
                            {activeEmergencyContact.tsunamiCenter.hotline}
                          </div>
                        </div>
                        <a
                          href={activeEmergencyContact.tsunamiCenter.bulletinUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-2.5 py-1 rounded bg-cyan-50 dark:bg-cyan-950 text-cyan-700 dark:text-cyan-300 border border-cyan-200 dark:border-cyan-800 hover:bg-cyan-100 dark:hover:bg-cyan-900 text-xs font-medium transition-colors flex items-center gap-1 flex-shrink-0"
                        >
                          <span>Bulletins</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    )}
                  </div>

                  {/* Localized Safety Instructions */}
                  {activeEmergencyContact.localizedInstructions && (
                    <div className="pt-2 border-t border-blue-200/60 dark:border-slate-800">
                      <div className="text-xs text-slate-800 dark:text-slate-300 font-bold mb-2">
                        National Civil Defense Protocols:
                      </div>
                      <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-400">
                        {activeEmergencyContact.localizedInstructions.map((inst, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 dark:text-emerald-400 mt-0.5 flex-shrink-0" />
                            <span>{inst}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
