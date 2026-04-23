import * as THREE from "three";
import type { ILabelVisibilityController, IUpdatable } from "../core/contracts";
import type { PlanetLabelTarget } from "../solar/types";

interface LabelSystemDeps {
  container: HTMLElement;
  camera: THREE.PerspectiveCamera;
  targets: PlanetLabelTarget[];
}

interface LabelEntry {
  target: PlanetLabelTarget;
  element: HTMLDivElement;
}

const MAX_VISIBLE_DISTANCE = 2600;

export class LabelSystem implements IUpdatable, ILabelVisibilityController {
  private readonly layer: HTMLDivElement;
  private readonly entries: LabelEntry[];
  private visible = true;
  private readonly worldPosition = new THREE.Vector3();

  constructor(private readonly deps: LabelSystemDeps) {
    this.layer = document.createElement("div");
    this.layer.className = "label-layer";
    this.deps.container.appendChild(this.layer);

    this.entries = deps.targets.map((target) => {
      const element = document.createElement("div");
      element.className = "planet-label";
      element.textContent = target.name;
      this.layer.appendChild(element);

      return {
        target,
        element,
      };
    });
  }

  setLabelsVisible(visible: boolean): void {
    this.visible = visible;
    this.layer.style.display = visible ? "block" : "none";
  }

  update(_deltaSeconds: number, _timeScale: number): void {
    if (!this.visible) {
      return;
    }

    const width = this.deps.container.clientWidth;
    const height = this.deps.container.clientHeight;

    this.entries.forEach((entry) => {
      entry.target.object.getWorldPosition(this.worldPosition);
      const distance = this.deps.camera.position.distanceTo(this.worldPosition);

      if (distance > MAX_VISIBLE_DISTANCE) {
        entry.element.style.display = "none";
        return;
      }

      const projected = this.worldPosition.clone().project(this.deps.camera);

      if (projected.z > 1 || projected.z < -1) {
        entry.element.style.display = "none";
        return;
      }

      const screenX = (projected.x * 0.5 + 0.5) * width;
      const screenY = (-projected.y * 0.5 + 0.5) * height;
      const scale = THREE.MathUtils.clamp(220 / distance, 0.62, 1.42);
      const opacity = THREE.MathUtils.clamp(1 - distance / MAX_VISIBLE_DISTANCE, 0.3, 1);

      entry.element.style.display = "block";
      entry.element.style.transform = `translate(-50%, -50%) translate(${screenX}px, ${screenY}px) scale(${scale})`;
      entry.element.style.opacity = `${opacity}`;
    });
  }
}
