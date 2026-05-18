import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Clock, Calendar, Flame, History } from "lucide-react";
import { Session } from "../types";

interface StatsPanelProps {
  showStats: boolean;
  setShowStats: (show: boolean) => void;
  setShowHistory: (show: boolean) => void;
  history: Session[];
}

type PeriodTab = "day" | "month" | "year";

export function StatsPanel({ showStats, setShowStats, setShowHistory, history }: StatsPanelProps) {
  const [chartTab, setChartTab] = useState<PeriodTab>("day");
  const [hoveredDay, setHoveredDay] = useState<{ dateStr: string; hrsStr: string } | null>(null);

  // Filter out focus sessions only
  const focusSessions = useMemo(() => {
    return history.filter(s => s.mode === "focus");
  }, [history]);

  // 1. Total Focus Hours (displays with 2 decimal places if it's less than 0.1 for high precision)
  const totalFocusHours = useMemo(() => {
    const totalSeconds = focusSessions.reduce((sum, s) => sum + s.duration, 0);
    const hours = totalSeconds / 3600;
    if (hours > 0 && hours < 0.1) {
      return hours.toFixed(2);
    }
    return hours.toFixed(1);
  }, [focusSessions]);

  // 2. Unique Usage Days
  const uniqueDaysSet = useMemo(() => {
    const dates = new Set<string>();
    focusSessions.forEach(s => {
      const d = new Date(s.completed_at);
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, "0");
      const day = String(d.getDate()).padStart(2, "0");
      dates.add(`${y}-${m}-${day}`);
    });
    return dates;
  }, [focusSessions]);

  const totalUsageDays = uniqueDaysSet.size;

  // 3. Current Streak (consecutive days)
  const currentStreak = useMemo(() => {
    if (uniqueDaysSet.size === 0) return 0;
    
    let streak = 0;
    const today = new Date();
    
    const formatDate = (date: Date) => {
      const y = date.getFullYear();
      const m = String(date.getMonth() + 1).padStart(2, "0");
      const d = String(date.getDate()).padStart(2, "0");
      return `${y}-${m}-${d}`;
    };

    let checkDate = new Date(today);
    let checkStr = formatDate(checkDate);

    // If today hasn't been active, check if yesterday was to maintain streak
    if (!uniqueDaysSet.has(checkStr)) {
      checkDate.setDate(checkDate.getDate() - 1);
      checkStr = formatDate(checkDate);
    }

    while (uniqueDaysSet.has(checkStr)) {
      streak++;
      checkDate.setDate(checkDate.getDate() - 1);
      checkStr = formatDate(checkDate);
    }

    return streak;
  }, [uniqueDaysSet]);

  // --- Line Chart Computations ---
  const chartData = useMemo(() => {
    const today = new Date();
    
    if (chartTab === "day") {
      // Last 7 days (including today)
      const data = [];
      for (let i = 6; i >= 0; i--) {
        const d = new Date(today);
        d.setDate(today.getDate() - i);
        const dateStr = d.toLocaleDateString("en-US", { weekday: "short" });
        const dateKey = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
        
        // Sum focus duration for this day (in hours)
        const dailySeconds = focusSessions
          .filter(s => {
            const sd = new Date(s.completed_at);
            const skey = `${sd.getFullYear()}-${String(sd.getMonth() + 1).padStart(2, "0")}-${String(sd.getDate()).padStart(2, "0")}`;
            return skey === dateKey;
          })
          .reduce((sum, s) => sum + s.duration, 0);
          
        data.push({ label: dateStr, value: Number((dailySeconds / 3600).toFixed(2)) });
      }
      return data;
    } else if (chartTab === "month") {
      // Last 6 months (including current month)
      const data = [];
      for (let i = 5; i >= 0; i--) {
        const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
        const label = d.toLocaleDateString("en-US", { month: "short" });
        const yearMonthKey = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
        
        const monthlySeconds = focusSessions
          .filter(s => {
            const sd = new Date(s.completed_at);
            const skey = `${sd.getFullYear()}-${String(sd.getMonth() + 1).padStart(2, "0")}`;
            return skey === yearMonthKey;
          })
          .reduce((sum, s) => sum + s.duration, 0);
          
        data.push({ label, value: Number((monthlySeconds / 3600).toFixed(2)) });
      }
      return data;
    } else {
      // Last 5 years (including current year)
      const data = [];
      const currentYearNum = today.getFullYear();
      for (let i = 4; i >= 0; i--) {
        const yr = currentYearNum - i;
        const yearlySeconds = focusSessions
          .filter(s => new Date(s.completed_at).getFullYear() === yr)
          .reduce((sum, s) => sum + s.duration, 0);
          
        data.push({ label: String(yr), value: Number((yearlySeconds / 3600).toFixed(2)) });
      }
      return data;
    }
  }, [chartTab, focusSessions]);

  // Compute SVG drawing coordinates for Line Chart
  const svgPath = useMemo(() => {
    if (chartData.length === 0) return { line: "", area: "", points: [] };
    
    const width = 560; // Expanded to perfectly align inside the max-w-2xl drawer
    const height = 110;
    const paddingX = 35;
    const paddingY = 15;
    
    const maxVal = Math.max(...chartData.map(d => d.value), 1); // Avoid division by zero
    
    const points = chartData.map((d, index) => {
      const x = paddingX + (index / (chartData.length - 1)) * (width - 2 * paddingX);
      const y = height - paddingY - (d.value / maxVal) * (height - 2 * paddingY);
      return { x, y, val: d.value, label: d.label };
    });
    
    if (points.length === 0) return { line: "", area: "", points: [] };
    
    // Draw smooth curve spline
    let linePath = `M ${points[0].x} ${points[0].y}`;
    for (let i = 1; i < points.length; i++) {
      const prev = points[i - 1];
      const curr = points[i];
      const cpX1 = prev.x + (curr.x - prev.x) / 2;
      const cpY1 = prev.y;
      const cpX2 = prev.x + (curr.x - prev.x) / 2;
      const cpY2 = curr.y;
      linePath += ` C ${cpX1} ${cpY1}, ${cpX2} ${cpY2}, ${curr.x} ${curr.y}`;
    }
    
    const areaPath = `${linePath} L ${points[points.length - 1].x} ${height - paddingY} L ${points[0].x} ${height - paddingY} Z`;
    
    return { line: linePath, area: areaPath, points };
  }, [chartData]);

  // Year View Heatmap: grid of weeks starting on MONDAY, exactly from Jan 1st to Dec 31st of the current calendar year!
  const yearlyHeatmapData = useMemo(() => {
    const currentYear = new Date().getFullYear();
    const startDate = new Date(currentYear, 0, 1);
    const endDate = new Date(currentYear, 11, 31);
    
    const dailyMap = new Map<string, number>();
    focusSessions.forEach(s => {
      const sd = new Date(s.completed_at);
      const key = `${sd.getFullYear()}-${String(sd.getMonth() + 1).padStart(2, "0")}-${String(sd.getDate()).padStart(2, "0")}`;
      dailyMap.set(key, (dailyMap.get(key) || 0) + s.duration);
    });

    const weeks = [];
    let currentDay = new Date(startDate);
    
    // Align starting day to MONDAY (getDay(): 0=Sun, 1=Mon, ..., 6=Sat)
    const dayOfWeek = currentDay.getDay();
    const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    currentDay.setDate(currentDay.getDate() + diffToMonday);

    // Generate weekly columns covering January 1st to December 31st (exactly 53 weeks)
    while (currentDay <= endDate || weeks.length < 53) {
      const days = [];
      for (let d = 0; d < 7; d++) {
        const isOutOfYear = currentDay.getFullYear() !== currentYear;
        const key = `${currentDay.getFullYear()}-${String(currentDay.getMonth() + 1).padStart(2, "0")}-${String(currentDay.getDate()).padStart(2, "0")}`;
        const sec = dailyMap.get(key) || 0;
        
        days.push({
          date: new Date(currentDay),
          val: Number((sec / 3600).toFixed(2)), // in hours
          isOutOfYear
        });
        currentDay.setDate(currentDay.getDate() + 1);
      }
      weeks.push(days);
    }
    return weeks;
  }, [focusSessions]);

  const weekdays = ["Mon", "", "Wed", "", "Fri", "", "Sun"];

  return (
    <AnimatePresence>
      {showStats && (
        <>
          {/* Backdrop overlay */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowStats(false)}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
          />

          {/* Right Sliding Side-over Drawer - widened to max-w-2xl (672px) for gorgeous full heatmap rendering */}
          <motion.div 
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed inset-y-0 right-0 w-full max-w-2xl bg-surface border-l border-[#333535] shadow-2xl z-50 p-6 lg:p-8 overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-medium tracking-tight">Statistics</h2>
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => {
                    setShowStats(false);
                    setShowHistory(true);
                  }} 
                  className="group flex h-10 w-10 items-center justify-center rounded-full border border-[#4c4546] text-[#cfc4c5] hover:border-[#c6c6c6] hover:text-[#e2e2e2] transition-all"
                  title="View History"
                >
                  <History className="h-4 w-4" />
                </button>
                <button 
                  onClick={() => setShowStats(false)} 
                  className="h-10 w-10 flex items-center justify-center rounded-full hover:bg-white/5 transition-colors"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Statistics Dashboard Body */}
            <div className="space-y-6">
              
              {/* Glassmorphic Premium Metric Cards Grid */}
              <div className="grid grid-cols-3 gap-3">
                
                {/* Total Focus Hours */}
                <div className="flex flex-col items-center justify-center p-3 rounded-xl border border-[#222424] bg-black/40 text-center relative overflow-hidden group">
                  <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  <Clock className="h-4 w-4 text-[#00e38b] mb-1.5" />
                  <span className="text-[11px] text-[#cfc4c5]/40 font-semibold tracking-wider uppercase mb-0.5">Focus Hours</span>
                  <span className="text-lg font-bold font-mono text-[#e2e2e2]">{totalFocusHours}</span>
                </div>

                {/* Total Usage Days */}
                <div className="flex flex-col items-center justify-center p-3 rounded-xl border border-[#222424] bg-black/40 text-center relative overflow-hidden group">
                  <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  <Calendar className="h-4 w-4 text-[#00e38b] mb-1.5" />
                  <span className="text-[11px] text-[#cfc4c5]/40 font-semibold tracking-wider uppercase mb-0.5">Active Days</span>
                  <span className="text-lg font-bold font-mono text-[#e2e2e2]">{totalUsageDays}</span>
                </div>

                {/* Streak */}
                <div className="flex flex-col items-center justify-center p-3 rounded-xl border border-[#222424] bg-black/40 text-center relative overflow-hidden group">
                  <div className="absolute inset-0 bg-gradient-to-br from-orange-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  <Flame className="h-4 w-4 text-[#ff6347] mb-1.5" />
                  <span className="text-[11px] text-[#cfc4c5]/40 font-semibold tracking-wider uppercase mb-0.5">Day Streak</span>
                  <span className="text-lg font-bold font-mono text-[#e2e2e2]">{currentStreak} {currentStreak > 0 ? "🔥" : ""}</span>
                </div>

              </div>

              {/* Focus Line Chart Component */}
              <div className="space-y-3 p-4 rounded-xl border border-[#222424] bg-black/20">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-semibold tracking-[0.2em] text-[#cfc4c5]/40 uppercase">Focus Hours Trend</h3>
                  
                  {/* Chart Interval Tabs */}
                  <div className="flex gap-1 bg-[#181a1a] p-0.5 rounded-lg border border-[#222424]">
                    {(["day", "month", "year"] as PeriodTab[]).map(tab => (
                      <button
                        key={tab}
                        onClick={() => setChartTab(tab)}
                        className={`text-[10px] px-2.5 py-1 rounded-md font-medium tracking-wide uppercase transition-all focus:outline-none ${
                          chartTab === tab 
                            ? "bg-[#00e38b] text-[#00391f] font-bold" 
                            : "text-[#cfc4c5]/50 hover:text-white"
                        }`}
                      >
                        {tab === "day" ? "Week" : tab}
                      </button>
                    ))}
                  </div>
                </div>

                {/* SVG Line Chart Canvas */}
                <div className="relative pt-2 h-[120px] flex items-center justify-center">
                  {focusSessions.length === 0 ? (
                    <div className="text-xs text-[#cfc4c5]/30">No focus sessions found</div>
                  ) : (
                    <svg width="100%" height="100%" viewBox="0 0 560 120" className="overflow-visible">
                      <defs>
                        <linearGradient id="glowGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#00e38b" stopOpacity="0.25" />
                          <stop offset="100%" stopColor="#00e38b" stopOpacity="0" />
                        </linearGradient>
                        <filter id="svgGlow" x="-10%" y="-10%" width="120%" height="120%">
                          <feGaussianBlur stdDeviation="3" result="blur" />
                          <feComposite in="SourceGraphic" in2="blur" operator="over" />
                        </filter>
                      </defs>

                      {/* Grid guidelines */}
                      <line x1="35" y1="15" x2="525" y2="15" stroke="#222424" strokeWidth="0.5" strokeDasharray="3,3" />
                      <line x1="35" y1="55" x2="525" y2="55" stroke="#222424" strokeWidth="0.5" strokeDasharray="3,3" />
                      <line x1="35" y1="95" x2="525" y2="95" stroke="#222424" strokeWidth="0.5" />

                      {/* Area gradient under path */}
                      {svgPath.area && (
                        <path d={svgPath.area} fill="url(#glowGradient)" />
                      )}

                      {/* Smooth spline stroke line */}
                      {svgPath.line && (
                        <path 
                          d={svgPath.line} 
                          fill="none" 
                          stroke="#00e38b" 
                          strokeWidth="2.5" 
                          filter="url(#svgGlow)"
                          strokeLinecap="round"
                        />
                      )}

                      {/* Active chart nodes & Tooltip values */}
                      {svgPath.points.map((pt, idx) => (
                        <g key={idx} className="group/node">
                          <circle 
                            cx={pt.x} 
                            cy={pt.y} 
                            r="3.5" 
                            fill="#080808" 
                            stroke="#00e38b" 
                            strokeWidth="2" 
                            className="cursor-pointer transition-all duration-200 group-hover/node:r-[5px] group-hover/node:fill-[#00e38b]"
                          />
                          
                          {/* Tooltip background & value */}
                          <g className="opacity-0 group-hover/node:opacity-100 transition-opacity duration-200 pointer-events-none">
                            <rect 
                              x={pt.x - 22} 
                              y={pt.y - 26} 
                              width="44" 
                              height="18" 
                              rx="4" 
                              fill="#181a1a" 
                              stroke="#00e38b" 
                              strokeWidth="0.5" 
                            />
                            <text 
                              x={pt.x} 
                              y={pt.y - 14} 
                              textAnchor="middle" 
                              fill="#00e38b" 
                              fontSize="9" 
                              fontWeight="bold"
                              fontFamily="monospace"
                            >
                              {pt.val.toFixed(1)}h
                            </text>
                          </g>

                          {/* Chart Labels under coordinates */}
                          <text 
                            x={pt.x} 
                            y="114" 
                            textAnchor="middle" 
                            fill="#cfc4c5" 
                            opacity="0.3" 
                            fontSize="9"
                            fontWeight="medium"
                          >
                            {pt.label}
                          </text>
                        </g>
                      ))}
                    </svg>
                  )}
                </div>
              </div>

              {/* Focus Heatmap Component (GitHub-style Calendar Year Grid) */}
              <div className="space-y-3 p-4 rounded-xl border border-[#222424] bg-black/20">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-semibold tracking-[0.2em] text-[#cfc4c5]/40 uppercase">Focus Heatmap</h3>
                  
                  {/* Dynamic Hover Detail Display */}
                  <div className="text-right text-[10px] text-[#00e38b] font-medium tracking-wide">
                    {hoveredDay ? (
                      <span>{hoveredDay.dateStr} • {hoveredDay.hrsStr}</span>
                    ) : (
                      <span className="text-[#cfc4c5]/20">Hover on a square for details</span>
                    )}
                  </div>
                </div>

                <div className="pt-1 min-h-[110px] flex flex-col justify-center">
                  {focusSessions.length === 0 ? (
                    <div className="text-center text-xs text-[#cfc4c5]/30">No session metrics available</div>
                  ) : (
                    // --- GitHub-style calendar timeline ---
                    <div className="space-y-3">
                      <p className="text-[11px] text-[#cfc4c5]/40 text-center font-medium">Calendar Contribution Board ({new Date().getFullYear()})</p>
                      
                      {/* Grid with left-aligned Mon-Sun labels column */}
                      <div className="border border-[#222424] rounded-lg p-3 bg-black/40">
                        <div className="flex select-none items-center justify-center">
                          
                          {/* Left Weekday Labels Column */}
                          <div className="flex flex-col justify-between pr-2.5 text-[9px] font-medium text-[#cfc4c5]/40 w-8 h-[67px] select-none pt-[1px] shrink-0">
                            {weekdays.map((label, idx) => (
                              <span key={idx} className="h-[7px] leading-[7px]">{label}</span>
                            ))}
                          </div>

                          {/* Week Columns Grid - 53 columns perfectly filling the expanded container without horizontal scrolling */}
                          <div className="flex gap-[3px] shrink-0">
                            {yearlyHeatmapData.map((week, weekIdx) => (
                              <div key={`wk-${weekIdx}`} className="flex flex-col gap-[3px] shrink-0">
                                {week.map((day, dayIdx) => {
                                  if (day.isOutOfYear) {
                                    return (
                                      <div
                                        key={`day-${weekIdx}-${dayIdx}`}
                                        className="w-[7px] h-[7px] bg-transparent opacity-0 pointer-events-none shrink-0"
                                      />
                                    );
                                  }

                                  const hrsStr = `${day.val.toFixed(2)} hrs`;
                                  const dateStr = day.date.toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric", year: "numeric" });
                                  return (
                                    <div
                                      key={`day-${weekIdx}-${dayIdx}`}
                                      title={`${dateStr}: ${hrsStr}`}
                                      onMouseEnter={() => setHoveredDay({ dateStr, hrsStr })}
                                      onMouseLeave={() => setHoveredDay(null)}
                                      className={`w-[7px] h-[7px] rounded-[1px] transition-all hover:scale-125 cursor-pointer shrink-0 ${
                                        day.val === 0 
                                          ? "bg-[#181a1a]" 
                                          : day.val < 0.5 
                                            ? "bg-[#00391f]" 
                                            : day.val < 1.5 
                                              ? "bg-[#005a32]" 
                                              : day.val < 3 
                                                ? "bg-[#009e4f]" 
                                                : "bg-[#00e38b]"
                                      }`}
                                    />
                                  );
                                })}
                              </div>
                            ))}
                          </div>

                        </div>
                      </div>

                      {/* Map Key Indicators */}
                      <div className="flex items-center justify-end gap-1.5 text-[9px] text-[#cfc4c5]/30 pr-1">
                        <span>Less</span>
                        <div className="w-2 h-2 rounded-[1px] bg-[#181a1a]" />
                        <div className="w-2 h-2 rounded-[1px] bg-[#00391f]" />
                        <div className="w-2 h-2 rounded-[1px] bg-[#005a32]" />
                        <div className="w-2 h-2 rounded-[1px] bg-[#009e4f]" />
                        <div className="w-2 h-2 rounded-[1px] bg-[#00e38b]" />
                        <span>More</span>
                      </div>
                    </div>
                  )}
                </div>
              </div>

            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
