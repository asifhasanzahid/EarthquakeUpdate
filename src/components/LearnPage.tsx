import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import L from 'leaflet';
import {
  BookOpen,
  Shield,
  AlertTriangle,
  HeartHandshake,
  CheckSquare,
  Square,
  Volume2,
  Flame,
  LifeBuoy,
  Phone,
  Waves,
  Home,
  Car,
  Bed,
  Layers,
  RotateCcw,
  Maximize2,
  Minimize2,
  ChevronRight,
  Sparkles,
  Zap,
  Activity,
  CheckCircle2,
} from 'lucide-react';
import { TECTONIC_PLATES_GEOJSON } from '../data/tectonicPlates';
import { GLOBAL_HELP_CENTERS } from '../data/emergencyContacts';

interface LearnPageProps {
  onNavigateHome: () => void;
  onOpenRecent: () => void;
  onOpenAlerts: () => void;
  darkMode: boolean;
}

interface SurvivalItem {
  id: string;
  category: 'Critical' | 'Medical & Sanitation' | 'Tools & Light' | 'Personal';
  name: string;
  description: string;
  recommendedQty: string;
}

const SURVIVAL_KIT_ITEMS: SurvivalItem[] = [
  {
    id: 'water',
    category: 'Critical',
    name: 'Drinking Water Supply',
    description: 'At least 1 gallon (3.8L) per person per day for drinking and basic sanitation.',
    recommendedQty: '3-day minimum (3-5 gallons/person)',
  },
  {
    id: 'food',
    category: 'Critical',
    name: 'Non-Perishable Food',
    description: 'Ready-to-eat canned meats, fruits, energy bars, peanut butter, dried nuts. Manual can opener required.',
    recommendedQty: '3-day supply per person',
  },
  {
    id: 'radio',
    category: 'Critical',
    name: 'Emergency Crank / Battery Radio',
    description: 'NOAA Weather Radio or regional emergency broadcast receiver to receive civil defense directives.',
    recommendedQty: '1 unit with spare batteries',
  },
  {
    id: 'first-aid',
    category: 'Medical & Sanitation',
    name: 'Comprehensive First Aid Kit',
    description: 'Sterile bandages, gauze pads, tourniquet, antiseptic wipes, burn ointment, medical shears, tweezers.',
    recommendedQty: '1 family kit',
  },
  {
    id: 'medications',
    category: 'Medical & Sanitation',
    name: 'Essential Prescription Medications',
    description: 'Chronic condition medicines (insulin, blood pressure, inhalers), copies of prescriptions.',
    recommendedQty: '7-14 day supply',
  },
  {
    id: 'masks',
    category: 'Medical & Sanitation',
    name: 'N95 Respirator Dust Masks',
    description: 'Protects lungs from toxic pulverized concrete, silica, asbestos, and post-collapse dust clouds.',
    recommendedQty: '2 masks per person',
  },
  {
    id: 'flashlight',
    category: 'Tools & Light',
    name: 'High-Output LED Flashlight & Headlamp',
    description: 'Hands-free lighting. Never use matches, candles, or open flames due to potential gas leaks.',
    recommendedQty: '1 per person + extra batteries',
  },
  {
    id: 'gloves',
    category: 'Tools & Light',
    name: 'Heavy-Duty Leather Work Gloves',
    description: 'Protects hands from shattered window glass, sharp rebar, and jagged masonry debris.',
    recommendedQty: '1 pair per adult',
  },
  {
    id: 'wrench',
    category: 'Tools & Light',
    name: 'Gas & Water Shutoff Tool / Wrench',
    description: 'Crescent or specialized non-sparking emergency gas shutoff wrench stored near main meter.',
    recommendedQty: '1 tool',
  },
  {
    id: 'whistle',
    category: 'Tools & Light',
    name: 'High-Decibel Emergency Whistle',
    description: 'Signaling tool if trapped under debris. Saves voice and signals search dogs and acoustic sensors.',
    recommendedQty: '1 per person',
  },
  {
    id: 'documents',
    category: 'Personal',
    name: 'Waterproof Document Pouch',
    description: 'Passports, IDs, insurance policies, medical records, property deeds, family contact list, cash.',
    recommendedQty: '1 sealed pouch',
  },
  {
    id: 'powerbank',
    category: 'Tools & Light',
    name: 'Heavy-Duty USB Power Bank',
    description: 'Keeps mobile phones charged for emergency SOS dispatches and GPS coordinate broadcasting.',
    recommendedQty: '20,000mAh+ capacity',
  },
];

