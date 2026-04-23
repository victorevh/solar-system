import * as THREE from "three";
import type { IOrbitVisibilityController, IUpdatable } from "../core/contracts";
import { OrbitSystem } from "../systems/orbitSystem";
import { MOON_CONFIG, PLANET_CONFIGS, SUN_CONFIG } from "./planetData";
import {
  createEarthAtmosphereMesh,
  createEarthCloudMesh,
  createOrbitLine,
  createPlanetMesh,
  createSaturnRing,
  createSunMesh,
} from "./planetFactory";
import type {
  MoonBody,
  PlanetBody,
  PlanetConfig,
  PlanetFocusTarget,
  PlanetLabelTarget,
  PlanetName,
} from "./types";

interface ITextureRepository {
  load(texturePath: string): Promise<THREE.Texture | null>;
}

class TextureRepository implements ITextureRepository {
  private readonly cache = new Map<string, Promise<THREE.Texture | null>>();

  constructor(private readonly loader: THREE.TextureLoader) {}

  load(texturePath: string): Promise<THREE.Texture | null> {
    const existingPromise = this.cache.get(texturePath);

    if (existingPromise) {
      return existingPromise;
    }

    const requestPromise = this.loader
      .loadAsync(texturePath)
      .then((texture) => {
        texture.colorSpace = THREE.SRGBColorSpace;
        return texture;
      })
      .catch((error: unknown) => {
        console.warn(`Texture failed to load: ${texturePath}`, error);
        return null;
      });

    this.cache.set(texturePath, requestPromise);
    return requestPromise;
  }
}

async function createStarfield(
  scene: THREE.Scene,
  textureRepository: ITextureRepository,
): Promise<THREE.Mesh | null> {
  const starTexture = await textureRepository.load("/textures/starfield.jpg");

  if (!starTexture) {
    scene.background = new THREE.Color(0x05070d);
    return null;
  }

  const starGeometry = new THREE.SphereGeometry(9000, 96, 96);
  const starMaterial = new THREE.MeshBasicMaterial({
    map: starTexture,
    side: THREE.BackSide,
  });

  const starDome = new THREE.Mesh(starGeometry, starMaterial);
  scene.add(starDome);
  return starDome;
}

export class SolarSystemSimulation implements IUpdatable, IOrbitVisibilityController {
  readonly root = new THREE.Object3D();
  readonly orbitLines: THREE.LineLoop[] = [];
  readonly planets: PlanetBody[] = [];

  private moonBody: MoonBody | null = null;
  private moonOrbitLine: THREE.LineLoop | null = null;
  private earthBody: PlanetBody | null = null;
  private orbitSystem: OrbitSystem;

  private constructor(
    private readonly sun: THREE.Mesh,
    private readonly sunlight: THREE.PointLight,
    private readonly starDome: THREE.Mesh | null,
  ) {
    this.root.add(this.sun);
    this.root.add(this.sunlight);

    this.orbitSystem = new OrbitSystem({
      sunMesh: this.sun,
      planets: this.planets,
      moonBody: this.moonBody,
    });
  }

  static async create(scene: THREE.Scene): Promise<SolarSystemSimulation> {
    const textureRepository = new TextureRepository(new THREE.TextureLoader());
    const starDome = await createStarfield(scene, textureRepository);

    const sunTexture = await textureRepository.load("/textures/sun.jpg");
    const sun = createSunMesh({
      radius: SUN_CONFIG.radius,
      texture: sunTexture,
      emissiveIntensity: SUN_CONFIG.emissiveIntensity,
    });

    const sunlight = new THREE.PointLight(
      0xffffff,
      SUN_CONFIG.lightIntensity,
      SUN_CONFIG.lightDistance,
      SUN_CONFIG.lightDecay,
    );
    sunlight.position.set(0, 0, 0);
    sunlight.castShadow = true;
    sunlight.shadow.mapSize.set(2048, 2048);
    sunlight.shadow.camera.near = 0.5;
    sunlight.shadow.camera.far = SUN_CONFIG.lightDistance;

    const simulation = new SolarSystemSimulation(sun, sunlight, starDome);

    for (const config of PLANET_CONFIGS) {
      await simulation.addPlanet(config, textureRepository);
    }

    simulation.planets.forEach((planet, index) => {
      planet.orbitPivot.rotation.y = (index / simulation.planets.length) * Math.PI * 2;
    });

    simulation.orbitSystem = new OrbitSystem({
      sunMesh: simulation.sun,
      planets: simulation.planets,
      moonBody: simulation.moonBody,
    });

    scene.add(simulation.root);
    return simulation;
  }

  update(deltaSeconds: number, timeScale: number): void {
    this.orbitSystem.update(deltaSeconds, timeScale);
  }

  setOrbitsVisible(visible: boolean): void {
    this.orbitLines.forEach((line) => {
      line.visible = visible;
    });

    if (this.moonOrbitLine) {
      this.moonOrbitLine.visible = visible;
    }
  }

  setEarthAtmosphereStrength(value: number): void {
    if (!this.earthBody?.atmosphereMesh) {
      return;
    }

    const material = this.earthBody.atmosphereMesh.material;
    material.uniforms.intensity.value = THREE.MathUtils.clamp(value, 0, 1);
  }

  getPlanetNames(): PlanetName[] {
    return this.planets.map((planet) => planet.name);
  }

  getPlanetLabelTargets(): PlanetLabelTarget[] {
    return this.planets.map((planet) => ({
      name: planet.name,
      object: planet.planetMesh,
      radius: planet.radius,
    }));
  }

