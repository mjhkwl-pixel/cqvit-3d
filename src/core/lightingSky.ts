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
  gradeContrast: number;
  gradeSaturation: number;
  gradeLift: [number, number, number];
  gradeGain: [number, number, number];
}

const TOD_PRESETS: Record<TimeOfDay, TodConfig> = {
  dawn: {
    sunElevDeg: 18,
    sunAzimDeg: 108,
    sunColor: 0xffcda0,
    sunIntensity: 2.95,
    hemiSky: 0xb2cae6,
    hemiGround: 0x76695c,
    hemiIntensity: 0.56,
    fillColor: 0xb2c4dc,
    fillIntensity: 0.18,
    zenith: new THREE.Color(0x3a64a2),
    horizon: new THREE.Color(0xf0cab4),
    groundTint: new THREE.Color(0xcbc0ba),
    sunGlowColor: new THREE.Color(0xffd0a2),
    fogColor: 0xdfcabf,
    fogDensity: 0.00018,
    exposure: 1.09,
    cloudTint: new THREE.Color(0xffe8d8),
    cloudOpacity: 0.52,
    envIntensity: 0.44,
    bloomStrength: 0.15,
    nightFactor: 0.46,
    gradeContrast: 1.08,
    gradeSaturation: 1.06,
    gradeLift: [0.006, 0.004, 0.008],
    gradeGain: [1.02, 1.00, 0.97],
  },
  day: {
    sunElevDeg: 38,
    sunAzimDeg: 132, // Crisp architectural SE diagonal light sculpting louvers, stairs, arches & colonnades
    sunColor: 0xfff2dc,
    sunIntensity: 3.10,
    hemiSky: 0xc8dcf0, // Natural airy skylight — keeps concrete neutral grey instead of vivid blue!
    hemiGround: 0x8a7e6e, // Warm natural ground bounce into shaded overhangs & eaves
    hemiIntensity: 0.50,
    fillColor: 0xd4dfec,
    fillIntensity: 0.14,
    zenith: new THREE.Color(0x3876c8),
    horizon: new THREE.Color(0xe3edf5),
    groundTint: new THREE.Color(0xd2e0ec),
    sunGlowColor: new THREE.Color(0xfff4d8),
    fogColor: 0xd8e4ef,
    fogDensity: 0.00016,
    exposure: 1.05,
    cloudTint: new THREE.Color(0xffffff),
    cloudOpacity: 0.60,
    envIntensity: 0.42,
    bloomStrength: 0.07,
    nightFactor: 0.0,
    gradeContrast: 1.08,
    gradeSaturation: 1.05,
    gradeLift: [0.0, 0.0, 0.0],
    gradeGain: [1.015, 1.005, 0.985],
  },
  dusk: {
    sunElevDeg: 11,
    sunAzimDeg: 250, // Golden-hour WSW raking light
    sunColor: 0xffa45e,
    sunIntensity: 3.15,
    hemiSky: 0x8ea2c6, // Clean twilight blue-hour skylight keeping grass & architecture crisp and readable
    hemiGround: 0x625347,
    hemiIntensity: 0.64,
    fillColor: 0x8ca0c4,
    fillIntensity: 0.24,
    zenith: new THREE.Color(0x213a6c),
    horizon: new THREE.Color(0xea9a70),
    groundTint: new THREE.Color(0x3e475c),
    sunGlowColor: new THREE.Color(0xffb873),
    fogColor: 0xc89a84,
    fogDensity: 0.00018,
    exposure: 1.18,
    cloudTint: new THREE.Color(0xffcca8),
    cloudOpacity: 0.56,
    envIntensity: 0.52,
    bloomStrength: 0.21,
    nightFactor: 0.85,
    gradeContrast: 1.09,
    gradeSaturation: 1.08,
    gradeLift: [0.008, 0.007, 0.014],
    gradeGain: [1.03, 1.00, 0.96],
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
    uNightFactor: { value: TOD_PRESETS.day.nightFactor },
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
      uniform float uNightFactor;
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
        vec3 sunDir = normalize(uSunDir);
        float h = d.y;

        // Crisp Rayleigh sky gradient with warm luminous horizon haze
        float skyT = pow(clamp(h, 0.0, 1.0), 0.52);
        vec3 col = mix(uHorizon, uZenith, skyT);
        col = mix(col, uHorizon * 1.08, exp(-max(h, 0.0) * 14.0) * 0.42);
        if (h < 0.0) {
          col = mix(uHorizon, uGround, clamp(-h * 3.5, 0.0, 1.0));
        }

        // Azimuthal horizon warming near low sun during golden hour / dawn
        float mu = max(dot(d, sunDir), 0.0);
        float horizonBand = exp(-max(h, 0.0) * 9.5) * step(-0.08, h);
        col += uSunGlow * horizonBand * pow(mu, 2.2) * (0.14 + uNightFactor * 0.24);

        // Mie forward scattering + solar disc
        col += uSunGlow * pow(mu, 8.0) * 0.26;
        col += uSunGlow * pow(mu, 88.0) * 0.68;
        float disc = smoothstep(0.99932, 0.99972, mu);
        col = mix(col, vec3(1.0, 0.97, 0.90) * 2.3, disc * step(-0.02, h));

        // Subtle twilight stars & crescent-tinted moon opposite the low sun
        float starMask = smoothstep(0.32, 0.85, uNightFactor) * smoothstep(0.10, 0.44, h);
        if (starMask > 0.01) {
          vec2 suv = d.xz / (h + 0.35) * 95.0;
          vec2 cell = floor(suv);
          vec2 f = fract(suv) - 0.5;
          float rnd = hash(cell);
          if (rnd > 0.985) {
            vec2 jitter = (vec2(hash(cell + 17.3), hash(cell + 43.1)) - 0.5) * 0.6;
            float dist = length(f - jitter);
            float twinkle = 0.72 + 0.28 * sin(uTime * (1.8 + rnd * 3.5) + rnd * 62.8);
            float star = smoothstep(0.13, 0.02, dist) * twinkle;
            vec3 starCol = mix(vec3(0.84, 0.92, 1.0), vec3(1.0, 0.94, 0.82), fract(rnd * 37.0));
            col += starCol * star * starMask * 0.95;
          }
          // Soft lunar disc & atmospheric ring on the high opposite sky dome
          vec3 moonDir = normalize(vec3(-sunDir.x * 0.85, max(0.32, -sunDir.y + 0.58), -sunDir.z * 0.85));
          float mmu = max(dot(d, moonDir), 0.0);
          col += vec3(0.76, 0.84, 1.0) * pow(mmu, 26.0) * 0.22 * starMask;
          float moonDisc = smoothstep(0.99945, 0.99968, mmu);
          float moonShadow = smoothstep(0.99935, 0.99965, dot(d, normalize(moonDir + vec3(0.014, 0.008, 0.0))));
          float crescent = clamp(moonDisc * (1.0 - moonShadow * 0.72), 0.0, 1.0);
          col += vec3(1.0, 0.98, 0.92) * crescent * 1.35 * smoothstep(0.36, 0.82, uNightFactor);
        }

        // High-altitude wispy cirrus streaks catching dawn/dusk rim glow
        if (h > 0.03) {
          vec2 cuv = d.xz / (h + 0.24) * 0.95;
          float c1 = fbm(vec2(cuv.x * 2.2 + uTime * 0.004, cuv.y * 0.55 - uTime * 0.002));
          float cirrus = smoothstep(0.56, 0.84, c1) * smoothstep(0.03, 0.24, h);
          vec3 cirrusCol = mix(uCloudTint, uSunGlow * 1.15, uNightFactor * 0.55 + pow(mu, 3.0) * 0.35);
          col = mix(col, cirrusCol, cirrus * uCloudOpacity * 0.28);
        }

        // Crisp layered fair-weather cumulus clouds with bright sunlit rims & shadow underbelly
        if (h > 0.025) {
          vec2 uv = d.xz / (h + 0.19) * 1.75;
          float n1 = fbm(uv + vec2(uTime * 0.007, uTime * 0.003));
          float n2 = fbm(uv * 2.8 - vec2(uTime * 0.011, 0.0));
          float cov = smoothstep(0.50, 0.78, n1 * 0.72 + n2 * 0.28);
          // Offset sample toward sun for subtle self-shadowing across cloud puffs
          vec2 sunOff = normalize(sunDir.xz + vec2(1e-4)) * 0.09;
          float nSun = fbm(uv + sunOff + vec2(uTime * 0.007, uTime * 0.003));
          float litEdge = clamp(0.52 + (n1 - nSun) * 2.4 + mu * 0.34, 0.0, 1.0);
          float detail = smoothstep(0.35, 0.85, n2 + mu * 0.28);
          float horizonFade = smoothstep(0.025, 0.20, h);
          vec3 cloudShadow = mix(uHorizon * 0.76, vec3(0.56, 0.65, 0.80), 0.48 + uNightFactor * 0.25);
          vec3 cloudLit = uCloudTint * (1.06 + pow(mu, 4.0) * 0.28);
          vec3 cloudCol = mix(cloudShadow, cloudLit, clamp(litEdge * 0.62 + detail * 0.38, 0.0, 1.0));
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
    uniforms.uNightFactor.value = cfg.nightFactor;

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
    rig.setGrade({
      contrast: cfg.gradeContrast,
      saturation: cfg.gradeSaturation,
      lift: cfg.gradeLift,
      gain: cfg.gradeGain,
    });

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
