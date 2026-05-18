import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { AppSettings } from "../types";
import { AVAILABLE_MODELS } from "../config/models";

interface SettingsPanelProps {
  showSettings: boolean;
  setShowSettings: (show: boolean) => void;
  settings: AppSettings;
  updateSettings: (newSettings: Partial<AppSettings>) => void;
  resetAll: () => void;
}

export function SettingsPanel({ showSettings, setShowSettings, settings, updateSettings, resetAll }: SettingsPanelProps) {
  const toggleSwitch = (key: keyof AppSettings) => {
    updateSettings({ [key]: !settings[key] });
  };

  const handleInputChange = (key: keyof AppSettings, valStr: string, maxLimit: number) => {
    const parsed = parseInt(valStr);
    const finalVal = isNaN(parsed) ? 1 : Math.min(Math.max(parsed, 1), maxLimit);
    updateSettings({ [key]: finalVal });
  };

  return (
    <AnimatePresence>
      {showSettings && (
        <>
          {/* Backdrop overlay */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowSettings(false)}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
          />

          {/* Right Sliding Side-over */}
          <motion.div 
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed inset-y-0 right-0 w-full max-w-sm bg-surface border-l border-[#333535] shadow-2xl z-50 p-8 overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
          >
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-xl font-medium tracking-tight">Settings</h2>
              <button 
                onClick={() => setShowSettings(false)} 
                className="h-10 w-10 flex items-center justify-center rounded-full hover:bg-white/5 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-8">
              {/* Mode Durations */}
              <div className="space-y-5">
                <h3 className="text-xs font-semibold tracking-[0.2em] text-[#cfc4c5]/40 uppercase">Time (Minutes)</h3>
                
                {/* Focus Duration */}
                <div className="flex items-center justify-between py-1 border-b border-[#222424] focus-within:border-[#00e38b] transition-colors duration-200">
                  <span className="text-sm text-[#cfc4c5]/80">Focus Duration</span>
                  <div className="flex items-center gap-1">
                    <input 
                      type="number" 
                      min="1" 
                      max="999"
                      value={settings.focusDuration}
                      onChange={(e) => handleInputChange("focusDuration", e.target.value, 999)}
                      className="w-16 bg-transparent py-1 text-right font-mono font-bold text-sm text-[#00e38b] focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    />
                    <span className="text-xs text-[#cfc4c5]/40 font-mono">m</span>
                  </div>
                </div>

                {/* Short Break Duration */}
                <div className="flex items-center justify-between py-1 border-b border-[#222424] focus-within:border-[#00e38b] transition-colors duration-200">
                  <span className="text-sm text-[#cfc4c5]/80">Short Break</span>
                  <div className="flex items-center gap-1">
                    <input 
                      type="number" 
                      min="1" 
                      max="999"
                      value={settings.shortBreakDuration}
                      onChange={(e) => handleInputChange("shortBreakDuration", e.target.value, 999)}
                      className="w-16 bg-transparent py-1 text-right font-mono font-bold text-sm text-[#00e38b] focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    />
                    <span className="text-xs text-[#cfc4c5]/40 font-mono">m</span>
                  </div>
                </div>

                {/* Long Break Duration */}
                <div className="flex items-center justify-between py-1 border-b border-[#222424] focus-within:border-[#00e38b] transition-colors duration-200">
                  <span className="text-sm text-[#cfc4c5]/80">Long Break</span>
                  <div className="flex items-center gap-1">
                    <input 
                      type="number" 
                      min="1" 
                      max="999"
                      value={settings.longBreakDuration}
                      onChange={(e) => handleInputChange("longBreakDuration", e.target.value, 999)}
                      className="w-16 bg-transparent py-1 text-right font-mono font-bold text-sm text-[#00e38b] focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    />
                    <span className="text-xs text-[#cfc4c5]/40 font-mono">m</span>
                  </div>
                </div>
              </div>

              {/* Behavior Settings */}
              <div className="space-y-4 pt-4 border-t border-[#222424]">
                <h3 className="text-xs font-semibold tracking-[0.2em] text-[#cfc4c5]/40 uppercase">Preferences</h3>
                
                {/* Timer Position Switch */}
                <div className="flex items-center justify-between pb-2">
                  <div>
                    <p className="text-sm font-medium">Timer Top Right</p>
                    <p className="text-[11px] text-[#cfc4c5]/40">Move timer display to the top-right corner</p>
                  </div>
                  <button 
                    onClick={() => toggleSwitch("timerTopRight")}
                    className={`relative h-5 w-9 shrink-0 rounded-full transition-colors duration-200 focus:outline-none ${
                      settings.timerTopRight ? "bg-[#00e38b]" : "bg-[#222424]"
                    }`}
                  >
                    <span 
                      className={`absolute top-1/2 -translate-y-1/2 h-3.5 w-3.5 rounded-full bg-[#121414] transition-all duration-200 ${
                        settings.timerTopRight ? "left-[19px]" : "left-[3px]"
                      }`}
                    />
                  </button>
                </div>
              </div>

              {/* 3D Dashboard Models */}
              {settings.timerTopRight && (
                <div className="space-y-4 pt-4 border-t border-[#222424]">
                  <h3 className="text-xs font-semibold tracking-[0.2em] text-[#cfc4c5]/40 uppercase">3D Models</h3>
                  <div className="grid grid-cols-2 gap-3">
                    {AVAILABLE_MODELS.map((model) => {
                      const isSelected = settings.selectedModelId === model.id;
                      return (
                        <button
                          key={model.id}
                          onClick={() => updateSettings({ selectedModelId: model.id })}
                          className={`group relative flex flex-col text-left rounded-lg overflow-hidden border bg-black/40 transition-all duration-300 focus:outline-none ${
                            isSelected 
                              ? "border-[#00e38b] shadow-[0_0_12px_rgba(0,227,139,0.2)]" 
                              : "border-[#222424] hover:border-white/20"
                          }`}
                        >
                          {/* Thumbnail Image */}
                          <div className="aspect-[4/3] w-full overflow-hidden bg-zinc-900">
                            <img 
                              src={model.thumbnail} 
                              alt={model.name}
                              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                            />
                          </div>

                          {/* Label */}
                          <div className="p-2.5">
                            <p className={`text-[11px] font-bold truncate transition-colors duration-300 ${
                              isSelected ? "text-[#00e38b]" : "text-[#cfc4c5]/80"
                            }`}>
                              {model.name}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Reset System Danger Zone */}
              <div className="space-y-4 pt-6 border-t border-red-500/20">
                <h3 className="text-xs font-semibold tracking-[0.2em] text-[#ff4b5c]/50 uppercase">Danger Zone</h3>
                <button 
                  onClick={() => {
                    if (confirm("Are you absolutely sure you want to reset everything? This will clear all settings, local storage, and delete all focus history permanently.")) {
                      resetAll();
                    }
                  }}
                  className="w-full flex items-center justify-center py-2.5 rounded-lg border border-red-500/20 hover:border-red-500 text-[#ff4b5c] bg-red-500/5 hover:bg-red-500/10 active:scale-[0.98] transition-all duration-300 text-xs font-semibold uppercase tracking-wider focus:outline-none cursor-pointer"
                >
                  Reset System
                </button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
