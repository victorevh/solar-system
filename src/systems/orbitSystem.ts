import type * as THREE from "three";
import type { IUpdatable } from "../core/contracts";
import type { MoonBody, PlanetBody } from "../solar/types";

interface OrbitSystemDeps {
  sunMesh: THREE.Mesh;
  planets: PlanetBody[];
  moonBody: MoonBody | null;
}

const SUN_ROTATION_PERIOD_SECONDS = 25 * 24 * 3600;

export class OrbitSystem implements IUpdatable {
  constructor(private readonly deps: OrbitSystemDeps) {}

  update(deltaSeconds: number, timeScale: number): void {
    const scaledDelta = deltaSeconds * timeScale;

    this.deps.sunMesh.rotation.y += ((Math.PI * 2) / SUN_ROTATION_PERIOD_SECONDS) * scaledDelta;

    this.deps.planets.forEach((planet) => {
      planet.orbitPivot.rotation.y += planet.orbitAngularVelocity * scaledDelta;
      planet.planetMesh.rotation.y += planet.spinAngularVelocity * scaledDelta;

      if (planet.cloudMesh && planet.cloudSpinAngularVelocity) {
        planet.cloudMesh.rotation.y += planet.cloudSpinAngularVelocity * scaledDelta;
      }
    });

    if (this.deps.moonBody) {
      this.deps.moonBody.orbitPivot.rotation.y += this.deps.moonBody.orbitAngularVelocity * scaledDelta;
      this.deps.moonBody.moonMesh.rotation.y += this.deps.moonBody.spinAngularVelocity * scaledDelta;
    }
  }
}