  getPlanetFocusTargets(): PlanetFocusTarget[] {
    return this.planets.map((planet) => ({
      name: planet.name,
      object: planet.planetMesh,
      radius: planet.radius,
      isEarth: planet.name === "Earth",
    }));
  }

  getBackgroundDome(): THREE.Mesh | null {
    return this.starDome;
  }

  private async addPlanet(
    config: PlanetConfig,
    textureRepository: ITextureRepository,
  ): Promise<void> {
    const diffuseMap = await textureRepository.load(`/textures/${config.texture}`);
    const normalMap = config.normalMap
      ? await textureRepository.load(`/textures/${config.normalMap}`)
      : null;
    const roughnessMap = config.roughnessMap
      ? await textureRepository.load(`/textures/${config.roughnessMap}`)
      : null;
    const emissiveMap = config.emissiveMap
      ? await textureRepository.load(`/textures/${config.emissiveMap}`)
      : null;

    const orbitPivot = new THREE.Object3D();
    orbitPivot.name = `${config.name}OrbitPivot`;
    this.root.add(orbitPivot);

    const tiltGroup = new THREE.Object3D();
    tiltGroup.name = `${config.name}TiltGroup`;
    tiltGroup.position.x = config.distance;
    tiltGroup.rotation.z = THREE.MathUtils.degToRad(config.axialTiltDeg);
    orbitPivot.add(tiltGroup);

    const planetMesh = createPlanetMesh({
      radius: config.radius,
      diffuseMap,
      normalMap,
      roughnessMap,
      emissiveMap,
      emissiveIntensity: config.emissiveIntensity,
      color: config.color,
      roughness: config.roughness,
    });
    planetMesh.name = `${config.name}Mesh`;
    planetMesh.userData.focusName = config.name;
    tiltGroup.add(planetMesh);

    const orbitLine = createOrbitLine(config.distance);
    this.root.add(orbitLine);
    this.orbitLines.push(orbitLine);

    const body: PlanetBody = {
      name: config.name,
      radius: config.radius,
      orbitPivot,
      tiltGroup,
      planetMesh,
      orbitAngularVelocity: config.orbitAngularVelocity,
      spinAngularVelocity: config.spinAngularVelocity,
    };

    if (config.cloudMap) {
      const cloudTexture = await textureRepository.load(`/textures/${config.cloudMap}`);
      const cloudMesh = createEarthCloudMesh({
        radius: config.radius,
        cloudMap: cloudTexture,
        opacity: config.cloudOpacity ?? 0.4,
      });
      cloudMesh.userData.focusName = config.name;
      planetMesh.add(cloudMesh);
      body.cloudMesh = cloudMesh;
      body.cloudSpinAngularVelocity =
        config.spinAngularVelocity * (config.cloudSpinMultiplier ?? 1.08);
    }

    if (config.name === "Earth") {
      const atmosphereMesh = createEarthAtmosphereMesh(config.radius);
      atmosphereMesh.userData.focusName = config.name;
      planetMesh.add(atmosphereMesh);
      body.atmosphereMesh = atmosphereMesh;
      this.earthBody = body;
    }

    if (
      config.name === "Saturn" &&
      config.ringTexture &&
      config.ringInnerRadius !== undefined &&
      config.ringOuterRadius !== undefined
    ) {
      const ringTexture = await textureRepository.load(`/textures/${config.ringTexture}`);
      const ring = createSaturnRing({
        innerRadius: config.ringInnerRadius,
        outerRadius: config.ringOuterRadius,
        texture: ringTexture,
      });
      ring.userData.focusName = config.name;
      planetMesh.add(ring);
      body.ring = ring;
    }

    if (config.name === "Earth") {
      await this.attachMoon(tiltGroup, textureRepository);
    }

    this.planets.push(body);
  }

  private async attachMoon(
    earthTiltGroup: THREE.Object3D,
    textureRepository: ITextureRepository,
  ): Promise<void> {
    const moonTexture = await textureRepository.load(`/textures/${MOON_CONFIG.texture}`);

    const moonOrbitPivot = new THREE.Object3D();
    moonOrbitPivot.name = "MoonOrbitPivot";
    earthTiltGroup.add(moonOrbitPivot);

    const moonTiltGroup = new THREE.Object3D();
    moonTiltGroup.name = "MoonTiltGroup";
    moonTiltGroup.position.x = MOON_CONFIG.distance;
    moonTiltGroup.rotation.z = THREE.MathUtils.degToRad(6.68);
    moonOrbitPivot.add(moonTiltGroup);

    const moonMesh = createPlanetMesh({
      radius: MOON_CONFIG.radius,
      diffuseMap: moonTexture,
      color: MOON_CONFIG.color,
      roughness: MOON_CONFIG.roughness,
    });
    moonMesh.name = "MoonMesh";
    moonTiltGroup.add(moonMesh);

    this.moonOrbitLine = createOrbitLine(MOON_CONFIG.distance, 0x7d8ea4);
    earthTiltGroup.add(this.moonOrbitLine);

    this.moonBody = {
      radius: MOON_CONFIG.radius,
      orbitPivot: moonOrbitPivot,
      tiltGroup: moonTiltGroup,
      moonMesh,
      orbitAngularVelocity: MOON_CONFIG.orbitAngularVelocity,
      spinAngularVelocity: MOON_CONFIG.spinAngularVelocity,
    };
  }
}

export async function createSolarSystem(scene: THREE.Scene): Promise<SolarSystemSimulation> {
  return SolarSystemSimulation.create(scene);
}
