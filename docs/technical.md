# 💻 Pomodoro 3D - Technical Specifications

This document outlines the technical architecture, data flow, hybrid database system, and advanced memory/CPU optimization strategies implemented in **Pomodoro 3D**.

---

## 🏗️ Technical Architecture Overview

Pomodoro 3D is a hybrid desktop application designed to run seamlessly across local development, web browser environments, and packaged offline desktop executables.

```mermaid
graph TD
    A[Vite + React Renderer Process] <-->|IPC Channels| B[Electron Shell Process]
    A <-->|HTTP REST API| C[Express.js Dev Server]
    C <-->|better-sqlite3| D[(timer.db)]
    B <-->|Node fs| E[(sessions.json Database)]
```

### 1. The React Renderer Process (`src/`)
* **Framework:** React 19 + TypeScript.
* **Styling:** **Tailwind CSS v4** featuring CSS-first design tokens and absolute isolated source scanning (`source(none)`) to eliminate bundle bloat.
* **3D Engine:** Three.js (via custom WebGL rendering wrapper).
* **IPC Preload (`electron/preload.cjs`):** Exposes safe, context-isolated Electron API bindings to the window context, ensuring zero exposure of raw Node.js API to the renderer.

### 2. The Local Express & SQLite Server (`server.ts`)
* **Role:** Serves as the developer backend and handles standard HTTP/REST endpoints for sessions management in web browser mode.
* **Database:** **SQLite (`better-sqlite3`)** configured in standard, robust **`DELETE` journal mode** to prevent messy `.db-wal` and `.db-shm` temporary files.

### 3. The Electron Main Process (`electron/main.cjs`)
* **Role:** Manages system windows, handles window creation, intercepts system hooks, and manages local offline file database operations for standalone packaged modes.

---

## 💾 Hybrid Database System & Offline Synchronization

To support frictionless deployment, the app dynamically routes database storage based on runtime environments:

| Mode | Environment | Technology | File Location | Sync Strategy |
| :--- | :--- | :--- | :--- | :--- |
| **Development Web** | Web Browser (`http://localhost:3000`) | Express + `better-sqlite3` | Root folder `/timer.db` | Saved instantly via HTTP POST endpoints |
| **Development Desktop** | packaged Electron Dev mode | Electron Main Process JSON | Root folder `/sessions.json` | Safely written in standard JSON arrays |
| **Packaged Portable** | Portable `.exe` Executable | Electron Main Process JSON | Adjacent to executable folder | Saved relative to `process.env.PORTABLE_EXECUTABLE_DIR` |
| **Installed Standalone**| Installed Windows system | Electron Main Process JSON | Adjacent to executable folder | Saved in executable path directory |

---

## ⚡ Aggressive CPU, GPU & RAM Optimization Architecture

To ensure the application operates as an lightweight desktop companion without interfering with high-resource activities like compilation or gaming, the system employs aggressive hardware-level resource management:

### 1. Native Chromium Render Throttling
* **Goal:** Reduce active GPU/CPU load to **exactly 0%** when the application is minimized, hidden, or operating in another workspace.
* **Mechanism:** 
  * The rendering engine utilizes Chromium's native window visibility API. When the application window is minimized, hidden, or covered, the browser naturally suspends the `requestAnimationFrame` render loop and halts clock calculations.
  * This native approach is 100% stable, ensuring that the 3D scene remains fully active and fluid when the user opens internal dropdown menus or interacts with inputs (avoiding manual window blur freezes which were prone to getting stuck in settings menus).

### 2. Active V8 Garbage Collection Sweeps
* **Goal:** Keep the Electron process RAM footprint stable and flat over long execution periods.
* **Mechanism:**
  * Configured via runtime V8 switches: `--max-old-space-size=128 --expose-gc`.
  * Installs a background cron schedule in the Electron main process that triggers **an explicit system garbage collection sweep (`global.gc()`) every 30 seconds**.
  * This aggressively flushes Chromium's internal layout caches and JavaScript heap allocations, keeping system RAM stable and flat.

### 3. Strict VRAM & GPU Allocation Limits
* **Renderer Precision:** WebGL Renderer initialized with `precision: "mediump"` to reduce floating-point arithmetic overhead in standard shaders.
* **Low-Power Profile:** Enabled `powerPreference: "low-power"` to strictly route rendering to energy-efficient integrated GPUs instead of demanding dedicated GPUs.
* **Pixel Ratio Capping:** Pixel ratios strictly capped at `1.5` instead of default `2.0` (saving 40% fill rate calculations and frame-buffer allocations).
* **Concentric Recursive Cleanup:** On model swapping, a strict recursive traversing sweeps every mesh to explicitly invoke `.dispose()` on all geometries and every texture map (`map`, `normalMap`, `roughnessMap`, `metalnessMap`, etc.), ensuring absolute garbage collection.

### 4. Single Instance Lock & Packaged Notification Routing
* **Goal:** Guarantee reliable native Windows Toast action button click events in production.
* **Mechanism:**
  * **AppUserModelID Matching:** The Electron process calls `app.setAppUserModelId('com.daohieuit.pomodoro')` at startup, matching the `appId` in `package.json` exactly. This enables Windows to route Toast action clicks directly to the application.
  * **Single Instance Lock:** Configured with `app.requestSingleInstanceLock()`. If the user clicks the native "Start Focus" notification button, Windows initiates the executable. The Single Instance hook intercepts this second launch, brings the running app window to the front, restores it if minimized, and immediately triggers the `auto-start-focus` IPC handler to begin the next focus session.

---

<div align="center">
  Crafted with passion by <b>daohieuit</b>. 🏁
  <br />
  <sub>Dự án được tạo bởi daohieuit</sub>
</div>
