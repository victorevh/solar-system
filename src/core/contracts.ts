import type * as THREE from "three";
import type { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

export interface ISimulationSettings {
  timeScale: number;
  showOrbits: boolean;
  showAxes: boolean;
  showLabels: boolean;
  focusPlanet: string;
}

export interface IUpdatable {
  update(deltaSeconds: number, timeScale: number): void;
}

export interface IOrbitVisibilityController {
  setOrbitsVisible(visible: boolean): void;
}

export interface ILabelVisibilityController {
  setLabelsVisible(visible: boolean): void;
}

export interface IPlanetFocusController {
  focusPlanet(name: string | null): void;
}

export interface IAnimationLoop {
  start(): void;
  stop(): void;
}

export interface ISceneContext {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  renderer: THREE.WebGLRenderer;
  controls: OrbitControls;
  axesHelper: THREE.AxesHelper;
  dispose(): void;
}