export const LearnPage: React.FC<LearnPageProps> = ({
  onNavigateHome,
  onOpenRecent,
  onOpenAlerts,
  darkMode,
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const seismicWaveLayerRef = useRef<L.LayerGroup | null>(null);

  const [activeTab, setActiveTab] = useState<'survival' | 'tsunami' | 'protection' | 'kit' | 'aftermath' | 'directory'>('survival');
  const [checkedKitItems, setCheckedKitItems] = useState<Record<string, boolean>>({
    water: true,
    food: true,
    flashlight: true,
  });
  const [isSimulatingWave, setIsSimulatingWave] = useState<boolean>(false);
  const [simulationEpicenter, setSimulationEpicenter] = useState<string>('Pacific Ring of Fire');

  // Interactive Seismic Wave Map setup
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
      maxZoom: 16,
      minZoom: 1.8,
    });

    const referenceTileUrl =
      'https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}';
    const referenceTileLayer = L.tileLayer(referenceTileUrl, {
      attribution: '',
      maxZoom: 16,
      minZoom: 1.8,
      opacity: 0.85,
    });

    const map = L.map(mapContainerRef.current, {
      center: [20, -160],
      zoom: 2.2,
      minZoom: 1.8,
      maxZoom: 10,
      worldCopyJump: true,
      layers: [baseTileLayer, referenceTileLayer],
      zoomControl: false,
      attributionControl: false,
    });

    L.control.zoom({ position: 'topleft' }).addTo(map);

    // Tectonic Plates Boundary Lines
    if (TECTONIC_PLATES_GEOJSON) {
      const tectonicLayer = L.geoJSON(TECTONIC_PLATES_GEOJSON as any, {
        style: {
          color: '#ef4444',
          weight: 2.2,
          opacity: 0.85,
          dashArray: '5, 5',
        },
      });
      tectonicLayer.addTo(map);
    }

    const waveGroup = L.layerGroup().addTo(map);
    seismicWaveLayerRef.current = waveGroup;

    // Click map to trigger simulated P-wave / S-wave ripple
    map.on('click', (e: L.LeafletMouseEvent) => {
      triggerSeismicWaveSimulation(e.latlng.lat, e.latlng.lng, `Coords (${e.latlng.lat.toFixed(2)}°, ${e.latlng.lng.toFixed(2)}°)`);
    });

    mapInstanceRef.current = map;

    // ResizeObserver for responsive dimension changes and orientation switches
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

    // Trigger initial demo simulation in Ring of Fire
    setTimeout(() => {
      triggerSeismicWaveSimulation(35.6762, 139.6503, 'Tokyo Megathrust Zone (M7.8 Simulated)');
    }, 800);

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

  const triggerSeismicWaveSimulation = (lat: number, lng: number, label: string) => {
    if (!seismicWaveLayerRef.current || !mapInstanceRef.current) return;
    setIsSimulatingWave(true);
    setSimulationEpicenter(label);
    seismicWaveLayerRef.current.clearLayers();

    // 1. Epicenter Marker
    const epicenterMarker = L.circleMarker([lat, lng], {
      radius: 10,
      color: '#ffffff',
      weight: 3,
      fillColor: '#dc2626',
      fillOpacity: 1,
    });

    epicenterMarker.bindPopup(`
      <div class="p-2 font-sans text-slate-900">
        <div class="text-xs font-bold text-red-600">Simulated Hypocenter</div>
        <div class="text-xs text-slate-700">${label}</div>
        <div class="text-[11px] text-slate-500 mt-1">P-Wave speed: ~6-8 km/s<br/>S-Wave speed: ~3-4 km/s</div>
      </div>
    `);

    seismicWaveLayerRef.current.addLayer(epicenterMarker);

    // 2. Animated Expanding Waves (P-Wave = Cyan Fast, S-Wave = Red Slow & Destructive)
    let pRadius = 50000; // meters
    let sRadius = 25000;
    const maxRadius = 1500000; // 1500 km

    const pWaveCircle = L.circle([lat, lng], {
      radius: pRadius,
      color: '#06b6d4',
      weight: 2,
      fillColor: '#06b6d4',
      fillOpacity: 0.08,
      dashArray: '4, 4',
    }).addTo(seismicWaveLayerRef.current);

    const sWaveCircle = L.circle([lat, lng], {
      radius: sRadius,
      color: '#ef4444',
      weight: 3,
      fillColor: '#ef4444',
      fillOpacity: 0.15,
    }).addTo(seismicWaveLayerRef.current);

    const interval = setInterval(() => {
      pRadius += 80000;
      sRadius += 40000;

      if (pRadius < maxRadius) {
        pWaveCircle.setRadius(pRadius);
      }
      if (sRadius < maxRadius * 0.7) {
        sWaveCircle.setRadius(sRadius);
      } else {
        clearInterval(interval);
        setIsSimulatingWave(false);
      }
    }, 120);
  };

  const toggleKitItem = (id: string) => {
    setCheckedKitItems((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const kitProgressPercent = Math.round(
    (Object.values(checkedKitItems).filter(Boolean).length / SURVIVAL_KIT_ITEMS.length) * 100
  );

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
            <span className="text-slate-900 dark:text-slate-200 font-semibold">Earthquake Science, Survival & Life-Saving Guides</span>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={onOpenAlerts}
              className="px-3 py-1.5 rounded-lg bg-amber-50 dark:bg-amber-500/10 hover:bg-amber-100 dark:hover:bg-amber-500/20 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-500/30 text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer shadow-2xs"
            >
              <Zap className="w-3.5 h-3.5 text-amber-500 animate-pulse" />
              <span>Early Warning System</span>
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* Title Banner */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 text-emerald-700 dark:text-emerald-400 text-xs font-semibold mb-2">
              <Shield className="w-3.5 h-3.5" />
              <span>Global Disaster Preparedness & Public Safety Education</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
              Earthquake Survival, Life-Saving Protocols & Emergency Science
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-3xl">
              Understand seismic wave dynamics, practice validated survival maneuvers, prepare your 72-hour family emergency kit, and protect yourself and loved ones before, during, and after severe tremors.
            </p>
          </div>
        </div>

        {/* Interactive Seismic Wave & Fault Simulator Map */}
        <div
          id="learn-seismic-map-container"
          className="relative w-full rounded-2xl overflow-hidden shadow-lg border border-slate-200 dark:border-slate-800 bg-slate-950"
        >
          {/* Map Top Bar */}
          <div className="absolute top-3 left-3 sm:left-14 z-[400] flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/90 dark:bg-slate-900/85 backdrop-blur-md border border-slate-200 dark:border-slate-700 shadow-lg text-xs">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-500"></span>
            </span>
            <span className="text-slate-900 dark:text-slate-200 font-semibold">Click anywhere on the map to trigger seismic wave simulation</span>
          </div>

          <div className="absolute top-3 right-3 z-[400] hidden sm:flex items-center gap-2">
            <button
              onClick={() => {
                if (mapInstanceRef.current) {
                  mapInstanceRef.current.flyTo([20, -160], 2.2, { duration: 1 });
                }
              }}
              className="h-9 px-3 rounded-lg bg-white/90 dark:bg-slate-900/85 backdrop-blur-md text-slate-700 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white hover:bg-white dark:hover:bg-slate-800 text-xs font-medium border border-slate-200 dark:border-slate-700 shadow-lg flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          </div>

          <div
            ref={mapContainerRef}
            className="w-full h-[360px] sm:h-[420px] md:h-[460px] bg-slate-950"
          />

          {/* Bottom Wave Legend */}
          <div className="absolute bottom-3 left-3 right-3 z-[400] flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-950/85 backdrop-blur-md border border-slate-800 text-xs">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-cyan-400 border border-cyan-300"></span>
                <span className="text-slate-300 font-normal">P-Wave (Primary, Compressional, Fast ~7 km/s)</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-red-500 border border-red-300"></span>
                <span className="text-slate-300 font-normal">S-Wave (Secondary, Shear, Destructive ~3.5 km/s)</span>
              </div>
            </div>

            <div className="text-slate-400 text-[11px] font-mono">
              Active Focus: <strong className="text-white">{simulationEpicenter}</strong>
            </div>
          </div>
        </div>

        {/* Interactive Navigation Tabs */}
        <div className="flex flex-wrap items-center gap-2 p-1.5 rounded-xl bg-white dark:bg-[#131f37] border border-slate-200/90 dark:border-slate-800 shadow-2xs">
          <button
            onClick={() => setActiveTab('survival')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === 'survival'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Shield className="w-4 h-4" />
            <span>Drop, Cover & Hold On</span>
          </button>

          <button
            onClick={() => setActiveTab('tsunami')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === 'tsunami'
                ? 'bg-cyan-600 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Waves className="w-4 h-4" />
            <span>Tsunami Evacuation Rules</span>
          </button>

          <button
            onClick={() => setActiveTab('protection')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === 'protection'
                ? 'bg-amber-600 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <HeartHandshake className="w-4 h-4" />
            <span>Family & Vulnerable Protection</span>
          </button>

          <button
            onClick={() => setActiveTab('kit')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === 'kit'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <CheckSquare className="w-4 h-4" />
            <span>72-Hour Survival Kit ({kitProgressPercent}%)</span>
          </button>

          <button
            onClick={() => setActiveTab('aftermath')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === 'aftermath'
                ? 'bg-purple-600 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Flame className="w-4 h-4" />
            <span>Gas, Electric & Aftershocks</span>
          </button>

          <button
            onClick={() => setActiveTab('directory')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === 'directory'
                ? 'bg-rose-600 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <LifeBuoy className="w-4 h-4" />
            <span>Emergency Centers Directory</span>
          </button>
        </div>

        {/* Tab 1: Drop, Cover, Hold On */}
        {activeTab === 'survival' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-5 rounded-2xl bg-white dark:bg-[#131f37] border border-blue-200 dark:border-blue-500/30 shadow-xs space-y-3">
                <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-600/20 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold text-lg">
                  1
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">DROP where you are</h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  Drop immediately onto your hands and knees before violent seismic shaking knocks you off your feet. This low position prevents fatal falls and allows rapid crawling to shelter.
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-white dark:bg-[#131f37] border border-amber-200 dark:border-amber-500/30 shadow-xs space-y-3">
                <div className="w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-600/20 text-amber-600 dark:text-amber-400 flex items-center justify-center font-bold text-lg">
                  2
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">COVER your head & neck</h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  Crawl under a sturdy desk, table, or heavy furniture. If no shelter is nearby, crawl next to an interior wall away from windows and cover your head and neck with both arms.
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-white dark:bg-[#131f37] border border-emerald-200 dark:border-emerald-500/30 shadow-xs space-y-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-600/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold text-lg">
                  3
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">HOLD ON until shaking stops</h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  Grip the legs of your shelter with one hand and move with it if it shifts. Keep your other arm protecting your neck. Be ready for violent aftershocks that often follow within minutes.
                </p>
              </div>
            </div>

            {/* Scenario Specific Actions */}
            <div className="p-6 rounded-2xl bg-white dark:bg-[#131f37] border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-4">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Scenario-Specific Survival Actions</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 space-y-2">
                  <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400 text-xs font-bold">
                    <Bed className="w-4 h-4" />
                    <span>In Bed</span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    Stay in bed. Turn face down and cover your head and neck with your pillow. Moving in the dark over broken glass causes high casualty rates.
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 space-y-2">
                  <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400 text-xs font-bold">
                    <Car className="w-4 h-4" />
                    <span>In a Vehicle</span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    Pull over safely away from overpasses, bridges, utility poles, and tall buildings. Set emergency brake and remain inside vehicle.
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 space-y-2">
                  <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 text-xs font-bold">
                    <Home className="w-4 h-4" />
                    <span>High-Rise Building</span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    Drop, Cover, and Hold On. Stay clear of exterior glass facades. Do NOT rush for stairwells or elevators. Fire sprinkler systems may activate.
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 space-y-2">
                  <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400 text-xs font-bold">
                    <AlertTriangle className="w-4 h-4" />
                    <span>Outdoors</span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    Move immediately to an open area away from masonry walls, power lines, streetlights, and brick chimneys. Drop to the ground.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Tsunami Evacuation Rules */}
        {activeTab === 'tsunami' && (
          <div className="p-6 rounded-2xl bg-white dark:bg-[#131f37] border border-cyan-200 dark:border-cyan-500/30 shadow-xs space-y-5">
            <div className="flex items-center gap-3">
              <span className="text-3xl">🌊</span>
              <div>
                <h3 className="text-lg font-bold text-cyan-700 dark:text-cyan-300">Tsunami Survival: "If it's Long or Strong, Get Gone"</h3>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  Megathrust subduction earthquakes often displace massive ocean columns within minutes.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-cyan-200 dark:border-cyan-800/40 space-y-2">
                <div className="text-xs font-bold text-cyan-700 dark:text-cyan-400">1. Natural Warning Signs</div>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  If you feel shaking lasting &gt;20 seconds, or see the ocean rapidly recede exposing sea floor, or hear a loud roaring ocean noise, a deadly tsunami is imminent.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-cyan-200 dark:border-cyan-800/40 space-y-2">
                <div className="text-xs font-bold text-cyan-700 dark:text-cyan-400">2. Immediate Vertical Evacuation</div>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  Do not wait for official siren alerts. Immediately walk or run inland and uphill to at least <strong>30 meters (100 feet)</strong> above sea level or 2+ miles inland.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-cyan-200 dark:border-cyan-800/40 space-y-2">
                <div className="text-xs font-bold text-cyan-700 dark:text-cyan-400">3. Multiple Destructive Waves</div>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  The first wave is rarely the largest. Tsunamis are a series of surges lasting over 12 to 24 hours. Never return to the shoreline until civil defense issues an official all-clear.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: Protecting Family & Vulnerable Groups */}
        {activeTab === 'protection' && (
          <div className="p-6 rounded-2xl bg-white dark:bg-[#131f37] border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-5">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <HeartHandshake className="w-5 h-5 text-amber-500" />
              <span>Protecting Children, Elderly & Disabled Individuals</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 space-y-2">
                <h4 className="text-sm font-bold text-amber-600 dark:text-amber-300">Elderly & Mobility Impaired</h4>
                <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                  <li>• <strong>Wheelchair users:</strong> Lock wheel brakes immediately. Lean over and cover head with arms or a sturdy book/cushion.</li>
                  <li>• Ensure walking canes or walkers are secured next to the bed with glow-in-the-dark tape.</li>
                  <li>• Keep an extra 14-day supply of essential cardiac, diabetic, and respiratory prescriptions in your grab bag.</li>
                </ul>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 space-y-2">
                <h4 className="text-sm font-bold text-amber-600 dark:text-amber-300">Infants & Young Children</h4>
                <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                  <li>• Move cribs away from windows, heavy wall mirrors, and tall unsecured bookshelves.</li>
                  <li>• Practice fun "Drop, Cover, Hold On" drills at home every 6 months so children react instinctively.</li>
                  <li>• Pack powdered baby formula, clean feeding bottles, diapers, and emergency contact ID cards.</li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* Tab 4: 72-Hour Survival Kit Interactive Checklist */}
        {activeTab === 'kit' && (
          <div className="p-6 rounded-2xl bg-white dark:bg-[#131f37] border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-3 border-b border-slate-200 dark:border-slate-800">
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">72-Hour Family Survival Kit Checklist</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Check off items as you prepare your go-bag. Target is 100% readiness.
                </p>
              </div>

              <div className="flex items-center gap-3">
                <div className="text-right">
                  <div className="text-xs font-mono text-emerald-600 dark:text-emerald-400 font-bold">{kitProgressPercent}% Ready</div>
                  <div className="text-[10px] text-slate-500">
                    {Object.values(checkedKitItems).filter(Boolean).length} of {SURVIVAL_KIT_ITEMS.length} items packed
                  </div>
                </div>
                <div className="w-24 h-2.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full bg-emerald-500 transition-all duration-300"
                    style={{ width: `${kitProgressPercent}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {SURVIVAL_KIT_ITEMS.map((item) => {
                const isChecked = !!checkedKitItems[item.id];
                return (
                  <div
                    key={item.id}
                    onClick={() => toggleKitItem(item.id)}
                    className={`p-3.5 rounded-xl border transition-all cursor-pointer flex items-start gap-3 ${
                      isChecked
                        ? 'bg-emerald-50/70 dark:bg-emerald-950/20 border-emerald-400 dark:border-emerald-500/40 text-slate-900 dark:text-slate-200 shadow-2xs'
                        : 'bg-slate-50 dark:bg-slate-950/60 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    <button className="mt-0.5 text-emerald-600 dark:text-emerald-400 flex-shrink-0">
                      {isChecked ? (
                        <CheckSquare className="w-5 h-5" />
                      ) : (
                        <Square className="w-5 h-5 text-slate-400 dark:text-slate-600" />
                      )}
                    </button>
                    <div className="min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className={`text-xs font-bold ${isChecked ? 'text-emerald-900 dark:text-white' : 'text-slate-800 dark:text-slate-300'}`}>
                          {item.name}
                        </span>
                        <span className="text-[10px] px-2 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-400 font-mono font-medium">
                          {item.category}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5 leading-snug">
                        {item.description}
                      </p>
                      <div className="text-[10px] text-emerald-600 dark:text-emerald-400/90 font-mono font-medium mt-1">
                        Recommended: {item.recommendedQty}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Tab 5: Gas, Electric & Aftershocks */}
        {activeTab === 'aftermath' && (
          <div className="p-6 rounded-2xl bg-white dark:bg-[#131f37] border border-purple-200 dark:border-purple-500/30 shadow-xs space-y-5">
            <h3 className="text-lg font-bold text-purple-700 dark:text-purple-300 flex items-center gap-2">
              <Flame className="w-5 h-5" />
              <span>Post-Quake Hazards: Gas Leaks, Electrical Arcing & Structural Safety</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-purple-200 dark:border-purple-800/40 space-y-2">
                <h4 className="text-xs font-bold text-purple-700 dark:text-purple-300">Gas Leak Protocol</h4>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  If you smell sulfur/rotten eggs or hear a hissing pipe, immediately shut off the main valve at the gas meter using your wrench. Open windows and evacuate. Do not use electrical switches.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-purple-200 dark:border-purple-800/40 space-y-2">
                <h4 className="text-xs font-bold text-purple-700 dark:text-purple-300">Electrical Safety</h4>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  Switch off the main electrical breaker if you suspect damaged wiring or water line leaks. Downed outdoor power lines must be treated as live and lethal; maintain at least 10 meters distance.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-purple-200 dark:border-purple-800/40 space-y-2">
                <h4 className="text-xs font-bold text-purple-700 dark:text-purple-300">Structural Cracks</h4>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  Inspect load-bearing walls and foundation for deep 45° diagonal shear cracks. If walls are bowed or doors are jammed shut by frame shifting, evacuate building immediately for aftershock safety.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Tab 6: Emergency Centers Directory */}
        {activeTab === 'directory' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                Global Earthquake Help Centers & Civil Protection Command Bases
              </h3>
              <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                Direct dispatch and public hotlines
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {GLOBAL_HELP_CENTERS.map((center) => (
                <div
                  key={center.id}
                  className="p-4 rounded-xl bg-white dark:bg-[#131f37] border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-blue-50 dark:bg-blue-500/10 text-blue-700 dark:text-blue-400 border border-blue-200 dark:border-blue-500/20 font-bold">
                        {center.country}
                      </span>
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white mt-1.5">{center.name}</h4>
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-400">{center.address}</p>

                  <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
                    <div>
                      <div className="text-[10px] text-slate-400 dark:text-slate-500">24/7 Hotline</div>
                      <div className="text-xs font-mono font-bold text-amber-600 dark:text-amber-400">{center.hotline}</div>
                    </div>

                    <a
                      href={`tel:${center.hotline.replace(/[^0-9+]/g, '')}`}
                      className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-1 transition-colors cursor-pointer shadow-xs"
                    >
                      <Phone className="w-3 h-3" />
                      <span>Direct Dial</span>
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
