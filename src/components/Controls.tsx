import { Play, Pause, Settings, History, SkipForward, RotateCcw } from "lucide-react";

interface ControlsProps {
  isActive: boolean;
  toggleTimer: () => void;
  skipTimer: () => void;
  resetTimer: () => void;
  setShowHistory: (show: boolean) => void;
  setShowSettings: (show: boolean) => void;
}

export function Controls({ isActive, toggleTimer, skipTimer, resetTimer, setShowHistory, setShowSettings }: ControlsProps) {
  return (
    <aside className="w-full h-20 lg:w-24 lg:h-full shrink-0 flex flex-row lg:flex-col items-center justify-between px-8 lg:px-0 py-0 lg:py-12 border-t lg:border-t-0 lg:border-l border-[#333535] bg-[#080808] z-30 order-last">
      <div className="flex flex-row lg:flex-col gap-4 lg:gap-6">
        <button 
          onClick={() => setShowSettings(true)}
          className="group flex h-10 w-10 lg:h-12 lg:w-12 items-center justify-center rounded-full border border-[#4c4546] text-[#cfc4c5] hover:border-[#c6c6c6] hover:text-[#e2e2e2] transition-all"
        >
          <Settings className="h-4 w-4 lg:h-5 lg:w-5 transition-transform group-hover:rotate-45" />
        </button>
        <button 
          onClick={() => setShowHistory(true)}
          className="group flex h-10 w-10 lg:h-12 lg:w-12 items-center justify-center rounded-full border border-[#4c4546] text-[#cfc4c5] hover:border-[#c6c6c6] hover:text-[#e2e2e2] transition-all"
        >
          <History className="h-4 w-4 lg:h-5 lg:w-5" />
        </button>
      </div>

      <button 
        onClick={toggleTimer}
        className="group flex h-14 w-24 lg:h-32 lg:w-16 flex-col items-center justify-center gap-2 rounded-full bg-[#00e38b] text-[#00391f] shadow-[0_0_24px_rgba(0,227,139,0.3)] transition-all hover:scale-105 active:scale-95"
      >
        {isActive ? (
          <Pause className="h-6 w-6 lg:h-8 lg:w-8 fill-current" />
        ) : (
          <Play className="h-6 w-6 lg:h-8 lg:w-8 fill-current translate-x-0.5" />
        )}
      </button>

      <div className="flex flex-row lg:flex-col gap-4 lg:gap-6">
        <button 
          onClick={skipTimer}
          className="flex h-10 w-10 lg:h-12 lg:w-12 items-center justify-center rounded-full border border-[#4c4546] text-[#cfc4c5] hover:border-[#c6c6c6] hover:text-[#e2e2e2] transition-all"
        >
          <SkipForward className="h-4 w-4 lg:h-5 lg:w-5" />
        </button>
        <button 
          onClick={resetTimer}
          className="flex h-10 w-10 lg:h-12 lg:w-12 items-center justify-center rounded-full border border-[#4c4546] text-[#cfc4c5] hover:border-[#c6c6c6] hover:text-[#e2e2e2] transition-all"
        >
          <RotateCcw className="h-4 w-4 lg:h-5 lg:w-5" />
        </button>
      </div>
    </aside>
  );
}
