# 🎨 Three.js 3D Engine Integration Guide

This guide details the **Three.js WebGL 3D engine** setup, scene graphics, lighting coordinates, concentric neon floor rings, and model configuration matrices utilized inside **Pomodoro 3D**.

---

## 🎥 Camera, Scene & Renderer Core Setup

The 3D environment is initialized inside [src/components/ThreeModelViewer.tsx](file:///d:/Workspace/Pomodoro/src/components/ThreeModelViewer.tsx):

* **Scene:** Initialized with a transparent background (`scene.background = null`) to allow clean integration with the application's glassmorphic background layer.
* **Camera Perspective:** Utilizes a narrow-field cinematic focal length of `40` placed at:
  ```typescript
  camera.position.set(0, 0.75, 2.9);
  ```
  This creates an ultra-close, premium collectible presence that displays hypercars with a high-fidelity visual signature.
* **Optimized WebGL Renderer:**
  ```typescript
  const renderer = new THREE.WebGLRenderer({ 
    antialias: true, 
    alpha: true,
    powerPreference: "low-power", 
    precision: "mediump"
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  ```

---

## 💡 Lighting Configuration & Space Coordinates

The garage lighting is structured to create maximum depth, dramatic highlights, and soft shadowing:

```
                  [DirectionalLight (Sunlight)]
                         (3, 6, 3)
                            |
                            v
   [PointLight Green] -->  [🏎️ Car Model]  <-- [PointLight Tomato]
      (-4, 2, 4)           (0, offsetY, 0)          (4, 2, 4)
                            ^
                            |
                      [UnderLight]
                        (0, -0.4, 0)
```

1. **DirectionalLight (Sunlight highlight):**
   * Position: `(3, 6, 3)` with intensity `2.2`.
   * Casts soft shadows on the model and neon floor rings.
   * Shadow maps are optimized at `512x512` to prevent memory leaks and massive CPU/GPU strain.
2. **PointLight Green (Focus accent):**
   * Position: `(-4, 2, 4)` with intensity `1.2`.
   * Renders cold metallic green highlights on the left side of the hypercars.
3. **PointLight Tomato (Break accent):**
   * Position: `(4, 2, 4)` with intensity `1.2`.
   * Renders warm metallic red highlights on the right side of the hypercars.
4. **UnderLight (Neon glow base):**
   * Position: `(0, -0.4, 0)` with intensity `3.5` and distance `3.0`.
   * Provides the brilliant neon glow reflecting directly underneath the collectible cars.

---

## 🌀 Concentric Neon Floor Rings (Breathing Environment)

The floor layout is comprised of two concentric ring geometries created using `THREE.RingGeometry`:

* **Inner Floor Ring:** Radius `0.85` to `0.87`, starting opacity `0.12` to `0.40`.
* **Outer Floor Ring:** Radius `1.15` to `1.16`, starting opacity `0.05` to `0.18`.
* **Breathing Formula:**
  ```typescript
  const breathingWave = Math.pow((Math.sin(elapsedTime * 0.8) + 1.0) / 2.0, 1.8);
  ringMat1.opacity = 0.12 + breathingWave * 0.28;
  ringMat2.opacity = 0.05 + breathingWave * 0.13;
  ```
  Uses an exponential easing factor (`1.8` power) to create an organic, relaxed breathing rhythm (slow inhale, long hold, rapid exhale) that guides user focus and breathing.

---

## 🏎️ Model Configuration & Height Offset Matrix

GLTF models vary in geometry scaling and bottom boundaries. To prevent wheels from sinking below the neon floor rings, a strict configuration matrix is declared inside [src/config/models.ts](file:///d:/Workspace/Pomodoro/src/config/models.ts):

```typescript
export interface Model3D {
  id: string;
  name: string;
  path: string;        // Path relative to public/ folder
  thumbnail: string;   // Path relative to public/ folder
  scale: number;       // Individual gltf scale adjustment
  positionY: number;   // Center coordinate offset
  offsetY?: number;    // Wheels base vertical ring alignment offset
  rotationSpeed?: number;
}
```

Verified perfect alignment parameters for active collectibles:

| Model ID | Collectible Hypercar | Default Scale | Position Y | Ring Offset Y |
| :--- | :--- | :--- | :--- | :--- |
| **`nissan_gtr`** | Nissan Aimgain GT-R35 | `0.43` | `-0.43` | `0.30` |
| **`bmw_m4`** | BMW G82 M4 (Adro Kit) | `0.9` | `-0.4` | `0.35` |
| **`aston_martin`** | Aston Martin Valour | `0.9` | `-0.4` | `0.38` |
| **`ferrari_f40`** | Ferrari F40 | `0.9` | `-0.4` | **`0.55`** |

*Note: Ferrari F40's low-slung wedge chassis required an increased ring offset of `0.55` to sit perfectly on top of the holographic ring lights without wheel clipping.*

---

## 🧹 Complete VRAM & Texture Cleanup Routine

When switching active cars or closing the drawer, the system traverses all meshes in the scene recursively to completely destroy references and prevent memory leak traps:

```typescript
scene.traverse((object) => {
  if (!(object instanceof THREE.Mesh)) return;
  const mesh = object as THREE.Mesh;
  
  if (mesh.geometry) mesh.geometry.dispose();

  if (mesh.material) {
    const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    for (const mat of materials) {
      const standardMat = mat as any;
      // Dispose of ALL active map texture nodes
      if (standardMat.map) standardMat.map.dispose();
      if (standardMat.lightMap) standardMat.lightMap.dispose();
      if (standardMat.bumpMap) standardMat.bumpMap.dispose();
      if (standardMat.normalMap) standardMat.normalMap.dispose();
      if (standardMat.specularMap) standardMat.specularMap.dispose();
      if (standardMat.envMap) standardMat.envMap.dispose();
      if (standardMat.alphaMap) standardMat.alphaMap.dispose();
      if (standardMat.aoMap) standardMat.aoMap.dispose();
      if (standardMat.displacementMap) standardMat.displacementMap.dispose();
      if (standardMat.emissiveMap) standardMat.emissiveMap.dispose();
      if (standardMat.metalnessMap) standardMat.metalnessMap.dispose();
      if (standardMat.roughnessMap) standardMat.roughnessMap.dispose();
      
      mat.dispose();
    }
  }
});
```
This forces local browser memory and V8 runtime processes to completely purge garbage collections instantly.

---

<div align="center">
  Crafted with passion by <b>daohieuit</b>. 🏁
  <br />
  <sub>Dự án được tạo bởi daohieuit</sub>
</div>
