# 🎯 Pomodoro 3D - Product Overview

Welcome to the **Pomodoro 3D** documentation. This document provides a high-level overview of the product vision, design philosophy, key features, and user experience workflows.

---

## 💡 Product Vision & Philosophy

**Pomodoro 3D** is not just another utility timer; it is a premium desktop companion designed to blend high-performance focus mechanics with luxurious desktop aesthetics. 

Modern workspaces can be stressful and chaotic. Pomodoro 3D counters this by transforming focus intervals into an engaging experience. Inspired by premium desktop collectible showcases, the application places gorgeous 3D hypercars inside a serene, dark-themed neon garage right on your desktop, helping you find your "flow state" in style.

---

## 🎨 Design System & Aesthetics

The application utilizes a custom **Dark Glassmorphic** theme developed specifically for maximum visual luxury and eye comfort during long working sessions:

* **🌌 Serene Dark Palette:** Deep obsidian blacks and carbon grays (`#0a0a0a`, `#121212`) form the background to reduce screen glare and eye strain.
* **✨ Holographic Neon Accents:** Vibrant, organic neon hues highlight key states:
  * **💚 Focus Mode:** Cyberpunk Neon Green (`#00e38b`) represents focus, energy, and progress.
  * **🍅 Break Mode:** Tomato Red (`#ff6347`) indicates rest, cooling down, and relaxation.
* **🎭 Dynamic 3D Environments:** The active 3D model sits on double concentric holographic floor rings that breathe with organic, S-curved breathing waves to pace your breathing and induce calm.
* **📱 Clean Glassmorphic Overlays:** Settings drawers, session statistics, and task lists use a semi-transparent, highly blurred backdrop (`backdrop-blur-md bg-black/40`) styled with hairline emerald borders.

---

## 🚀 Key User Workflows

### 1. The Focus Loop (Concentric Flow)
1. **Model Selection:** Open **Settings** to choose your collectible hypercar (Aston Martin Valour, Ferrari F40, BMW M4 Widebody, or Nissan GT-R).
2. **Start Focusing:** Enter your task name in the top pill and hit **Start**. The 3D garage starts rotating slowly.
3. **Breathing Guidance:** The floor rings gently glow and breathe, helping you synchronize your breathing.
4. **Completion:** Upon reaching 00:00, a pleasant chime plays, and your focus session is automatically saved to the offline database.

### 2. The Rest Phase (Recharge Loop)
1. **Transition:** The timer automatically enters **Break Mode**.
2. **Visual Shift:** The entire neon environment, floor rings, and under-car lighting dynamically transition (lerp) from **Neon Green** to **Tomato Red**.
3. **Constant Counter:** The completed session counter (e.g., `#1`) remains visible to celebrate your accomplishment, only incrementing when a new focus session begins.

---

## 📊 Analytics & Collection History

* **📅 Strict Gregorian Heatmap:** The statistics panel renders a perfect, scroll-free Gregorian calendar year grid mapping focused hours to days of the year (Jan 1 to Dec 31). Hovering over any day reveals a premium interactive tooltip showing detailed focused hours.
* **📝 History Journal:** The history panel provides a retro monospace audit log of completed tasks, detailing the session name, completion time, and completed session duration rounded to minutes (e.g. `25m`).

---

<div align="center">
  Crafted with passion by <b>daohieuit</b>. 🏁
  <br />
  <sub>Dự án được tạo bởi daohieuit</sub>
</div>
