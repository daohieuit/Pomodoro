import { motion } from "framer-motion";
import { Mode } from "../types";

interface TimerProps {
  timeLeft: number;
  mode: Mode;
  isActive: boolean;
  sessionsCompleted: number;
  formatTime: (seconds: number) => string;
  timerTopRight?: boolean;
}

export function Timer({ timeLeft, mode, isActive, sessionsCompleted, formatTime, timerTopRight = false }: TimerProps) {
  return (
    <>
      {/* Current Session Number Counter - ALWAYS at top left */}
      <div className="absolute top-4 lg:top-6 left-6 lg:left-8 flex items-center gap-1.5 select-none">
        <span className={`font-mono text-xl lg:text-4xl font-bold transition-colors duration-300 ${mode === "focus" ? "text-[#00e38b]" : "text-[#FF6347]"}`}>
          #{mode === "focus" ? sessionsCompleted + 1 : sessionsCompleted}
        </span>
      </div>

      {/* Mode Indicator - ALWAYS centered at top */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="absolute top-6 lg:top-8"
      >
        <span 
          style={{
            borderColor: mode === "focus" ? "#00e38b33" : "#FF634733",
            backgroundColor: mode === "focus" ? "#00e38b1a" : "#FF63471a",
            color: mode === "focus" ? "#00e38b" : "#FF6347"
          }}
          className="rounded-full border px-6 py-2 text-[10px] font-bold tracking-[0.2em] uppercase transition-colors duration-300"
        >
          {mode.replace("_", " ")}
        </span>
      </motion.div>

      {/* Timer Display - Position conditionally shifts */}
      <div 
        className={
          timerTopRight
            ? "absolute top-4 lg:top-6 right-6 lg:right-8 font-timer select-none text-4xl lg:text-7xl font-light leading-none tracking-tight text-[#c6c6c6] tabular-nums z-10 transition-all duration-500"
            : "font-timer select-none text-[clamp(100px,25vw,300px)] font-light leading-none tracking-tight text-[#c6c6c6] tabular-nums transition-all duration-500"
        }
      >
        {formatTime(timeLeft)}
      </div>

      {/* Sessions Completed Dots - ALWAYS centered at bottom */}
      <div className="absolute bottom-18 lg:bottom-22 flex gap-3">
        {[0, 1, 2, 3].map((i) => (
          <div 
            key={i}
            className={`h-1.5 w-1.5 rounded-full transition-all duration-500 ${
              (sessionsCompleted % 4) > i 
                ? (mode === "focus" ? "bg-[#00e38b] shadow-[0_0_8px_rgba(0,227,139,0.8)]" : "bg-[#FF6347] shadow-[0_0_8px_rgba(255,99,71,0.8)]") 
                : (sessionsCompleted % 4) === i && isActive
                ? (mode === "focus" ? "bg-[#00e38b]/50 animate-pulse" : "bg-[#FF6347]/50 animate-pulse")
                : "bg-[#333535]"
            }`}
          />
        ))}
      </div>
    </>
  );
}
