import * as THREE from "three";
import type { IAnimationLoop, IUpdatable, ISimulationSettings } from "./contracts";

interface AnimationLoopDeps {
  settings: ISimulationSettings;
  updatable: IUpdatable;
  controls: { update(): void };
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  camera: THREE.Camera;
}

export class AnimationLoop implements IAnimationLoop {
  private readonly clock = new THREE.Clock();

  constructor(private readonly deps: AnimationLoopDeps) {}

  private tick = (): void => {
    const deltaSeconds = this.clock.getDelta();

    this.deps.updatable.update(deltaSeconds, this.deps.settings.timeScale);
    this.deps.controls.update();
    this.deps.renderer.render(this.deps.scene, this.deps.camera);
  };

  start(): void {
    this.deps.renderer.setAnimationLoop(this.tick);
  }

  stop(): void {
    this.deps.renderer.setAnimationLoop(null);
  }
}
