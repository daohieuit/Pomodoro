import { useState, useEffect, useRef, useCallback } from "react";
import { Mode, Session, AppSettings } from "../types";

const DEFAULT_SETTINGS: AppSettings = {
  focusDuration: 25,
  shortBreakDuration: 5,
  longBreakDuration: 15,
  enableSound: true,
  autoStartBreak: false,
  autoStartFocus: false,
  timerTopRight: false,
  selectedModelId: "nissan_aimgain_gt_r35_type2"
};

export function useTimer() {
  const [settings, setSettings] = useState<AppSettings>(() => {
    try {
      const cached = localStorage.getItem("pomodoro_settings");
      if (cached) {
        return { ...DEFAULT_SETTINGS, ...JSON.parse(cached) };
      }
    } catch (e) {
      console.error("Failed to load settings from cache", e);
    }
    return DEFAULT_SETTINGS;
  });

  const getTimerDuration = useCallback((m: Mode) => {
    switch (m) {
      case "focus": return settings.focusDuration * 60;
      case "short_break": return settings.shortBreakDuration * 60;
      case "long_break": return settings.longBreakDuration * 60;
    }
  }, [settings]);

  const [timeLeft, setTimeLeft] = useState(() => getTimerDuration("focus"));
  const [isActive, setIsActive] = useState(false);
  const [mode, setMode] = useState<Mode>("focus");
  const [task, setTask] = useState("");
  const [history, setHistory] = useState<Session[]>([]);
  const [sessionsCompleted, setSessionsCompleted] = useState(0);

  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const prevDurationRef = useRef(getTimerDuration(mode));

  // Sync timeLeft when durations change in settings, but ONLY if the timer is NOT running
  const currentDuration = getTimerDuration(mode);
  useEffect(() => {
    if (!isActive && prevDurationRef.current !== currentDuration) {
      setTimeLeft(currentDuration);
    }
    prevDurationRef.current = currentDuration;
  }, [currentDuration, isActive]);

  const updateSettings = (newSettings: Partial<AppSettings>) => {
    setSettings((prev) => {
      const updated = { ...prev, ...newSettings };
      localStorage.setItem("pomodoro_settings", JSON.stringify(updated));
      return updated;
    });
  };

  const fetchHistory = async () => {
    try {
      if (window.electronAPI) {
        const data = await window.electronAPI.getSessions();
        setHistory(data);
      } else {
        const res = await fetch("/api/sessions");
        const data = await res.json();
        setHistory(data);
      }
    } catch (err) {
      console.error("Failed to fetch history", err);
    }
  };

  const saveSession = async (completedTask: string, duration: number, sessionMode: string) => {
    try {
      if (window.electronAPI) {
        await window.electronAPI.saveSession({ task: completedTask, duration, mode: sessionMode });
      } else {
        await fetch("/api/sessions", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ task: completedTask, duration, mode: sessionMode }),
        });
      }
      fetchHistory();
    } catch (err) {
      console.error("Failed to save session", err);
    }
  };

  const clearHistory = async () => {
    try {
      if (window.electronAPI) {
        await window.electronAPI.clearSessions();
      } else {
        await fetch("/api/sessions", {
          method: "DELETE",
        });
      }
      setHistory([]);
      setSessionsCompleted(0);
    } catch (err) {
      console.error("Failed to clear history", err);
    }
  };

  const playChime = () => {
    try {
      const audio = new Audio("noti.mp3");
      audio.volume = 0.5;
      audio.play();
    } catch (e) {
      console.error("Failed to play noti.mp3 chime", e);
    }
  };

  const handleTimerComplete = useCallback(() => {
    setIsActive(false);
    if (timerRef.current) clearInterval(timerRef.current);
    
    // Always play completion chime noti.mp3
    playChime();
    
    saveSession(task || "Untitled Session", getTimerDuration(mode), mode);
    
    if (window.electronAPI && window.electronAPI.showNotification) {
      if (mode === "focus") {
        const nextMode = (sessionsCompleted + 1) % 4 === 0 ? "long_break" : "short_break";
        if (nextMode === "short_break") {
          window.electronAPI.showNotification({
            title: "Focus Session Completed! 🏁",
            body: "Great job! Time for a short break (5 mins). Take a sip of water, stretch your legs, or rest your eyes! 🥤"
          });
        } else {
          window.electronAPI.showNotification({
            title: "Focus Marathon Finished! 🎉",
            body: "Spectacular! You have completed 4 focus sessions. Time for a well-deserved long break (15 mins). Step away from the screen! 🌳"
          });
        }
      } else {
        window.electronAPI.showNotification({
          title: "Break Completed! ⚡",
          body: "Break is over. Let's get back into the flow! Click this notification to start your next Focus Session now! 🏎️",
          triggerPlay: true
        });
      }
    }

    if (mode === "focus") {
      setSessionsCompleted((prev) => prev + 1);
      const nextMode = (sessionsCompleted + 1) % 4 === 0 ? "long_break" : "short_break";
      setMode(nextMode);
      setTimeLeft(getTimerDuration(nextMode));
      setIsActive(true); // Always auto-start break
    } else {
      setMode("focus");
      setTimeLeft(getTimerDuration("focus"));
      setIsActive(false); // Wait for user confirmation (manual play press) to start focus
    }
  }, [mode, task, sessionsCompleted, settings, getTimerDuration]);

  useEffect(() => {
    fetchHistory();
  }, []);

  useEffect(() => {
    if (isActive && timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      handleTimerComplete();
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isActive, timeLeft, handleTimerComplete]);

  const toggleTimer = () => setIsActive(!isActive);

  const resetTimer = () => {
    setIsActive(false);
    setTimeLeft(getTimerDuration(mode));
  };

  const skipTimer = () => {
    setIsActive(false);
    if (timerRef.current) clearInterval(timerRef.current);

    // Save the skipped session as completed and persist to history & database
    saveSession(task || (mode === "focus" ? "Focus Session" : "Break Session"), getTimerDuration(mode), mode);

    if (mode === "focus") {
      setSessionsCompleted((prev) => prev + 1);
      const nextMode = (sessionsCompleted + 1) % 4 === 0 ? "long_break" : "short_break";
      setMode(nextMode);
      setTimeLeft(getTimerDuration(nextMode));
      setIsActive(true); // Always auto-start break
    } else {
      setMode("focus");
      setTimeLeft(getTimerDuration("focus"));
      setIsActive(false); // Wait for user confirmation to start focus
    }
  };

  const resetAll = async () => {
    try {
      // 1. Clear database sessions
      if (window.electronAPI) {
        await window.electronAPI.clearSessions();
      } else {
        await fetch("/api/sessions", {
          method: "DELETE",
        });
      }
      setHistory([]);
      
      // 2. Reset timer and count states
      setIsActive(false);
      setSessionsCompleted(0);
      setMode("focus");
      setTask("");
      
      // 3. Clear localStorage settings cache
      localStorage.removeItem("pomodoro_settings");
      
      // 4. Reset settings state and default time left
      setSettings(DEFAULT_SETTINGS);
      setTimeLeft(DEFAULT_SETTINGS.focusDuration * 60);
    } catch (err) {
      console.error("Failed to perform complete system reset", err);
    }
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  return {
    timeLeft,
    isActive,
    mode,
    task,
    history,
    sessionsCompleted,
    settings,
    setTask,
    toggleTimer,
    resetTimer,
    skipTimer,
    formatTime,
    updateSettings,
    clearHistory,
    resetAll,
  };
}
