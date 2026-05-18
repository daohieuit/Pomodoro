const { app, BrowserWindow, ipcMain, Notification, Tray, Menu } = require('electron');
const path = require('path');
const fs = require('fs');

let tray = null;
let isQuitting = false;

// Set Application User Model ID for Windows Toast Notifications as early as possible
// MUST match package.json appId exactly ('com.daohieuit.pomodoro') for Windows action buttons to route correctly!
app.setAppUserModelId('com.daohieuit.pomodoro');

// Aggressive Electron RAM and Performance Optimizations
app.commandLine.appendSwitch('js-flags', '--max-old-space-size=128 --expose-gc'); // Limit memory to 128MB and expose GC control
app.commandLine.appendSwitch('disable-gpu-process-crash-limit');
app.commandLine.appendSwitch('disable-http-cache');                    // Disable HTTP disk caching to prevent memory caching leaks
app.commandLine.appendSwitch('disable-speech-api');                    // Disable speech recognition APIs to save RAM
app.commandLine.appendSwitch('disable-print-preview');                 // Disable print subsystems to save significant memory
app.commandLine.appendSwitch('disable-background-networking');          // Stop background network scans and pings
app.commandLine.appendSwitch('disable-breakpad');                       // Disable crash reporter subsystem to reclaim memory
app.commandLine.appendSwitch('disable-dev-shm-usage');                 // Prevent V8 from ballooning shared memory usage

// Periodic Garbage Collection every 30 seconds to aggressively reclaim unused V8 system memory
setInterval(() => {
  if (global.gc) {
    try {
      global.gc();
    } catch (e) {
      console.error('Garbage collection run failed:', e);
    }
  }
}, 30000);


let mainWindow;
let sessions = [];
let dbPath;

function initDatabase() {
  let basePath;
  if (!app.isPackaged) {
    // 1. Chế độ Dev: Lưu tại thư mục gốc dự án
    basePath = process.cwd();
  } else if (process.env.PORTABLE_EXECUTABLE_DIR) {
    // 2. Chế độ Portable: Lưu cạnh file .exe di động
    basePath = process.env.PORTABLE_EXECUTABLE_DIR;
  } else {
    // 3. Chế độ Cài đặt: Lưu ngay trong thư mục chứa file cài đặt exe được chọn
    basePath = path.dirname(process.execPath);
  }
  
  dbPath = path.join(basePath, 'sessions.json');
  console.log('Database path:', dbPath);
  
  try {
    if (fs.existsSync(dbPath)) {
      const data = fs.readFileSync(dbPath, 'utf8');
      sessions = JSON.parse(data || '[]');
    } else {
      sessions = [];
      fs.writeFileSync(dbPath, JSON.stringify(sessions, null, 2));
    }
  } catch (err) {
    console.error('Error loading sessions JSON database:', err);
    sessions = [];
  }
}

function createWindow() {
  const isDev = !app.isPackaged;

  mainWindow = new BrowserWindow({
    width: 1050,
    height: 780,
    icon: path.join(__dirname, '../public/android-chrome-512x512.png'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      backgroundThrottling: true, // Aggressively throttle CPU and RAM when window is in the background or minimized
      enableWebSQL: false,        // Disable unused local WebSQL database storage features
      spellcheck: false,          // Disable spellcheck service to reduce memory overhead and CPU usage
    },
    autoHideMenuBar: true,
  });

  if (isDev) {
    mainWindow.loadURL('http://localhost:5173');
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
    
    // Explicitly prevent opening developer tools in production standalone mode to save V8 heap RAM
    mainWindow.webContents.on('devtools-opened', () => {
      mainWindow.webContents.closeDevTools();
    });
  }

  // Intercept window close to hide it to System Tray instead of quitting (saves states, memory optimization)
  mainWindow.on('close', (event) => {
    if (!isQuitting) {
      event.preventDefault();
      mainWindow.hide();
      mainWindow.webContents.send('window-visibility-change', 'hidden');
    }
    return false;
  });

  // Track minimize and restore events to aggressively toggle 3D model unmounting
  mainWindow.on('minimize', () => {
    mainWindow.webContents.send('window-visibility-change', 'hidden');
  });

  mainWindow.on('restore', () => {
    mainWindow.webContents.send('window-visibility-change', 'visible');
  });
}

