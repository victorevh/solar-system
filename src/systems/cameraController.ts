import * as THREE from "three";
import type { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import type { IPlanetFocusController, IUpdatable } from "../core/contracts";
import type { PlanetFocusTarget } from "../solar/types";

interface CameraControllerDeps {
  camera: THREE.PerspectiveCamera;
  controls: OrbitControls;
  domElement: HTMLElement;
  focusTargets: PlanetFocusTarget[];
  onEarthAtmosphereStrengthChange: (value: number) => void;
}

interface FocusTargetEntry {
  target: PlanetFocusTarget;
  interactiveObject: THREE.Object3D;
}

const MIN_DISTANCE = 1.4;
const MAX_DISTANCE = 6000;

export class CameraController implements IUpdatable, IPlanetFocusController {
  private readonly raycaster = new THREE.Raycaster();
  private readonly pointer = new THREE.Vector2();
  private readonly focusMap = new Map<string, FocusTargetEntry>();
  private readonly focusEntries: FocusTargetEntry[];

  private focusedName: string | null = null;
  private desiredDistance: number;
  private atmosphereStrength = 0;

  constructor(private readonly deps: CameraControllerDeps) {
    this.deps.controls.enableZoom = false;

    this.focusEntries = deps.focusTargets.map((target) => {
      const entry: FocusTargetEntry = {
        target,
        interactiveObject: target.object,
      };

      target.object.userData.focusName = target.name;
      this.focusMap.set(target.name, entry);
      return entry;
    });

    this.desiredDistance = this.deps.camera.position.distanceTo(this.deps.controls.target);

    this.deps.domElement.addEventListener("wheel", this.handleWheel, { passive: false });
    this.deps.domElement.addEventListener("pointerdown", this.handlePointerDown);
  }

  getPlanetNames(): string[] {
    return this.focusEntries.map((entry) => entry.target.name);
  }

  focusPlanet(name: string | null): void {
    if (!name) {
      this.focusedName = null;
      this.deps.onEarthAtmosphereStrengthChange(0);
      return;
    }

    const entry = this.focusMap.get(name);

    if (!entry) {
      return;
    }

    this.focusedName = entry.target.name;
    this.desiredDistance = THREE.MathUtils.clamp(
      entry.target.radius * 10,
      Math.max(MIN_DISTANCE, entry.target.radius * 2.2),
      320,
    );
  }

  update(deltaSeconds: number, _timeScale: number): void {
    const lerpFactor = 1 - Math.exp(-deltaSeconds * 5.5);

    if (this.focusedName) {
      const entry = this.focusMap.get(this.focusedName);

      if (entry) {
        const worldPosition = new THREE.Vector3();
        entry.target.object.getWorldPosition(worldPosition);
        this.deps.controls.target.lerp(worldPosition, lerpFactor);
      }
    }

    const offset = new THREE.Vector3().copy(this.deps.camera.position).sub(this.deps.controls.target);

    if (offset.lengthSq() < 1e-8) {
      offset.set(0, 0.5, 1);
    }

    const currentDistance = offset.length();
    const smoothedDistance = THREE.MathUtils.lerp(currentDistance, this.desiredDistance, lerpFactor);

    this.deps.camera.position
      .copy(this.deps.controls.target)
      .add(offset.normalize().multiplyScalar(smoothedDistance));

    this.updateEarthAtmosphere(smoothedDistance, deltaSeconds);
    this.updateClippingPlanes(smoothedDistance);
  }

  private updateEarthAtmosphere(distanceToTarget: number, deltaSeconds: number): void {
    if (this.focusedName !== "Earth") {
      this.atmosphereStrength = THREE.MathUtils.lerp(this.atmosphereStrength, 0, 1 - Math.exp(-deltaSeconds * 7));
      this.deps.onEarthAtmosphereStrengthChange(this.atmosphereStrength);
      return;
    }

    const earthEntry = this.focusMap.get("Earth");

    if (!earthEntry) {
      return;
    }

    const activationDistance = earthEntry.target.radius * 11;
    const targetStrength = THREE.MathUtils.clamp(
      1 - distanceToTarget / activationDistance,
      0,
      1,
    );

    this.atmosphereStrength = THREE.MathUtils.lerp(
      this.atmosphereStrength,
      targetStrength,
      1 - Math.exp(-deltaSeconds * 8),
    );

    this.deps.onEarthAtmosphereStrengthChange(this.atmosphereStrength);
  }

  private updateClippingPlanes(distanceToTarget: number): void {
    const nextNear = THREE.MathUtils.clamp(distanceToTarget * 0.0015, 0.01, 8);
    const nextFar = Math.max(6500, distanceToTarget * 60, this.deps.controls.target.length() * 4 + 3000);

    const nearChanged = Math.abs(this.deps.camera.near - nextNear) > 0.0001;
    const farChanged = Math.abs(this.deps.camera.far - nextFar) > 0.1;

    if (nearChanged || farChanged) {
      this.deps.camera.near = nextNear;
      this.deps.camera.far = nextFar;
      this.deps.camera.updateProjectionMatrix();
    }
  }

  private handleWheel = (event: WheelEvent): void => {
    event.preventDefault();

    const zoomFactor = Math.exp(event.deltaY * 0.0013);
    this.desiredDistance = THREE.MathUtils.clamp(
      this.desiredDistance * zoomFactor,
      MIN_DISTANCE,
      MAX_DISTANCE,
    );
  };

  private handlePointerDown = (event: PointerEvent): void => {
    if (event.button !== 0) {
      return;
    }

    const rect = this.deps.domElement.getBoundingClientRect();
    this.pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

    this.raycaster.setFromCamera(this.pointer, this.deps.camera);

    const intersects = this.raycaster.intersectObjects(
      this.focusEntries.map((entry) => entry.interactiveObject),
      true,
    );

    const focusName = intersects
      .map((hit) => this.extractFocusName(hit.object))
      .find((name): name is string => Boolean(name));

    if (focusName) {
      this.focusPlanet(focusName);
    }
  };

  private extractFocusName(object: THREE.Object3D): string | null {
    let cursor: THREE.Object3D | null = object;

    while (cursor) {
      const maybeName = cursor.userData.focusName;

      if (typeof maybeName === "string") {
        return maybeName;
      }

      cursor = cursor.parent;
    }

    return null;
  }
}
