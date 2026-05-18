export interface Model3D {
  id: string;
  name: string;
  path: string;
  thumbnail: string;
  scale: number;
  positionY: number;
  rotationSpeed?: number;
  offsetY?: number;
}

export const AVAILABLE_MODELS: Model3D[] = [
  {
    id: "nissan_aimgain_gt_r35_type2",
    name: "Nissan GT-R Aimgain",
    path: "models/nissan_aimgain_gt_r35_type2/scene.gltf",
    thumbnail: "images/nissan_gtr_thumbnail.png",
    scale: 0.85,
    positionY: -0.35,
    rotationSpeed: 0.003
  },
  {
    id: "bmw_m4_widebody",
    name: "BMW M4 Widebody",
    path: "models/bmw_g82_m4_with_adro_kit_2022/scene.gltf",
    thumbnail: "images/bmw_m4_thumbnail.png",
    scale: 0.9,
    positionY: -0.4,
    rotationSpeed: 0.0035
  },
  {
    id: "aston_martin_valour_2024",
    name: "Aston Martin Valour",
    path: "models/aston_martin_valour_2024/scene.gltf",
    thumbnail: "images/aston_martin_thumbnail.png",
    scale: 0.88,
    positionY: -0.35,
    rotationSpeed: 0.003
  },
  {
    id: "ferrari_f40",
    name: "Ferrari F40",
    path: "models/ferrari_f40/scene.gltf",
    thumbnail: "images/ferrari_f40_thumbnail.png",
    scale: 0.9,
    positionY: -0.35,
    rotationSpeed: 0.0035,
    offsetY: 0.55
  }
];
