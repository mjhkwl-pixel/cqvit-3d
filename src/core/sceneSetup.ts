import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';

export interface SceneRig {
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  sunLight: THREE.DirectionalLight;
  hemiLight: THREE.HemisphereLight;
  fillLight: THREE.DirectionalLight;
  fog: THREE.FogExp2;
  maxAniso: number;
  updateShadowFollow: (focus: THREE.Vector3, mode: 'walk' | 'drone') => void;
  recordFrameMs: (ms: number) => void;
  render: () => void;
  setBloomStrength: (s: number) => void;
}

const GradeShader = {
  uniforms: {
    tDiffuse: { value: null },
    uContrast: { value: 1.04 },
    uSaturation: { value: 1.11 },
    uVignette: { value: 0.11 },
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
    varying vec2 vUv;
    void main() {
      vec4 tex = texture2D(tDiffuse, vUv);
      vec3 col = tex.rgb;

      // Subtle architectural warm-highlight / cool-shadow split tone
      float luma = dot(col, vec3(0.299, 0.587, 0.114));
      col += mix(vec3(-0.012, -0.004, 0.014), vec3(0.014, 0.006, -0.008), smoothstep(0.18, 0.85, luma));

      // Mild S-curve contrast around mid-grey without clipping whites
      col = clamp((col - 0.5) * uContrast + 0.5, 0.0, 1.0);

      // Gentle saturation boost for foliage, terracotta track & sky blue
      float g = dot(col, vec3(0.299, 0.587, 0.114));
      col = clamp(mix(vec3(g), col, uSaturation), 0.0, 1.0);

      // Subtle optical corner vignette
      vec2 p = vUv - 0.5;
      float vig = 1.0 - dot(p, p) * uVignette * 2.2;
      col *= clamp(vig, 0.82, 1.0);

      gl_FragColor = vec4(col, tex.a);
    }
  `,
};

export function createSceneRig(canvas: HTMLCanvasElement): SceneRig {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: 'high-performance',
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const fog = new THREE.FogExp2(0xcfe0ee, 0.00048);
  scene.fog = fog;

  const camera = new THREE.PerspectiveCamera(56, window.innerWidth / window.innerHeight, 0.25, 4200);

  // Lightweight HDR post-processing pipeline: half-res subtle bloom -> ACES OutputPass -> mild grade
  const isTouch = window.matchMedia?.('(pointer: coarse)').matches || 'ontouchstart' in window;
  let currentDprCap = isTouch ? 1.75 : 2;
  const initW = Math.max(1, window.innerWidth);
  const initH = Math.max(1, window.innerHeight);
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloomPass = new UnrealBloomPass(
    new THREE.Vector2(Math.max(1, Math.floor(initW * 0.5)), Math.max(1, Math.floor(initH * 0.5))),
    0.13,
    0.32,
    0.96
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

  const sunLight = new THREE.DirectionalLight(0xffebd0, 3.85);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(2048, 2048);
  sunLight.shadow.bias = -0.00022;
  sunLight.shadow.normalBias = 0.032;
  sunLight.shadow.radius = 2.0;
  sunLight.shadow.camera.near = 10;
  sunLight.shadow.camera.far = 900;
  const d = 82;
  sunLight.shadow.camera.left = -d;
  sunLight.shadow.camera.right = d;
  sunLight.shadow.camera.top = d;
  sunLight.shadow.camera.bottom = -d;
  scene.add(sunLight);
  scene.add(sunLight.target);

  const hemiLight = new THREE.HemisphereLight(0x6ba0e6, 0x453c32, 0.46);
  scene.add(hemiLight);

  // Subtle cool valley bounce so shaded architectural faces keep crisp detail without washing out shadows
  const fillLight = new THREE.DirectionalLight(0x7ba8de, 0.22);
  fillLight.position.set(-220, 120, -180);
  scene.add(fillLight);

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    applySize();
  });

  const sunDir = new THREE.Vector3(0.58, 0.54, 0.60).normalize();
  const right = new THREE.Vector3();
  const up = new THREE.Vector3();
  const fwd = new THREE.Vector3();

  const updateShadowFollow = (focus: THREE.Vector3, mode: 'walk' | 'drone') => {
    sunDir.copy(sunLight.position).sub(sunLight.target.position).normalize();
    const halfSize = mode === 'walk' ? 78 : 185;
    const cam = sunLight.shadow.camera;
    if (cam.right !== halfSize) {
      cam.left = -halfSize;
      cam.right = halfSize;
      cam.top = halfSize;
      cam.bottom = -halfSize;
      cam.updateProjectionMatrix();
    }

    // Texel-snap shadow frustum in light space to eliminate shadow swimming
    const texel = (halfSize * 2) / 2048;
    fwd.copy(sunDir).negate();
    up.set(0, 1, 0);
    right.crossVectors(up, fwd).normalize();
    up.crossVectors(fwd, right).normalize();

    const rx = Math.round(focus.dot(right) / texel) * texel;
    const ry = Math.round(focus.dot(up) / texel) * texel;
    const rz = focus.dot(fwd);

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
  };
}
