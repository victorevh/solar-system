import type * as THREE from "three";

export interface SunConfig {
  radius: number;
  emissiveIntensity: number;
  lightIntensity: number;
  lightDecay: number;
  lightDistance: number;
}

export interface PlanetConfig {
  name: PlanetName;
  radius: number;
  distanceAu: number;
  distance: number;
  orbitPeriodDays: number;
  rotationPeriodHours: number;
  orbitAngularVelocity: number;
  spinAngularVelocity: number;
  axialTiltDeg: number;
  texture: string;
  color: number;
  roughness: number;
  normalMap?: string;
  roughnessMap?: string;
  emissiveMap?: string;
  emissiveIntensity?: number;
  cloudMap?: string;
  cloudOpacity?: number;
  cloudSpinMultiplier?: number;
  ringTexture?: string;
  ringInnerRadius?: number;
  ringOuterRadius?: number;
}

export interface MoonConfig {
  radius: number;
  orbitalPeriodDays: number;
  rotationPeriodHours: number;
  distance: number;
  orbitAngularVelocity: number;
  spinAngularVelocity: number;
  texture: string;
  color: number;
  roughness: number;
}

export type PlanetName =
  | "Mercury"
  | "Venus"
  | "Earth"
  | "Mars"
  | "Jupiter"
  | "Saturn"
  | "Uranus"
  | "Neptune";

export interface PlanetBody {
  name: PlanetName;
  radius: number;
  orbitPivot: THREE.Object3D;
  tiltGroup: THREE.Object3D;
  planetMesh: THREE.Mesh;
  orbitAngularVelocity: number;
  spinAngularVelocity: number;
  atmosphereMesh?: THREE.Mesh<THREE.SphereGeometry, THREE.ShaderMaterial>;
  cloudMesh?: THREE.Mesh;
  cloudSpinAngularVelocity?: number;
  ring?: THREE.Mesh;
}

export interface MoonBody {
  radius: number;
  orbitPivot: THREE.Object3D;
  tiltGroup: THREE.Object3D;
  moonMesh: THREE.Mesh;
  orbitAngularVelocity: number;
  spinAngularVelocity: number;
}

export interface PlanetLabelTarget {
  name: PlanetName;
  object: THREE.Object3D;
  radius: number;
}

export interface PlanetFocusTarget {
  name: PlanetName;
  object: THREE.Object3D;
  radius: number;
  isEarth: boolean;
}
