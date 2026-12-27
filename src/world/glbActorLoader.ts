import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { clone as cloneSkinned } from 'three/examples/jsm/utils/SkeletonUtils.js';

export interface ModelSlotConfig {
  file: string;
  targetLength?: number;
  targetHeight?: number;
  rotY?: number;
  yOffset?: number;
  walkClip?: string;
  paintKeywords?: string[];
  /** Optional [hMinDeg, hMaxDeg, sMin] HSV mask to swap baked atlas paint into realistic fleet colors without affecting trim/tires/lights. */
  paintHueRange?: [number, number, number];
  /** Optional automotive clearcoat sheen applied to body PBR material (0..1). */
  clearcoat?: number;
}

export type ModelSlotSpec = string | ModelSlotConfig;

export interface ModelsManifest {
  sedan?: ModelSlotSpec;
  suv?: ModelSlotSpec;
  scooter?: ModelSlotSpec;
  student?: ModelSlotSpec;
  student2?: ModelSlotSpec;
  student3?: ModelSlotSpec;
  student4?: ModelSlotSpec;
  student5?: ModelSlotSpec;
  student6?: ModelSlotSpec;
  student7?: ModelSlotSpec;
}

export interface LoadedActorAsset {
  template: THREE.Group;
  animations: THREE.AnimationClip[];
  spec: ModelSlotConfig;
  /** Pre-sampled pixel buffer for fast masked HSV recoloring of baked atlas body paint. */
  recolorSource?: {
    baseMat: THREE.MeshStandardMaterial;
    canvas: HTMLCanvasElement;
    srcData: Uint8ClampedArray;
    avgLum: number;
    maskIndices: Uint32Array;
    maskWeights: Float32Array;
    cache: Map<number, THREE.Material>;
  };
}

let manifestPromise: Promise<ModelsManifest> | null = null;
const assetCache = new Map<string, Promise<LoadedActorAsset | null>>();
const gltfLoader = new GLTFLoader();

function normalizeSpec(raw: ModelSlotSpec | undefined): ModelSlotConfig | null {
  if (!raw) return null;
  if (typeof raw === 'string') return raw.trim() ? { file: raw.trim() } : null;
  if (!raw.file || !raw.file.trim()) return null;
  return { ...raw, file: raw.file.trim() };
}

/** Load optional /models/manifest.json once (returns {} silently when absent or empty). */
export function loadModelsManifest(): Promise<ModelsManifest> {
  if (!manifestPromise) {
    manifestPromise = fetch('./models/manifest.json', { cache: 'no-cache' })
      .then((res) => (res.ok ? res.json() : {}))
      .then((data) => (data && typeof data === 'object' ? (data as ModelsManifest) : {}))
      .catch(() => ({}));
  }
  return manifestPromise;
}

function rgbToHsvDeg(r: number, g: number, b: number): [number, number, number] {
  const rf = r / 255, gf = g / 255, bf = b / 255;
  const max = Math.max(rf, gf, bf), min = Math.min(rf, gf, bf);
  const d = max - min;
  let h = 0;
  if (d > 1e-5) {
    if (max === rf) h = ((gf - bf) / d + (gf < bf ? 6 : 0)) * 60;
    else if (max === gf) h = ((bf - rf) / d + 2) * 60;
    else h = ((rf - gf) / d + 4) * 60;
  }
  return [h, max > 1e-5 ? d / max : 0, max];
}

function buildRecolorSource(root: THREE.Object3D, range: [number, number, number]): LoadedActorAsset['recolorSource'] | undefined {
  let targetMat: THREE.MeshStandardMaterial | null = null;
  root.traverse((obj) => {
    if (targetMat || !(obj as THREE.Mesh).isMesh) return;
    const mats = Array.isArray((obj as THREE.Mesh).material)
      ? ((obj as THREE.Mesh).material as THREE.Material[])
      : [(obj as THREE.Mesh).material as THREE.Material];
    for (const m of mats) {
      if (m && 'map' in m && (m as THREE.MeshStandardMaterial).map && /body/i.test(m.name || '')) {
        targetMat = m as THREE.MeshStandardMaterial;
        break;
      }
    }
  });
  if (!targetMat) return undefined;
  const mat = targetMat as THREE.MeshStandardMaterial;
  const img = mat.map?.image as HTMLImageElement | ImageBitmap | HTMLCanvasElement | undefined;
  if (!img || !('width' in img) || img.width < 32) return undefined;

  // Work at max 1024px for crisp visuals & instant per-color synthesis
  const scale = Math.min(1, 1024 / Math.max(img.width, img.height));
  const w = Math.max(1, Math.round(img.width * scale));
  const h = Math.max(1, Math.round(img.height * scale));
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return undefined;
  ctx.drawImage(img as CanvasImageSource, 0, 0, w, h);
  const srcData = ctx.getImageData(0, 0, w, h).data;

  const [hMin, hMax, sMin] = range;
  const idxList: number[] = [];
  const wList: number[] = [];
  let lumSum = 0;
  let lumCnt = 0;
  for (let i = 0; i < srcData.length; i += 4) {
    const r = srcData[i], g = srcData[i + 1], b = srcData[i + 2];
    const [deg, sat, val] = rgbToHsvDeg(r, g, b);
    if (val < 0.14 || sat < sMin * 0.72) continue;
    const inside = deg >= hMin && deg <= hMax;
    const edge = deg >= hMin - 12 && deg <= hMax + 12;
    if (!edge) continue;
    const hw = inside ? 1.0 : 1.0 - Math.min(Math.abs(deg - hMin), Math.abs(deg - hMax)) / 12;
    const sw = sat >= sMin ? 1.0 : (sat - sMin * 0.72) / (sMin * 0.28);
    const weight = Math.max(0, Math.min(1, hw * sw));
    if (weight < 0.05) continue;
    idxList.push(i);
    wList.push(weight);
    if (weight > 0.8) {
      lumSum += 0.299 * r + 0.587 * g + 0.114 * b;
      lumCnt++;
    }
  }
  if (idxList.length < 100 || lumCnt === 0) return undefined;
  return {
    baseMat: mat,
    canvas,
    srcData: new Uint8ClampedArray(srcData),
    avgLum: Math.max(40, lumSum / lumCnt),
    maskIndices: Uint32Array.from(idxList),
    maskWeights: Float32Array.from(wList),
    cache: new Map<number, THREE.Material>(),
  };
}

