import React, { useState } from 'react';
import {
  GraduationCap,
  X,
  BookOpen,
  Waves,
  ShieldCheck,
  Zap,
  Globe2,
  AlertTriangle,
  Flame,
  CheckCircle,
} from 'lucide-react';

interface LearnModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const LearnModal: React.FC<LearnModalProps> = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState<'safety' | 'science' | 'scales' | 'faults'>('safety');

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div
        className="relative w-full max-w-3xl bg-white dark:bg-[#131f37] border border-gray-200 dark:border-gray-800 rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-800 bg-gray-50/50 dark:bg-[#1a2744]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-gray-900 dark:text-white">
                Earthquake & Seismology Knowledge Hub
              </h3>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Understand the physics, safety guides, and plate tectonic dynamics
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

        {/* Tab navigation */}
        <div className="flex border-b border-gray-200 dark:border-gray-800 px-6 bg-gray-50 dark:bg-[#15223c] text-xs font-semibold overflow-x-auto">
          <button
            onClick={() => setActiveTab('safety')}
            className={`py-3 px-4 border-b-2 flex items-center gap-1.5 whitespace-nowrap transition ${
              activeTab === 'safety'
                ? 'border-red-500 text-red-600 dark:text-red-400 font-bold'
                : 'border-transparent text-gray-500 hover:text-gray-900 dark:hover:text-white'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Safety Guide & Preparedness</span>
          </button>

          <button
            onClick={() => setActiveTab('science')}
            className={`py-3 px-4 border-b-2 flex items-center gap-1.5 whitespace-nowrap transition ${
              activeTab === 'science'
                ? 'border-blue-500 text-blue-600 dark:text-blue-400 font-bold'
                : 'border-transparent text-gray-500 hover:text-gray-900 dark:hover:text-white'
            }`}
          >
            <Zap className="w-4 h-4" />
            <span>How Earthquakes Work</span>
          </button>

          <button
            onClick={() => setActiveTab('scales')}
            className={`py-3 px-4 border-b-2 flex items-center gap-1.5 whitespace-nowrap transition ${
              activeTab === 'scales'
                ? 'border-amber-500 text-amber-600 dark:text-amber-400 font-bold'
                : 'border-transparent text-gray-500 hover:text-gray-900 dark:hover:text-white'
            }`}
          >
            <Waves className="w-4 h-4" />
            <span>Magnitude vs Intensity</span>
          </button>

          <button
            onClick={() => setActiveTab('faults')}
            className={`py-3 px-4 border-b-2 flex items-center gap-1.5 whitespace-nowrap transition ${
              activeTab === 'faults'
                ? 'border-emerald-500 text-emerald-600 dark:text-emerald-400 font-bold'
                : 'border-transparent text-gray-500 hover:text-gray-900 dark:hover:text-white'
            }`}
          >
            <Globe2 className="w-4 h-4" />
            <span>Pacific Ring of Fire</span>
          </button>
        </div>

        {/* Tab Content */}
        <div className="p-6 overflow-y-auto space-y-5 text-gray-800 dark:text-gray-200 text-xs sm:text-sm leading-relaxed">
          {activeTab === 'safety' && (
            <div className="space-y-4">
              <div className="p-4 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 rounded-xl">
                <h4 className="text-sm font-extrabold text-red-900 dark:text-red-300 mb-2 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4" />
                  <span>The Universal Safety Action: DROP, COVER, AND HOLD ON</span>
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-3 text-xs text-red-950 dark:text-red-200">
                  <div className="bg-white/80 dark:bg-[#1a2744] p-3 rounded-lg border border-red-100 dark:border-red-900/30">
                    <div className="font-bold text-red-600 dark:text-red-400 mb-1">1. DROP</div>
                    <div>Drop onto your hands and knees immediately. This position protects you from being knocked over.</div>
                  </div>
                  <div className="bg-white/80 dark:bg-[#1a2744] p-3 rounded-lg border border-red-100 dark:border-red-900/30">
                    <div className="font-bold text-red-600 dark:text-red-400 mb-1">2. COVER</div>
                    <div>Cover your head and neck under a sturdy table or desk. If no shelter is nearby, cover against an interior wall.</div>
                  </div>
                  <div className="bg-white/80 dark:bg-[#1a2744] p-3 rounded-lg border border-red-100 dark:border-red-900/30">
                    <div className="font-bold text-red-600 dark:text-red-400 mb-1">3. HOLD ON</div>
                    <div>Hold onto your shelter with one hand until shaking stops; be ready to move with your shelter if it shifts.</div>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="font-bold text-gray-900 dark:text-white mb-2">Emergency Preparedness Checklist</h4>
                <ul className="space-y-1.5 list-disc pl-5 text-gray-600 dark:text-gray-300">
                  <li>Keep at least 3 days of clean drinking water (1 gallon / 4 liters per person per day).</li>
                  <li>Secure heavy furniture, water heaters, and tall bookshelves to wall studs.</li>
                  <li>Have an emergency battery-powered AM/FM radio, heavy-duty flashlight, and first-aid kit.</li>
                  <li>Establish an out-of-area family contact number and designated evacuation assembly point.</li>
                </ul>
              </div>
            </div>
          )}

          {activeTab === 'science' && (
            <div className="space-y-4">
              <h4 className="text-sm font-bold text-gray-900 dark:text-white">
                How Tectonic Stress Creates Seismic Waves
              </h4>
              <p>
                Earthquakes occur along fractures in the Earth&apos;s crust called <strong>faults</strong>. Tectonic plates move constantly at rates of 1 to 10 centimeters per year. When friction prevents plate edges from sliding smoothly, tremendous elastic strain energy accumulates over decades or centuries.
              </p>
              <p>
                When stress overcomes friction, the rock ruptures violently at the <strong>hypocenter</strong> (focus). This sudden slip radiates energy outward in four primary wave types:
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3 bg-gray-50 dark:bg-[#1a2744] rounded-lg border border-gray-200 dark:border-gray-700">
                  <strong className="text-blue-600 dark:text-blue-400">Primary (P) Waves:</strong>
                  <div className="mt-1 text-gray-600 dark:text-gray-300">Compressional longitudinal waves that travel fastest (~6 to 8 km/s) and can move through solids and liquids.</div>
                </div>
                <div className="p-3 bg-gray-50 dark:bg-[#1a2744] rounded-lg border border-gray-200 dark:border-gray-700">
                  <strong className="text-purple-600 dark:text-purple-400">Secondary (S) Waves:</strong>
                  <div className="mt-1 text-gray-600 dark:text-gray-300">Shear transverse waves (~3 to 4.5 km/s) moving side to side; they can only travel through solid rock.</div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'scales' && (
            <div className="space-y-4">
              <h4 className="text-sm font-bold text-gray-900 dark:text-white">
                Moment Magnitude ($M_w$) vs Modified Mercalli Intensity ($MMI$)
              </h4>
              <p>
                A common misconception is confusing <strong>Magnitude</strong> (energy released at source) with <strong>Intensity</strong> (shaking felt at a specific geographic location).
              </p>
              <div className="space-y-2">
                <div className="p-3 bg-gray-50 dark:bg-[#1a2744] rounded-lg">
                  <div className="font-bold text-gray-900 dark:text-white">Moment Magnitude ($M_w$):</div>
                  <div className="text-gray-600 dark:text-gray-300 text-xs mt-0.5">
                    Logarithmic scale calculating the physical rupture area, fault displacement, and rock rigidity. Each whole number increase represents <strong>32× more energy released</strong>.
                  </div>
                </div>
                <div className="p-3 bg-gray-50 dark:bg-[#1a2744] rounded-lg">
                  <div className="font-bold text-gray-900 dark:text-white">Modified Mercalli Intensity ($MMI$ I - XII):</div>
                  <div className="text-gray-600 dark:text-gray-300 text-xs mt-0.5">
                    Measures the observed shaking intensity and damage at specific surface coordinates.
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'faults' && (
            <div className="space-y-4">
              <h4 className="text-sm font-bold text-gray-900 dark:text-white">
                The Pacific &quot;Ring of Fire&quot; (Circum-Pacific Belt)
              </h4>
              <p>
                Over <strong>81% of the world&apos;s largest earthquakes</strong> and 75% of active volcanoes occur along the Pacific Ring of Fire. This 40,000-kilometer horseshoe-shaped zone encircles the Pacific Ocean, where dense oceanic plates plunge beneath lighter continental plates along massive subduction trenches.
              </p>
              <div className="p-3.5 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/40 rounded-xl text-xs">
                <span className="font-bold text-emerald-900 dark:text-emerald-300">Key Subduction Zones:</span>
                <div className="mt-1 text-emerald-950/80 dark:text-emerald-200/90">
                  Japan Trench, Sunda/Java Trench (Indonesia), Peru-Chile Trench, Aleutian Megathrust (Alaska), and the Kermadec-Tonga Trench.
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex justify-end px-6 py-4 border-t border-gray-200 dark:border-gray-800 bg-gray-50/50 dark:bg-[#1a2744]">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition"
          >
            Got It
          </button>
        </div>
      </div>
    </div>
  );
};
