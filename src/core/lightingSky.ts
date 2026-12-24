import * as THREE from 'three';
import { SceneRig } from './sceneSetup';

export type TimeOfDay = 'dawn' | 'day' | 'dusk';

interface TodConfig {
  sunElevDeg: number;
  sunAzimDeg: number; // clockwise from North
  sunColor: number;
  sunIntensity: number;
  hemiSky: number;
  hemiGround: number;
  hemiIntensity: number;
  fillColor: number;
  fillIntensity: number;
  zenith: THREE.Color;
  horizon: THREE.Color;
  groundTint: THREE.Color;
  sunGlowColor: THREE.Color;
  fogColor: number;
  fogDensity: number;
  exposure: number;
  cloudTint: THREE.Color;
  cloudOpacity: number;
  envIntensity: number;
  bloomStrength: number;
  nightFactor: number; // 0 = bright day, 1 = glowing lamps/windows
}

const TOD_PRESETS: Record<TimeOfDay, TodConfig> = {
  dawn: {
    sunElevDeg: 15,
    sunAzimDeg: 102,
    sunColor: 0xffc088,
    sunIntensity: 2.95,
    hemiSky: 0x86a8d6,
    hemiGround: 0x4c4239,
    hemiIntensity: 0.56,
    fillColor: 0x7da0d6,
    fillIntensity: 0.34,
    zenith: new THREE.Color(0x285496),
    horizon: new THREE.Color(0xf2c2a8),
    groundTint: new THREE.Color(0x454e5d),
    sunGlowColor: new THREE.Color(0xffc996),
    fogColor: 0xdcc0b4,
    fogDensity: 0.00056,
    exposure: 1.09,
    cloudTint: new THREE.Color(0xffe1cb),
    cloudOpacity: 0.50,
    envIntensity: 0.48,
    bloomStrength: 0.20,
    nightFactor: 0.52,
  },
  day: {
    sunElevDeg: 33,
    sunAzimDeg: 136, // Crisp SE architectural sun raking across facades & casting deep diagonal shadows
    sunColor: 0xffebd0,
    sunIntensity: 3.75,
    hemiSky: 0x76aaeb,
    hemiGround: 0x4f463b,
    hemiIntensity: 0.58,
    fillColor: 0x87b2e6,
    fillIntensity: 0.32,
    zenith: new THREE.Color(0x1f64c4),
    horizon: new THREE.Color(0xdceaf6),
    groundTint: new THREE.Color(0x5e7068),
    sunGlowColor: new THREE.Color(0xfff1cf),
    fogColor: 0xcfe0ee,
    fogDensity: 0.00048,
    exposure: 1.08,
    cloudTint: new THREE.Color(0xffffff),
    cloudOpacity: 0.62,
    envIntensity: 0.46,
    bloomStrength: 0.12,
    nightFactor: 0.0,
  },
  dusk: {
    sunElevDeg: 12,
    sunAzimDeg: 252, // WSW golden-hour raking light across Qianjiang Canyon
    sunColor: 0xff9e54,
    sunIntensity: 3.25,
    hemiSky: 0x6f84b4,
    hemiGround: 0x453b34,
    hemiIntensity: 0.58,
    fillColor: 0x6e8ac2,
    fillIntensity: 0.34,
    zenith: new THREE.Color(0x1a305b),
    horizon: new THREE.Color(0xe88f64),
    groundTint: new THREE.Color(0x333642),
    sunGlowColor: new THREE.Color(0xffb166),
    fogColor: 0xc28973,
    fogDensity: 0.00054,
    exposure: 1.14,
    cloudTint: new THREE.Color(0xffbe96),
    cloudOpacity: 0.56,
    envIntensity: 0.52,
    bloomStrength: 0.22,
    nightFactor: 0.88,
  },
};

export interface SkySystem {
  setTimeOfDay: (tod: TimeOfDay) => void;
  update: (timeSec: number, cameraPos: THREE.Vector3) => void;
  getNightFactor: () => number;
  getCurrentTod: () => TimeOfDay;
}

