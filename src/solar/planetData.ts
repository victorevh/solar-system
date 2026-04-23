import type { MoonConfig, PlanetConfig, SunConfig } from "./types";

const TWO_PI = Math.PI * 2;
const HOURS_TO_SECONDS = 3600;
const DAYS_TO_SECONDS = 86400;

export const DISTANCE_SCALE = 40;

const RADIUS_BASE = 0.38;
const RADIUS_SCALE = 0.95;

const toOrbitAngularVelocity = (orbitalPeriodDays: number): number => {
  return TWO_PI / (orbitalPeriodDays * DAYS_TO_SECONDS);
};

const toSpinAngularVelocity = (rotationPeriodHours: number): number => {
  return TWO_PI / (rotationPeriodHours * HOURS_TO_SECONDS);
};

const toDistanceUnits = (distanceAu: number): number => {
  return distanceAu * DISTANCE_SCALE;
};

const toRadiusUnits = (earthRadii: number): number => {
  return RADIUS_BASE + Math.pow(earthRadii, 0.52) * RADIUS_SCALE;
};

export const SUN_CONFIG: SunConfig = {
  radius: 8,
  emissiveIntensity: 2.2,
  lightIntensity: 260000,
  lightDecay: 2,
  lightDistance: 4200,
};

export const PLANET_CONFIGS: ReadonlyArray<PlanetConfig> = [
  {
    name: "Mercury",
    radius: toRadiusUnits(0.383),
    distanceAu: 0.39,
    distance: toDistanceUnits(0.39),
    orbitPeriodDays: 88,
    rotationPeriodHours: 1407.6,
    orbitAngularVelocity: toOrbitAngularVelocity(88),
    spinAngularVelocity: toSpinAngularVelocity(1407.6),
    axialTiltDeg: 0.03,
    texture: "mercury.jpg",
    color: 0xb9a58f,
    roughness: 0.92,
  },
  {
    name: "Venus",
    radius: toRadiusUnits(0.949),
    distanceAu: 0.72,
    distance: toDistanceUnits(0.72),
    orbitPeriodDays: 225,
    rotationPeriodHours: -5832.5,
    orbitAngularVelocity: toOrbitAngularVelocity(225),
    spinAngularVelocity: toSpinAngularVelocity(-5832.5),
    axialTiltDeg: 177.4,
    texture: "venus.jpg",
    color: 0xcda98d,
    roughness: 0.9,
  },
  {
    name: "Earth",
    radius: toRadiusUnits(1),
    distanceAu: 1,
    distance: toDistanceUnits(1),
    orbitPeriodDays: 365,
    rotationPeriodHours: 23.9,
    orbitAngularVelocity: toOrbitAngularVelocity(365),
    spinAngularVelocity: toSpinAngularVelocity(23.9),
    axialTiltDeg: 23.5,
    texture: "earth.jpg",
    color: 0x5a9cd7,
    roughness: 0.95,
    normalMap: "earth_normal.jpg",
    roughnessMap: "earth_roughness.jpg",
    emissiveMap: "earth_lights.png",
    emissiveIntensity: 0.6,
    cloudMap: "earth_clouds.png",
    cloudOpacity: 0.42,
    cloudSpinMultiplier: 1.1,
  },
  {
    name: "Mars",
    radius: toRadiusUnits(0.532),
    distanceAu: 1.52,
    distance: toDistanceUnits(1.52),
    orbitPeriodDays: 687,
    rotationPeriodHours: 24.6,
    orbitAngularVelocity: toOrbitAngularVelocity(687),
    spinAngularVelocity: toSpinAngularVelocity(24.6),
    axialTiltDeg: 25,
    texture: "mars.jpg",
    color: 0xc0603e,
    roughness: 0.88,
  },
  {
    name: "Jupiter",
    radius: toRadiusUnits(11.21),
    distanceAu: 5.2,
    distance: toDistanceUnits(5.2),
    orbitPeriodDays: 4333,
    rotationPeriodHours: 9.9,
    orbitAngularVelocity: toOrbitAngularVelocity(4333),
    spinAngularVelocity: toSpinAngularVelocity(9.9),
    axialTiltDeg: 3.1,
    texture: "jupiter.jpg",
    color: 0xd5b289,
    roughness: 0.8,
  },
  {
    name: "Saturn",
    radius: toRadiusUnits(9.45),
    distanceAu: 9.58,
    distance: toDistanceUnits(9.58),
    orbitPeriodDays: 10759,
    rotationPeriodHours: 10.7,
    orbitAngularVelocity: toOrbitAngularVelocity(10759),
    spinAngularVelocity: toSpinAngularVelocity(10.7),
    axialTiltDeg: 26.7,
    texture: "saturn.jpg",
    ringTexture: "saturn_ring.png",
    ringInnerRadius: 4.6,
    ringOuterRadius: 7.3,
    color: 0xbda47f,
    roughness: 0.82,
  },
  {
    name: "Uranus",
    radius: toRadiusUnits(4.01),
    distanceAu: 19.2,
    distance: toDistanceUnits(19.2),
    orbitPeriodDays: 30687,
    rotationPeriodHours: -17.2,
    orbitAngularVelocity: toOrbitAngularVelocity(30687),
    spinAngularVelocity: toSpinAngularVelocity(-17.2),
    axialTiltDeg: 97.8,
    texture: "uranus.jpg",
    color: 0x9cd0df,
    roughness: 0.86,
  },
  {
    name: "Neptune",
    radius: toRadiusUnits(3.88),
    distanceAu: 30.05,
    distance: toDistanceUnits(30.05),
    orbitPeriodDays: 60190,
    rotationPeriodHours: 16.1,
    orbitAngularVelocity: toOrbitAngularVelocity(60190),
    spinAngularVelocity: toSpinAngularVelocity(16.1),
    axialTiltDeg: 28.3,
    texture: "neptune.jpg",
    color: 0x5682d3,
    roughness: 0.84,
  },
];

export const MOON_CONFIG: MoonConfig = {
  radius: 0.34,
  orbitalPeriodDays: 27.321661,
  rotationPeriodHours: 655.7,
  distance: 3.4,
  orbitAngularVelocity: toOrbitAngularVelocity(27.321661),
  spinAngularVelocity: toSpinAngularVelocity(655.7),
  texture: "moon.jpg",
  color: 0xb7b7b7,
  roughness: 0.96,
};
