import { motion, AnimatePresence } from "framer-motion";
import { X, BarChart2 } from "lucide-react";
import { Session } from "../types";

interface HistoryPanelProps {
  showHistory: boolean;
  setShowHistory: (show: boolean) => void;
  setShowStats: (show: boolean) => void;
  history: Session[];
}

export function HistoryPanel({ showHistory, setShowHistory, setShowStats, history }: HistoryPanelProps) {
  return (
    <AnimatePresence>
      {showHistory && (
        <>
          {/* Inject style to hide scrollbar while preserving overflow scrolling */}
          <style dangerouslySetInnerHTML={{ __html: `
            .no-scrollbar::-webkit-scrollbar {
              display: none;
            }
            .no-scrollbar {
              -ms-overflow-style: none;
              scrollbar-width: none;
            }
          `}} />

          {/* Overlay backdrop */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowHistory(false)}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
          />

          {/* Sliding Side-over */}
          <motion.div 
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed inset-y-0 right-0 w-full max-w-sm bg-surface border-l border-[#333535] shadow-2xl z-50 p-8 overflow-y-auto no-scrollbar"
          >
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-xl font-medium tracking-tight">History</h2>
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => {
                    setShowHistory(false);
                    setShowStats(true);
                  }} 
                  className="group flex h-10 w-10 items-center justify-center rounded-full border border-[#4c4546] text-[#cfc4c5] hover:border-[#c6c6c6] hover:text-[#e2e2e2] transition-all"
                  title="View Statistics"
                >
                  <BarChart2 className="h-4 w-4" />
                </button>
                <button 
                  onClick={() => setShowHistory(false)} 
                  className="h-10 w-10 flex items-center justify-center rounded-full hover:bg-white/5 transition-colors"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            <div className="space-y-4">
              {history.length === 0 ? (
                <p className="text-[#cfc4c5] text-sm opacity-50 italic">No completed sessions yet.</p>
              ) : (
                history.map((session) => (
                  <div 
                    key={session.id} 
                    className="group relative border-l-2 border-[#00e38b]/30 pl-4 py-2 hover:border-[#00e38b] transition-colors"
                  >
                    <p className="text-sm font-medium mb-1">{session.task || "Focus Session"}</p>
                    <div className="flex items-center gap-2.5 text-xs text-[#cfc4c5]/60">
                      <span className="uppercase tracking-wider text-[10px] bg-[#222424] px-1.5 py-0.5 rounded text-[#cfc4c5]/80 font-medium">
                        {session.mode.replace("_", " ")}
                      </span>
                      <span>•</span>
                      <span className="font-mono text-emerald-400 font-semibold">
                        {Math.max(1, Math.round(session.duration / 60))}m
                      </span>
                      <span>•</span>
                      <span>{new Date(session.completed_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
