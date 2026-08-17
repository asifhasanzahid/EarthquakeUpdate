import React, { useState, useMemo } from 'react';
import {
  PhoneCall,
  ShieldAlert,
  Search,
  ExternalLink,
  Globe2,
  AlertTriangle,
  Radio,
  Clock,
  Waves,
  Flame,
  Hospital,
  HeartHandshake,
  CheckCircle,
} from 'lucide-react';

interface EmergencyContactsPageProps {
  onNavigateHome: () => void;
  onOpenAlerts: () => void;
}

interface CountryEmergencyInfo {
  country: string;
  flagEmoji: string;
  region: string;
  generalEmergency: string;
  ambulance: string;
  fire: string;
  police: string;
  civilProtectionAgency: string;
  tsunamiAgency?: string;
  website: string;
  specialDirectives: string;
}

const EMERGENCY_DIRECTORY: CountryEmergencyInfo[] = [
  {
    country: 'United States',
    flagEmoji: '🇺🇸',
    region: 'Americas',
    generalEmergency: '911',
    ambulance: '911',
    fire: '911',
    police: '911',
    civilProtectionAgency: 'FEMA (Federal Emergency Management Agency)',
    tsunamiAgency: 'NOAA National Tsunami Warning Center',
    website: 'https://www.ready.gov/earthquakes',
    specialDirectives: 'Drop, Cover, and Hold On under heavy desk. If at Pacific coastline, immediately head for high ground on shaking.',
  },
  {
    country: 'Japan',
    flagEmoji: '🇯🇵',
    region: 'Asia-Pacific',
    generalEmergency: '110 / 119',
    ambulance: '119',
    fire: '119',
    police: '110',
    civilProtectionAgency: 'JMA (Japan Meteorological Agency) & FDMA',
    tsunamiAgency: 'JMA Major Tsunami Warning Bureau',
    website: 'https://www.jma.go.jp/jma/indexe.html',
    specialDirectives: 'Protect head immediately. Turn off gas stoves if safe. Immediate vertical evacuation upon coastal JMA siren.',
  },
  {
    country: 'Turkey',
    flagEmoji: '🇹🇷',
    region: 'Europe & Middle East',
    generalEmergency: '112',
    ambulance: '112',
    fire: '110',
    police: '155',
    civilProtectionAgency: 'AFAD (Disaster and Emergency Management Authority)',
    website: 'https://www.afad.gov.tr/en',
    specialDirectives: 'Çök-Kapan-Tutun (Drop-Cover-Hold). Do not use elevators or stairs during shaking. Gather at AFAD assembly zones.',
  },
  {
    country: 'Chile',
    flagEmoji: '🇨🇱',
    region: 'Americas',
    generalEmergency: '131 / 132 / 133',
    ambulance: '131',
    fire: '132',
    police: '133',
    civilProtectionAgency: 'SENAPRED (National Disaster Prevention & Response)',
    tsunamiAgency: 'SHOA (Hydrographic and Oceanographic Service)',
    website: 'https://senapred.cl/',
    specialDirectives: 'Evacuate above 30m contour line if shaking makes standing difficult. Follow official SENAPRED SAE phone alerts.',
  },
  {
    country: 'Indonesia',
    flagEmoji: '🇮🇩',
    region: 'Asia-Pacific',
    generalEmergency: '112',
    ambulance: '118 / 119',
    fire: '113',
    police: '110',
    civilProtectionAgency: 'BNPB (National Disaster Management Authority)',
    tsunamiAgency: 'BMKG (InaTEWS Tsunami Early Warning System)',
    website: 'https://bnpb.go.id/',
    specialDirectives: '20-20-20 Rule: If earthquake lasts 20s+, you have 20 minutes to reach 20 meters elevation.',
  },
  {
    country: 'Mexico',
    flagEmoji: '🇲🇽',
    region: 'Americas',
    generalEmergency: '911',
    ambulance: '911',
    fire: '911',
    police: '911',
    civilProtectionAgency: 'Protección Civil & CENAPRED',
    tsunamiAgency: 'CAT-SEMAR (Centro de Alerta de Tsunamis)',
    website: 'https://www.gob.mx/cenapred',
    specialDirectives: 'When SASMEX seismic siren sounds, evacuate if on lower floors; otherwise seek internal structural column safety zones.',
  },
  {
    country: 'Italy',
    flagEmoji: '🇮🇹',
    region: 'Europe & Middle East',
    generalEmergency: '112',
    ambulance: '118',
    fire: '115',
    police: '113',
    civilProtectionAgency: 'Protezione Civile & INGV',
    website: 'https://www.protezionecivile.gov.it/',
    specialDirectives: 'Io Non Rischio protocols: Protect from falling masonry. Turn off gas/power before exiting to open squares.',
  },
  {
    country: 'New Zealand',
    flagEmoji: '🇳🇿',
    region: 'Asia-Pacific',
    generalEmergency: '111',
    ambulance: '111',
    fire: '111',
    police: '111',
    civilProtectionAgency: 'NEMA (National Emergency Management Agency)',
    tsunamiAgency: 'GNS Science / GeoNet',
    website: 'https://getready.govt.nz/',
    specialDirectives: 'Remember: Long or Strong, Get Gone. Move immediately inland or to high ground without waiting for official sirens.',
  },
  {
    country: 'Greece',
    flagEmoji: '🇬🇷',
    region: 'Europe & Middle East',
    generalEmergency: '112',
    ambulance: '166',
    fire: '199',
    police: '100',
    civilProtectionAgency: 'OASP (Earthquake Planning and Protection Organization)',
    website: 'https://www.oasp.gr/',
    specialDirectives: 'Drop under sturdy furniture. In coastal regions, move away from steep cliffs and harbor fronts immediately.',
  },
  {
    country: 'Philippines',
    flagEmoji: '🇵🇭',
    region: 'Asia-Pacific',
    generalEmergency: '911',
    ambulance: '911',
    fire: '911',
    police: '911',
    civilProtectionAgency: 'NDRRMC & PHIVOLCS (DOST)',
    tsunamiAgency: 'PHIVOLCS Tsunami Warning Center',
    website: 'https://www.phivolcs.dost.gov.ph/',
    specialDirectives: 'Duck, Cover, and Hold. Watch for secondary landslides in mountainous terrain during heavy monsoon rains.',
  },
  {
    country: 'Peru',
    flagEmoji: '🇵🇪',
    region: 'Americas',
    generalEmergency: '105 / 116',
    ambulance: '106 (SAMU)',
    fire: '116',
    police: '105',
    civilProtectionAgency: 'INDECI & Instituto Geofísico del Perú (IGP)',
    tsunamiAgency: 'DHN (Dirección de Hidrografía y Navegación)',
    website: 'https://www.gob.pe/indeci',
    specialDirectives: 'Locate internal safety zones (S zones) in reinforced concrete pillars. Evacuate coast immediately if shaking is violent.',
  },
  {
    country: 'Taiwan',
    flagEmoji: '🇹🇼',
    region: 'Asia-Pacific',
    generalEmergency: '110 / 119',
    ambulance: '119',
    fire: '119',
    police: '110',
    civilProtectionAgency: 'NFA (National Fire Agency) & Central Weather Administration',
    website: 'https://www.cwa.gov.tw/V8/E/',
    specialDirectives: 'Take cover under sturdy desks. Keep emergency bag (防災避難包) near doorway. Evacuate after main tremor ceases.',
  },
  {
    country: 'India',
    flagEmoji: '🇮🇳',
    region: 'Asia-Pacific',
    generalEmergency: '112',
    ambulance: '102 / 108',
    fire: '101',
    police: '100',
    civilProtectionAgency: 'NDMA (National Disaster Management Authority)',
    tsunamiAgency: 'INCOIS Indian National Centre for Ocean Info Services',
    website: 'https://ndma.gov.in/',
    specialDirectives: 'Stay away from glass windows and unreinforced masonry brick walls. Exit buildings after shaking stops via stairways.',
  },
  {
    country: 'Ecuador',
    flagEmoji: '🇪🇨',
    region: 'Americas',
    generalEmergency: '911',
    ambulance: '911',
    fire: '911',
    police: '911',
    civilProtectionAgency: 'Secretaría de Gestión de Riesgos & IGEPN',
    website: 'https://www.gestionderiesgos.gob.ec/',
    specialDirectives: 'Agáchate, Cúbrete y Agárrate. Evacuate coastal estuaries along marked tsunami escape routes (Rutas de Evacuación).',
  },
];