// IPC Handlers for Offline Database Operations using pure-JS JSON storage
ipcMain.handle('get-sessions', async () => {
  try {
    // Sort by completed_at desc, limit 50
    return sessions
      .slice()
      .sort((a, b) => new Date(b.completed_at) - new Date(a.completed_at))
      .slice(0, 50);
  } catch (err) {
    console.error('Error fetching sessions:', err);
    return [];
  }
});

ipcMain.handle('save-session', async (event, { task, duration, mode }) => {
  try {
    const newSession = {
      id: sessions.length + 1,
      task: task || 'Focus Session',
      duration: duration,
      mode: mode,
      completed_at: new Date().toISOString()
    };
    sessions.push(newSession);
    fs.writeFileSync(dbPath, JSON.stringify(sessions, null, 2));
    return { id: newSession.id };
  } catch (err) {
    console.error('Error saving session:', err);
    throw err;
  }
});

ipcMain.handle('clear-sessions', async () => {
  try {
    sessions = [];
    fs.writeFileSync(dbPath, JSON.stringify(sessions, null, 2));
    return { success: true };
  } catch (err) {
    console.error('Error clearing sessions:', err);
    throw err;
  }
});

ipcMain.on('show-notification', (event, { title, body, triggerPlay }) => {
  try {
    if (!Notification.isSupported()) {
      console.log('Native notifications not supported on this platform');
      return;
    }

    const notificationOptions = {
      title: title || 'Pomodoro 3D',
      body: body || '',
      silent: false
    };

    if (triggerPlay) {
      notificationOptions.actions = [
        { type: 'button', text: 'Start Focus' }
      ];
    }

    const notification = new Notification(notificationOptions);

    // Body click event (fallback and standard native activation)
    notification.on('click', () => {
      if (mainWindow) {
        if (mainWindow.isMinimized()) mainWindow.restore();
        mainWindow.show();
        mainWindow.focus();
        mainWindow.webContents.send('window-visibility-change', 'visible');

        if (triggerPlay) {
          mainWindow.webContents.send('auto-start-focus');
        }
      }
    });

    // Action button click event (Windows & macOS native buttons)
    notification.on('action', (e, index) => {
      if (index === 0 && triggerPlay) {
        if (mainWindow) {
          if (mainWindow.isMinimized()) mainWindow.restore();
          mainWindow.show();
          mainWindow.focus();
          mainWindow.webContents.send('window-visibility-change', 'visible');
          mainWindow.webContents.send('auto-start-focus');
        }
      }
    });

    notification.show();
  } catch (err) {
    console.error('Error showing notification:', err);
  }
});

function createTray() {
  const iconPath = path.join(__dirname, '../public/favicon.ico');
  tray = new Tray(iconPath);
  
  const contextMenu = Menu.buildFromTemplate([
    { 
      label: 'Mở Pomodoro 3D', 
      click: () => {
        if (mainWindow) {
          if (mainWindow.isMinimized()) mainWindow.restore();
          mainWindow.show();
          mainWindow.focus();
          mainWindow.webContents.send('window-visibility-change', 'visible');
        }
      } 
    },
    { type: 'separator' },
    { 
      label: 'Thoát hoàn toàn', 
      click: () => {
        isQuitting = true;
        app.quit();
      } 
    }
  ]);
  
  tray.setToolTip('Pomodoro 3D');
  tray.setContextMenu(contextMenu);
  
  // Single click or double click on tray icon restores the window and triggers visible event
  tray.on('double-click', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.show();
      mainWindow.focus();
      mainWindow.webContents.send('window-visibility-change', 'visible');
    }
  });
  
  tray.on('click', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.show();
      mainWindow.focus();
      mainWindow.webContents.send('window-visibility-change', 'visible');
    }
  });
}

const gotTheLock = app.requestSingleInstanceLock();

if (!gotTheLock) {
  app.quit();
} else {
  app.on('second-instance', (event, commandLine, workingDirectory) => {
    // Focus the existing main window
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.show();
      mainWindow.focus();
      mainWindow.webContents.send('window-visibility-change', 'visible');

      // Trigger automatic focus session startup when secondary instance activation occurs
      mainWindow.webContents.send('auto-start-focus');
    }
  });

  app.whenReady().then(() => {
    initDatabase();
    createWindow();
    createTray();

    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });
  });
}

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
