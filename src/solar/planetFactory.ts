import * as THREE from "three";

interface PlanetMeshOptions {
  radius: number;
  diffuseMap: THREE.Texture | null;
  normalMap?: THREE.Texture | null;
  roughnessMap?: THREE.Texture | null;
  emissiveMap?: THREE.Texture | null;
  emissiveIntensity?: number;
  color: number;
  roughness: number;
}

interface SunMeshOptions {
  radius: number;
  texture: THREE.Texture | null;
  emissiveIntensity?: number;
}

interface SaturnRingOptions {
  innerRadius: number;
  outerRadius: number;
  texture: THREE.Texture | null;
}

export function createPlanetMesh({
  radius,
  diffuseMap,
  normalMap,
  roughnessMap,
  emissiveMap,
  emissiveIntensity = 0,
  color,
  roughness,
}: PlanetMeshOptions): THREE.Mesh {
  const geometry = new THREE.SphereGeometry(radius, 64, 64);
  const material = new THREE.MeshStandardMaterial({
    map: diffuseMap,
    normalMap: normalMap ?? null,
    roughnessMap: roughnessMap ?? null,
    emissiveMap: emissiveMap ?? null,
    emissive: emissiveMap ? new THREE.Color(0xffd67d) : new THREE.Color(0x000000),
    emissiveIntensity,
    color,
    roughness,
    metalness: 0,
  });

  const mesh = new THREE.Mesh(geometry, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

interface EarthCloudOptions {
  radius: number;
  cloudMap: THREE.Texture | null;
  opacity: number;
}

export function createEarthCloudMesh({ radius, cloudMap, opacity }: EarthCloudOptions): THREE.Mesh {
  const geometry = new THREE.SphereGeometry(radius * 1.01, 64, 64);
  const material = new THREE.MeshStandardMaterial({
    map: cloudMap,
    color: 0xffffff,
    transparent: true,
    opacity,
    depthWrite: false,
    alphaTest: 0.05,
    roughness: 1,
    metalness: 0,
  });

  const cloudMesh = new THREE.Mesh(geometry, material);
  cloudMesh.castShadow = true;
  cloudMesh.receiveShadow = false;
  return cloudMesh;
}

export function createEarthAtmosphereMesh(radius: number): THREE.Mesh<
  THREE.SphereGeometry,
  THREE.ShaderMaterial
> {
  const geometry = new THREE.SphereGeometry(radius * 1.08, 64, 64);
  const material = new THREE.ShaderMaterial({
    uniforms: {
      glowColor: { value: new THREE.Color(0x66aaff) },
      c: { value: 0.28 },
      p: { value: 3.2 },
      intensity: { value: 0 },
    },
    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vWorldPosition;

      void main() {
        vNormal = normalize(normalMatrix * normal);
        vec4 worldPosition = modelMatrix * vec4(position, 1.0);
        vWorldPosition = worldPosition.xyz;
        gl_Position = projectionMatrix * viewMatrix * worldPosition;
      }
    `,
    fragmentShader: `
      uniform vec3 glowColor;
      uniform float c;
      uniform float p;
      uniform float intensity;

      varying vec3 vNormal;
      varying vec3 vWorldPosition;

      void main() {
        vec3 viewDirection = normalize(cameraPosition - vWorldPosition);
        float fresnel = pow(max(c - dot(vNormal, viewDirection), 0.0), p);
        gl_FragColor = vec4(glowColor, fresnel * intensity);
      }
    `,
    blending: THREE.AdditiveBlending,
    transparent: true,
    depthWrite: false,
    side: THREE.BackSide,
  });

  const atmosphereMesh = new THREE.Mesh(geometry, material);
  atmosphereMesh.visible = true;
  atmosphereMesh.castShadow = false;
  atmosphereMesh.receiveShadow = false;
  return atmosphereMesh;
}

export function createSunMesh({
  radius,
  texture,
  emissiveIntensity = 1.2,
}: SunMeshOptions): THREE.Mesh {
  const geometry = new THREE.SphereGeometry(radius, 64, 64);
  const material = new THREE.MeshStandardMaterial({
    map: texture,
    emissive: 0xffaa33,
    emissiveMap: texture,
    emissiveIntensity,
    color: 0xffcc66,
    roughness: 1,
    metalness: 0,
  });

  const sun = new THREE.Mesh(geometry, material);
  sun.castShadow = false;
  sun.receiveShadow = false;
  return sun;
}

export function createOrbitLine(radius: number, color = 0x325b8f): THREE.LineLoop {
  const points: THREE.Vector3[] = [];
  const segments = 180;

  for (let i = 0; i <= segments; i += 1) {
    const theta = (i / segments) * Math.PI * 2;
    points.push(new THREE.Vector3(Math.cos(theta) * radius, 0, Math.sin(theta) * radius));
  }

  const geometry = new THREE.BufferGeometry().setFromPoints(points);
  const material = new THREE.LineBasicMaterial({
    color,
    transparent: true,
    opacity: 0.42,
  });

  return new THREE.LineLoop(geometry, material);
}

export function createSaturnRing({
  innerRadius,
  outerRadius,
  texture,
}: SaturnRingOptions): THREE.Mesh {
  const geometry = new THREE.RingGeometry(innerRadius, outerRadius, 128);
  const material = new THREE.MeshStandardMaterial({
    map: texture,
    color: 0xd7c4a8,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.88,
    roughness: 0.95,
    metalness: 0,
  });

  const ring = new THREE.Mesh(geometry, material);
  ring.rotation.x = Math.PI / 2;
  ring.castShadow = true;
  ring.receiveShadow = true;
  return ring;
}
