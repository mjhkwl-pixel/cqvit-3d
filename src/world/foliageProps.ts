import * as THREE from 'three';
import { CampusHeightfield } from '../core/heightfield';
import { CAMPUS_BUILDINGS, CAMPUS_PLAZAS, CAMPUS_ROADS, SPORTS_VENUES } from '../data/campusData';
import { PbrMaterialSet } from '../materials/pbrLibrary';
import { createBulletinBoardTex, createWayfindingSignTex } from '../materials/signage';
import { AcAnchor, SolarAnchor } from './buildingBuilder';

function seeded(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/** Realistic alpha-tested leaf cluster card texture (NO cartoon spheres!). */
function createLeafClusterTexture(aniso: number, hueTint: 'camphor' | 'ginkgo' | 'forest'): THREE.CanvasTexture {
  const S = 256;
  const c = document.createElement('canvas');
  c.width = S;
  c.height = S;
  const ctx = c.getContext('2d')!;
  const rnd = seeded(hueTint === 'camphor' ? 101 : hueTint === 'ginkgo' ? 202 : 303);

  ctx.clearRect(0, 0, S, S);
  const palette =
    hueTint === 'camphor'
      ? ['#2d4d24', '#39612d', '#497336', '#56803e', '#24401d']
      : hueTint === 'ginkgo'
      ? ['#5a7a34', '#6d8d3c', '#829c46', '#4a682c', '#8fae4c']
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
  // Keep main south plaza esplanade, plazas, oval garden, staircase, stepping-stone path & forklift base clear
  if (x > 2 && x < 48 && z > 72 && z < 345) return true;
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
  const makeLeafMat = (kind: 'camphor' | 'ginkgo' | 'forest') => {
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
  type TreeSpot = { x: number; z: number; scale: number; rot: number; kind: 0 | 1 | 2 };
  const spots: TreeSpot[] = [];

  const pushTree = (x: number, z: number, scale: number, kind: 0 | 1 | 2) => {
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
    pushTree(lx, z, 0.92 + rnd() * 0.22, 0);
    pushTree(rx, z, 0.92 + rnd() * 0.22, 0);
    pitCoords.push([lx, z], [rx, z]);
  }
  // 2. Tree avenue along West Spine Road (strictly clear of road width!)
  for (let z = -220; z <= 60; z += 13) {
    pushTree(-11.5, z, 0.9 + rnd() * 0.25, 0);
  }
  // 3. Tree avenue framing East Basketball Courts (S03) & East Spine
  for (let z = -230; z <= 55; z += 11) {
    if (z < -150 || z > -35) pushTree(86 - (z + 230) * 0.05, z, 0.85 + rnd() * 0.25, 1);
  }
  // 4. NW Row-Planted Orchard (exact grid south of B18b in q_north.png!)
  for (let ox = -84; ox <= -34; ox += 8.2) {
    for (let oz = -246; oz <= -196; oz += 8.5) {
      spots.push({ x: ox + (rnd() - 0.5) * 1.2, z: oz + (rnd() - 0.5) * 1.2, scale: 0.62 + rnd() * 0.16, rot: rnd() * Math.PI * 2, kind: 1 });
    }
  }
  // 5. Oval hilltop park & teaching courtyard specimen trees
  for (let i = 0; i < 42; i++) {
    const x = -12 + rnd() * 58;
    const z = -255 + rnd() * 145;
    pushTree(x, z, 0.8 + rnd() * 0.35, i % 3 === 0 ? 1 : 0);
  }
  // 6. West outer canyon edge & cliffside dense Wuling evergreen forest!
  for (let i = 0; i < 920; i++) {
    const x = -580 + rnd() * 480;
    const z = -620 + rnd() * 1240;
    if (x > -108 && z > -350 && z < 340) continue; // keep inside west campus wall clean
    // Skip main G319 asphalt corridor & SW arterial roads
    if (x > -120 && x < -90 && z > -350 && z < 65) continue;
    if (onCampusRoad(x, z, 4.0)) continue;
    const y = hf.getHeight(x, z);
    if (y < -105) continue;
    spots.push({ x, z, scale: 1.2 + rnd() * 1.1, rot: rnd() * Math.PI * 2, kind: 2 });
  }
  // 7. North hillside scrub & SE lawn accents
  for (let i = 0; i < 65; i++) {
    const x = -120 + rnd() * 360;
    const z = -430 + rnd() * 85;
    pushTree(x, z, 0.9 + rnd() * 0.55, 2);
  }
  // Randomize small clusters around B08a/B08b green lawn & West edge
  for (let i = 0; i < 24; i++) {
    pushTree(85 + rnd() * 90, 128 + rnd() * 72, 0.85 + rnd() * 0.35, i % 2 === 0 ? 0 : 1);
  }
  // South border park trees along East side of campus
  for (let z = -320; z <= 330; z += 18) {
    if (hf.getHeight(-98, z) > -20) pushTree(-98, z, 0.85 + rnd() * 0.3, 0);
  }

  // Group into 3 species InstancedMeshes (1 trunk mesh + 3 leaf meshes -> only 4 draw calls!)
  const dummy = new THREE.Object3D();
  const trunkInst = new THREE.InstancedMesh(trunkGeo, mats.bark, spots.length);
  trunkInst.castShadow = true;
  trunkInst.receiveShadow = true;
  const speciesBuckets: TreeSpot[][] = [[], [], []];
  spots.forEach((sp, i) => {
    const y = hf.getHeight(sp.x, sp.z) - 0.15;
    dummy.position.set(sp.x, y, sp.z);
    dummy.rotation.set(0, sp.rot, 0);
    dummy.scale.setScalar(sp.scale);
    dummy.updateMatrix();
    trunkInst.setMatrixAt(i, dummy.matrix);
    speciesBuckets[sp.kind].push(sp);
  });
  scene.add(trunkInst);

  const kindNames: ('camphor' | 'ginkgo' | 'forest')[] = ['camphor', 'ginkgo', 'forest'];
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
      dummy.scale.setScalar(sp.scale);
      dummy.updateMatrix();
      inst.setMatrixAt(idx, dummy.matrix);
      const shade = 0.82 + rnd() * 0.34;
      tint.setRGB(shade, shade * (0.96 + rnd() * 0.08), shade * 0.94);
      inst.setColorAt(idx, tint);
    });
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
    scene.add(inst);
  });

  // --- 3D Swaying Botanical Grass Blade Tufts (1 single InstancedMesh draw call!) ---
  {
    const gc = document.createElement('canvas');
    gc.width = 128;
    gc.height = 128;
    const gctx = gc.getContext('2d')!;
    gctx.clearRect(0, 0, 128, 128);
    const grnd = seeded(707);
    const gPalette = ['#315024', '#416630', '#547c3a', '#688d43', '#2a451f'];
    for (let b = 0; b < 26; b++) {
      const bx = 22 + grnd() * 84;
      const tipX = bx + (grnd() - 0.5) * 38;
      const h = 48 + grnd() * 68;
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

    const gA = new THREE.PlaneGeometry(0.95, 0.58); gA.translate(0, 0.25, 0);
    const gB = gA.clone(); gB.rotateY(Math.PI / 3);
    const gC = gA.clone(); gC.rotateY((Math.PI * 2) / 3);
    const grassTuftGeo = mergeSimpleGeos([gA, gB, gC]);

    const grassMat = new THREE.MeshStandardMaterial({
      map: grassTex, alphaTest: 0.35, side: THREE.DoubleSide, roughness: 0.9, metalness: 0.0,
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
           float tipMask = clamp(transformed.y / 0.55, 0.0, 1.0);
           transformed.x += sin(uWindTime * 1.9 + gp) * 0.08 * tipMask;`
        );
    };

    const gSpots: [number, number, number][] = [];
    const addGrassZone = (x0: number, x1: number, z0: number, z1: number, count: number) => {
      for (let i = 0; i < count; i++) {
        const gx = x0 + rnd() * (x1 - x0);
        const gz = z0 + rnd() * (z1 - z0);
        if (insideCampusExclusion(gx, gz)) continue;
        if (onCampusRoad(gx, gz, 1.0)) continue;
        gSpots.push([gx, gz, 0.72 + rnd() * 0.72]);
      }
    };
    addGrassZone(-14, 52, -256, -150, 380);   // P04 hilltop oval park slopes
    addGrassZone(88, 165, 132, 208, 320);     // SE horticulture garden lawn
    addGrassZone(-90, -28, -250, -190, 220);  // NW orchard aisles
    addGrassZone(48, 86, 180, 330, 260);      // R_east_spine & P02 flanking embankments
    addGrassZone(-12, 54, 15, 70, 140);       // Mid courtyard lawn fringes
    addGrassZone(-98, -70, -180, 20, 160);    // West dorm outer green fringe
    addGrassZone(-60, 80, -340, -290, 140);   // North hillside scrub fringe

    if (gSpots.length > 0) {
      const grassInst = new THREE.InstancedMesh(grassTuftGeo, grassMat, gSpots.length);
      grassInst.receiveShadow = true;
      const gCol = new THREE.Color();
      gSpots.forEach(([gx, gz, sc], i) => {
        dummy.position.set(gx, hf.getHeight(gx, gz) - 0.05, gz);
        dummy.rotation.set(0, rnd() * Math.PI * 2, 0);
        dummy.scale.set(sc * 1.1, sc, sc * 1.1);
        dummy.updateMatrix();
        grassInst.setMatrixAt(i, dummy.matrix);
        const shade = 0.78 + rnd() * 0.36;
        gCol.setRGB(shade * (0.94 + rnd() * 0.1), shade, shade * 0.88);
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
    benchSpots.push([7, z, Math.PI / 2], [41, z, -Math.PI / 2]);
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
    [9, 224, 0], [39, 224, 0], [9, 290, 0], [39, 290, 0],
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
    bolSpots.push([x, 123], [x, 72]);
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
    [136, 46, 8, -0.22], [32, -20, 8, -0.25],
  ];
  const scootBase = new THREE.BoxGeometry(0.45, 0.72, 1.48); scootBase.translate(0, 0.56, 0);
  const scootStem = new THREE.BoxGeometry(0.55, 0.62, 0.14); scootStem.translate(0, 0.85, 0.52);
  const scootGeo = mergeSimpleGeos([scootBase, scootStem]);
  const totalScoot = scootClusters.reduce((s, c) => s + c[2], 0);
  const scootInst = new THREE.InstancedMesh(
    scootGeo,
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.42, metalness: 0.32 }),
    totalScoot
  );
  const scootPalette = [0x2c343e, 0xd8dce0, 0x3b6f9c, 0xc9423a, 0x628068, 0xe0b34c];
  let si = 0;
  for (const [cx, cz, count, rot] of scootClusters) {
    for (let k = 0; k < count; k++) {
      const sx = cx + k * 1.15 * Math.cos(rot);
      const sz = cz + k * 1.15 * Math.sin(rot);
      dummy.position.set(sx, getSurfaceY(sx, sz) - 0.02, sz);
      dummy.rotation.set(0, rot + (rnd() - 0.5) * 0.14, 0);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      scootInst.setMatrixAt(si, dummy.matrix);
      binCol.setHex(scootPalette[(si + Math.floor(rnd() * 3)) % scootPalette.length]);
      scootInst.setColorAt(si, binCol);
      si++;
    }
  }
  if (scootInst.instanceColor) scootInst.instanceColor.needsUpdate = true;
  scene.add(scootInst);

  // --- Campus Bulletin Boards (宣传栏) with real school motto & plazas ---
  const boardTex = createBulletinBoardTex(aniso);
  const boardFaceMat = new THREE.MeshStandardMaterial({ map: boardTex, roughness: 0.35, metalness: 0.08 });
  for (const [bx, bz, rot] of [
    [6.5, 250, Math.PI / 2],
    [41.5, 250, -Math.PI / 2],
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
  const shrubInst = new THREE.InstancedMesh(shrubGeo, makeLeafMat('camphor'), shrubSpots.length);
  const shrubTint = new THREE.Color();
  shrubSpots.forEach(([sx, sz, sc], i) => {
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
  for (const [mx, mz] of [[24, 346], [24, 290], [24, 232], [24, 188], [16, 102], [32, 102]]) {
    mhCoords.push([mx, mz]);
  }
  const mhInst = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.42, 0.42, 0.04, 14),
    new THREE.MeshStandardMaterial({ color: 0x2a2f34, roughness: 0.72, metalness: 0.65 }),
    mhCoords.length
  );
  mhCoords.forEach(([mx, mz], i) => {
    dummy.position.set(mx, Math.max(getSurfaceY(mx, mz), hf.getHeight(mx, mz) + 0.44) + 0.01, mz);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.setScalar(1);
    dummy.updateMatrix();
    mhInst.setMatrixAt(i, dummy.matrix);
  });
  scene.add(mhInst);

  // --- Campus Streetlamps (dual-arm, glowing subtly at dawn/dusk!) ---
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
  if (lampSpots.length > 0) {
    const poleGeo = new THREE.CylinderGeometry(0.08, 0.14, 6.2, 6);
    poleGeo.translate(0, 3.1, 0);
    const poleInst = new THREE.InstancedMesh(poleGeo, mats.steelRailing, lampSpots.length);
    const headGeo = new THREE.BoxGeometry(0.4, 0.16, 1.35);
    const headInst = new THREE.InstancedMesh(headGeo, lampGlowMat, lampSpots.length);
    lampSpots.forEach(([lx, lz, ang], i) => {
      const ly = hf.getHeight(lx, lz);
      dummy.position.set(lx, ly, lz);
      dummy.rotation.set(0, ang, 0);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      poleInst.setMatrixAt(i, dummy.matrix);
      dummy.position.set(lx, ly + 6.15, lz);
      dummy.updateMatrix();
      headInst.setMatrixAt(i, dummy.matrix);
    });
    scene.add(poleInst, headInst);
  }

  // --- Parked & Moving Cars (sleek automotive paint + dark cabin glass & wheel detail, 2 draw calls) ---
  const carColors = [0xd4d8dc, 0x262e38, 0x762626, 0x35485a, 0x909aa4, 0xe0dbd2];
  const carLower = new THREE.BoxGeometry(1.86, 0.56, 4.32);
  carLower.translate(0, 0.52, 0);
  const carRoof = new THREE.BoxGeometry(1.58, 0.14, 1.98);
  carRoof.translate(0, 1.28, -0.18);
  const carBodyGeo = mergeSimpleGeos([carLower, carRoof]);

  const glassBand = new THREE.BoxGeometry(1.62, 0.44, 2.28);
  glassBand.translate(0, 1.00, -0.15);
  const wheelGeos: THREE.BufferGeometry[] = [];
  for (const [wx, wz] of [[-0.86, 1.32], [0.86, 1.32], [-0.86, -1.32], [0.86, -1.32]]) {
    const wg = new THREE.CylinderGeometry(0.32, 0.32, 0.24, 10);
    wg.rotateZ(Math.PI / 2);
    wg.translate(wx, 0.32, wz);
    wheelGeos.push(wg);
  }
  const carTrimGeo = mergeSimpleGeos([glassBand, ...wheelGeos]);

  const carBodyMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    roughness: 0.24,
    metalness: 0.68,
    clearcoat: 0.85,
    clearcoatRoughness: 0.12,
    envMapIntensity: 1.55,
  });
  const carTrimMat = new THREE.MeshStandardMaterial({
    color: 0x161c24,
    roughness: 0.18,
    metalness: 0.72,
    envMapIntensity: 1.65,
  });

  const parkInst = new THREE.InstancedMesh(carBodyGeo, carBodyMat, 18);
  const parkTrim = new THREE.InstancedMesh(carTrimGeo, carTrimMat, 18);
  parkInst.castShadow = true;
  parkTrim.castShadow = true;
  const col = new THREE.Color();
  for (let i = 0; i < 18; i++) {
    const row = i < 10 ? 0 : 1;
    const idx = i < 10 ? i : i - 10;
    const cx = 98 + idx * 4.6;
    const cz = 327 + row * 10.5;
    dummy.position.set(cx, hf.getHeight(cx, cz), cz);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.setScalar(1);
    dummy.updateMatrix();
    parkInst.setMatrixAt(i, dummy.matrix);
    parkTrim.setMatrixAt(i, dummy.matrix);
    col.setHex(carColors[i % carColors.length]);
    parkInst.setColorAt(i, col);
  }
  if (parkInst.instanceColor) parkInst.instanceColor.needsUpdate = true;
  scene.add(parkInst, parkTrim);

  // --- Distant Animated Traffic on 正舟路 G319 (west edge) & 武陵大道 S203 (east edge) ---
  const trafficPaths: [number, number][][] = [
    [[-108, -360], [-106, -120], [-110, 45], [-162, 118], [-255, 200]],
    [[310, -340], [260, -100], [220, 120], [180, 360]],
  ];
  const movingCars: MovingCar[] = [];
  const trafficInst = new THREE.InstancedMesh(carBodyGeo, carBodyMat, 10);
  for (let i = 0; i < 10; i++) {
    movingCars.push({
      meshIdx: i,
      pathIdx: i % 2,
      t: (i * 0.19) % 1,
      speed: 0.022 + rnd() * 0.014,
      dir: i % 4 < 2 ? 1 : -1,
    });
    col.setHex(carColors[(i + 2) % carColors.length]);
    trafficInst.setColorAt(i, col);
  }
  if (trafficInst.instanceColor) trafficInst.instanceColor.needsUpdate = true;
  scene.add(trafficInst);

  // --- Circling Distant Canyon Birds (subtle atmospheric life over Qianjiang Gorge) ---
  const birdGeo = new THREE.BufferGeometry();
  birdGeo.setAttribute(
    'position',
    new THREE.Float32BufferAttribute([
      -1.2, 0, 0.2, 0, 0.18, -0.35, 0, 0, 0.25,
      1.2, 0, 0.2, 0, 0, 0.25, 0, 0.18, -0.35,
    ], 3)
  );
  birdGeo.computeVertexNormals();
  const birdInst = new THREE.InstancedMesh(
    birdGeo,
    new THREE.MeshBasicMaterial({ color: 0x1f252b, side: THREE.DoubleSide }),
    12
  );
  scene.add(birdInst);

  const samplePoly = (pts: [number, number][], u: number): [number, number, number] => {
    const f = Math.max(0, Math.min(0.9999, u)) * (pts.length - 1);
    const i = Math.floor(f);
    const frac = f - i;
    const x = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * frac;
    const z = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * frac;
    const ang = Math.atan2(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]);
    return [x, z, ang];
  };

  const update = (timeSec: number, dt: number) => {
    windUniform.value = timeSec;

    // Update distant vehicles along G319 & S203
    for (const c of movingCars) {
      c.t = (c.t + c.speed * c.dir * dt + 1) % 1;
      const [x, z, ang] = samplePoly(trafficPaths[c.pathIdx], c.t);
      const laneOff = c.dir > 0 ? 3.2 : -3.2;
      const lx = x + Math.cos(ang) * laneOff;
      const lz = z - Math.sin(ang) * laneOff;
      dummy.position.set(lx, hf.getHeight(lx, lz) + 0.12, lz);
      dummy.rotation.set(0, ang + (c.dir < 0 ? Math.PI : 0), 0);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      trafficInst.setMatrixAt(c.meshIdx, dummy.matrix);
    }
    trafficInst.instanceMatrix.needsUpdate = true;

    // Circling hawks over Qianjiang Urban Canyon
    for (let i = 0; i < 12; i++) {
      const a = timeSec * (0.14 + (i % 3) * 0.03) + i * 0.55;
      const r = 85 + (i % 4) * 28;
      const bx = -260 + Math.cos(a) * r;
      const bz = 100 + Math.sin(a) * r * 1.4;
      const by = 45 + (i % 5) * 14 + Math.sin(timeSec * 0.8 + i) * 3;
      dummy.position.set(bx, by, bz);
      dummy.rotation.set(0, -a, Math.sin(timeSec * 5.2 + i) * 0.18);
      dummy.scale.setScalar(1.3 + (i % 2) * 0.35);
      dummy.updateMatrix();
      birdInst.setMatrixAt(i, dummy.matrix);
    }
    birdInst.instanceMatrix.needsUpdate = true;
  };

  return {
    update,
    setNightFactor: (n: number) => {
      lampGlowMat.emissiveIntensity = n * 2.2;
    },
  };
}