function getRecoloredBodyMat(asset: LoadedActorAsset, hex: number): THREE.Material | null {
  const rs = asset.recolorSource;
  if (!rs) return null;
  if (rs.cache.has(hex)) return rs.cache.get(hex)!;

  const w = rs.canvas.width, h = rs.canvas.height;
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d')!;
  const out = new Uint8ClampedArray(rs.srcData);
  const tr = (hex >> 16) & 255;
  const tg = (hex >> 8) & 255;
  const tb = hex & 255;
  const { maskIndices, maskWeights, avgLum } = rs;

  for (let k = 0; k < maskIndices.length; k++) {
    const i = maskIndices[k];
    const wt = maskWeights[k];
    const r0 = out[i], g0 = out[i + 1], b0 = out[i + 2];
    const lum = 0.299 * r0 + 0.587 * g0 + 0.114 * b0;
    const shade = Math.max(0.35, Math.min(1.28, lum / avgLum));
    const nr = Math.min(255, tr * shade);
    const ng = Math.min(255, tg * shade);
    const nb = Math.min(255, tb * shade);
    out[i] = r0 + (nr - r0) * wt;
    out[i + 1] = g0 + (ng - g0) * wt;
    out[i + 2] = b0 + (nb - b0) * wt;
  }
  ctx.putImageData(new ImageData(out, w, h), 0, 0);
  const tex = new THREE.CanvasTexture(c);
  tex.flipY = rs.baseMat.map?.flipY ?? false;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;

  const mat = rs.baseMat.clone();
  mat.map = tex;
  mat.needsUpdate = true;
  rs.cache.set(hex, mat);
  return mat;
}

/**
 * Load a local GLB asset listed in manifest.json, auto-scale to campus metres,
 * align bottom to Y=0, center XZ, and configure shadows + PBR env reflections.
 */
