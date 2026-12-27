import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';

const GradeShader = {
  uniforms: {
    tDiffuse: { value: null },
    uContrast: { value: 1.07 },
    uSaturation: { value: 1.06 },
    uVignette: { value: 0.08 },
    uLift: { value: new THREE.Vector3(0.0, 0.0, 0.0) },
    uGain: { value: new THREE.Vector3(1.0, 1.0, 1.0) },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform float uContrast;
    uniform float uSaturation;
    uniform float uVignette;
    uniform vec3 uLift;
    uniform vec3 uGain;
    varying vec2 vUv;
    void main() {
      vec4 tex = texture2D(tDiffuse, vUv);
      vec3 col = max(tex.rgb, vec3(0.0));

      // Gentle per-time-of-day shadow lift & highlight tint (avoids smearing concrete blue!)
      float luma = dot(col, vec3(0.2126, 0.7152, 0.0722));
      col += uLift * (1.0 - smoothstep(0.0, 0.42, luma));
      col *= mix(vec3(1.0), uGain, smoothstep(0.35, 0.95, luma));

      // Smooth S-curve contrast in sRGB keeping shadow blacks crisp & whites unclipped
      vec3 centered = col - 0.5;
      col = clamp(col + centered * (uContrast - 1.0) * (1.0 - abs(centered) * 1.4), 0.0, 1.0);

      // Restrained natural saturation
      float g = dot(col, vec3(0.2126, 0.7152, 0.0722));
      col = clamp(mix(vec3(g), col, uSaturation), 0.0, 1.0);

      // Delicate optical edge vignette
      vec2 p = vUv - 0.5;
      float vig = 1.0 - dot(p, p) * uVignette * 2.0;
      col *= clamp(vig, 0.88, 1.0);

      gl_FragColor = vec4(col, tex.a);
    }
  `,
};

export interface SceneRig {
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  sunLight: THREE.DirectionalLight;
  hemiLight: THREE.HemisphereLight;
  fillLight: THREE.DirectionalLight;
  fog: THREE.FogExp2;
  maxAniso: number;
  updateShadowFollow: (focus: THREE.Vector3, mode: 'walk' | 'drone', altAboveGround?: number) => void;
  recordFrameMs: (ms: number) => void;
  render: () => void;
  setBloomStrength: (s: number) => void;
  setGrade: (opts: { contrast?: number; saturation?: number; lift?: [number, number, number]; gain?: [number, number, number] }) => void;
}

export function createSceneRig(canvas: HTMLCanvasElement): SceneRig {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: 'high-performance',
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;
  renderer.shadowMap.enabled = true;
  // PCFShadowMap honors shadow.radius for crisp yet natural soft penumbras (unlike PCFSoftShadowMap)
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  const fog = new THREE.FogExp2(0xd8e4ef, 0.00046);
  scene.fog = fog;

  const camera = new THREE.PerspectiveCamera(56, window.innerWidth / window.innerHeight, 0.25, 4200);

  // Lightweight HDR post-processing pipeline: half-res controlled bloom -> ACES OutputPass -> clean filmic grade
  const isTouch = window.matchMedia?.('(pointer: coarse)').matches || 'ontouchstart' in window;
  let currentDprCap = isTouch ? 1.75 : 2;
  const initW = Math.max(1, window.innerWidth);
  const initH = Math.max(1, window.innerHeight);
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloomPass = new UnrealBloomPass(
    new THREE.Vector2(Math.max(1, Math.floor(initW * 0.5)), Math.max(1, Math.floor(initH * 0.5))),
    0.07,
    0.38,
    0.92
  );
  composer.addPass(bloomPass);
  composer.addPass(new OutputPass());
  const gradePass = new ShaderPass(GradeShader);
  composer.addPass(gradePass);

  const applySize = () => {
    const w = Math.max(1, window.innerWidth);
    const h = Math.max(1, window.innerHeight);
    const dpr = Math.min(window.devicePixelRatio || 1, currentDprCap);
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h, false);
    composer.setPixelRatio(dpr);
    composer.setSize(w, h);
    bloomPass.resolution.set(Math.max(1, Math.floor(w * 0.5)), Math.max(1, Math.floor(h * 0.5)));
  };
  applySize();

  const shadowMapSize = isTouch ? 2048 : 4096;
  const sunLight = new THREE.DirectionalLight(0xfff1dc, 3.15);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(shadowMapSize, shadowMapSize);
  sunLight.shadow.bias = -0.00018;
  sunLight.shadow.normalBias = 0.022;
  sunLight.shadow.radius = 1.65;
  sunLight.shadow.camera.near = 10;
  sunLight.shadow.camera.far = 920;
  const d = 64;
  sunLight.shadow.camera.left = -d;
  sunLight.shadow.camera.right = d;
  sunLight.shadow.camera.top = d;
  sunLight.shadow.camera.bottom = -d;
  scene.add(sunLight);
  scene.add(sunLight.target);

  // Clean natural skylight & warm earth bounce (eliminates saturated blue shade cast!)
  const hemiLight = new THREE.HemisphereLight(0xc8dcf0, 0x867a6b, 0.50);
  scene.add(hemiLight);

  // Subtle neutral-cool atmospheric bounce from opposite horizon to keep shaded walls legible
  const fillLight = new THREE.DirectionalLight(0xd6e0ec, 0.14);
  fillLight.position.set(-220, 120, -180);
  scene.add(fillLight);

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    applySize();
  });

  const sunDir = new THREE.Vector3(0.58, 0.62, 0.53).normalize();
  const camFwd = new THREE.Vector3();
  const biasedFocus = new THREE.Vector3();
  const right = new THREE.Vector3();
  const up = new THREE.Vector3();
  const fwd = new THREE.Vector3();

  const updateShadowFollow = (focus: THREE.Vector3, mode: 'walk' | 'drone', altAboveGround?: number) => {
    sunDir.copy(sunLight.position).sub(sunLight.target.position).normalize();
    const alt = altAboveGround ?? (mode === 'walk' ? 2 : 35);
    // Size frustum dynamically by camera height so low-altitude drone shots stay razor sharp too!
    const halfSize =
      mode === 'walk' || alt < 14 ? 58 :
      alt < 36 ? 84 :
      alt < 75 ? 120 : 165;
    const cam = sunLight.shadow.camera;
    if (cam.right !== halfSize) {
      cam.left = -halfSize;
      cam.right = halfSize;
      cam.top = halfSize;
      cam.bottom = -halfSize;
      cam.updateProjectionMatrix();
    }

    // Shift shadow box forward along horizontal view direction so ~80% of texels cover what you actually see
    camera.getWorldDirection(camFwd);
    camFwd.y = 0;
    if (camFwd.lengthSq() > 1e-4) camFwd.normalize();
    const forwardBias = mode === 'walk' ? halfSize * 0.44 : halfSize * 0.30;
    biasedFocus.copy(focus).addScaledVector(camFwd, forwardBias);

    // Texel-snap shadow frustum in light space to eliminate shadow swimming
    const texel = (halfSize * 2) / shadowMapSize;
    fwd.copy(sunDir).negate();
    up.set(0, 1, 0);
    right.crossVectors(up, fwd).normalize();
    up.crossVectors(fwd, right).normalize();

    const rx = Math.round(biasedFocus.dot(right) / texel) * texel;
    const ry = Math.round(biasedFocus.dot(up) / texel) * texel;
    const rz = biasedFocus.dot(fwd);

    const snappedTarget = new THREE.Vector3()
      .addScaledVector(right, rx)
      .addScaledVector(up, ry)
      .addScaledVector(fwd, rz);

    sunLight.target.position.copy(snappedTarget);
    sunLight.position.copy(snappedTarget).addScaledVector(sunDir, 380);
  };

  // Smooth adaptive DPR guard for integrated/mobile GPUs
  const frameSamples: number[] = [];
  let lastDprAdjust = 0;
  const recordFrameMs = (ms: number) => {
    frameSamples.push(ms);
    if (frameSamples.length > 60) frameSamples.shift();
    const now = performance.now();
    if (frameSamples.length === 60 && now - lastDprAdjust > 4000) {
      const avg = frameSamples.reduce((a, b) => a + b, 0) / frameSamples.length;
      if (avg > 30 && currentDprCap > 1.2) {
        currentDprCap = currentDprCap > 1.5 ? 1.5 : 1.2;
        applySize();
        lastDprAdjust = now;
      }
    }
  };

  return {
    renderer,
    scene,
    camera,
    sunLight,
    hemiLight,
    fillLight,
    fog,
    maxAniso: Math.min(8, renderer.capabilities.getMaxAnisotropy()),
    updateShadowFollow,
    recordFrameMs,
    render: () => composer.render(),
    setBloomStrength: (s: number) => {
      bloomPass.strength = s;
    },
    setGrade: ({ contrast, saturation, lift, gain }) => {
      if (contrast !== undefined) gradePass.uniforms.uContrast.value = contrast;
      if (saturation !== undefined) gradePass.uniforms.uSaturation.value = saturation;
      if (lift !== undefined) gradePass.uniforms.uLift.value.set(lift[0], lift[1], lift[2]);
      if (gain !== undefined) gradePass.uniforms.uGain.value.set(gain[0], gain[1], gain[2]);
    },
  };
}
