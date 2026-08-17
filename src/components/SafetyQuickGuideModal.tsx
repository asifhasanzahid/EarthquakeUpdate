import React, { useState } from 'react';
import { Earthquake } from '../types/earthquake';
import {
  getEmergencyContactInfo,
  EmergencyContactInfo,
} from '../data/emergencyContacts';
import { formatUtcTime } from '../services/earthquakeService';
import {
  ShieldAlert,
  PhoneCall,
  PhoneForwarded,
  Waves,
  CheckSquare,
  Square,
  Copy,
  Check,
  X,
  ExternalLink,
  Flame,
  Radio,
  Share2,
  MapPin,
  AlertOctagon,
  LifeBuoy,
  HelpCircle,
  Sparkles,
  Zap,
  Info,
  Building2,
  Users,
} from 'lucide-react';

interface SafetyQuickGuideModalProps {
  earthquake: Earthquake | null;
  isOpen: boolean;
  onClose: () => void;
  onViewOnMap?: (eq: Earthquake) => void;
}

export const SafetyQuickGuideModal: React.FC<SafetyQuickGuideModalProps> = ({
  earthquake,
  isOpen,
  onClose,
  onViewOnMap,
}) => {
  const [activeTab, setActiveTab] = useState<'hotlines' | 'protocols' | 'tsunami' | 'checklist'>('hotlines');
  const [copiedText, setCopiedText] = useState<string | null>(null);
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({
    water: false,
    food: false,
    firstaid: false,
    flashlight: false,
    powerbank: false,
    whistle: false,
    shoes: false,
    docs: false,
  });

  if (!isOpen || !earthquake) return null;

  const [lon, lat, depth] = earthquake.coordinates;
  const emergencyInfo: EmergencyContactInfo = getEmergencyContactInfo(
    earthquake.country || '',
    earthquake.countryCode || '',
    earthquake.locationName || earthquake.place
  );

  const toggleCheck = (id: string) => {
    setCheckedItems((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const completedCount = Object.values(checkedItems).filter(Boolean).length;
  const totalCount = Object.keys(checkedItems).length;

  const copyToClipboard = async (text: string, label: string) => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = text;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }
      setCopiedText(label);
      setTimeout(() => setCopiedText(null), 3000);
    } catch (err) {
      console.error('Failed to copy text:', err);
    }
  };

  const handleShareEmergencyPlan = () => {
    const text = `🚨 MAJOR EARTHQUAKE SAFETY ALERT (M ${earthquake.mag.toFixed(1)})
Location: ${earthquake.locationName || earthquake.place} (${earthquake.country})
Time: ${formatUtcTime(earthquake.time)}
Depth: ${depth} km

LOCAL EMERGENCY CONTACTS:
• Emergency Dispatch: ${emergencyInfo.emergencyNumber}
• Civil Protection: ${emergencyInfo.disasterAgency.name} (${emergencyInfo.disasterAgency.hotline})
• Red Cross: ${emergencyInfo.redCross.hotline}

IMMEDIATE SAFETY RULES:
1. DROP, COVER, AND HOLD ON.
2. If coastal & shaking is strong, move uphill immediately (Tsunami risk).
3. Shut off gas if smelling fumes. Expect strong M6+ aftershocks.

Track live updates on Global Earthquake Tracker.`;
    copyToClipboard(text, 'emergency-card');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-3xl max-h-[92vh] flex flex-col bg-slate-900 text-slate-100 rounded-2xl shadow-2xl border border-red-500/40 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top High-Alert Emergency Banner */}
        <div className="bg-gradient-to-r from-red-600 via-rose-600 to-amber-600 p-4 sm:p-5 text-white flex items-start justify-between relative overflow-hidden">
          <div className="absolute right-0 top-0 translate-x-4 -translate-y-4 opacity-10 pointer-events-none">
            <ShieldAlert className="w-48 h-48" />
          </div>

          <div className="relative z-10">
            <div className="flex flex-wrap items-center gap-2 mb-1.5">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-black bg-white text-red-700 uppercase tracking-wide shadow-sm animate-pulse">
                <AlertOctagon className="w-3.5 h-3.5 fill-red-700 text-white" />
                M{earthquake.mag >= 8.0 ? '8+ Catastrophic' : '7+ Major'} Seismic Event
              </span>
              <span className="text-xs font-bold text-white/90 bg-black/30 px-2 py-0.5 rounded-md backdrop-blur-xs">
                {emergencyInfo.flagEmoji} {emergencyInfo.country}
              </span>
            </div>

            <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white flex items-center gap-2">
              <span>Safety Quick-Guide & Emergency Hotlines</span>
            </h2>
            <p className="text-xs sm:text-sm text-red-100 font-medium mt-1 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 shrink-0 text-amber-300" />
              <span>{earthquake.locationName || earthquake.place}</span>
              <span className="font-mono text-white/80">• M{earthquake.mag.toFixed(1)}</span>
              <span className="font-mono text-white/80">• {depth} km</span>
            </p>
          </div>

          <button
            onClick={onClose}
            className="relative z-10 p-2 rounded-xl bg-black/30 hover:bg-black/50 text-white/90 hover:text-white transition cursor-pointer"
            aria-label="Close Safety Guide"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex border-b border-slate-800 bg-slate-950/80 px-3 sm:px-5 pt-2 gap-1 sm:gap-2 overflow-x-auto text-xs sm:text-sm font-bold">
          <button
            onClick={() => setActiveTab('hotlines')}
            className={`flex items-center gap-2 py-2.5 px-3 border-b-2 transition whitespace-nowrap cursor-pointer ${
              activeTab === 'hotlines'
                ? 'border-red-500 text-red-400 font-black'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <PhoneCall className="w-4 h-4" />
            <span>Emergency Contacts</span>
          </button>

          <button
            onClick={() => setActiveTab('protocols')}
            className={`flex items-center gap-2 py-2.5 px-3 border-b-2 transition whitespace-nowrap cursor-pointer ${
              activeTab === 'protocols'
                ? 'border-red-500 text-red-400 font-black'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Zap className="w-4 h-4" />
            <span>Safety Steps (3 Phases)</span>
          </button>

          <button
            onClick={() => setActiveTab('tsunami')}
            className={`flex items-center gap-2 py-2.5 px-3 border-b-2 transition whitespace-nowrap cursor-pointer ${
              activeTab === 'tsunami'
                ? 'border-red-500 text-red-400 font-black'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Waves className="w-4 h-4 text-cyan-400" />
            <span>Tsunami Evacuation</span>
          </button>

          <button
            onClick={() => setActiveTab('checklist')}
            className={`flex items-center gap-2 py-2.5 px-3 border-b-2 transition whitespace-nowrap cursor-pointer ${
              activeTab === 'checklist'
                ? 'border-red-500 text-red-400 font-black'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <CheckSquare className="w-4 h-4 text-emerald-400" />
            <span>Survival Kit Checklist ({completedCount}/{totalCount})</span>
          </button>
        </div>

        {/* Modal Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          {/* TAB 1: LOCALIZED EMERGENCY HOTLINES */}
          {activeTab === 'hotlines' && (
            <div className="space-y-5 animate-in fade-in duration-150">
              <div className="bg-red-950/40 border border-red-500/30 rounded-xl p-3.5 text-xs text-red-200 flex items-start gap-3">
                <ShieldAlert className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-white">Localized Emergency Numbers for {emergencyInfo.country}: </span>
                  Always contact official local dispatch for life-threatening emergencies, building collapse, gas leaks, or search and rescue.
                </div>
              </div>

              {/* Primary Call Action Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {/* Main Dispatch */}
                <div className="bg-slate-800/80 border border-slate-700/80 rounded-xl p-4 flex flex-col justify-between hover:border-red-500/50 transition shadow-md">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-red-400 uppercase tracking-wider">
                        Immediate Emergency Dispatch
                      </span>
                      <span className="text-xl">{emergencyInfo.flagEmoji}</span>
                    </div>
                    <div className="text-2xl sm:text-3xl font-black text-white font-mono mt-1">
                      {emergencyInfo.emergencyNumber}
                    </div>
                    <div className="text-xs text-slate-300 mt-1 font-medium">
                      All-hazards dispatch (Police, Fire, Paramedics)
                    </div>
                  </div>

                  <div className="flex items-center gap-2 mt-4">
                    <a
                      href={`tel:${emergencyInfo.emergencyNumber.replace(/[^0-9+]/g, '')}`}
                      className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-red-600 hover:bg-red-500 text-white font-black text-xs transition shadow-sm"
                    >
                      <PhoneCall className="w-3.5 h-3.5" />
                      <span>Call {emergencyInfo.emergencyNumber}</span>
                    </a>
                    <button
                      onClick={() => copyToClipboard(emergencyInfo.emergencyNumber, 'main-dispatch')}
                      className="py-2 px-3 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-200 text-xs font-bold transition flex items-center gap-1"
                      title="Copy Number"
                    >
                      {copiedText === 'main-dispatch' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                {/* National Disaster Agency */}
                <div className="bg-slate-800/80 border border-slate-700/80 rounded-xl p-4 flex flex-col justify-between hover:border-amber-500/50 transition shadow-md">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-amber-400 uppercase tracking-wider">
                        Civil Defense & Disaster Agency
                      </span>
                      <span className="text-xs font-mono font-bold bg-amber-950/80 text-amber-300 px-1.5 py-0.5 rounded border border-amber-500/30">
                        {emergencyInfo.disasterAgency.acronym}
                      </span>
                    </div>
                    <div className="text-base sm:text-lg font-bold text-white mt-1 leading-snug">
                      {emergencyInfo.disasterAgency.name}
                    </div>
                    <div className="text-xs font-mono text-amber-300 font-bold mt-1">
                      Hotline: {emergencyInfo.disasterAgency.hotline}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 mt-4">
                    <a
                      href={`tel:${emergencyInfo.disasterAgency.hotline.replace(/[^0-9+]/g, '')}`}
                      className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-amber-600 hover:bg-amber-500 text-slate-950 font-black text-xs transition shadow-sm"
                    >
                      <PhoneForwarded className="w-3.5 h-3.5" />
                      <span>Call Hotline</span>
                    </a>
                    {emergencyInfo.disasterAgency.website && (
                      <a
                        href={emergencyInfo.disasterAgency.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="py-2 px-3 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-200 text-xs font-bold transition flex items-center gap-1"
                        title="Official Portal"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                </div>

                {/* Tsunami Center (if coastal/relevant) */}
                {emergencyInfo.tsunamiCenter && (
                  <div className="bg-slate-800/80 border border-slate-700/80 rounded-xl p-4 flex flex-col justify-between hover:border-cyan-500/50 transition shadow-md">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold text-cyan-400 uppercase tracking-wider flex items-center gap-1">
                          <Waves className="w-3.5 h-3.5" />
                          <span>Tsunami Warning Center</span>
                        </span>
                      </div>
                      <div className="text-sm font-bold text-white mt-1">
                        {emergencyInfo.tsunamiCenter.name}
                      </div>
                      <div className="text-xs font-mono text-cyan-300 font-bold mt-1">
                        Hotline: {emergencyInfo.tsunamiCenter.hotline}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 mt-3">
                      <a
                        href={emergencyInfo.tsunamiCenter.bulletinUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-black text-xs transition"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>Live Tsunami Bulletins</span>
                      </a>
                    </div>
                  </div>
                )}

                {/* Red Cross / Red Crescent */}
                <div className="bg-slate-800/80 border border-slate-700/80 rounded-xl p-4 flex flex-col justify-between hover:border-rose-500/50 transition shadow-md">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-rose-400 uppercase tracking-wider">
                        Red Cross / Red Crescent First Aid
                      </span>
                      <span className="text-xs text-rose-400 font-bold">🚑 First Aid</span>
                    </div>
                    <div className="text-sm font-bold text-white mt-1">
                      {emergencyInfo.redCross.name}
                    </div>
                    <div className="text-xs font-mono text-rose-300 font-bold mt-1">
                      Hotline: {emergencyInfo.redCross.hotline}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 mt-3">
                    <a
                      href={`tel:${emergencyInfo.redCross.hotline.replace(/[^0-9+]/g, '')}`}
                      className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-rose-600/80 hover:bg-rose-500 text-white font-bold text-xs transition"
                    >
                      <PhoneCall className="w-3.5 h-3.5" />
                      <span>Contact First Aid</span>
                    </a>
                  </div>
                </div>
              </div>

              {/* Localized Instructions list */}
              {emergencyInfo.localizedInstructions && emergencyInfo.localizedInstructions.length > 0 && (
                <div className="bg-slate-800/60 rounded-xl p-4 border border-slate-700/60">
                  <h4 className="text-xs font-black uppercase text-amber-400 tracking-wider mb-2 flex items-center gap-1.5">
                    <Info className="w-3.5 h-3.5" />
                    <span>Regional Directives for {emergencyInfo.country}</span>
                  </h4>
                  <ul className="space-y-1.5 text-xs text-slate-300 font-medium list-disc list-inside">
                    {emergencyInfo.localizedInstructions.map((instruction, idx) => (
                      <li key={idx} className="leading-relaxed">
                        {instruction}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: 3-PHASE SAFETY ACTIONS */}
          {activeTab === 'protocols' && (
            <div className="space-y-4 animate-in fade-in duration-150">
              {/* Phase 1: During Shaking */}
              <div className="bg-slate-800/80 border-l-4 border-red-500 rounded-xl p-4 sm:p-5 shadow-md">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-black uppercase tracking-wider text-red-400 flex items-center gap-1.5">
                    <ShieldAlert className="w-4 h-4 text-red-500" />
                    <span>Phase 1: During Active Shaking (0–60 Seconds)</span>
                  </span>
                  <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-red-950/80 text-red-300 font-bold border border-red-500/30">
                    IMMEDIATE REACTION
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-3">
                  <div className="bg-slate-900/90 rounded-lg p-3 border border-slate-700/60">
                    <div className="font-bold text-white text-xs sm:text-sm flex items-center gap-1.5 text-red-400">
                      <span>1. DROP</span>
                    </div>
                    <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                      Drop onto your hands and knees immediately before violent shaking knocks you down.
                    </p>
                  </div>
                  <div className="bg-slate-900/90 rounded-lg p-3 border border-slate-700/60">
                    <div className="font-bold text-white text-xs sm:text-sm flex items-center gap-1.5 text-amber-400">
                      <span>2. COVER</span>
                    </div>
                    <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                      Cover your head and neck under a sturdy table or desk. Stay away from glass windows and tall furniture.
                    </p>
                  </div>
                  <div className="bg-slate-900/90 rounded-lg p-3 border border-slate-700/60">
                    <div className="font-bold text-white text-xs sm:text-sm flex items-center gap-1.5 text-emerald-400">
                      <span>3. HOLD ON</span>
                    </div>
                    <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                      Hold onto your shelter with one hand; move with it if it shifts until shaking completely stops.
                    </p>
                  </div>
                </div>
                <div className="mt-3 text-xs text-slate-400 bg-black/20 p-2 rounded-lg">
                  <strong className="text-white">Do NOT run outside:</strong> Most injuries occur from exterior masonry, facade glass, and falling roof tiles when people attempt to flee buildings.
                </div>
              </div>

              {/* Phase 2: Immediate 15 Minutes After Shaking */}
              <div className="bg-slate-800/80 border-l-4 border-amber-500 rounded-xl p-4 sm:p-5 shadow-md">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-black uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                    <Flame className="w-4 h-4 text-amber-500" />
                    <span>Phase 2: First 15 Minutes (Triage & Evacuation)</span>
                  </span>
                  <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-amber-950/80 text-amber-300 font-bold border border-amber-500/30">
                    HAZARD CHECK
                  </span>
                </div>
                <ul className="space-y-2 text-xs text-slate-300 mt-3 font-medium">
                  <li className="flex items-start gap-2">
                    <span className="text-amber-400 font-bold">✓</span>
                    <span><strong>Smell for Gas:</strong> If you smell rotten eggs or hear gas hissing, shut off the main valve, open windows if possible, and evacuate immediately. Do NOT switch on lights or ignite lighters.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-amber-400 font-bold">✓</span>
                    <span><strong>Put On Sturdy Shoes:</strong> Protect feet from broken shards and sharp rubble before walking through the house.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-amber-400 font-bold">✓</span>
                    <span><strong>Check for Small Fires:</strong> Extinguish small flames immediately before they spread; earthquake fires are a leading cause of destruction.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-amber-400 font-bold">✓</span>
                    <span><strong>Inspect Structural Integrity:</strong> If deep diagonal cracks or broken load-bearing pillars are visible, exit cautiously via stairs (never elevators).</span>
                  </li>
                </ul>
              </div>

              {/* Phase 3: Extended Hours & Aftershock Preparedness */}
              <div className="bg-slate-800/80 border-l-4 border-purple-500 rounded-xl p-4 sm:p-5 shadow-md">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-black uppercase tracking-wider text-purple-400 flex items-center gap-1.5">
                    <Radio className="w-4 h-4 text-purple-400" />
                    <span>Phase 3: Extended Hours & Aftershock Wave</span>
                  </span>
                  <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-purple-950/80 text-purple-300 font-bold border border-purple-500/30">
                    SUSTAINED CAUTION
                  </span>
                </div>
                <ul className="space-y-2 text-xs text-slate-300 mt-3 font-medium">
                  <li className="flex items-start gap-2">
                    <span className="text-purple-400 font-bold">✓</span>
                    <span><strong>Expect Strong Aftershocks:</strong> A magnitude {earthquake.mag.toFixed(1)} earthquake typically generates multiple M5.5 - M6.5 aftershocks within hours and days. Each aftershock can further compromise weakened structures.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-purple-400 font-bold">✓</span>
                    <span><strong>Conserve Phone Networks:</strong> Use SMS text messages or social safety check-ins instead of voice calls to keep cellular bandwidth open for emergency first responders.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-purple-400 font-bold">✓</span>
                    <span><strong>Monitor Official Radio & Civil Alerts:</strong> Listen to local emergency broadcasts on battery or crank radio for shelter locations and clean water distribution points.</span>
                  </li>
                </ul>
              </div>
            </div>
          )}

          {/* TAB 3: TSUNAMI EVACUATION PROTOCOL */}
          {activeTab === 'tsunami' && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <div className="bg-gradient-to-br from-cyan-950/60 via-slate-900 to-blue-950/60 border border-cyan-500/40 rounded-xl p-4 sm:p-5">
                <div className="flex items-center gap-2 text-cyan-300 font-black text-sm uppercase tracking-wide mb-2">
                  <Waves className="w-5 h-5 text-cyan-400" />
                  <span>The Golden Tsunami Rule: "If It's Long or Strong, Get Gone"</span>
                </div>
                <p className="text-xs sm:text-sm text-cyan-100/90 leading-relaxed font-medium">
                  Major earthquakes (M7.0+) near ocean subduction trenches can trigger catastrophic tsunami waves that reach the shoreline in as little as <strong>5 to 20 minutes</strong>. Do not wait for official sirens or government text alerts if you are near the coast.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="bg-slate-800/80 rounded-xl p-4 border border-slate-700/80">
                  <h4 className="font-bold text-white text-xs sm:text-sm flex items-center gap-2 text-amber-400 mb-2">
                    <AlertOctagon className="w-4 h-4" />
                    <span>Natural Warning Signs</span>
                  </h4>
                  <ul className="space-y-1.5 text-xs text-slate-300 font-medium">
                    <li>• Shaking lasts longer than 20–30 seconds.</li>
                    <li>• Ground motion makes it difficult to remain standing.</li>
                    <li>• Sea water suddenly recedes dramatically, exposing the seafloor, reefs, and stranded fish.</li>
                    <li>• A loud roaring sound resembling a freight train or jet engine approaching from the sea.</li>
                  </ul>
                </div>

                <div className="bg-slate-800/80 rounded-xl p-4 border border-slate-700/80">
                  <h4 className="font-bold text-white text-xs sm:text-sm flex items-center gap-2 text-cyan-400 mb-2">
                    <LifeBuoy className="w-4 h-4" />
                    <span>Immediate Action Protocol</span>
                  </h4>
                  <ul className="space-y-1.5 text-xs text-slate-300 font-medium">
                    <li>• Move on foot immediately to high ground (at least <strong>30 meters (100 ft) above sea level</strong>).</li>
                    <li>• If no hills are nearby, travel at least <strong>3 km (2 miles) inland</strong>.</li>
                    <li>• In flat coastal cities, seek the 4th floor or higher of an engineered reinforced-concrete building.</li>
                    <li>• Stay at high elevation for at least 4 to 6 hours (tsunamis are a series of waves, and the 2nd or 3rd wave is often largest).</li>
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: SURVIVAL KIT CHECKLIST */}
          {activeTab === 'checklist' && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <div className="flex items-center justify-between bg-slate-800/80 rounded-xl p-3 border border-slate-700/80">
                <div>
                  <span className="text-xs font-bold text-slate-200">
                    Emergency "Go-Bag" Preparedness
                  </span>
                  <div className="text-[11px] text-slate-400">
                    Check off essential items available in your immediate shelter or grab-bag:
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-base font-mono font-black text-emerald-400">
                    {completedCount}/{totalCount}
                  </span>
                  <span className="text-[10px] block text-slate-400 font-bold uppercase">Ready</span>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-gradient-to-r from-amber-500 to-emerald-500 h-full transition-all duration-300"
                  style={{ width: `${(completedCount / totalCount) * 100}%` }}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {[
                  { id: 'water', label: 'Drinking Water (3 Liters / Person / Day for 3 days)', desc: 'Clean sealed bottles' },
                  { id: 'food', label: 'Non-Perishable Food (3-Day Supply)', desc: 'Canned goods, energy bars, manual can opener' },
                  { id: 'firstaid', label: 'First Aid Kit & Prescription Medications', desc: 'Bandages, antiseptics, tourniquet, pain relief' },
                  { id: 'flashlight', label: 'LED Flashlight & Spare Batteries', desc: 'Do not use open flame candles (gas leak risk)' },
                  { id: 'powerbank', label: 'Charged Power Bank & Mobile Cables', desc: 'For emergency status & beacon alerts' },
                  { id: 'whistle', label: 'High-Pitch Whistle', desc: 'To signal search and rescue teams if trapped' },
                  { id: 'shoes', label: 'Heavy-Duty Work Gloves & Sturdy Boots', desc: 'Prevents puncture wounds from broken glass' },
                  { id: 'docs', label: 'Cash & Copies of Government ID Documents', desc: 'Passports, insurance cards in waterproof bag' },
                ].map((item) => {
                  const isDone = Boolean(checkedItems[item.id]);
                  return (
                    <button
                      key={item.id}
                      onClick={() => toggleCheck(item.id)}
                      className={`flex items-start gap-3 p-3 rounded-xl border text-left transition cursor-pointer ${
                        isDone
                          ? 'bg-emerald-950/30 border-emerald-500/50 text-slate-100'
                          : 'bg-slate-800/60 border-slate-700/60 text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      <div className="mt-0.5 text-emerald-400 shrink-0">
                        {isDone ? (
                          <CheckSquare className="w-5 h-5 fill-emerald-500 text-slate-900" />
                        ) : (
                          <Square className="w-5 h-5 text-slate-500" />
                        )}
                      </div>
                      <div>
                        <div className={`text-xs font-bold ${isDone ? 'line-through text-emerald-200' : 'text-slate-200'}`}>
                          {item.label}
                        </div>
                        <div className="text-[11px] text-slate-400 mt-0.5">{item.desc}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Footer with Action Buttons & Map view */}
        <div className="p-3.5 sm:p-4 bg-slate-950 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2">
            <button
              onClick={handleShareEmergencyPlan}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition border border-slate-700 shadow-sm cursor-pointer"
            >
              {copiedText === 'emergency-card' ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-emerald-300">Plan Copied!</span>
                </>
              ) : (
                <>
                  <Share2 className="w-3.5 h-3.5 text-amber-400" />
                  <span>Copy Emergency Card</span>
                </>
              )}
            </button>

            {onViewOnMap && (
              <button
                onClick={() => {
                  onClose();
                  onViewOnMap(earthquake);
                }}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition border border-slate-700 cursor-pointer"
              >
                <MapPin className="w-3.5 h-3.5 text-red-400" />
                <span>View Epicenter</span>
              </button>
            )}
          </div>

          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white text-xs font-black transition shadow-md cursor-pointer ml-auto"
          >
            I Understand & Close Guide
          </button>
        </div>
      </div>
    </div>
  );
};