export function loadActorSlot(
  slot: keyof ModelsManifest,
  defaults: { targetLength?: number; targetHeight?: number; envMapIntensity?: number }
): Promise<LoadedActorAsset | null> {
  if (assetCache.has(slot)) return assetCache.get(slot)!;

  const p = loadModelsManifest().then(async (manifest) => {
    const spec = normalizeSpec(manifest[slot]);
    if (!spec) return null;
    const url = spec.file.startsWith('http') || spec.file.startsWith('/') || spec.file.startsWith('./')
      ? spec.file
      : `./models/${spec.file}`;

    try {
      const gltf = await gltfLoader.loadAsync(url);
      const root = gltf.scene;
      if (spec.rotY) root.rotation.y += spec.rotY;

      const box = new THREE.Box3().setFromObject(root);
      const size = box.getSize(new THREE.Vector3());
      let scale = 1;
      const targetLen = spec.targetLength ?? defaults.targetLength;
      const targetH = spec.targetHeight ?? defaults.targetHeight;
      if (targetH && size.y > 1e-4) {
        scale = targetH / size.y;
      } else if (targetLen) {
        const horiz = Math.max(size.x, size.z);
        if (horiz > 1e-4) scale = targetLen / horiz;
      }
      root.scale.multiplyScalar(scale);

      const scaledBox = new THREE.Box3().setFromObject(root);
      const center = scaledBox.getCenter(new THREE.Vector3());
      root.position.x -= center.x;
      root.position.z -= center.z;
      root.position.y -= scaledBox.min.y - (spec.yOffset ?? 0);

      const envI = defaults.envMapIntensity ?? 1.25;
      root.traverse((obj) => {
        if (!(obj as THREE.Mesh).isMesh) return;
        const mesh = obj as THREE.Mesh;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        const upgrade = (m: THREE.Material): THREE.Material => {
          if (!m) return m;
          const std = m as THREE.MeshStandardMaterial;
          if ('envMapIntensity' in std) {
            std.envMapIntensity = Math.max(std.envMapIntensity ?? 1, envI);
          }
          // Subtle automotive clearcoat on body PBR materials when requested
          if (spec.clearcoat && /body_pbr/i.test(m.name || '') && std.isMeshStandardMaterial) {
            const phys = new THREE.MeshPhysicalMaterial({
              name: m.name,
              color: std.color.clone(),
              map: std.map,
              normalMap: std.normalMap,
              roughnessMap: std.roughnessMap,
              metalnessMap: std.metalnessMap,
              roughness: Math.min(std.roughness, 0.36),
              metalness: Math.max(std.metalness, 0.28),
              clearcoat: spec.clearcoat,
              clearcoatRoughness: 0.12,
              envMapIntensity: envI,
            });
            return phys;
          }
          return m;
        };
        mesh.material = Array.isArray(mesh.material) ? mesh.material.map(upgrade) : upgrade(mesh.material);
      });

      const template = new THREE.Group();
      template.add(root);
      const recolorSource = spec.paintHueRange ? buildRecolorSource(root, spec.paintHueRange) : undefined;
      return { template, animations: gltf.animations ?? [], spec, recolorSource };
    } catch (err) {
      console.warn(`[glbActorLoader] Failed to load slot "${slot}" (${url}):`, err);
      return null;
    }
  });

  assetCache.set(slot, p);
  return p;
}

/** Clone a loaded actor (safe for both static and SkinnedMesh GLBs). */
export function cloneActor(asset: LoadedActorAsset): THREE.Group {
  return cloneSkinned(asset.template) as THREE.Group;
}

/** Apply either masked HSV atlas recoloring (paintHueRange) or material-name tinting (paintKeywords). */
export function applyPaintTint(asset: LoadedActorAsset, group: THREE.Object3D, hex: number, keywords?: string[]) {
  if (asset.recolorSource) {
    const newMat = getRecoloredBodyMat(asset, hex);
    if (newMat) {
      const targetName = asset.recolorSource.baseMat.name;
      const secondaryCache = new Map<THREE.Material, THREE.Material>();
      group.traverse((obj) => {
        if (!(obj as THREE.Mesh).isMesh) return;
        const mesh = obj as THREE.Mesh;
        const swap = (m: THREE.Material): THREE.Material => {
          if (!m) return m;
          if (m.name === targetName) return newMat;
          // Match auxiliary solid-color paint parts (e.g. SUV spare tire cover, scooter fender/headlight cowl)
          const std = m as THREE.MeshStandardMaterial;
          if (/paint/i.test(m.name || '') && !std.map && 'color' in std) {
            if (!secondaryCache.has(m)) {
              const cloned = std.clone();
              cloned.color.setHex(hex);
              secondaryCache.set(m, cloned);
            }
            return secondaryCache.get(m)!;
          }
          return m;
        };
        mesh.material = Array.isArray(mesh.material) ? mesh.material.map(swap) : swap(mesh.material);
      });
      return;
    }
  }
  if (!keywords || keywords.length === 0) return;
  const lowered = keywords.map((k) => k.toLowerCase());
  const tinted = new Map<THREE.Material, THREE.Material>();

  group.traverse((obj) => {
    if (!(obj as THREE.Mesh).isMesh) return;
    const mesh = obj as THREE.Mesh;
    const swap = (m: THREE.Material): THREE.Material => {
      if (!m || !('color' in m)) return m;
      const name = (m.name || '').toLowerCase();
      const meshName = (mesh.name || '').toLowerCase();
      if (!lowered.some((kw) => name.includes(kw) || meshName.includes(kw))) return m;
      if (!tinted.has(m)) {
        const cloned = m.clone();
        (cloned as THREE.MeshStandardMaterial).color.setHex(hex);
        tinted.set(m, cloned);
      }
      return tinted.get(m)!;
    };
    mesh.material = Array.isArray(mesh.material) ? mesh.material.map(swap) : swap(mesh.material);
  });
}

/** Pick walk animation clip by explicit name, `/walk/i`, or fallback to first clip. */
export function pickWalkClip(asset: LoadedActorAsset): THREE.AnimationClip | null {
  if (!asset.animations.length) return null;
  if (asset.spec.walkClip) {
    const q = asset.spec.walkClip.toLowerCase();
    const exact = asset.animations.find((c) => c.name.toLowerCase() === q)
      ?? asset.animations.find((c) => c.name.toLowerCase().includes(q));
    if (exact) return exact;
  }
  return asset.animations.find((c) => /walk/i.test(c.name)) ?? asset.animations[0];
}
