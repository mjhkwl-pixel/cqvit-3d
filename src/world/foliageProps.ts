import * as THREE from 'three';
import { CampusHeightfield } from '../core/heightfield';
import { CAMPUS_BUILDINGS, CAMPUS_PLAZAS, CAMPUS_ROADS, SPORTS_VENUES, signedDistToCampusPoly } from '../data/campusData';
import { PbrMaterialSet } from '../materials/pbrLibrary';
import { createBulletinBoardTex, createWayfindingSignTex } from '../materials/signage';
import { AcAnchor, SolarAnchor } from './buildingBuilder';
import { buildCampusScooters, buildCampusStudents, buildCampusVehicles } from './actorsBuilder';

function seeded(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/** Realistic alpha-tested leaf cluster card texture (NO cartoon spheres!). */
function createLeafClusterTexture(aniso: number, hueTint: 'camphor' | 'ginkgo' | 'forest' | 'blossom'): THREE.CanvasTexture {
  const S = 256;
  const c = document.createElement('canvas');
  c.width = S;
  c.height = S;
  const ctx = c.getContext('2d')!;
  const rnd = seeded(hueTint === 'camphor' ? 101 : hueTint === 'ginkgo' ? 202 : hueTint === 'blossom' ? 404 : 303);

  ctx.clearRect(0, 0, S, S);
  const palette =
    hueTint === 'camphor'
      ? ['#2d4d24', '#39612d', '#497336', '#56803e', '#24401d']
      : hueTint === 'ginkgo'
      ? ['#7f9630', '#a9a632', '#cab33a', '#d8be48', '#688029']
      : hueTint === 'blossom'
      ? ['#edd4dc', '#e5b6c7', '#f5e8ec', '#d99bb3', '#52733a']
      : ['#244222', '#2f542a', '#3d6634', '#4d753f', '#1c351a'];

  // Subtle branching twig veins radiating from center-bottom
  ctx.strokeStyle = '#3b2e22';
  ctx.lineWidth = 4;
  for (let i = 0; i < 6; i++) {
    const ang = -Math.PI / 2 + (rnd() - 0.5) * 2.1;
    ctx.beginPath();
    ctx.moveTo(S * 0.5, S * 0.72);
    ctx.lineTo(S * 0.5 + Math.cos(ang) * 75, S * 0.72 + Math.sin(ang) * 85);
    ctx.stroke();
  }

  // Paint ~130 overlapping elliptical botanical leaves with shading variation
  for (let i = 0; i < 135; i++) {
    const r = Math.pow(rnd(), 0.62) * 96;
    const th = rnd() * Math.PI * 2;
    const lx = S * 0.5 + Math.cos(th) * r * 1.04;
    const ly = S * 0.48 + Math.sin(th) * r * 0.88;
    const lw = 11 + rnd() * 14;
    const lh = 5 + rnd() * 7;
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(rnd() * Math.PI);
    ctx.fillStyle = palette[Math.floor(rnd() * palette.length)];
    ctx.beginPath();
    ctx.ellipse(0, 0, lw, lh, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = aniso;
  return t;
}

/** Merge multiple BufferGeometries into one non-indexed attribute-compatible geometry. */
function mergeSimpleGeos(geos: THREE.BufferGeometry[]): THREE.BufferGeometry {
  let totalVerts = 0;
  const nonIndexed = geos.map((g) => (g.index ? g.toNonIndexed() : g));
  for (const g of nonIndexed) totalVerts += g.attributes.position.count;
  const pos = new Float32Array(totalVerts * 3);
  const norm = new Float32Array(totalVerts * 3);
  const uv = new Float32Array(totalVerts * 2);
  let offset = 0;
  for (const g of nonIndexed) {
    const n = g.attributes.position.count;
    pos.set(g.attributes.position.array as Float32Array, offset * 3);
    norm.set(g.attributes.normal.array as Float32Array, offset * 3);
    uv.set(g.attributes.uv.array as Float32Array, offset * 2);
    offset += n;
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  out.setAttribute('normal', new THREE.BufferAttribute(norm, 3));
  out.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return out;
}

/** Build reusable botanical tree geometry (trunk + limbs, AND separate layered leaf-card crown). */
function buildTreeArchetype() {
  const trunkParts: THREE.BufferGeometry[] = [];
  const mainTrunk = new THREE.CylinderGeometry(0.16, 0.34, 4.4, 6);
  mainTrunk.translate(0, 2.2, 0);
  trunkParts.push(mainTrunk);

  const limbAngles = [0.2, 2.2, 4.1];
  limbAngles.forEach((a, idx) => {
    const limb = new THREE.CylinderGeometry(0.06, 0.13, 2.4, 5);
    limb.translate(0, 1.2, 0);
    limb.rotateZ(0.45 + idx * 0.08);
    limb.rotateY(a);
    limb.translate(0, 3.3 + idx * 0.2, 0);
    trunkParts.push(limb);
  });

  // 12 intersecting curved alpha-tested leafy branch cards (natural airy crown silhouette)
  const leafCards: THREE.BufferGeometry[] = [];
  const cardConfigs: [number, number, number, number, number, number][] = [
    [0, 5.8, 0, 4.8, 4.2, 0.0],
    [0, 5.8, 0, 4.6, 4.0, 1.05],
    [0, 5.8, 0, 4.7, 4.1, 2.1],
    [1.3, 5.0, 0.8, 3.8, 3.3, 0.4],
    [-1.4, 5.1, 0.6, 3.9, 3.4, 1.8],
    [0.2, 5.0, -1.5, 3.8, 3.2, 2.7],
    [-0.9, 4.9, -1.2, 3.6, 3.1, 0.9],
    [1.1, 6.2, -0.7, 3.6, 3.1, 1.3],
    [-0.8, 6.4, 0.9, 3.5, 3.0, 2.4],
    [0, 6.8, 0, 3.8, 3.2, 0.5],
  ];
  for (const [cx, cy, cz, cw, ch, ry] of cardConfigs) {
    const p = new THREE.PlaneGeometry(cw, ch, 2, 2);
    // Slight dome bend so cards catch lighting smoothly from all angles
    const pos = p.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const px = pos.getX(i);
      const py = pos.getY(i);
      pos.setZ(i, -(px * px + py * py) * 0.09);
    }
    p.computeVertexNormals();
    p.rotateX(-0.22 + (ry % 0.4));
    p.rotateY(ry);
    p.translate(cx, cy, cz);
    leafCards.push(p);
  }

  return {
    trunkGeo: mergeSimpleGeos(trunkParts),
    crownGeo: mergeSimpleGeos(leafCards),
  };
}

function insideCampusExclusion(x: number, z: number): boolean {
  for (const b of CAMPUS_BUILDINGS) {
    const rad = THREE.MathUtils.degToRad(-b.rotDeg);
    const dx = x - b.x;
    const dz = z - b.z;
    const lx = dx * Math.cos(rad) - dz * Math.sin(rad);
    const lz = dx * Math.sin(rad) + dz * Math.cos(rad);
    if (Math.abs(lx) < b.w * 0.5 + 3.0 && Math.abs(lz) < b.d * 0.5 + 3.0) return true;
  }
  for (const s of SPORTS_VENUES) {
    const rad = THREE.MathUtils.degToRad(-s.rotDeg);
    const dx = x - s.x;
    const dz = z - s.z;
    const lx = dx * Math.cos(rad) - dz * Math.sin(rad);
    const lz = dx * Math.sin(rad) + dz * Math.cos(rad);
    if (Math.abs(lx) < s.w * 0.5 + 2.5 && Math.abs(lz) < s.d * 0.5 + 2.5) return true;
  }
  // Keep main south plaza esplanade, East Gate G03, plazas, oval garden, staircase, stepping-stone path & forklift base clear
  if (x > 2 && x < 48 && z > 72 && z < 345) return true;
  if (Math.hypot(x - 188, z - 86) < 12.5) return true;
  if (Math.abs(x - 36) < 15 && Math.abs(z + 270) < 9) return true;
  if (x > -17.5 && x < 2.5 && z > -206.5 && z < -199.5) return true;
  if (x > 98 && x < 152 && z > 128 && z < 204) return true;
  for (const p of CAMPUS_PLAZAS) {
    const rad = THREE.MathUtils.degToRad(-p.rotDeg);
    const dx = x - p.x;
    const dz = z - p.z;
    const lx = dx * Math.cos(rad) - dz * Math.sin(rad);
    const lz = dx * Math.sin(rad) + dz * Math.cos(rad);
    if (p.kind === 'oval') {
      if ((lx * lx) / (15.5 * 15.5) + (lz * lz) / (23.5 * 23.5) <= 1) return true;
    } else if (Math.abs(lx) < p.w * 0.5 + 1.5 && Math.abs(lz) < p.d * 0.5 + 1.5) {
      return true;
    }
  }
  return false;
}

function distToSegment(px: number, pz: number, ax: number, az: number, bx: number, bz: number): number {
  const vx = bx - ax;
  const vz = bz - az;
  const l2 = vx * vx + vz * vz || 1e-6;
  const t = Math.max(0, Math.min(1, ((px - ax) * vx + (pz - az) * vz) / l2));
  return Math.hypot(px - (ax + t * vx), pz - (az + t * vz));
}

function onCampusRoad(x: number, z: number, extraPad = 1.6): boolean {
  for (const r of CAMPUS_ROADS) {
    const half = r.width * 0.5 + extraPad;
    for (let i = 0; i < r.points.length - 1; i++) {
      const [ax, az] = r.points[i];
      const [bx, bz] = r.points[i + 1];
      if (distToSegment(x, z, ax, az, bx, bz) < half) return true;
    }
  }
  // Keep SW highway arterial intersection (-250..-100, 30..240) free of stray trees
  if (distToSegment(x, z, -110, 45, -162, 118) < 10.5) return true;
  if (distToSegment(x, z, -162, 118, -255, 200) < 10.5) return true;
  if (distToSegment(x, z, -108, -360, -110, 45) < 9.5) return true;
  return false;
}

export interface MovingCar {
  meshIdx: number;
  pathIdx: number;
  t: number;
  speed: number;
  dir: number;
}

export interface LiveWorldController {
  update: (timeSec: number, dt: number) => void;
  setNightFactor: (n: number) => void;
}

export function buildFoliageAndProps(
  scene: THREE.Scene,
  hf: CampusHeightfield,
  mats: PbrMaterialSet,
  solarAnchors: SolarAnchor[],
  acAnchors: AcAnchor[],
  aniso: number,
  getSurfaceY: (x: number, z: number) => number
): LiveWorldController {
  const rnd = seeded(2026);
  const { trunkGeo, crownGeo } = buildTreeArchetype();

  const windUniform = { value: 0 };
  const makeLeafMat = (kind: 'camphor' | 'ginkgo' | 'forest' | 'blossom') => {
    const mat = new THREE.MeshStandardMaterial({
      map: createLeafClusterTexture(aniso, kind),
      alphaTest: 0.42,
      side: THREE.DoubleSide,
      roughness: 0.85,
      metalness: 0.0,
    });
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.uWindTime = windUniform;
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nuniform float uWindTime;')
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
           #ifdef USE_INSTANCING
             float instPhase = instanceMatrix[3][0] * 0.13 + instanceMatrix[3][2] * 0.09;
           #else
             float instPhase = 0.0;
           #endif
           float swayMask = clamp((transformed.y - 3.2) * 0.25, 0.0, 1.0);
           transformed.x += sin(uWindTime * 1.35 + instPhase) * 0.14 * swayMask;
           transformed.z += cos(uWindTime * 1.05 + instPhase * 1.3) * 0.09 * swayMask;`
        );
    };
    return mat;
  };

  // Collect exact campus tree positions matching Esri z=18 avenues, orchard, hillside, & canyon rim!
  type TreeSpot = { x: number; z: number; scale: number; rot: number; kind: 0 | 1 | 2 | 3 };
  const spots: TreeSpot[] = [];

  const pushTree = (x: number, z: number, scale: number, kind: 0 | 1 | 2 | 3) => {
    if (signedDistToCampusPoly(x, z) > -2.8) return;
    if (insideCampusExclusion(x, z)) return;
    if (onCampusRoad(x, z, 1.4)) return;
    spots.push({ x, z, scale, rot: rnd() * Math.PI * 2, kind });
  };

  // 1. Twin boulevard tree avenues cleanly flanking R_east_spine (x=63-64) & South Axis Plaza!
  const pitCoords: [number, number][] = [];
  for (let z = 192; z <= 316; z += 11.5) {
    const roadX = 63 + ((z - 175) / 167) * 3;
    const lx = roadX - 7.1;
    const rx = roadX + 6.8;
    const lk: 0 | 1 | 3 = Math.round(z) % 3 === 0 ? 1 : 0;
    const rk: 0 | 1 | 3 = Math.round(z) % 2 === 0 ? 1 : 0;
    pushTree(lx, z, 0.92 + rnd() * 0.22, lk);
    pushTree(rx, z, 0.92 + rnd() * 0.22, rk);
    pitCoords.push([lx, z], [rx, z]);
  }
  // 2. Tree avenue along West Spine Road (strictly clear of road width!)
  for (let z = -220; z <= 60; z += 13) {
    pushTree(-11.5, z, 0.9 + rnd() * 0.25, z % 26 === 0 ? 1 : 0);
  }
  // 3. Lush photo-matched tree avenues around S03 basketball, S02 badminton, R_east_spine, East Gate rear & S01 stadium crest
  const eastRoadX = (z: number) => 76 + ((z - (-8)) / (46 - (-8))) * (67 - 76);
  for (let z = -30; z <= 48; z += 11) {
    // East edge of R_east_spine (clear of burgundy hedge + S03 basketball!)
    pushTree(eastRoadX(z) + 8.6, z, 0.86 + rnd() * 0.22, z % 22 === 0 ? 1 : 0);
    // West edge of R_east_spine (outside granite sidewalk + balustrade, clear of S02!)
    pushTree(eastRoadX(z) - 8.2, z, 0.78 + rnd() * 0.20, z % 33 === 0 ? 3 : 0);
  }
  // Dense rounded camphor row along EAST side of S03 basketball court in front of B09/B10 (photo exact!)
  for (let z = -34; z <= 46; z += 9.5) {
    const cxEast = 110 + (z - 10) * 0.23 + 21.8;
    pushTree(cxEast, z, 0.90 + rnd() * 0.22, 0);
  }
  // Framing camphor + purple-red blossom accents along S02 badminton court NW/W edge (photo exact!)
  for (const [bx, bz, bs, bk] of [
    [18, -18, 0.86, 0], [17, -6, 0.78, 3], [16, 8, 0.82, 0], [16, 22, 0.76, 3],
    [17, 34, 0.84, 0], [28, -24, 0.80, 0], [42, -26, 0.78, 3], [56, -24, 0.84, 0],
  ] as [number, number, number, 0 | 1 | 2 | 3][]) {
    pushTree(bx, bz, bs, bk);
  }
  // East Gate G03 rear boulevard along R_mid_cross (116,68 -> 178,86, photo exact!)
  for (let t = 0.08; t <= 0.92; t += 0.16) {
    const mx = 116 + (176 - 116) * t;
    const mz = 68 + (85 - 68) * t;
    pushTree(mx - 1.5, mz - 7.6, 0.86 + rnd() * 0.22, 0);
    pushTree(mx + 1.5, mz + 7.6, 0.84 + rnd() * 0.22, t > 0.6 ? 1 : 0);
  }
  // Trees cresting the east hillside behind B19 stadium sky-blue bleachers (photo exact!)
  for (let z = -242; z <= -112; z += 13) {
    const sx = 250 + (z + 178) * 0.21 + (rnd() - 0.5) * 3;
    pushTree(sx, z, 0.95 + rnd() * 0.35, z % 26 === 0 ? 2 : 0);
  }
  // Upper east spine boulevard north of S03 toward stadium
  for (let z = -230; z <= -45; z += 13) {
    if (z < -150 || z > -95) pushTree(86 - (z + 230) * 0.05 + 8, z, 0.86 + rnd() * 0.24, 1);
  }
  // 4. NW Row-Planted Orchard (exact grid south of B18b in q_north.png!)
  for (let ox = -84; ox <= -34; ox += 8.2) {
    for (let oz = -246; oz <= -196; oz += 8.5) {
      const tx = ox + (rnd() - 0.5) * 1.2;
      const tz = oz + (rnd() - 0.5) * 1.2;
      if (signedDistToCampusPoly(tx, tz) <= -2.8) {
        spots.push({ x: tx, z: tz, scale: 0.62 + rnd() * 0.16, rot: rnd() * Math.PI * 2, kind: 1 });
      }
    }
  }
  // 5. Oval hilltop park & teaching courtyard specimen trees
  for (let i = 0; i < 42; i++) {
    const x = -12 + rnd() * 58;
    const z = -255 + rnd() * 145;
    pushTree(x, z, 0.8 + rnd() * 0.35, i % 7 === 0 ? 3 : i % 3 === 0 ? 1 : 0);
  }
  // 5b. Ornamental blossom accents framing 博雅广场 outer lawn, Library flank, & canteen corner
  for (const [bx, bz, bs] of [
    [-4, 212, 0.78], [-6, 286, 0.82], [-8, 174, 0.76], [52, 168, 0.78],
    [-14, 62, 0.76], [-24, 58, 0.72], [88, 128, 0.80], [92, 168, 0.74],
    [156, 134, 0.80], [-2, -196, 0.74], [30, -192, 0.76], [3, -214, 0.72],
    [76, 240, 0.78], [76, 290, 0.76],
  ]) {
    pushTree(bx, bz, bs, 3);
  }
  // 5c. Flanking camphor & autumn-accent specimen trees framing Boya Plaza lawns & Library corners (video k03/k09/k10/k12!)
  for (const [bx, bz, bs, bk] of [
    [9.4, 287.5, 0.78, 0], [38.6, 287.5, 0.76, 3],
    [9.2, 253.5, 0.74, 3], [38.8, 253.5, 0.80, 0],
    [10.2, 231.0, 0.72, 0], [37.8, 231.0, 0.74, 1],
    [4.2, 186.5, 0.84, 0], [49.2, 186.0, 0.82, 0],
  ] as [number, number, number, 0 | 1 | 2 | 3][]) {
    spots.push({ x: bx, z: bz, scale: bs, rot: rnd() * Math.PI * 2, kind: bk });
  }
  // (Off-campus canyon evergreen forest & outer north hillside scrub removed for campus-only scene)
  // Small clusters around B08a/B08b green lawn & inner West edge
  for (let i = 0; i < 24; i++) {
    pushTree(85 + rnd() * 90, 128 + rnd() * 72, 0.85 + rnd() * 0.35, i % 5 === 0 ? 3 : i % 2 === 0 ? 0 : 1);
  }
  for (let z = -320; z <= 330; z += 18) {
    if (hf.getHeight(-98, z) > -20) pushTree(-93, z, 0.85 + rnd() * 0.3, 0);
  }

  // Group into 4 species InstancedMeshes (1 trunk mesh + 4 leaf meshes -> only 5 draw calls!)
  const dummy = new THREE.Object3D();
  const trunkInst = new THREE.InstancedMesh(trunkGeo, mats.bark, spots.length);
  trunkInst.castShadow = true;
  trunkInst.receiveShadow = true;
  const speciesBuckets: TreeSpot[][] = [[], [], [], []];
  const shadowSpots: TreeSpot[] = [];
  spots.forEach((sp, i) => {
    const y = hf.getHeight(sp.x, sp.z) - 0.15;
    dummy.position.set(sp.x, y, sp.z);
    dummy.rotation.set(0, sp.rot, 0);
    dummy.scale.setScalar(sp.scale);
    dummy.updateMatrix();
    trunkInst.setMatrixAt(i, dummy.matrix);
    speciesBuckets[sp.kind].push(sp);
    if (sp.kind !== 2) shadowSpots.push(sp);
  });
  scene.add(trunkInst);

  const kindNames: ('camphor' | 'ginkgo' | 'forest' | 'blossom')[] = ['camphor', 'ginkgo', 'forest', 'blossom'];
  speciesBuckets.forEach((bucket, k) => {
    if (!bucket.length) return;
    const inst = new THREE.InstancedMesh(crownGeo, makeLeafMat(kindNames[k]), bucket.length);
    inst.castShadow = k !== 2; // forest backdrop doesn't need expensive shadow pass
    inst.receiveShadow = true;
    const tint = new THREE.Color();
    bucket.forEach((sp, idx) => {
      const y = hf.getHeight(sp.x, sp.z) - 0.15;
      dummy.position.set(sp.x, y, sp.z);
      dummy.rotation.set(0, sp.rot, 0);
      dummy.scale.set(sp.scale * (0.94 + rnd() * 0.14), sp.scale * (0.92 + rnd() * 0.18), sp.scale * (0.94 + rnd() * 0.14));
      dummy.updateMatrix();
      inst.setMatrixAt(idx, dummy.matrix);
      const shade = k === 3 ? 0.90 + rnd() * 0.18 : 0.82 + rnd() * 0.34;
      tint.setRGB(shade, shade * (k === 1 ? 0.98 + rnd() * 0.08 : 0.96 + rnd() * 0.08), shade * (k === 1 ? 0.88 : 0.94));
      inst.setColorAt(idx, tint);
    });
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
    scene.add(inst);
  });

  // Soft contact-shadow grounding discs underneath campus trees (1 draw call, zero shadow-map cost)
  if (shadowSpots.length > 0) {
    const shC = document.createElement('canvas');
    shC.width = 64; shC.height = 64;
    const shCtx = shC.getContext('2d')!;
    const sg = shCtx.createRadialGradient(32, 32, 2, 32, 32, 32);
    sg.addColorStop(0, 'rgba(10, 14, 10, 0.34)');
    sg.addColorStop(0.55, 'rgba(12, 18, 12, 0.14)');
    sg.addColorStop(1, 'rgba(12, 18, 12, 0.0)');
    shCtx.fillStyle = sg;
    shCtx.fillRect(0, 0, 64, 64);
    const shTex = new THREE.CanvasTexture(shC);
    const shMat = new THREE.MeshBasicMaterial({
      map: shTex,
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -3,
    });
    const shInst = new THREE.InstancedMesh(new THREE.PlaneGeometry(5.6, 5.6).rotateX(-Math.PI / 2), shMat, shadowSpots.length);
    shadowSpots.forEach((sp, i) => {
      const sy = Math.max(getSurfaceY(sp.x, sp.z), hf.getHeight(sp.x, sp.z) + 0.06) + 0.03;
      dummy.position.set(sp.x, sy, sp.z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.setScalar(sp.scale);
      dummy.updateMatrix();
      shInst.setMatrixAt(i, dummy.matrix);
    });
    scene.add(shInst);
  }

  // --- 3D Swaying Botanical Grass Blade Tufts (1 single InstancedMesh draw call!) ---
  {
    const gc = document.createElement('canvas');
    gc.width = 128;
    gc.height = 128;
    const gctx = gc.getContext('2d')!;
    gctx.clearRect(0, 0, 128, 128);
    const grnd = seeded(707);
    const gPalette = ['#426b2d', '#548238', '#669642', '#78a54c', '#3b5f27'];
    for (let b = 0; b < 30; b++) {
      const bx = 20 + grnd() * 88;
      const tipX = bx + (grnd() - 0.5) * 36;
      const h = 44 + grnd() * 64;
      const bw = 4 + grnd() * 5;
      gctx.fillStyle = gPalette[Math.floor(grnd() * gPalette.length)];
      gctx.beginPath();
      gctx.moveTo(bx - bw * 0.5, 128);
      gctx.quadraticCurveTo((bx + tipX) * 0.5, 128 - h * 0.55, tipX, 128 - h);
      gctx.quadraticCurveTo((bx + tipX) * 0.5 + bw * 0.2, 128 - h * 0.45, bx + bw * 0.5, 128);
      gctx.closePath();
      gctx.fill();
    }
    const grassTex = new THREE.CanvasTexture(gc);
    grassTex.colorSpace = THREE.SRGBColorSpace;
    grassTex.anisotropy = aniso;

    const gA = new THREE.PlaneGeometry(0.58, 0.34); gA.translate(0, 0.14, 0);
    const gB = gA.clone(); gB.rotateY(Math.PI / 3);
    const gC = gA.clone(); gC.rotateY((Math.PI * 2) / 3);
    const grassTuftGeo = mergeSimpleGeos([gA, gB, gC]);

    const grassMat = new THREE.MeshStandardMaterial({
      map: grassTex, alphaTest: 0.36, side: THREE.DoubleSide, roughness: 0.92, metalness: 0.0,
    });
    grassMat.onBeforeCompile = (shader) => {
      shader.uniforms.uWindTime = windUniform;
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nuniform float uWindTime;')
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
           #ifdef USE_INSTANCING
             float gp = instanceMatrix[3][0] * 0.25 + instanceMatrix[3][2] * 0.19;
           #else
             float gp = 0.0;
           #endif
           float tipMask = clamp(transformed.y / 0.34, 0.0, 1.0);
           transformed.x += sin(uWindTime * 1.9 + gp) * 0.055 * tipMask;`
        );
    };

    const gSpots: [number, number, number][] = [];
    const addGrassZone = (x0: number, x1: number, z0: number, z1: number, count: number) => {
      for (let i = 0; i < count; i++) {
        const gx = x0 + rnd() * (x1 - x0);
        const gz = z0 + rnd() * (z1 - z0);
        if (signedDistToCampusPoly(gx, gz) > -2.2) continue;
        if (insideCampusExclusion(gx, gz)) continue;
        if (onCampusRoad(gx, gz, 1.3)) continue;
        if (hf.getNormal(gx, gz)[1] < 0.88) continue; // skip steep embankments so tufts never float sideways
        gSpots.push([gx, gz, 0.72 + rnd() * 0.56]);
      }
    };
    addGrassZone(-14, 52, -256, -150, 480);   // P04 hilltop oval park slopes
    addGrassZone(88, 165, 132, 208, 380);     // SE lawn around ping-pong terrace & P3
    addGrassZone(-90, -28, -250, -190, 260);  // NW orchard aisles
    addGrassZone(48, 86, 180, 330, 340);      // R_east_spine & P02 flanking embankments
    addGrassZone(-12, 54, 15, 70, 180);       // Mid courtyard lawn fringes
    addGrassZone(-98, -70, -180, 20, 220);    // West dorm outer green fringe
    addGrassZone(-60, 80, -340, -290, 180);   // North hillside scrub fringe
    addGrassZone(-6, 48, 128, 178, 160);      // Library side lawns
    addGrassZone(72, 160, 210, 286, 220);     // Hotel & 行知楼 green lawn

    if (gSpots.length > 0) {
      const grassInst = new THREE.InstancedMesh(grassTuftGeo, grassMat, gSpots.length);
      grassInst.receiveShadow = true;
      const gCol = new THREE.Color();
      gSpots.forEach(([gx, gz, sc], i) => {
        dummy.position.set(gx, hf.getHeight(gx, gz) - 0.03, gz);
        dummy.rotation.set(0, rnd() * Math.PI * 2, 0);
        dummy.scale.set(sc * 1.1, sc, sc * 1.1);
        dummy.updateMatrix();
        grassInst.setMatrixAt(i, dummy.matrix);
        const shade = 0.86 + rnd() * 0.24;
        gCol.setRGB(shade * (0.94 + rnd() * 0.08), shade, shade * 0.88);
        grassInst.setColorAt(i, gCol);
      });
      if (grassInst.instanceColor) grassInst.instanceColor.needsUpdate = true;
      scene.add(grassInst);
    }
  }

  // --- Rooftop Solar Water Heater Banks (InstancedMesh) ---
  if (solarAnchors.length > 0) {
    const tankGeo = new THREE.CylinderGeometry(0.28, 0.28, 2.2, 8).rotateZ(Math.PI / 2);
    const panelGeo = new THREE.BoxGeometry(2.1, 0.08, 1.85);
    panelGeo.rotateX(0.45);
    const tankInst = new THREE.InstancedMesh(tankGeo, mats.whiteCornice, solarAnchors.length);
    const panInst = new THREE.InstancedMesh(panelGeo, mats.solarPanel, solarAnchors.length);
    solarAnchors.forEach((a, i) => {
      dummy.position.set(a.x, a.y + 1.25, a.z - 0.55);
      dummy.rotation.set(0, a.rotY, 0);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      tankInst.setMatrixAt(i, dummy.matrix);

      dummy.position.set(a.x, a.y + 0.72, a.z + 0.15);
      dummy.updateMatrix();
      panInst.setMatrixAt(i, dummy.matrix);
    });
    scene.add(tankInst, panInst);
  }

  // --- Exterior Split-AC Condenser Units on Dormitory Facades (InstancedMesh, 1 draw call!) ---
  if (acAnchors.length > 0) {
    const acBox = new THREE.BoxGeometry(0.86, 0.56, 0.34);
    const acFan = new THREE.CylinderGeometry(0.18, 0.18, 0.36, 10).rotateX(Math.PI / 2);
    const acGeo = mergeSimpleGeos([acBox, acFan]);
    const acInst = new THREE.InstancedMesh(
      acGeo,
      new THREE.MeshStandardMaterial({ color: 0xdfe2e4, roughness: 0.52, metalness: 0.18 }),
      acAnchors.length
    );
    acAnchors.forEach((a, i) => {
      dummy.position.set(a.x, a.y, a.z);
      dummy.rotation.set(0, a.rotY, 0);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      acInst.setMatrixAt(i, dummy.matrix);
    });
    scene.add(acInst);
  }

  // --- Granite Tree-Pit Curbs around South Boulevard Avenue Trees (deeply anchored into slopes!) ---
  if (pitCoords.length > 0) {
    const pitGeo = new THREE.BoxGeometry(1.85, 1.8, 1.85);
    const pitInst = new THREE.InstancedMesh(pitGeo, mats.curbStone, pitCoords.length);
    pitInst.receiveShadow = true;
    pitCoords.forEach(([px, pz], i) => {
      dummy.position.set(px, hf.getHeight(px, pz) - 0.72, pz);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      pitInst.setMatrixAt(i, dummy.matrix);
    });
    scene.add(pitInst);
  }

  // --- Campus Park Benches (timber seat + backrest + iron legs) ---
  const benchSpots: [number, number, number][] = [];
  for (let z = 204; z <= 322; z += 18) {
    benchSpots.push([3.5, z, Math.PI / 2], [44.5, z, -Math.PI / 2]);
  }
  for (const [bx, bz, rot] of [
    [12, 82, 0], [36, 82, 0], [10, 114, Math.PI], [38, 114, Math.PI],
    [7.5, -6, Math.PI / 2], [7.5, 18, Math.PI / 2],
    [10.2, -199.5, Math.PI * 0.25], [17.8, -206.5, -Math.PI * 0.75],
  ]) {
    benchSpots.push([bx, bz, rot]);
  }
  const bSeat = new THREE.BoxGeometry(1.85, 0.08, 0.52); bSeat.translate(0, 0.45, 0);
  const bBack = new THREE.BoxGeometry(1.85, 0.42, 0.08); bBack.translate(0, 0.72, -0.22);
  const bWoodGeo = mergeSimpleGeos([bSeat, bBack]);
  const bLegL = new THREE.BoxGeometry(0.08, 0.52, 0.5); bLegL.translate(-0.78, 0.26, 0);
  const bLegR = new THREE.BoxGeometry(0.08, 0.52, 0.5); bLegR.translate(0.78, 0.26, 0);
  const bLegGeo = mergeSimpleGeos([bLegL, bLegR]);
  const bWoodInst = new THREE.InstancedMesh(bWoodGeo, mats.woodBench, benchSpots.length);
  const bLegInst = new THREE.InstancedMesh(bLegGeo, mats.blackIronFence, benchSpots.length);
  bWoodInst.castShadow = true;
  benchSpots.forEach(([bx, bz, rot], i) => {
    const by = getSurfaceY(bx, bz);
    dummy.position.set(bx, by, bz);
    dummy.rotation.set(0, rot, 0);
    dummy.scale.setScalar(1);
    dummy.updateMatrix();
    bWoodInst.setMatrixAt(i, dummy.matrix);
    bLegInst.setMatrixAt(i, dummy.matrix);
  });
  scene.add(bWoodInst, bLegInst);

  // --- Sorted Recycling Bins (Blue/Green pairs along plazas, canteen & dorms) ---
  const binSpots: [number, number, number][] = [
    [3.8, 224, 0], [44.2, 224, 0], [3.8, 290, 0], [44.2, 290, 0],
    [16, 74, 0], [32, 74, 0], [-14, 42, 0], [-28, -28, 0],
    [32, -56, 0], [142, 34, 0], [-14, 240, 0], [116, 200, 0],
  ];
  const binGeo = new THREE.BoxGeometry(0.42, 0.88, 0.38);
  binGeo.translate(0, 0.44, 0);
  const binInst = new THREE.InstancedMesh(
    binGeo,
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.45 }),
    binSpots.length * 2
  );
  const binCol = new THREE.Color();
  binSpots.forEach(([bx, bz, rot], i) => {
    const by = getSurfaceY(bx, bz);
    dummy.position.set(bx - 0.25, by, bz);
    dummy.rotation.set(0, rot, 0);
    dummy.scale.setScalar(1);
    dummy.updateMatrix();
    binInst.setMatrixAt(i * 2, dummy.matrix);
    binCol.setHex(0x2867a8); binInst.setColorAt(i * 2, binCol);
    dummy.position.set(bx + 0.25, by, bz);
    dummy.updateMatrix();
    binInst.setMatrixAt(i * 2 + 1, dummy.matrix);
    binCol.setHex(0x2f7d4a); binInst.setColorAt(i * 2 + 1, binCol);
  });
  if (binInst.instanceColor) binInst.instanceColor.needsUpdate = true;
  scene.add(binInst);

  // --- Granite Plaza Bollards along 博约广场 & 博雅广场 edges ---
  const bolSpots: [number, number][] = [];
  for (let x = 2; x <= 46; x += 4.4) {
    if (x < 15 || x > 34) bolSpots.push([x, 123]);
    bolSpots.push([x, 72]);
  }
  const bolInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.13, 0.16, 0.68, 8).translate(0, 0.34, 0), mats.curbStone, bolSpots.length);
  bolSpots.forEach(([px, pz], i) => {
    dummy.position.set(px, getSurfaceY(px, pz), pz);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.setScalar(1);
    dummy.updateMatrix();
    bolInst.setMatrixAt(i, dummy.matrix);
  });
  scene.add(bolInst);

  // --- Parked Bicycles & E-Scooters outside Canteen & Dorms (InstancedMesh) ---
  const scootClusters: [number, number, number, number][] = [
    [-82, 34, 6, 1.5], [-32, -24, 9, 0], [-32, -66, 9, 0], [-32, -108, 9, 0],
    [136, 46, 8, -0.22],
  ];
  buildCampusScooters(scene, scootClusters, getSurfaceY, rnd);

  // --- Campus Bulletin Boards (宣传栏) with real school motto & plazas ---
  const boardTex = createBulletinBoardTex(aniso);
  const boardFaceMat = new THREE.MeshStandardMaterial({ map: boardTex, roughness: 0.35, metalness: 0.08 });
  for (const [bx, bz, rot] of [
    [3.0, 240, Math.PI / 2],
    [45.0, 240, -Math.PI / 2],
    [-16, 224, Math.PI / 2],
  ]) {
    const bg = new THREE.Group();
    bg.position.set(bx, getSurfaceY(bx, bz), bz);
    bg.rotation.y = rot;
    const frame = new THREE.Mesh(new THREE.BoxGeometry(3.6, 1.85, 0.22), mats.graniteMonument);
    frame.position.y = 1.65;
    frame.castShadow = true;
    const face = new THREE.Mesh(new THREE.PlaneGeometry(3.25, 1.55), boardFaceMat);
    face.position.set(0, 1.65, 0.12);
    const faceBack = face.clone(); faceBack.position.z = -0.12; faceBack.rotation.y = Math.PI;
    const roof = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.14, 0.72), mats.blackIronFence);
    roof.position.y = 2.68;
    for (const lx of [-1.5, 1.5]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.6, 0.14), mats.blackIronFence);
      leg.position.set(lx, 1.3, 0);
      bg.add(leg);
    }
    bg.add(frame, face, faceBack, roof);
    scene.add(bg);
  }

  // --- Safety Cones & Wooden Training Pallets at Forklift Base (叉车实训基地 B17) ---
  {
    const coneGeo = new THREE.ConeGeometry(0.18, 0.62, 8).translate(0, 0.31, 0);
    const coneInst = new THREE.InstancedMesh(coneGeo, new THREE.MeshStandardMaterial({ color: 0xe66524, roughness: 0.55 }), 10);
    for (let i = 0; i < 10; i++) {
      const cx = 25 + (i % 5) * 5.2;
      const cz = -275 + Math.floor(i / 5) * 10.5;
      dummy.position.set(cx, getSurfaceY(cx, cz), cz);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      coneInst.setMatrixAt(i, dummy.matrix);
    }
    scene.add(coneInst);
    const palGeo = new THREE.BoxGeometry(1.2, 0.85, 1.2).translate(0, 0.42, 0);
    const palInst = new THREE.InstancedMesh(palGeo, mats.woodBench, 4);
    for (let i = 0; i < 4; i++) {
      const px = 28 + i * 2.1;
      const pz = -268;
      dummy.position.set(px, getSurfaceY(px, pz), pz);
      dummy.rotation.set(0, (i % 2) * 0.12, 0);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      palInst.setMatrixAt(i, dummy.matrix);
    }
    scene.add(palInst);
  }

  // --- Campus Wayfinding Signposts (指示牌, verified map locations only) ---
  const waySpecs: { x: number; z: number; rot: number; lines: string[] }[] = [
    { x: 48, z: 326, rot: -0.35, lines: ['↑ 图书馆 · 博雅广场', '← 1 / 2 / 3 教学楼', '→ 酒店实训大楼'] },
    { x: 54, z: 184, rot: 0, lines: ['↑ 篮球场 · 据德苑', '← 教学楼 · 西门', '→ 致远楼 · 行知楼'] },
    { x: 58, z: 60, rot: -Math.PI * 0.4, lines: ['↑ 据德苑 · 运动场', '← 学生食堂 · 修己苑', '→ 依仁苑 · 东门通道'] },
    { x: 118, z: -248, rot: -0.2, lines: ['↑ 实训楼 · 无人机基地', '→ 运动场 · 主席台', '← 实训楼 A / B'] },
    { x: -12, z: 70, rot: Math.PI * 0.5, lines: ['↑ 博雅广场 · 东门通道', '← 学生食堂 · 游艺苑', '→ 图书馆 · 3教学楼'] },
  ];
  for (const ws of waySpecs) {
    const wg = new THREE.Group();
    wg.position.set(ws.x, getSurfaceY(ws.x, ws.z), ws.z);
    wg.rotation.y = ws.rot;
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 2.7, 8), mats.blackIronFence);
    post.position.y = 1.35;
    post.castShadow = true;
    const panelMat = new THREE.MeshStandardMaterial({ map: createWayfindingSignTex(ws.lines, aniso), roughness: 0.38, metalness: 0.1 });
    const panel = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.05, 0.09), [
      mats.blackIronFence, mats.blackIronFence, mats.blackIronFence, mats.blackIronFence, panelMat, panelMat,
    ]);
    panel.position.y = 2.35;
    panel.castShadow = true;
    wg.add(post, panel);
    scene.add(wg);
  }

  // --- Layered Alpha-Tested Ornamental Understory Shrubs (zero cartoon spheres!) ---
  const shrubGeoA = new THREE.PlaneGeometry(1.5, 0.95); shrubGeoA.translate(0, 0.42, 0);
  const shrubGeoB = shrubGeoA.clone(); shrubGeoB.rotateY(Math.PI / 3);
  const shrubGeoC = shrubGeoA.clone(); shrubGeoC.rotateY((Math.PI * 2) / 3);
  const shrubGeo = mergeSimpleGeos([shrubGeoA, shrubGeoB, shrubGeoC]);
  const shrubSpots: [number, number, number][] = [];
  for (let z = 196; z <= 326; z += 7.5) {
    shrubSpots.push([51.5, z, 0.85 + rnd() * 0.3]);
    shrubSpots.push([73.5, z, 0.85 + rnd() * 0.3]);
  }
  for (const [sx, sz] of [
    [6, 178], [43, 178], [4, 152], [46, 152],
    [-4, 336], [52, 336], [10, 334], [38, 334],
  ]) {
    for (let k = 0; k < 3; k++) {
      shrubSpots.push([sx + (rnd() - 0.5) * 4.5, sz + (rnd() - 0.5) * 3.5, 0.72 + rnd() * 0.4]);
    }
  }
  // Understory shrubs framing S02 badminton court, R_mid_cross East Gate rear, and B19 stadium crest
  for (let z = -22; z <= 34; z += 5.5) shrubSpots.push([18.5 + (rnd() - 0.5) * 1.6, z, 0.78 + rnd() * 0.25]);
  for (let x = 22; x <= 60; x += 5.5) shrubSpots.push([x, -23.5 + (rnd() - 0.5) * 1.5, 0.76 + rnd() * 0.24]);
  for (let t = 0.08; t <= 0.90; t += 0.11) {
    const mx = 116 + (176 - 116) * t;
    const mz = 68 + (85 - 68) * t;
    shrubSpots.push([mx, mz - 5.6, 0.80 + rnd() * 0.2]);
    shrubSpots.push([mx, mz + 5.6, 0.80 + rnd() * 0.2]);
  }
  for (let z = -238; z <= -116; z += 8.5) {
    const sx = 247 + (z + 178) * 0.21;
    shrubSpots.push([sx, z, 0.95 + rnd() * 0.3]);
  }
  const clippedShrubSpots = shrubSpots.filter(([sx, sz]) => signedDistToCampusPoly(sx, sz) <= -2.0);
  const shrubInst = new THREE.InstancedMesh(shrubGeo, makeLeafMat('camphor'), clippedShrubSpots.length);
  const shrubTint = new THREE.Color();
  clippedShrubSpots.forEach(([sx, sz, sc], i) => {
    dummy.position.set(sx, getSurfaceY(sx, sz) - 0.08, sz);
    dummy.rotation.set(0, rnd() * Math.PI * 2, 0);
    dummy.scale.set(sc * 1.15, sc * 0.9, sc * 1.15);
    dummy.updateMatrix();
    shrubInst.setMatrixAt(i, dummy.matrix);
    const tone = 0.76 + rnd() * 0.35;
    shrubTint.setRGB(tone, tone * (0.94 + rnd() * 0.1), tone * 0.88);
    shrubInst.setColorAt(i, shrubTint);
  });
  if (shrubInst.instanceColor) shrubInst.instanceColor.needsUpdate = true;
  scene.add(shrubInst);

  // --- Flush Cast-Iron Manhole Covers & Storm Grates along R_east_spine & plaza aprons ---
  const mhCoords: [number, number][] = [];
  for (let z = 60; z <= 330; z += 28) {
    mhCoords.push([63.5 + ((z - 175) / 167) * 2.5, z]);
  }
  for (const [mx, mz] of [[24, 346], [44.2, 290], [3.8, 232], [24, 188], [16, 102], [32, 102]]) {
    mhCoords.push([mx, mz]);
  }
  const mhInst = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.42, 0.42, 0.04, 14),
    new THREE.MeshStandardMaterial({ color: 0x2a2f34, roughness: 0.72, metalness: 0.65 }),
    mhCoords.length
  );
  mhCoords.forEach(([mx, mz], i) => {
    const isRoadMh = i < 10;
    const my = isRoadMh
      ? Math.max(
          getSurfaceY(mx, mz),
          hf.getHeight(mx, mz) + 0.37,
          hf.getHeight(mx - 3.6, mz) + 0.37,
          hf.getHeight(mx + 3.6, mz) + 0.37
        )
      : Math.max(getSurfaceY(mx, mz), hf.getHeight(mx, mz) + 0.44);
    dummy.position.set(mx, my + 0.015, mz);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.setScalar(1);
    dummy.updateMatrix();
    mhInst.setMatrixAt(i, dummy.matrix);
  });
  scene.add(mhInst);

  // --- Shared Soft Radial Light Pool Texture (used by streetlamps & car headlights) ---
  const lightPoolC = document.createElement('canvas');
  lightPoolC.width = 128;
  lightPoolC.height = 128;
  const lpCtx = lightPoolC.getContext('2d')!;
  const lpGrad = lpCtx.createRadialGradient(64, 64, 2, 64, 64, 64);
  lpGrad.addColorStop(0, 'rgba(255, 224, 160, 0.92)');
  lpGrad.addColorStop(0.35, 'rgba(255, 200, 120, 0.36)');
  lpGrad.addColorStop(0.75, 'rgba(255, 180, 96, 0.08)');
  lpGrad.addColorStop(1, 'rgba(255, 170, 80, 0.0)');
  lpCtx.fillStyle = lpGrad;
  lpCtx.fillRect(0, 0, 128, 128);
  const lightPoolTex = new THREE.CanvasTexture(lightPoolC);

  // --- Campus Streetlamps (pedestal base, tapered pole, cantilever arm over road, LED luminaire + dusk pools) ---
  const lampSpots: [number, number, number][] = [];
  for (const r of CAMPUS_ROADS) {
    if (r.kind !== 'campusAsphalt') continue;
    for (let i = 0; i < r.points.length - 1; i++) {
      const [x0, z0] = r.points[i];
      const [x1, z1] = r.points[i + 1];
      const len = Math.hypot(x1 - x0, z1 - z0);
      const count = Math.floor(len / 28);
      for (let s = 1; s <= count; s++) {
        const t = s / (count + 1);
        const mx = x0 + (x1 - x0) * t;
        const mz = z0 + (z1 - z0) * t;
        // Skip pole that sits awkwardly tight in front of B07 canteen east facade or inside courts/forklift/plazas
        const lx = mx + (-(z1 - z0) / (len || 1)) * (r.width * 0.62);
        const lz = mz + ((x1 - x0) / (len || 1)) * (r.width * 0.62);
        if (mx < -4 && mx > -24 && mz > 12 && mz < 58) continue;
        if (lx > 18 && lx < 54 && lz > -280 && lz < -258) continue;
        if (insideCampusExclusion(lx, lz)) continue;
        lampSpots.push([lx, lz, Math.atan2(x1 - x0, z1 - z0)]);
      }
    }
  }
  const lampGlowMat = new THREE.MeshStandardMaterial({
    color: 0xf4f6f8,
    emissive: 0xffd58a,
    emissiveIntensity: 0,
    roughness: 0.25,
  });
  const lampPoolMat = new THREE.MeshBasicMaterial({
    map: lightPoolTex,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -3,
    polygonOffsetUnits: -4,
  });
  const lampHaloMat = new THREE.MeshBasicMaterial({
    map: lightPoolTex,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  if (lampSpots.length > 0) {
    const basePlinth = new THREE.CylinderGeometry(0.18, 0.26, 0.72, 8);
    basePlinth.translate(0, 0.36, 0);
    const poleShaft = new THREE.CylinderGeometry(0.065, 0.11, 5.65, 6);
    poleShaft.translate(0, 3.4, 0);
    const armHoriz = new THREE.BoxGeometry(1.32, 0.08, 0.08);
    armHoriz.rotateZ(0.22);
    armHoriz.translate(0.62, 6.26, 0);
    const hoodCap = new THREE.BoxGeometry(0.68, 0.10, 0.34);
    hoodCap.translate(1.22, 6.44, 0);
    const lampPoleGeo = mergeSimpleGeos([basePlinth, poleShaft, armHoriz, hoodCap]);

    const poleInst = new THREE.InstancedMesh(lampPoleGeo, mats.steelRailing, lampSpots.length);
    poleInst.castShadow = true;
    const lensGeo = new THREE.BoxGeometry(0.58, 0.07, 0.26);
    lensGeo.translate(1.22, 6.37, 0);
    const headInst = new THREE.InstancedMesh(lensGeo, lampGlowMat, lampSpots.length);
    const poolGeo = new THREE.PlaneGeometry(11.5, 11.5).rotateX(-Math.PI / 2);
    poolGeo.translate(1.4, 0.42, 0);
    const poolInst = new THREE.InstancedMesh(poolGeo, lampPoolMat, lampSpots.length);
    const haloGeo = mergeSimpleGeos([
      new THREE.PlaneGeometry(3.2, 3.2),
      new THREE.PlaneGeometry(3.2, 3.2).rotateY(Math.PI * 0.5),
    ]);
    haloGeo.translate(1.22, 6.20, 0);
    const haloInst = new THREE.InstancedMesh(haloGeo, lampHaloMat, lampSpots.length);

    lampSpots.forEach(([lx, lz, ang], i) => {
      const ly = hf.getHeight(lx, lz);
      dummy.position.set(lx, ly, lz);
      dummy.rotation.set(0, ang, 0);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      poleInst.setMatrixAt(i, dummy.matrix);
      headInst.setMatrixAt(i, dummy.matrix);
      poolInst.setMatrixAt(i, dummy.matrix);
      haloInst.setMatrixAt(i, dummy.matrix);
    });
    scene.add(poleInst, headInst, poolInst, haloInst);

    // Vertical red-and-white campus streetlamp pole banners (1 draw call, matches real road photo!)
    const bannerSpots = lampSpots.filter(([lx, lz]) => lx > 50 && lx < 86 && lz > -30 && lz < 320);
    if (bannerSpots.length > 0) {
      const bc = document.createElement('canvas');
      bc.width = 128; bc.height = 256;
      const bctx = bc.getContext('2d')!;
      bctx.fillStyle = '#c8312c';
      bctx.fillRect(0, 0, 128, 256);
      bctx.fillStyle = '#f5f2ea';
      bctx.fillRect(10, 10, 108, 120);
      bctx.fillStyle = '#c8312c';
      bctx.font = 'bold 28px "Noto Sans SC", sans-serif';
      bctx.textAlign = 'center';
      bctx.textBaseline = 'middle';
      bctx.fillText('修己', 64, 52);
      bctx.fillText('明志', 64, 92);
      bctx.fillStyle = '#f8e6be';
      bctx.fillText('精艺', 64, 174);
      bctx.fillText('济用', 64, 214);
      const bTex = new THREE.CanvasTexture(bc);
      bTex.colorSpace = THREE.SRGBColorSpace;
      bTex.anisotropy = aniso;
      const flagGeo = new THREE.PlaneGeometry(0.56, 1.32);
      flagGeo.translate(0.38, 3.65, 0);
      const flagMat = new THREE.MeshStandardMaterial({ map: bTex, roughness: 0.72, side: THREE.DoubleSide });
      const bannerInst = new THREE.InstancedMesh(flagGeo, flagMat, bannerSpots.length * 2);
      bannerSpots.forEach(([lx, lz, ang], i) => {
        const ly = hf.getHeight(lx, lz);
        for (const side of [0, 1]) {
          dummy.position.set(lx, ly, lz);
          dummy.rotation.set(0, ang + (side === 1 ? Math.PI : 0), 0);
          dummy.scale.setScalar(1);
          dummy.updateMatrix();
          bannerInst.setMatrixAt(i * 2 + side, dummy.matrix);
        }
      });
      scene.add(bannerInst);
    }
  }

  // 4 Curated Hero Warm PointLights (active ONLY at dawn/dusk for authentic wet-granite & railing highlights)
  const heroNightLights: THREE.PointLight[] = [];
  for (const [hx, hz, dist] of [
    [24, 338, 42],
    [24, 294, 40],
    [24.5, 192, 46],
    [-18, 42, 38],
  ]) {
    const pl = new THREE.PointLight(0xffcb82, 0, dist, 2);
    pl.position.set(hx, getSurfaceY(hx, hz) + 6.8, hz);
    scene.add(pl);
    heroNightLights.push(pl);
  }

  // --- Parked & Moving Vehicles (beveled Sedans & SUVs with alloy rims, mirrors, grilles, LED optics & license plates) ---
  // Grounded parked vehicles aligned exactly centered inside PK_SE (P1) and P3_park stalls!
  const parkedSpots: [number, number, number][] = [];
  // PK_SE: x=122, z=332, w=62, d=24; stall dividers start at -26.04 step 4.6 -> centers at 98.26 + col*4.6
  for (let colIdx = 0; colIdx < 11; colIdx++) {
    const cx = 122 - 26.04 + 2.3 + colIdx * 4.6;
    if (colIdx !== 4 && colIdx !== 8) parkedSpots.push([cx, 332 - 5.76, 0]);
    if (colIdx < 9 && colIdx !== 2 && colIdx !== 6) parkedSpots.push([cx, 332 + 5.76, Math.PI]);
  }
  // P3_park: x=122, z=189, w=54, d=24; stall dividers start at -22.68 step 4.6 -> centers at 101.62 + col*4.6
  for (let colIdx = 0; colIdx < 9; colIdx++) {
    const cx = 122 - 22.68 + 2.3 + colIdx * 4.6;
    if (colIdx % 2 === 0 || colIdx === 3) parkedSpots.push([cx, 189 - 5.76, 0]);
    if (colIdx === 1 || colIdx === 4 || colIdx === 5 || colIdx === 7) parkedSpots.push([cx, 189 + 5.76, Math.PI]);
  }

  // Off-campus highway traffic removed per user request (keeping campus-internal parked vehicles intact)
  const trafficPaths: [number, number][][] = [];
  const carRig = buildCampusVehicles(
    scene,
    parkedSpots,
    trafficPaths,
    getSurfaceY,
    (x, z) => hf.getHeight(x, z),
    lightPoolTex,
    rnd
  );

  // --- Articulated Walking Campus Students (sculpted head+neck+hair/ponytail, backpack, swinging sleeved arms, legs+sneakers) ---
  const walkPaths: [number, number][][] = [
    [[4.6, 326], [4.6, 240], [8.5, 194]],           // 博雅广场 west walkway
    [[43.4, 206], [43.4, 242], [43.4, 322]],        // 博雅广场 east walkway
    [[58.5, 318], [58.5, 220], [58.2, 118]],        // R_east_spine west sidewalk
    [[6, 102], [24, 96], [42, 102]],                // P01 Library forecourt
    [[-16, 48], [16, 51], [54, 54]],                // R_mid_cross past canteen
    [[-46, 56], [-18, 56], [-10, 46]],              // Canteen south apron
    [[11, 128.1], [24.5, 128.1], [38, 128.1]],      // Library north colonnade passing China Post & Telecom
  ];
  const studentRig = buildCampusStudents(
    scene,
    walkPaths,
    getSurfaceY,
    (x, z) => hf.getHeight(x, z),
    rnd
  );

  // --- Animated Training Quadcopter Drones above S04 & PK_NE ---
  const droneBodyGeo = mergeSimpleGeos([
    new THREE.BoxGeometry(0.42, 0.12, 0.55),
    new THREE.BoxGeometry(1.15, 0.05, 0.06).rotateY(Math.PI * 0.25),
    new THREE.BoxGeometry(1.15, 0.05, 0.06).rotateY(-Math.PI * 0.25),
  ]);
  const droneLedGeo = new THREE.SphereGeometry(0.06, 6, 6);
  const droneLedMat = new THREE.MeshStandardMaterial({
    color: 0x22ff88,
    emissive: 0x22ff88,
    emissiveIntensity: 1.6,
    roughness: 0.2,
  });
  const droneCenters: [number, number, number, number][] = [
    [91, -187, 13.5, 11],   // S04 无人机训练场
    [122, -286, 15.0, 14],  // PK_NE 陀螺无人机训练基地
  ];
  const droneInst = new THREE.InstancedMesh(
    droneBodyGeo,
    new THREE.MeshStandardMaterial({ color: 0x22272e, roughness: 0.35, metalness: 0.6 }),
    droneCenters.length
  );
  const droneLedInst = new THREE.InstancedMesh(droneLedGeo, droneLedMat, droneCenters.length);
  scene.add(droneInst, droneLedInst);

  const update = (timeSec: number, dt: number) => {
    windUniform.value = timeSec;

    // Update campus vehicles and articulated walking college students
    carRig.updateTraffic(timeSec, dt);
    studentRig.updateWalkers(timeSec, dt);

    // Update animated training quadcopters flying gentle figure-8s
    const blink = Math.sin(timeSec * 8.0) > 0.25 ? 2.4 : 0.4;
    droneLedMat.emissiveIntensity = blink;
    droneCenters.forEach(([cx, cz, hOff, radius], i) => {
      const a = timeSec * (0.42 + i * 0.11) + i * 2.1;
      const dx = cx + Math.sin(a) * radius;
      const dz = cz + Math.sin(a * 2.0) * radius * 0.55;
      const dy = getSurfaceY(cx, cz) + hOff + Math.sin(timeSec * 1.4 + i) * 0.8;
      dummy.position.set(dx, dy, dz);
      dummy.rotation.set(Math.sin(a * 2.0) * 0.10, a, Math.cos(a) * 0.08);
      dummy.scale.setScalar(1.35);
      dummy.updateMatrix();
      droneInst.setMatrixAt(i, dummy.matrix);
      dummy.position.set(dx, dy - 0.09, dz);
      dummy.updateMatrix();
      droneLedInst.setMatrixAt(i, dummy.matrix);
    });
    droneInst.instanceMatrix.needsUpdate = true;
    droneLedInst.instanceMatrix.needsUpdate = true;
  };

  return {
    update,
    setNightFactor: (n: number) => {
      lampGlowMat.emissiveIntensity = n * 2.5;
      const k = Math.max(0, (n - 0.12) / 0.88);
      lampPoolMat.opacity = k * 0.44;
      lampHaloMat.opacity = k * 0.56;
      carRig.headMat.emissiveIntensity = 0.28 + k * 2.6;
      carRig.tailMat.emissiveIntensity = 0.34 + k * 2.4;
      carRig.beamMat.opacity = k * 0.34;
      for (const pl of heroNightLights) {
        pl.intensity = k * 42.0;
      }
    },
  };
}
