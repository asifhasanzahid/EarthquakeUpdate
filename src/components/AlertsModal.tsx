import React, { useState } from 'react';
import {
  Bell,
  ShieldCheck,
  Check,
  X,
  AlertTriangle,
  Radio,
  Zap,
  Activity,
  Globe2,
  Mail,
  Smartphone,
} from 'lucide-react';

interface AlertsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AlertsModal: React.FC<AlertsModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [minThreshold, setMinThreshold] = useState<number>(6.0);
  const [browserNotifications, setBrowserNotifications] = useState<boolean>(true);
  const [emailAlerts, setEmailAlerts] = useState<boolean>(false);
  const [emailAddress, setEmailAddress] = useState<string>('');
  const [savedSuccess, setSavedSuccess] = useState<boolean>(false);

  const handleSave = () => {
    setSavedSuccess(true);
    setTimeout(() => {
      setSavedSuccess(false);
      onClose();
    }, 1200);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div
        className="relative w-full max-w-lg bg-white dark:bg-[#131f37] border border-gray-200 dark:border-gray-800 rounded-2xl shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-800 bg-gray-50/50 dark:bg-[#1a2744]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center">
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-gray-900 dark:text-white">
                Live Seismic Alert Settings
              </h3>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Configure real-time earthquake notifications and threshold filters
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <div className="p-6 space-y-5 text-gray-800 dark:text-gray-200 text-xs sm:text-sm">
          {/* Push Notifications Toggle */}
          <div
            onClick={() => setBrowserNotifications(!browserNotifications)}
            className={`flex items-center justify-between p-4 rounded-2xl border transition-all cursor-pointer select-none ${
              browserNotifications
                ? 'bg-blue-500/10 border-blue-500/50 shadow-sm'
                : 'bg-gray-50 dark:bg-[#1a2744] border-gray-200 dark:border-gray-700/60 opacity-80'
            }`}
          >
            <div className="flex items-center gap-3.5">
              <div
                className={`p-3 rounded-xl ${
                  browserNotifications
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                    : 'bg-gray-200 dark:bg-gray-700 text-gray-400'
                }`}
              >
                <Smartphone className="w-5 h-5" />
              </div>
              <div>
                <div className="font-bold text-sm sm:text-base text-gray-900 dark:text-white flex items-center gap-2">
                  <span>Browser &amp; Mobile Push Alerts</span>
                  <span
                    className={`text-[10px] uppercase font-mono font-black px-2 py-0.5 rounded-full ${
                      browserNotifications
                        ? 'bg-emerald-600 text-white'
                        : 'bg-gray-300 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
                    }`}
                  >
                    {browserNotifications ? 'ACTIVE' : 'OFF'}
                  </span>
                </div>
                <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                  Receive instant desktop and device banner notifications on high-magnitude quakes.
                </div>
              </div>
            </div>

            <div className="relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none">
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                  browserNotifications ? 'translate-x-5 bg-blue-600' : 'translate-x-0 bg-gray-400'
                }`}
              />
            </div>
          </div>

          {/* Magnitude Threshold Selection */}
          <div>
            <label className="block font-bold text-xs text-gray-700 dark:text-gray-300 mb-2">
              Minimum Magnitude Alert Threshold:
            </label>
            <div className="grid grid-cols-4 gap-2">
              {[
                { label: 'M 4.5+', val: 4.5, desc: 'Moderate' },
                { label: 'M 5.5+', val: 5.5, desc: 'Strong' },
                { label: 'M 6.0+', val: 6.0, desc: 'Severe' },
                { label: 'M 7.0+', val: 7.0, desc: 'Major' },
              ].map((item) => (
                <button
                  key={item.val}
                  type="button"
                  onClick={() => setMinThreshold(item.val)}
                  className={`p-2.5 rounded-xl border text-center transition cursor-pointer ${
                    minThreshold === item.val
                      ? 'bg-red-50 dark:bg-red-950/40 border-red-500 text-red-700 dark:text-red-300 font-bold shadow-xs'
                      : 'border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-400'
                  }`}
                >
                  <div className="font-mono text-sm">{item.label}</div>
                  <div className="text-[10px] mt-0.5 opacity-80">{item.desc}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Email Digest Alerts */}
          <div className="p-4 rounded-2xl bg-gray-50 dark:bg-[#1a2744] border border-gray-200 dark:border-gray-700/60">
            <div className="flex items-center justify-between mb-2">
              <label className="flex items-center gap-2 font-bold text-xs text-gray-800 dark:text-gray-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={emailAlerts}
                  onChange={(e) => setEmailAlerts(e.target.checked)}
                  className="rounded text-red-600 focus:ring-red-500 w-4 h-4 cursor-pointer"
                />
                <span>Email Seismic Bulletins (Daily Summary &amp; Major Quakes)</span>
              </label>
            </div>
            {emailAlerts && (
              <div className="mt-2">
                <input
                  type="email"
                  value={emailAddress}
                  onChange={(e) => setEmailAddress(e.target.value)}
                  placeholder="your.email@domain.com"
                  className="w-full px-3.5 py-2 text-xs rounded-xl bg-white dark:bg-slate-900 border border-gray-300 dark:border-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-500"
                />
              </div>
            )}
          </div>

          {/* Saved Success Notification */}
          {savedSuccess && (
            <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-900 rounded-xl text-xs flex items-center gap-2 animate-in fade-in duration-200">
              <Check className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Seismic alert preferences saved successfully!</span>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between gap-3 px-6 py-4 border-t border-gray-200 dark:border-gray-800 bg-gray-50/50 dark:bg-[#1a2744]">
          <span className="text-xs text-gray-500 font-mono">
            USGS &amp; EMSC Real-Time Feeds
          </span>
          <button
            onClick={handleSave}
            className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold transition shadow-sm cursor-pointer"
          >
            Save Preferences
          </button>
        </div>
      </div>
    </div>
  );
};
