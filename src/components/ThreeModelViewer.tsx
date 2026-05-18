import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { AVAILABLE_MODELS } from "../config/models";
import { Mode } from "../types";

interface ThreeModelViewerProps {
  modelId: string;
  mode: Mode;
}

export function ThreeModelViewer({ modelId, mode }: ThreeModelViewerProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [loading, setLoading] = useState(true);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const activeModel = AVAILABLE_MODELS.find((m) => m.id === modelId) || AVAILABLE_MODELS[0];

  // Track active mode in a ref to allow dynamic animated color transitions without re-mounting the scene
  const modeRef = useRef(mode);
  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    if (!mountRef.current) return;

    // Reset states
    setLoading(true);
    setProgress(0);
    setError(null);

    const container = mountRef.current;
    const width = container.clientWidth;
    const height = container.clientHeight;

    // 1. Scene Setup
    const scene = new THREE.Scene();
    scene.background = null;

    // 2. Camera Setup
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(0, 0.75, 2.9); // Cinematic ultra-close perspective for maximum colossal presence

    // 3. Renderer Setup (highly optimized for low memory footprint and high battery efficiency)
    const renderer = new THREE.WebGLRenderer({ 
      antialias: true, 
      alpha: true,
      powerPreference: "low-power", // Aggressively use integrated graphics to save VRAM and power
      precision: "mediump"          // Use medium precision shaders to reduce GPU arithmetic/RAM load
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5)); // Capped at 1.5 instead of 2.0 to save 40% fill rate and memory allocation
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;

    // Apply absolute full-bleed styling directly to the canvas element to prevent vertical shifts or clipping
    renderer.domElement.style.position = "absolute";
    renderer.domElement.style.top = "0";
    renderer.domElement.style.left = "0";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";
    container.appendChild(renderer.domElement);

    // 4. Controls Setup
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.maxPolarAngle = Math.PI / 2 - 0.05; // Don't let user look underneath the floor
    controls.minDistance = 1.0; // Enable extreme zoom close-up
    controls.maxDistance = 10;
    controls.enablePan = false;

    let isInteracting = false;
    controls.addEventListener("start", () => { isInteracting = true; });
    controls.addEventListener("end", () => { isInteracting = false; });

    // Raycaster for selective model-only drag rotation
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

    const handlePointerDown = (event: PointerEvent) => {
      if (!loadedModel) return;

      const rect = renderer.domElement.getBoundingClientRect();
      mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(mouse, camera);
      const intersects = raycaster.intersectObject(loadedModel, true);

      if (intersects.length > 0) {
        controls.enabled = true;
      } else {
        controls.enabled = false;
      }
    };

    renderer.domElement.addEventListener("pointerdown", handlePointerDown);

    // 5. Lighting Setup
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.2);
    scene.add(ambientLight);

    // Studio soft key lights
    const dirLight1 = new THREE.DirectionalLight(0xffffff, 2.2);
    dirLight1.position.set(3, 6, 3);
    dirLight1.castShadow = true;
    scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(0xffffff, 1.0);
    dirLight2.position.set(-3, 4, -3);
    scene.add(dirLight2);

    // Cyberpunk themed accent spotlights (smoothly animated based on active mode - Focus is Neon Green, Break is Tomato Red)
    const activeColorHex = modeRef.current === "focus" ? 0x00e38b : 0xff6347;
    const pointLightGreen = new THREE.PointLight(activeColorHex, 3.5, 12);
    pointLightGreen.position.set(-4, 1.5, -1);
    scene.add(pointLightGreen);

    const pointLightTomato = new THREE.PointLight(activeColorHex, 3.0, 12);
    pointLightTomato.position.set(4, 1.5, 1);
    scene.add(pointLightTomato);

    // Dynamic Under-Glow Neon pool of light reflecting off the chassis onto the floor (remains static and stable)
    const underLight = new THREE.PointLight(activeColorHex, 6.0, 6);
    underLight.position.set(0, activeModel.positionY + 0.15, 0);
    scene.add(underLight);

    // Subtle ambient floor bounce light
    const hemiLight = new THREE.HemisphereLight(0xffffff, 0x111111, 0.8);
    scene.add(hemiLight);

    // 5b. Pulsing Ground Ring Halo Aura Setup
    const ringGeo1 = new THREE.RingGeometry(1.3, 1.45, 64);
    const ringMat1 = new THREE.MeshBasicMaterial({
      color: activeColorHex,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.35,
      blending: THREE.AdditiveBlending
    });
    const groundRing = new THREE.Mesh(ringGeo1, ringMat1);
    groundRing.rotation.x = Math.PI / 2;
    groundRing.position.set(0, activeModel.positionY + 0.02, 0);
    scene.add(groundRing);

    const ringGeo2 = new THREE.RingGeometry(1.6, 1.65, 64);
    const ringMat2 = new THREE.MeshBasicMaterial({
      color: activeColorHex,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.15,
      blending: THREE.AdditiveBlending
    });
    const outerRing = new THREE.Mesh(ringGeo2, ringMat2);
    outerRing.rotation.x = Math.PI / 2;
    outerRing.position.set(0, activeModel.positionY + 0.02, 0);
    scene.add(outerRing);

    // 6. Loader Setup
    const loader = new GLTFLoader();
    let loadedModel: THREE.Group | null = null;
    let baseY = 0;
    let animationFrameId: number;
    let isDisposed = false;

    loader.load(
      activeModel.path,
      (gltf) => {
        if (isDisposed) return;
        loadedModel = gltf.scene;
        
        // Compute precise bounding box of actual vehicle meshes, ignoring massive helpers, skyboxes, or environment grounds
        const box = new THREE.Box3();
        let hasValidMesh = false;

        loadedModel.traverse((child) => {
          if ((child as THREE.Mesh).isMesh) {
            const mesh = child as THREE.Mesh;
            const meshName = (mesh.name || "").toLowerCase();

            // Skip typical environment meshes that artificially inflate the model bounds
            if (
              meshName.includes("floor") ||
              meshName.includes("ground") ||
              meshName.includes("plane") ||
              meshName.includes("grid") ||
              meshName.includes("env") ||
              meshName.includes("sky") ||
              meshName.includes("helper") ||
              meshName.includes("light") ||
              meshName.includes("camera")
            ) {
              return;
            }

            // Exclude extremely huge meshes like sky domes or outer box environments
            if (mesh.geometry) {
              mesh.geometry.computeBoundingSphere();
              const sphere = mesh.geometry.boundingSphere;
              if (sphere && sphere.radius > 30) {
                return;
              }
            }

            box.expandByObject(mesh);
            hasValidMesh = true;
          }
        });

        // Fallback to standard object bounds if no specific meshes were identified
        if (!hasValidMesh) {
          box.setFromObject(loadedModel);
        }

        const center = box.getCenter(new THREE.Vector3());
        const size = box.getSize(new THREE.Vector3());

        // Centering and leveling the model group precisely at the origin
        loadedModel.position.x = -center.x;
        baseY = -center.y + activeModel.positionY + (activeModel.offsetY || 0);
        loadedModel.position.y = baseY;
        loadedModel.position.z = -center.z;

        // Auto-scale the model dynamically so it perfectly fits the canvas viewport size
        const maxDim = Math.max(size.x, size.y, size.z);
        if (maxDim > 0) {
          const scaleFactor = 3.2 / maxDim; // Normalized standard bounding target set to 3.2 for a more refined, elegant desktop presence
          loadedModel.scale.setScalar(scaleFactor * activeModel.scale);
        } else {
          loadedModel.scale.setScalar(activeModel.scale * 1.55);
        }

        // Configure shadows and material properties
        loadedModel.traverse((node) => {
          if ((node as THREE.Mesh).isMesh) {
            const mesh = node as THREE.Mesh;
            mesh.castShadow = true;
            mesh.receiveShadow = true;

            if (mesh.material) {
              if ('roughness' in mesh.material) {
                const mat = mesh.material as THREE.MeshStandardMaterial;
                mat.roughness = Math.min(mat.roughness, 0.6); // Allow beautiful ambient light scattering
                mat.metalness = Math.min(mat.metalness, 0.7); // Avoid pitch-black metal reflections
                mat.envMapIntensity = 1.5;
              }
            }
          }
        });

        scene.add(loadedModel);
        setLoading(false);
      },
      (xhr) => {
        if (isDisposed) return;
        if (xhr.total > 0) {
          setProgress(Math.round((xhr.loaded / xhr.total) * 100));
        }
      },
      (err) => {
        if (isDisposed) return;
        console.error("3D Model load failure:", err);
        setError(`Failed to load model file. Place your GLTF files in public${activeModel.path} to preview.`);
        setLoading(false);
      }
    );

    // 7. Animation Loop (utilizes THREE.Clock for buttery smooth, frame-rate independent updates)
    const clock = new THREE.Clock();
    let lastRenderTime = performance.now();
    const fpsInterval = 1000 / 30; // Lock to maximum 30 FPS to save 50% CPU/GPU and reduce RAM usage!
    
    const animate = () => {
      if (isDisposed) return;
      animationFrameId = requestAnimationFrame(animate);
      
      const now = performance.now();
      const elapsed = now - lastRenderTime;
      
      // Skip rendering if 33.3ms (30 FPS) has not elapsed yet to conserve hardware resources
      if (elapsed < fpsInterval) return;
      
      // Adjust lastRenderTime, accounting for interval drift
      lastRenderTime = now - (elapsed % fpsInterval);
      
      // Absolute high-resolution elapsed time
      const elapsedTime = clock.getElapsedTime();

      // 7a. Slowly rotate model if user is not actively dragging it
      if (loadedModel && !isInteracting) {
        loadedModel.rotation.y += activeModel.rotationSpeed || 0.003;
      }

      // 7b. Model remains perfectly still on the vertical Y-axis to prevent moving/straining glares
      if (loadedModel) {
        loadedModel.position.y = baseY;
      }

      // 7c. Concentric floor rings breathe with a highly organic, S-curved breathing wave (fade-in, linger, fade-out)
      // Uses exponential easing (pow) to create a relaxed, human-like inhaling/exhaling pace
      const breathingWave = Math.pow((Math.sin(elapsedTime * 0.8) + 1.0) / 2.0, 1.8);
      ringMat1.opacity = 0.12 + breathingWave * 0.28; // Butter-smooth opacity pulse (0.12 to 0.40)
      ringMat2.opacity = 0.05 + breathingWave * 0.13; // Butter-smooth opacity pulse (0.05 to 0.18)

      // 7d. Dynamic color interpolation (lerp) based on active timer mode (Focus is Neon Green, Break is Tomato Red)
      const targetColor = modeRef.current === "focus" ? new THREE.Color(0x00e38b) : new THREE.Color(0xff6347);
      pointLightGreen.color.lerp(targetColor, 0.06);
      pointLightTomato.color.lerp(targetColor, 0.06);
      underLight.color.lerp(targetColor, 0.06);
      ringMat1.color.lerp(targetColor, 0.06);
      ringMat2.color.lerp(targetColor, 0.06);

      controls.update();
      renderer.render(scene, camera);
    };
    
    animate();

    // 8. Resize Handler using ResizeObserver for precise container size tracking
    const resizeObserver = new ResizeObserver((entries) => {
      for (let entry of entries) {
        const { width: w, height: h } = entry.contentRect;
        if (w === 0 || h === 0) continue;
        renderer.setSize(w, h);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
      }
    });
    resizeObserver.observe(container);

    // 9. Clean-up
    return () => {
      isDisposed = true;
      resizeObserver.disconnect();
      cancelAnimationFrame(animationFrameId);

      scene.traverse((object) => {
        if (!(object instanceof THREE.Mesh)) return;
        const mesh = object as THREE.Mesh;
        
        if (mesh.geometry) {
          mesh.geometry.dispose();
        }

        if (mesh.material) {
          const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          for (const mat of materials) {
            // Explicitly dispose of all texture maps attached to the material
            const standardMat = mat as any;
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

      renderer.domElement.removeEventListener("pointerdown", handlePointerDown);
      controls.dispose();
      renderer.dispose();
      
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [modelId]);

  return (
    <div className="absolute inset-0 w-full h-full select-none overflow-hidden bg-transparent z-0">
      {/* Loading Overlay */}
      {loading && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 backdrop-blur-md z-20 transition-all duration-300">
          <div className="relative flex items-center justify-center">
            <div className="h-16 w-16 rounded-full border-2 border-white/5 border-t-[#00e38b] animate-spin" />
            <span className="absolute text-xs font-mono font-bold text-[#00e38b]">{progress}%</span>
          </div>
          <p className="mt-4 text-xs font-semibold tracking-widest text-[#cfc4c5]/40 uppercase font-mono">
            Loading 3D asset...
          </p>
        </div>
      )}

      {/* Error Fallback */}
      {error && (
        <div className="absolute inset-0 flex flex-col items-center justify-center p-8 bg-black/70 backdrop-blur-md z-20 text-center">
          <div className="text-[#ff6347] border border-[#ff6347]/20 bg-[#ff6347]/5 px-4 py-2 rounded-full text-xs font-semibold uppercase tracking-widest font-mono mb-4">
            Model Offline
          </div>
          <p className="text-sm font-medium max-w-md leading-relaxed text-[#cfc4c5]/70">{error}</p>
        </div>
      )}

      {/* Canvas Mount Target */}
      <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
    </div>
  );
}