export const EmergencyContactsPage: React.FC<EmergencyContactsPageProps> = ({
  onNavigateHome,
  onOpenAlerts,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRegion, setSelectedRegion] = useState<string>('All');

  const filteredDirectory = useMemo(() => {
    return EMERGENCY_DIRECTORY.filter((item) => {
      const matchesSearch =
        item.country.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.civilProtectionAgency.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.generalEmergency.includes(searchQuery);

      const matchesRegion = selectedRegion === 'All' || item.region === selectedRegion;

      return matchesSearch && matchesRegion;
    });
  }, [searchQuery, selectedRegion]);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0b1120] text-slate-900 dark:text-slate-100 font-sans transition-colors duration-300 pb-24 bg-seismic-grid">
      {/* Top Breadcrumb Bar */}
      <div className="border-b border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-[#0b1120]/90 backdrop-blur-md sticky top-14 z-30 shadow-2xs">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <button
              onClick={onNavigateHome}
              className="hover:text-blue-600 dark:hover:text-blue-400 font-medium transition-colors cursor-pointer"
            >
              Earthquake Update
            </button>
            <span>/</span>
            <span className="text-slate-900 dark:text-white font-bold">Civil Protection &amp; Emergency Directory</span>
          </div>

          <button
            onClick={onOpenAlerts}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20 hover:bg-red-500/20 transition cursor-pointer"
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>Active Alerts</span>
          </button>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
        {/* Header Title */}
        <div className="mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-500/10 text-red-600 dark:text-red-400 text-xs font-bold mb-3 border border-red-500/20">
            <PhoneCall className="w-3.5 h-3.5" />
            <span>Global Civil Defense Hotlines</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-slate-900 dark:text-white mb-3">
            Emergency Contacts &amp; Disaster Response Guide
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-3xl">
            Official emergency hotlines, civil protection authorities, tsunami warning centers, and immediate life-safety directives across all major seismic fault line zones worldwide.
          </p>
        </div>

        {/* 3-Step Instant Earthquake Survival Protocol */}
        <div className="bg-gradient-to-r from-red-600 via-rose-600 to-amber-600 rounded-3xl p-6 sm:p-8 text-white shadow-lg mb-10 border border-red-400/30">
          <h2 className="text-lg sm:text-xl font-black mb-4 flex items-center gap-2 text-amber-200">
            <AlertTriangle className="w-6 h-6 text-amber-300" />
            <span>Universal 3-Step Earthquake Protocol (During Active Shaking)</span>
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="bg-black/20 backdrop-blur-xs p-4 rounded-2xl border border-white/10">
              <div className="text-2xl font-black text-amber-300 mb-1">1. DROP</div>
              <p className="text-xs text-white/90 leading-relaxed">
                Drop onto your hands and knees before the seismic waves knock you down. This position protects your vital organs and allows you to stay mobile.
              </p>
            </div>

            <div className="bg-black/20 backdrop-blur-xs p-4 rounded-2xl border border-white/10">
              <div className="text-2xl font-black text-amber-300 mb-1">2. COVER</div>
              <p className="text-xs text-white/90 leading-relaxed">
                Cover your head and neck under a sturdy table, desk, or reinforced structural beam. If no shelter is nearby, cover your head with your arms next to an interior wall.
              </p>
            </div>

            <div className="bg-black/20 backdrop-blur-xs p-4 rounded-2xl border border-white/10">
              <div className="text-2xl font-black text-amber-300 mb-1">3. HOLD ON</div>
              <p className="text-xs text-white/90 leading-relaxed">
                Hold onto your shelter until all shaking ceases. Be prepared for shelter movement. Stay inside until shaking stops; most injuries occur when trying to exit during shaking.
              </p>
            </div>
          </div>
        </div>

        {/* Search & Filter Bar */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 mb-6 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search country or agency..."
              className="w-full pl-9 pr-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
            />
          </div>

          <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
            {['All', 'Americas', 'Asia-Pacific', 'Europe & Middle East'].map((region) => (
              <button
                key={region}
                onClick={() => setSelectedRegion(region)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap cursor-pointer ${
                  selectedRegion === region
                    ? 'bg-red-600 text-white shadow-xs'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
                }`}
              >
                {region}
              </button>
            ))}
          </div>
        </div>

        {/* Directory Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredDirectory.map((item) => (
            <div
              key={item.country}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-xs flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2.5">
                    <span className="text-2xl">{item.flagEmoji}</span>
                    <h3 className="text-base font-black text-slate-900 dark:text-white">
                      {item.country}
                    </h3>
                  </div>
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                    {item.region}
                  </span>
                </div>

                {/* Numbers Row */}
                <div className="grid grid-cols-3 gap-2 mb-4">
                  <div className="p-2.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200/80 dark:border-red-900/60 text-center">
                    <div className="text-[10px] font-bold uppercase text-red-600 dark:text-red-400">
                      Emergency
                    </div>
                    <div className="text-base font-black text-red-700 dark:text-red-300 font-mono">
                      {item.generalEmergency}
                    </div>
                  </div>

                  <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 text-center">
                    <div className="text-[10px] font-bold uppercase text-slate-500">
                      Ambulance
                    </div>
                    <div className="text-sm font-bold text-slate-800 dark:text-slate-200 font-mono">
                      {item.ambulance}
                    </div>
                  </div>

                  <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 text-center">
                    <div className="text-[10px] font-bold uppercase text-slate-500">
                      Fire &amp; Rescue
                    </div>
                    <div className="text-sm font-bold text-slate-800 dark:text-slate-200 font-mono">
                      {item.fire}
                    </div>
                  </div>
                </div>

                {/* Civil Agency */}
                <div className="space-y-2 mb-4 text-xs">
                  <div className="text-slate-700 dark:text-slate-300">
                    <strong className="text-slate-900 dark:text-white">Authority:</strong> {item.civilProtectionAgency}
                  </div>
                  {item.tsunamiAgency && (
                    <div className="text-cyan-700 dark:text-cyan-400 flex items-start gap-1.5">
                      <Waves className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                      <span><strong>Tsunami Warning:</strong> {item.tsunamiAgency}</span>
                    </div>
                  )}
                  <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800/80 text-slate-600 dark:text-slate-400 text-[11px] leading-relaxed">
                    💡 <strong>Directive:</strong> {item.specialDirectives}
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <a
                  href={`tel:${item.generalEmergency.split(' ')[0]}`}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-red-600 dark:text-red-400 hover:underline"
                >
                  <PhoneCall className="w-3.5 h-3.5" /> Quick Dial ({item.generalEmergency})
                </a>

                <a
                  href={item.website}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline"
                >
                  Official Portal <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
