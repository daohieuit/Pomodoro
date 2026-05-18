<div align="center">
  <img width="1200" alt="Pomodoro 3D Banner" src="public/images/ui.png" style="border-radius: 12px; box-shadow: 0 20px 50px rgba(0,0,0,0.3);" />
</div>

<br />

# 🏎️ Pomodoro 3D - Ultimate Collectible Desktop App

A state-of-the-art, premium 3D Pomodoro application designed to elevate focus, productivity, and desktop aesthetics. Built with cutting-edge technologies, featuring high-fidelity interactive 3D hypercar collectibles, seamless offline-first databases, and aggressive RAM and CPU resource optimizations for high-performance background operation.

---

## ✨ Key Features

* **🏎️ Immersive 3D Collectible Garages:** Butter-smooth Three.js rendering of premium hypercar collectibles (Aston Martin Valour, Ferrari F40, BMW M4 Widebody, Nissan GT-R) sitting on interactive, breathing neon halo rings that dynamically shift color based on focus/break timers.
* **💎 Sleek Glassmorphic Interface:** A state-of-the-art visual experience built using **Tailwind CSS v4**'s modernized styling capabilities, vibrant color gradients, and micro-animations.
* **⌨️ Global Keyboard Shortcut:** Press `Space` in the application to toggle the play/pause state of the timer instantly, with active context checks to bypass triggering when typing inside inputs or textareas.
* **🔔 Native Windows Interactive Notifications:** Native Toast alerts that pop up when a session ends, featuring custom REST/Break encouragement texts and a native **"Start Focus"** action button. Clicking it automatically restores the window and triggers the next focus session.
* **📊 Premium Gregorian Calendar Heatmap:** Real-time completion statistics calendar rendering exact Gregorian days (Jan 1 to Dec 31) with dynamic tooltips showing session dates and focused hours.
* **💾 Hybrid Offline-First Databases:**
  * **Web Mode:** Blazing-fast local **Express.js** REST API paired with **SQLite** (`better-sqlite3`) utilizing robust `journal_mode = DELETE` to maintain zero clutter.
  * **Packaged Desktop Mode:** Single-user JSON storage automatically synchronized relative to either your portable executive folder or installation directory.
* **📦 Customizable Installation Wizard:** The `electron-builder` installer is configured with standard NSIS wizards enabling custom folder selections (`oneClick: false`).

---

## ⚡ Aggressive Performance & RAM Optimizations

Engineered to operate continuously as a background companion application with a near-zero resource footprint:

* **❄️ Native Chromium Render Freeze:** Leverages native WebGL rendering suspension and Chromium window visibility throttling. When the app is minimized, covered, or hidden from sight, the Three.js 3D Render Loop is throttled down to **0% GPU/CPU overhead**, saving energy while keeping the scene 100% responsive and visible when open in standard desktop operations.
* **🔒 Single Instance Lock:** Employs a robust `requestSingleInstanceLock` in the main process to ensure only one instance of the app runs at a time. Secondary activations (such as clicking native notification action buttons) are seamlessly routed to focus the existing instance and start the next session immediately.
* **🧹 Active V8 Garbage Collection:** Configured with Chromium `--expose-gc` switches and automated 30-second sweeps to actively reclaim unused system memory, capping V8 heap allocation at a tight `128MB`.
* **🔋 Low-Power Profiles:** Restricts WebGL to low-power integrated graphics profiles, caps high-DPI scaling pixel ratios to `1.5`, and uses `mediump` shader precision to save 40% fill rate and memory allocation.
* **🧹 Automated Artifact Cleaning:** Pre-build pipelines automatically clear obsolete builds, preventing stale 3D asset leaks into the packaged standalone installer.

---

## 📁 Project Structure

```
├── .agent/               # Agentic AI automation workflows and memory
├── electron/             # Electron desktop shell main process and preloaders
├── public/               # Public assets and active 3D gltf models
│   └── models/           # Active 3D Hypercar models (Aston Martin, Ferrari, BMW, Nissan)
├── src/                  # React Front-end application source
│   ├── components/       # Premium UI components (Timer, Stats, History, ThreeModelViewer)
│   ├── config/           # Models configuration & height offset matrices
│   └── index.css         # Isolated Tailwind CSS v4 design token imports
├── package.json          # Dependency matrices and cross-platform build scripts
├── server.ts             # Express & SQLite development/web API server
└── tsconfig.json         # Strict TypeScript compiler options
```

---

## 🛠️ Development & Production Commands

### Prerequisites
* **Node.js** (v18 or higher recommended)
* **npm** or equivalent package manager

### 1. Installation
Install strict dependencies:
```bash
npm install
```

### 2. Running Local Development
Run the React Vite server combined with Electron live-reloading:
```bash
npm run dev:electron
```
*To run in web-only mode:*
```bash
npm run dev
```

### 3. Verification & Code Auditing
Run the strict TypeScript typechecking suite:
```bash
npm run lint
```

### 4. Compiling the Web App
Build and bundle the production assets into `dist/` (runs cross-platform pre-build cleaning automatically):
```bash
npm run build
```

### 5. Packaging the Standalone Installer
Generate the standalone step-by-step Windows executable installer (`.exe`):
```bash
npm run build:electron
```
The output wizard setup will be exported directly into `dist-desktop/`.

---

<div align="center">
  Crafted with passion for elite performance and beautiful productivity by <b>daohieuit</b>. 🏁
</div>