export function createSkySystem(rig: SceneRig, onNightFactor?: (n: number) => void): SkySystem {
  const { scene, renderer, sunLight, hemiLight, fillLight, fog } = rig;
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  let envRT: THREE.WebGLRenderTarget | null = null;

  const uniforms = {
    uSunDir: { value: new THREE.Vector3(0.58, 0.54, 0.60).normalize() },
    uZenith: { value: TOD_PRESETS.day.zenith.clone() },
    uHorizon: { value: TOD_PRESETS.day.horizon.clone() },
    uGround: { value: TOD_PRESETS.day.groundTint.clone() },
    uSunGlow: { value: TOD_PRESETS.day.sunGlowColor.clone() },
    uCloudTint: { value: TOD_PRESETS.day.cloudTint.clone() },
    uCloudOpacity: { value: TOD_PRESETS.day.cloudOpacity },
    uTime: { value: 0 },
  };

  const skyGeo = new THREE.SphereGeometry(2800, 32, 18);
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms,
    vertexShader: /* glsl */ `
      varying vec3 vWorldDir;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldDir = normalize(position);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uSunDir;
      uniform vec3 uZenith;
      uniform vec3 uHorizon;
      uniform vec3 uGround;
      uniform vec3 uSunGlow;
      uniform vec3 uCloudTint;
      uniform float uCloudOpacity;
      uniform float uTime;
      varying vec3 vWorldDir;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }
      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        float a = hash(i);
        float b = hash(i + vec2(1.0, 0.0));
        float c = hash(i + vec2(0.0, 1.0));
        float d = hash(i + vec2(1.0, 1.0));
        return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
      }
      float fbm(vec2 p) {
        float v = 0.0;
        float a = 0.5;
        mat2 m = mat2(0.8, 0.6, -0.6, 0.8);
        for (int i = 0; i < 4; i++) {
          v += a * noise(p);
          p = m * p * 2.08;
          a *= 0.48;
        }
        return v;
      }

      void main() {
        vec3 d = normalize(vWorldDir);
        float h = d.y;

        // Crisp Rayleigh sky gradient with warm luminous horizon haze
        float skyT = pow(clamp(h, 0.0, 1.0), 0.52);
        vec3 col = mix(uHorizon, uZenith, skyT);
        col = mix(col, uHorizon * 1.08, exp(-max(h, 0.0) * 14.0) * 0.42);
        if (h < 0.0) {
          col = mix(uHorizon, uGround, clamp(-h * 3.5, 0.0, 1.0));
        }

        // Mie forward scattering + sun disc
        float mu = max(dot(d, normalize(uSunDir)), 0.0);
        col += uSunGlow * pow(mu, 8.0) * 0.24;
        col += uSunGlow * pow(mu, 88.0) * 0.65;
        float disc = smoothstep(0.99935, 0.99972, mu);
        col = mix(col, vec3(1.0, 0.97, 0.90) * 2.2, disc * step(-0.02, h));

        // Crisp layered fair-weather cumulus clouds with bright sunlit edges
        if (h > 0.025) {
          vec2 uv = d.xz / (h + 0.19) * 1.75;
          float n1 = fbm(uv + vec2(uTime * 0.007, uTime * 0.003));
          float n2 = fbm(uv * 2.8 - vec2(uTime * 0.011, 0.0));
          float cov = smoothstep(0.51, 0.79, n1 * 0.72 + n2 * 0.28);
          float detail = smoothstep(0.35, 0.85, n2 + mu * 0.28);
          float horizonFade = smoothstep(0.025, 0.20, h);
          vec3 cloudShadow = mix(uHorizon * 0.84, vec3(0.76, 0.83, 0.92), 0.55);
          vec3 cloudLit = uCloudTint * (1.06 + pow(mu, 4.0) * 0.22);
          vec3 cloudCol = mix(cloudShadow, cloudLit, 0.38 + detail * 0.62);
          col = mix(col, cloudCol, cov * horizonFade * uCloudOpacity);
        }

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });

  const skyMesh = new THREE.Mesh(skyGeo, skyMat);
  skyMesh.frustumCulled = false;
  scene.add(skyMesh);

  let currentTod: TimeOfDay = 'day';
  let currentNight = 0;

  // Dedicated mini sky scene for PMREM baking (excludes campus geometry)
  const bakeScene = new THREE.Scene();
  const bakeSky = new THREE.Mesh(skyGeo, skyMat);
  bakeScene.add(bakeSky);

  const bakeEnv = () => {
    if (envRT) envRT.dispose();
    envRT = pmrem.fromScene(bakeScene, 0.024, 0.1, 3500);
    scene.environment = envRT.texture;
  };

  const setTimeOfDay = (tod: TimeOfDay) => {
    currentTod = tod;
    const cfg = TOD_PRESETS[tod];
    const elev = THREE.MathUtils.degToRad(cfg.sunElevDeg);
    const az = THREE.MathUtils.degToRad(cfg.sunAzimDeg);
    // Azimuth CW from North (-Z): x = sin(az)*cos(elev), z = -cos(az)*cos(elev)
    const dir = new THREE.Vector3(
      Math.sin(az) * Math.cos(elev),
      Math.sin(elev),
      -Math.cos(az) * Math.cos(elev)
    ).normalize();

    uniforms.uSunDir.value.copy(dir);
    uniforms.uZenith.value.copy(cfg.zenith);
    uniforms.uHorizon.value.copy(cfg.horizon);
    uniforms.uGround.value.copy(cfg.groundTint);
    uniforms.uSunGlow.value.copy(cfg.sunGlowColor);
    uniforms.uCloudTint.value.copy(cfg.cloudTint);
    uniforms.uCloudOpacity.value = cfg.cloudOpacity;

    sunLight.color.setHex(cfg.sunColor);
    sunLight.intensity = cfg.sunIntensity;
    sunLight.position.copy(sunLight.target.position).addScaledVector(dir, 380);

    hemiLight.color.setHex(cfg.hemiSky);
    hemiLight.groundColor.setHex(cfg.hemiGround);
    hemiLight.intensity = cfg.hemiIntensity;

    fillLight.color.setHex(cfg.fillColor);
    fillLight.intensity = cfg.fillIntensity;

    fog.color.setHex(cfg.fogColor);
    fog.density = cfg.fogDensity;
    renderer.toneMappingExposure = cfg.exposure;
    scene.environmentIntensity = cfg.envIntensity;
    rig.setBloomStrength(cfg.bloomStrength);

    currentNight = cfg.nightFactor;
    onNightFactor?.(currentNight);

    bakeEnv();
  };

  setTimeOfDay('day');

  return {
    setTimeOfDay,
    update: (timeSec: number, cameraPos: THREE.Vector3) => {
      uniforms.uTime.value = timeSec;
      skyMesh.position.copy(cameraPos);
    },
    getNightFactor: () => currentNight,
    getCurrentTod: () => currentTod,
  };
}
