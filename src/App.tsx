import { useState, useEffect } from "react";
import { useTimer } from "./hooks/useTimer";
import { Timer } from "./components/Timer";
import { TaskInput } from "./components/TaskInput";
import { Controls } from "./components/Controls";
import { HistoryPanel } from "./components/HistoryPanel";
import { SettingsPanel } from "./components/SettingsPanel";
import { ThreeModelViewer } from "./components/ThreeModelViewer";
import { StatsPanel } from "./components/StatsPanel";

export default function App() {
  const {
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
  } = useTimer();

  const [showHistory, setShowHistory] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showStats, setShowStats] = useState(false);

  // Global Keyboard Shortcut: Space to Toggle Timer (Play/Pause)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === "Space") {
        // Prevent trigger if the user is currently focused on an input element
        const active = document.activeElement;
        if (
          active &&
          (active.tagName === "INPUT" ||
            active.tagName === "TEXTAREA" ||
            active.getAttribute("contenteditable") === "true")
        ) {
          return;
        }

        // Prevent browser spacebar scroll behavior
        e.preventDefault();
        toggleTimer();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [toggleTimer]);

  const [isWindowVisible, setIsWindowVisible] = useState(true);

  // Global IPC listener to auto-start next Focus session when the break completion notification is clicked
  useEffect(() => {
    if (window.electronAPI && window.electronAPI.onAutoStartFocus) {
      const unsubscribe = window.electronAPI.onAutoStartFocus(() => {
        if (!isActive) {
          toggleTimer();
        }
      });
      return () => {
        unsubscribe();
      };
    }
  }, [isActive, toggleTimer]);

  // IPC listener for Electron window visibility changes (Unmounts 3D when minimized/hidden in tray to free 100% WebGL VRAM!)
  useEffect(() => {
    if (window.electronAPI && window.electronAPI.onWindowVisibilityChange) {
      const unsubscribe = window.electronAPI.onWindowVisibilityChange((status: 'visible' | 'hidden') => {
        setIsWindowVisible(status === 'visible');
      });
      return () => {
        unsubscribe();
      };
    }
  }, []);

  return (
    <div className="flex flex-col lg:flex-row h-screen w-full bg-surface text-[#e2e2e2] overflow-hidden selection:bg-[#00e38b]/30">
      {/* Main Content Area */}
      <main className="relative flex flex-1 flex-col items-center justify-center h-screen overflow-hidden">
        {settings.timerTopRight && isWindowVisible && (
          <ThreeModelViewer modelId={settings.selectedModelId} mode={mode} />
        )}

        <Timer 
          timeLeft={timeLeft}
          mode={mode}
          isActive={isActive}
          sessionsCompleted={sessionsCompleted}
          formatTime={formatTime}
          timerTopRight={settings.timerTopRight}
        />

        <TaskInput 
          task={task}
          setTask={setTask}
        />
      </main>

      {/* Control Sidebar */}
      <Controls 
        isActive={isActive}
        toggleTimer={toggleTimer}
        skipTimer={skipTimer}
        resetTimer={resetTimer}
        setShowHistory={setShowHistory}
        setShowSettings={setShowSettings}
      />

      {/* History panel */}
      <HistoryPanel 
        showHistory={showHistory}
        setShowHistory={setShowHistory}
        setShowStats={setShowStats}
        history={history}
      />

      {/* Settings panel */}
      <SettingsPanel 
        showSettings={showSettings}
        setShowSettings={setShowSettings}
        settings={settings}
        updateSettings={updateSettings}
        resetAll={resetAll}
      />

      {/* Statistics panel */}
      <StatsPanel 
        showStats={showStats}
        setShowStats={setShowStats}
        setShowHistory={setShowHistory}
        history={history}
      />
    </div>
  );
}
