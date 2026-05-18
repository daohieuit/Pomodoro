export interface Session {
  id: number;
  task: string;
  duration: number;
  mode: string;
  completed_at: string;
}

export type Mode = "focus" | "short_break" | "long_break";

export interface AppSettings {
  focusDuration: number;
  shortBreakDuration: number;
  longBreakDuration: number;
  enableSound: boolean;
  autoStartBreak: boolean;
  autoStartFocus: boolean;
  timerTopRight: boolean;
  selectedModelId: string;
}

declare global {
  interface Window {
    electronAPI?: {
      getSessions: () => Promise<Session[]>;
      saveSession: (session: { task: string; duration: number; mode: string }) => Promise<{ id: number }>;
      clearSessions: () => Promise<{ success: boolean }>;
      showNotification: (options: { title: string; body: string; triggerPlay?: boolean }) => void;
      onAutoStartFocus: (callback: () => void) => () => void;
      onWindowVisibilityChange: (callback: (status: 'visible' | 'hidden') => void) => () => void;
    };
  }
}
