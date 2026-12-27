import * as THREE from 'three';
import { applyPaintTint, cloneActor, loadActorSlot, ModelsManifest, pickWalkClip } from './glbActorLoader';

/** Merge multiple BufferGeometries into one non-indexed attribute-compatible geometry. */
function mergeGeos(geos: THREE.BufferGeometry[]): THREE.BufferGeometry {
  let totalVerts = 0;
  const nonIndexed = geos.map((g) => {
    const ni = g.index ? g.toNonIndexed() : g.clone();
    if (!ni.attributes.normal) ni.computeVertexNormals();
    if (!ni.attributes.uv) {
      const n = ni.attributes.position.count;
      ni.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2), 2));
    }
    return ni;
  });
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
    g.dispose();
  }
  const merged = new THREE.BufferGeometry();
  merged.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  merged.setAttribute('normal', new THREE.BufferAttribute(norm, 3));
  merged.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return merged;
}

/**
 * Loft a closed smooth cross-section across longitudinal stations along Z (indexed smooth normals!).
 * Each station supplies ringPoints as [x, y] in CCW order looking toward +Z.
 */
function buildLoftedMesh(
  stations: { z: number; pts: [number, number][] }[],
  capEnds = true
): THREE.BufferGeometry {
  const sCount = stations.length;
  const rCount = stations[0].pts.length;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let si = 0; si < sCount; si++) {
    const st = stations[si];
    const v = si / (sCount - 1);
    for (let ri = 0; ri < rCount; ri++) {
      const [x, y] = st.pts[ri];
      positions.push(x, y, st.z);
      uvs.push(ri / rCount, v);
    }
  }
  // Stitch consecutive rings with outward-facing CCW winding
  for (let si = 0; si < sCount - 1; si++) {
    const a0 = si * rCount;
    const b0 = (si + 1) * rCount;
    for (let ri = 0; ri < rCount; ri++) {
      const rn = (ri + 1) % rCount;
      const i0 = a0 + ri;
      const i1 = a0 + rn;
      const i2 = b0 + ri;
      const i3 = b0 + rn;
      indices.push(i0, i1, i2);
      indices.push(i1, i3, i2);
    }
  }
  // Optional smooth fan end caps
  if (capEnds) {
    const addCap = (si: number, flip: boolean) => {
      const st = stations[si];
      let cx = 0, cy = 0;
      for (const [x, y] of st.pts) { cx += x; cy += y; }
      cx /= rCount; cy /= rCount;
      const cIdx = positions.length / 3;
      positions.push(cx, cy, st.z);
      uvs.push(0.5, flip ? 1 : 0);
      const base = si * rCount;
      for (let ri = 0; ri < rCount; ri++) {
        const rn = (ri + 1) % rCount;
        if (flip) indices.push(cIdx, base + ri, base + rn);
        else indices.push(cIdx, base + rn, base + ri);
      }
    };
    addCap(0, false);
    addCap(sCount - 1, true);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/** Generate a smooth rounded automotive cross-section ring (CCW looking toward +Z). */
function carSection(opts: {
  hwBot: number;
  hwMid: number;
  hwTop: number;
  yBot: number;
  yMid: number;
  yTop: number;
  crown: number;
  archLift?: number;
  roundCorner?: number;
  creaseOut?: number;
}): [number, number][] {
  const { hwBot, hwMid, hwTop, yBot, yMid, yTop, crown } = opts;
  const rc = opts.roundCorner ?? 0.06;
  const co = opts.creaseOut ?? 0;
  const yb = yBot + (opts.archLift ?? 0);
  const ym = Math.max(yMid, yb + 0.008);
  const yt = Math.max(yTop, ym + 0.006);
  const spanLow = ym - yb;
  const spanHi = yt - ym;
  const yShoulder = ym + spanHi * 0.56;
  const yUpperBevel = yt - Math.min(rc * 0.52, spanHi * 0.42);
  const yLowerBevel = yb + Math.min(spanLow * 0.24, 0.09);
  const xLow = hwBot * 0.90;
  const xRocker = hwBot * 1.015;
  const xCrease = hwMid + co;
  const xBelt = hwMid * 0.96;
  // 20-point symmetric ring starting top-center going CCW (-X -> bottom -> +X -> top-center)
  return [
    [0, yt + crown],
    [-hwTop * 0.36, yt + crown * 0.86],
    [-hwTop * 0.70, yt + crown * 0.52],
    [-hwTop * 0.93, yt + crown * 0.14],
    [-hwTop, yUpperBevel],
    [-xBelt, ym + spanHi * 0.72],
    [-xCrease, yShoulder],
    [-hwMid, ym],
    [-xRocker, yLowerBevel],
    [-xLow, yb],
    [0, yb - Math.min(0.014, spanLow * 0.15)],
    [xLow, yb],
    [xRocker, yLowerBevel],
    [hwMid, ym],
    [xCrease, yShoulder],
    [xBelt, ym + spanHi * 0.72],
    [hwTop, yUpperBevel],
    [hwTop * 0.93, yt + crown * 0.14],
    [hwTop * 0.70, yt + crown * 0.52],
    [hwTop * 0.36, yt + crown * 0.86],
  ];
}

// =============================================================================
// OFFLINE PROCEDURAL PBR TEXTURES
// =============================================================================

function makeContactShadowTex(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128; c.height = 128;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createRadialGradient(64, 64, 12, 64, 64, 62);
  grad.addColorStop(0, 'rgba(8,10,14,0.72)');
  grad.addColorStop(0.55, 'rgba(8,10,14,0.38)');
  grad.addColorStop(1, 'rgba(8,10,14,0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function makeLicensePlateTex(isEv: boolean, code: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 84;
  const ctx = c.getContext('2d')!;
  if (isEv) {
    const g = ctx.createLinearGradient(0, 0, 0, 84);
    g.addColorStop(0, '#f2faf2');
    g.addColorStop(1, '#58c06c');
    ctx.fillStyle = g;
  } else {
    ctx.fillStyle = '#184ea4';
  }
  ctx.fillRect(0, 0, 256, 84);
  ctx.strokeStyle = isEv ? '#1c3020' : '#e8eef8';
  ctx.lineWidth = 4;
  ctx.strokeRect(5, 5, 246, 74);
  ctx.fillStyle = isEv ? '#121814' : '#f8faff';
  ctx.font = 'bold 42px "Noto Sans SC", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(code, 128, 44);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Smoked chrome projector headlight lens with twin LED rings, crisp DRL blade & subtle amber turn strip. */
function makeHeadlightTex(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 96;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#141820';
  ctx.fillRect(0, 0, 256, 96);
  // Crisp metallic reflector bowl
  const bg = ctx.createLinearGradient(0, 0, 256, 96);
  bg.addColorStop(0, '#363e4a'); bg.addColorStop(0.45, '#727e8e'); bg.addColorStop(1, '#262d38');
  ctx.fillStyle = bg; ctx.fillRect(6, 7, 244, 82);
  // Twin bright optical projectors
  for (const px of [84, 176]) {
    const pg = ctx.createRadialGradient(px, 44, 4, px, 44, 26);
    pg.addColorStop(0, '#ffffff');
    pg.addColorStop(0.48, '#e6f4ff');
    pg.addColorStop(0.76, '#64809c');
    pg.addColorStop(1, '#1a2028');
    ctx.fillStyle = pg;
    ctx.beginPath(); ctx.arc(px, 44, 26, 0, Math.PI * 2); ctx.fill();
  }
  // Sharp thick LED DRL signature blade
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(16, 20); ctx.lineTo(30, 74); ctx.lineTo(238, 74); ctx.stroke();
  // Amber corner signal accent
  ctx.fillStyle = '#e4922c'; ctx.fillRect(14, 12, 26, 12);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Dark smoked ruby taillight cluster with sculpted inner LED light guides. */
function makeTaillightTex(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 80;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#24080a';
  ctx.fillRect(0, 0, 256, 80);
  // Smoked ruby depth gradient
  const rg = ctx.createLinearGradient(0, 0, 0, 80);
  rg.addColorStop(0, '#4c0d10'); rg.addColorStop(0.5, '#781418'); rg.addColorStop(1, '#280608');
  ctx.fillStyle = rg; ctx.fillRect(4, 4, 248, 72);
  // Crisp glowing inner dual C-bars + horizontal LED signature
  ctx.strokeStyle = '#f02c24'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(16, 40); ctx.lineTo(240, 40); ctx.stroke();
  ctx.strokeStyle = '#ff6054'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(18, 40); ctx.lineTo(238, 40); ctx.stroke();
  // White reverse lamp segment
  ctx.fillStyle = '#e8e8ea'; ctx.fillRect(160, 56, 62, 10);
  // Outer border smoke bevel
  ctx.strokeStyle = '#180608'; ctx.lineWidth = 5; ctx.strokeRect(2, 2, 252, 76);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Fine hexagonal/slatted automotive radiator grille mesh. */
function makeGrilleTex(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 96;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#0e1114';
  ctx.fillRect(0, 0, 256, 96);
  ctx.strokeStyle = '#2c3238'; ctx.lineWidth = 3;
  for (let y = 14; y < 96; y += 14) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(256, y); ctx.stroke();
  }
  ctx.strokeStyle = '#1d2228'; ctx.lineWidth = 2;
  for (let x = 0; x < 256; x += 22) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 96); ctx.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Realistic human face texture (warm blush, soft eye sockets, natural almond eyes w/ larger iris & soft lids, brows, nose bridge, warm lips). */
function makeRealisticFaceTex(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#fdfaf6';
  ctx.fillRect(0, 0, 256, 256);

  const cx = 128;
  // Soft cheek warmth & subtle jawline gradient
  for (const sx of [-1, 1]) {
    const cg = ctx.createRadialGradient(cx + sx * 30, 142, 4, cx + sx * 30, 142, 28);
    cg.addColorStop(0, 'rgba(214,124,112,0.17)');
    cg.addColorStop(1, 'rgba(214,124,112,0.0)');
    ctx.fillStyle = cg;
    ctx.beginPath(); ctx.arc(cx + sx * 30, 142, 28, 0, Math.PI * 2); ctx.fill();
  }
  // Subtle eye-socket ambient occlusion
  for (const sx of [-1, 1]) {
    const eg = ctx.createRadialGradient(cx + sx * 22, 122, 3, cx + sx * 22, 122, 18);
    eg.addColorStop(0, 'rgba(130,96,80,0.16)');
    eg.addColorStop(1, 'rgba(130,96,80,0.0)');
    ctx.fillStyle = eg;
    ctx.beginPath(); ctx.arc(cx + sx * 22, 122, 18, 0, Math.PI * 2); ctx.fill();
  }
  // Soft feathered eyebrows
  ctx.strokeStyle = 'rgba(50,38,32,0.82)'; ctx.lineWidth = 3.8; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(cx - 33, 108); ctx.quadraticCurveTo(cx - 22, 104, cx - 10, 107); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx + 10, 107); ctx.quadraticCurveTo(cx + 22, 104, cx + 33, 108); ctx.stroke();

  // Warm relaxed eyes: softer sclera, larger dark espresso iris, catchlight & gentle upper lid fold
  for (const sx of [-1, 1]) {
    const ex = cx + sx * 22, ey = 123;
    ctx.fillStyle = '#e8e2da';
    ctx.beginPath(); ctx.ellipse(ex, ey, 9.2, 4.6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.save();
    ctx.beginPath(); ctx.ellipse(ex, ey, 9.2, 4.6, 0, 0, Math.PI * 2); ctx.clip();
    ctx.fillStyle = '#2d1f18';
    ctx.beginPath(); ctx.arc(ex, ey - 0.3, 5.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#0e0a09';
    ctx.beginPath(); ctx.arc(ex, ey - 0.3, 2.7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.beginPath(); ctx.arc(ex - 1.6, ey - 1.6, 1.35, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    // Upper lash & subtle crease
    ctx.strokeStyle = 'rgba(30,20,16,0.88)'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.arc(ex, ey + 2.2, 9.2, Math.PI * 1.18, Math.PI * 1.82); ctx.stroke();
    ctx.strokeStyle = 'rgba(116,84,68,0.28)'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.arc(ex, ey + 1.0, 9.8, Math.PI * 1.22, Math.PI * 1.78); ctx.stroke();
  }
  // Soft nose bridge & subtle nostril shadows
  const ng = ctx.createLinearGradient(cx - 6, 126, cx + 6, 126);
  ng.addColorStop(0, 'rgba(130,96,76,0.07)');
  ng.addColorStop(0.5, 'rgba(255,255,255,0.18)');
  ng.addColorStop(1, 'rgba(130,96,76,0.07)');
  ctx.fillStyle = ng; ctx.fillRect(cx - 6, 120, 12, 24);
  ctx.fillStyle = 'rgba(110,76,60,0.24)';
  ctx.beginPath(); ctx.ellipse(cx - 4.5, 144, 2.6, 1.3, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(cx + 4.5, 144, 2.6, 1.3, 0, 0, Math.PI * 2); ctx.fill();
  // Soft natural warm smile
  ctx.fillStyle = '#c8887c';
  ctx.beginPath(); ctx.ellipse(cx, 160, 10.5, 3.0, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(116,58,52,0.42)'; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.moveTo(cx - 10.5, 159.5); ctx.quadraticCurveTo(cx, 161.2, cx + 10.5, 159.5); ctx.stroke();

  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Soft woven cotton/knit fabric texture (fine cross-hatch + subtle drape occlusion) multiplied by instance tint. */
function makeClothTex(seed: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#ececec';
  ctx.fillRect(0, 0, 256, 256);
  // Subtle top-to-bottom chest/hem shading
  const vg = ctx.createLinearGradient(0, 0, 0, 256);
  vg.addColorStop(0, 'rgba(255,255,255,0.12)');
  vg.addColorStop(0.55, 'rgba(240,240,240,0.0)');
  vg.addColorStop(1, 'rgba(20,24,30,0.14)');
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, 256, 256);
  // Fine woven cotton cross-hatch grain
  for (let i = 0; i < 8000; i++) {
    const v = 224 + ((i * 37 + seed * 13) % 24);
    ctx.fillStyle = `rgba(${v},${v},${v},0.28)`;
    ctx.fillRect((i * 73) % 256, (i * 41) % 256, (i % 2 === 0 ? 2 : 1), (i % 2 === 0 ? 1 : 2));
  }
  // Very gentle broad fabric fold shading (avoids corduroy stripes)
  for (let x = 0; x < 256; x += 2) {
    const fold = Math.sin(x * 0.055 + seed) * 5 + Math.cos(x * 0.13 + seed * 0.7) * 3;
    ctx.fillStyle = fold > 0 ? `rgba(255,255,255,${fold * 0.004})` : `rgba(20,24,30,${-fold * 0.0045})`;
    ctx.fillRect(x, 0, 2, 256);
  }
  // Subtle center seam stitch line
  ctx.strokeStyle = 'rgba(40,44,50,0.10)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(128, 0); ctx.lineTo(128, 256); ctx.stroke();
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Fine brushed hair-strand texture so hair reads soft and silky instead of shiny plastic. */
function makeHairTex(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128; c.height = 128;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#bcb8b4';
  ctx.fillRect(0, 0, 128, 128);
  for (let x = 0; x < 128; x++) {
    const v = 135 + ((x * 53) % 85);
    ctx.strokeStyle = `rgb(${v},${v - 2},${v - 4})`;
    ctx.lineWidth = 1.1;
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + Math.sin(x * 0.18) * 3, 128); ctx.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Detailed multi-spoke diamond-cut wheel (lathed beveled rubber tire + brake rotor + caliper + 10-spoke alloy rim). */
function buildWheelParts(
  wx: number,
  wz: number,
  r: number,
  width: number,
  tireOut: THREE.BufferGeometry[],
  alloyOut: THREE.BufferGeometry[],
  darkOut: THREE.BufferGeometry[]
) {
  const sign = wx >= 0 ? 1 : -1;
  const hw = width * 0.5;
  const ri = r * 0.65;
  // Smooth beveled tire cross-section via LatheGeometry around Y, then rotated onto X axle!
  const tPts = [
    new THREE.Vector2(ri, -hw * 0.88),
    new THREE.Vector2(r * 0.86, -hw),
    new THREE.Vector2(r * 0.97, -hw * 0.92),
    new THREE.Vector2(r, -hw * 0.66),
    new THREE.Vector2(r, hw * 0.66),
    new THREE.Vector2(r * 0.97, hw * 0.92),
    new THREE.Vector2(r * 0.86, hw),
    new THREE.Vector2(ri, hw * 0.88),
    new THREE.Vector2(ri, -hw * 0.88),
  ];
  const tire = new THREE.LatheGeometry(tPts, 24);
  tire.rotateZ(Math.PI / 2);
  tire.translate(wx, r, wz);
  tireOut.push(tire);

  // Dark inner wheel barrel & ventilated brake rotor disc
  const barrel = new THREE.CylinderGeometry(ri + 0.005, ri + 0.005, width * 0.78, 20);
  barrel.rotateZ(Math.PI / 2);
  barrel.translate(wx - sign * 0.015, r, wz);
  darkOut.push(barrel);

  const outerX = wx + sign * (hw * 0.86);
  // Machined bright outer alloy lip ring
  const lip = new THREE.TorusGeometry(ri * 0.98, 0.016, 8, 24);
  lip.rotateY(Math.PI / 2);
  lip.translate(outerX, r, wz);
  alloyOut.push(lip);

  // Sculpted center hub + lug-nut cap ring
  const hub = new THREE.CylinderGeometry(r * 0.18, r * 0.21, 0.045, 14);
  hub.rotateZ(Math.PI / 2);
  hub.translate(outerX + sign * 0.006, r, wz);
  alloyOut.push(hub);

  // Crisp split-5 (10 thin Y-spoke) diamond-cut alloy rim spokes
  for (let s = 0; s < 5; s++) {
    const baseA = (s * Math.PI * 2) / 5;
    for (const off of [-0.14, 0.14]) {
      const sp = new THREE.BoxGeometry(0.024, ri * 0.82, 0.026);
      sp.translate(0, ri * 0.48, 0);
      sp.rotateX(baseA + off);
      sp.translate(outerX - sign * 0.006, r, wz);
      alloyOut.push(sp);
    }
  }
}

// =============================================================================
// 1. COMPOUND-CURVED LOFTED VEHICLES (SEDAN & SUV)
// =============================================================================

export interface CarModelGeos {
  body: THREE.BufferGeometry;
  glass: THREE.BufferGeometry;
  interior: THREE.BufferGeometry;
  trim: THREE.BufferGeometry;
  tire: THREE.BufferGeometry;
  alloy: THREE.BufferGeometry;
  head: THREE.BufferGeometry;
  tail: THREE.BufferGeometry;
  grille: THREE.BufferGeometry;
  shadow: THREE.BufferGeometry;
  plate: THREE.BufferGeometry;
}

/** Build an oriented rectangular bar/pillar connecting two exact 3D points (flush zero-gap pillars). */
function addBarBetween(
  a: [number, number, number],
  b: [number, number, number],
  width: number,
  depth: number,
  out: THREE.BufferGeometry[]
) {
  const va = new THREE.Vector3(...a);
  const vb = new THREE.Vector3(...b);
  const dir = vb.clone().sub(va);
  const len = dir.length();
  if (len < 0.001) return;
  const g = new THREE.BoxGeometry(width, len, depth);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  const m = new THREE.Matrix4().compose(va.clone().add(vb).multiplyScalar(0.5), q, new THREE.Vector3(1, 1, 1));
  g.applyMatrix4(m);
  out.push(g);
}

/** Build a smooth UV-mapped curved wrap-around lens strip from paired top/bottom 3D contour points. */
function buildCurvedStrip(
  topPts: [number, number, number][],
  botPts: [number, number, number][],
  reverseWinding = false
): THREE.BufferGeometry {
  const n = topPts.length;
  const pos: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1);
    pos.push(...topPts[i], ...botPts[i]);
    uv.push(u, 1, u, 0);
  }
  for (let i = 0; i < n - 1; i++) {
    const a = i * 2;
    const b = a + 1;
    const c = a + 2;
    const d = a + 3;
    if (!reverseWinding) {
      idx.push(a, b, c, c, b, d);
    } else {
      idx.push(a, c, b, c, d, b);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** Build silky smooth compound-curved Sedan or SUV geometry via multi-station lofting (front +Z, tires flush Y=0). */
export function buildCarGeos(kind: 'sedan' | 'suv'): CarModelGeos {
  const isSuv = kind === 'suv';
  const r = isSuv ? 0.36 : 0.32;
  const wf = isSuv ? 1.38 : 1.36;
  const wr = isSuv ? -1.38 : -1.36;
  const track = isSuv ? 0.84 : 0.82;
  const yFloor = isSuv ? 0.25 : 0.20;
  const wMax = isSuv ? 0.94 : 0.91;
  const frontZ = isSuv ? 2.24 : 2.26;
  const rearZ = isSuv ? -2.24 : -2.26;

  // Smooth wheel-arch cutout lift along Z
  const archAt = (z: number) => {
    const df = Math.abs(z - wf);
    const dr = Math.abs(z - wr);
    const ar = r + 0.055;
    let lift = 0;
    if (df < ar) lift = Math.max(lift, Math.sqrt(Math.max(0, ar * ar - df * df)) * 0.84);
    if (dr < ar) lift = Math.max(lift, Math.sqrt(Math.max(0, ar * ar - dr * dr)) * 0.84);
    return lift;
  };

  // 1. Multi-station sculpted LOWER BODY loft (15 stations, crisp shoulder crease, taut overhangs, flared arches)
  const lowerSpecs: [number, number, number, number, number, number, number, number, number][] = isSuv
    ? // [z, hwBot, hwMid, hwTop, yBot, yMid, yTop, crown, creaseOut]
      [
        [-2.24, 0.62, 0.72, 0.68, 0.33, 0.62, 0.93, 0.024, 0.005],
        [-2.15, 0.74, 0.83, 0.77, 0.28, 0.64, 0.97, 0.032, 0.014],
        [-1.98, 0.81, 0.89, 0.83, 0.26, 0.65, 0.99, 0.036, 0.020],
        [-1.72, 0.85, 0.92, 0.85, 0.25, 0.66, 1.00, 0.036, 0.024],
        [-1.38, 0.87, 0.94, 0.86, 0.25, 0.68, 1.00, 0.036, 0.032], // rear wheel flare
        [-1.04, 0.84, 0.91, 0.84, 0.25, 0.65, 0.99, 0.034, 0.024],
        [-0.50, 0.82, 0.90, 0.84, 0.25, 0.63, 0.98, 0.030, 0.024], // sleek sculpted waist
        [0.10,  0.82, 0.90, 0.84, 0.25, 0.63, 0.97, 0.030, 0.024],
        [0.72,  0.83, 0.91, 0.84, 0.25, 0.64, 0.96, 0.036, 0.026],
        [1.08,  0.84, 0.92, 0.85, 0.25, 0.65, 0.95, 0.044, 0.028],
        [1.38,  0.87, 0.94, 0.84, 0.25, 0.66, 0.93, 0.052, 0.032], // front wheel flare
        [1.72,  0.83, 0.90, 0.81, 0.26, 0.62, 0.89, 0.052, 0.022],
        [1.98,  0.78, 0.85, 0.77, 0.27, 0.59, 0.85, 0.046, 0.014],
        [2.15,  0.71, 0.79, 0.72, 0.29, 0.56, 0.81, 0.036, 0.008],
        [2.24,  0.60, 0.69, 0.65, 0.33, 0.53, 0.77, 0.024, 0.004],
      ]
    : [
        [-2.26, 0.60, 0.70, 0.66, 0.30, 0.56, 0.83, 0.024, 0.005],
        [-2.16, 0.72, 0.82, 0.75, 0.24, 0.58, 0.87, 0.034, 0.012],
        [-1.98, 0.79, 0.87, 0.81, 0.21, 0.60, 0.90, 0.038, 0.018], // subtle trunk ducktail lip
        [-1.70, 0.82, 0.89, 0.83, 0.20, 0.61, 0.89, 0.036, 0.022],
        [-1.36, 0.85, 0.92, 0.84, 0.20, 0.62, 0.88, 0.036, 0.030], // rear wheel flare
        [-1.00, 0.82, 0.88, 0.82, 0.20, 0.59, 0.87, 0.032, 0.024],
        [-0.45, 0.80, 0.87, 0.82, 0.20, 0.57, 0.86, 0.028, 0.024],
        [0.12,  0.80, 0.87, 0.82, 0.20, 0.57, 0.85, 0.028, 0.024],
        [0.72,  0.82, 0.89, 0.82, 0.20, 0.58, 0.84, 0.036, 0.024],
        [1.06,  0.83, 0.90, 0.83, 0.20, 0.59, 0.83, 0.044, 0.026],
        [1.36,  0.85, 0.92, 0.81, 0.20, 0.60, 0.81, 0.052, 0.030], // front wheel flare
        [1.70,  0.81, 0.88, 0.78, 0.21, 0.57, 0.77, 0.050, 0.020],
        [1.98,  0.75, 0.83, 0.74, 0.23, 0.53, 0.73, 0.042, 0.012],
        [2.16,  0.68, 0.76, 0.68, 0.26, 0.50, 0.68, 0.032, 0.006],
        [2.26,  0.57, 0.66, 0.61, 0.30, 0.46, 0.63, 0.020, 0.004],
      ];

  const lowerGeo = buildLoftedMesh(
    lowerSpecs.map(([z, hwb, hwm, hwt, yb, ym, yt, cr, co]) => ({
      z,
      pts: carSection({
        hwBot: hwb, hwMid: hwm, hwTop: hwt,
        yBot: yb, yMid: ym, yTop: yt, crown: cr,
        archLift: archAt(z),
        roundCorner: 0.055,
        creaseOut: co,
      }),
    })),
    true
  );

  // 2. Compound-curved tinted GLASS GREENHOUSE (flush from beltline to roof)
  const glassSpecs: [number, number, number, number, number][] = isSuv
    ? // [z, hwBot, yBot, hwTop, yTop]
      [
        [-1.92, 0.74, 0.98, 0.60, 1.48],
        [-1.62, 0.79, 0.99, 0.64, 1.54],
        [-0.95, 0.80, 0.98, 0.65, 1.57],
        [0.10,  0.80, 0.96, 0.65, 1.56],
        [0.44,  0.78, 0.95, 0.63, 1.50],
        [1.06,  0.76, 0.93, 0.69, 0.96],
      ]
    : [
        [-1.72, 0.74, 0.87, 0.58, 1.24],
        [-1.16, 0.77, 0.87, 0.62, 1.35],
        [-0.45, 0.78, 0.86, 0.63, 1.39],
        [0.10,  0.78, 0.85, 0.62, 1.36],
        [0.38,  0.76, 0.84, 0.60, 1.30],
        [1.02,  0.74, 0.83, 0.67, 0.86],
      ];
  const glassGeo = buildLoftedMesh(
    glassSpecs.map(([z, hwb, yb, hwt, yt]) => ({
      z,
      pts: carSection({
        hwBot: hwb, hwMid: (hwb + hwt) * 0.51, hwTop: hwt,
        yBot: yb, yMid: (yb + yt) * 0.5, yTop: yt, crown: 0.022, roundCorner: 0.025,
      }),
    })),
    true
  );

  // 3. Sleek thin crowned ROOF SHELL (5cm thick, sitting flush directly on top of glassSpecs!)
  const roofSpecs: [number, number, number, number][] = isSuv
    ? // [z, halfW, yBottom, crown]
      [
        [-1.84, 0.62, 1.48, 0.026],
        [-1.56, 0.655, 1.54, 0.036],
        [-0.95, 0.665, 1.56, 0.042],
        [0.10,  0.66, 1.55, 0.040],
        [0.46,  0.635, 1.49, 0.032],
      ]
    : [
        [-1.22, 0.625, 1.33, 0.030],
        [-0.45, 0.642, 1.38, 0.040],
        [0.10,  0.632, 1.35, 0.036],
        [0.40,  0.605, 1.29, 0.028],
      ];
  const roofGeo = buildLoftedMesh(
    roofSpecs.map(([z, hw, yb, cr]) => ({
      z,
      pts: carSection({
        hwBot: hw + 0.018, hwMid: hw + 0.012, hwTop: hw * 0.96,
        yBot: yb - 0.012, yMid: yb + 0.012, yTop: yb + 0.034, crown: cr, roundCorner: 0.024,
      }),
    })),
    true
  );

  // 4. Visible 3D Interior Cabin (dark sculpted seats, headrests, center console, dash, steering wheel)
  const interiorParts: THREE.BufferGeometry[] = [];
  interiorParts.push(new THREE.BoxGeometry(1.36, 0.22, 0.42).translate(0, isSuv ? 0.96 : 0.84, 0.56));
  interiorParts.push(new THREE.BoxGeometry(0.24, 0.22, 1.15).translate(0, isSuv ? 0.88 : 0.77, -0.05)); // console
  interiorParts.push(new THREE.TorusGeometry(0.155, 0.020, 8, 16).translate(-0.36, isSuv ? 1.10 : 0.97, 0.36));
  for (const sx of [-0.36, 0.36]) {
    interiorParts.push(new THREE.CylinderGeometry(0.19, 0.21, 0.52, 10).scale(1.12, 1.0, 0.38).rotateX(-0.18).translate(sx, isSuv ? 1.05 : 0.93, 0.02));
    interiorParts.push(new THREE.SphereGeometry(0.11, 10, 8).scale(1.02, 0.82, 0.56).translate(sx, isSuv ? 1.37 : 1.23, -0.06));
  }
  for (const sx of [-0.38, 0.38]) {
    interiorParts.push(new THREE.CylinderGeometry(0.20, 0.22, 0.46, 10).scale(1.1, 1.0, 0.36).rotateX(-0.12).translate(sx, isSuv ? 1.03 : 0.91, isSuv ? -0.96 : -0.82));
    interiorParts.push(new THREE.SphereGeometry(0.105, 10, 8).scale(1.02, 0.78, 0.52).translate(sx, isSuv ? 1.33 : 1.19, isSuv ? -1.00 : -0.86));
  }

  // 5. Coordinate-matched flush painted A/C/D pillars + side roof arches + seamless spoiler + teardrop mirrors
  const bodyParts: THREE.BufferGeometry[] = [lowerGeo, roofGeo];
  const trimParts: THREE.BufferGeometry[] = [];
  const tireParts: THREE.BufferGeometry[] = [];
  const alloyParts: THREE.BufferGeometry[] = [];

  for (const sx of [-1, 1]) {
    // Organic teardrop side mirrors
    const mirCap = new THREE.SphereGeometry(0.095, 12, 8).scale(1.22, 0.56, 0.74);
    mirCap.translate(sx * (wMax + 0.055), isSuv ? 1.03 : 0.92, 0.58);
    bodyParts.push(mirCap);

    // Flush A-pillar (exact glass corner to exact glass corner!)
    addBarBetween(
      [sx * (isSuv ? 0.745 : 0.725), isSuv ? 0.93 : 0.83, isSuv ? 1.04 : 1.00],
      [sx * (isSuv ? 0.635 : 0.605), isSuv ? 1.50 : 1.30, isSuv ? 0.44 : 0.38],
      0.068, 0.072, bodyParts
    );
    // Flush black B-pillar window divider
    addBarBetween(
      [sx * 0.79, isSuv ? 0.965 : 0.855, -0.22],
      [sx * 0.648, isSuv ? 1.565 : 1.38, -0.22],
      0.036, 0.095, trimParts
    );
    // Flush painted C/D-pillars matching glass rear slope!
    if (isSuv) {
      // Dark C-pillar divider
      addBarBetween([sx * 0.79, 0.985, -1.10], [sx * 0.65, 1.56, -1.10], 0.036, 0.085, trimParts);
      // Wide solid body-colored D-pillar wrapping rear corner flush
      addBarBetween([sx * 0.735, 0.98, -1.88], [sx * 0.615, 1.49, -1.81], 0.11, 0.24, bodyParts);
    } else {
      // Fastback painted C-pillar seamlessly tying roof to rear trunk deck
      addBarBetween([sx * 0.695, 0.87, -1.62], [sx * 0.598, 1.335, -1.18], 0.11, 0.21, bodyParts);
    }

    // Subtle dark satin wheel-arch eyebrow fender flares (hides arch cut cleanly!)
    for (const wz of [wf, wr]) {
      const flare = new THREE.TorusGeometry(r + 0.044, 0.022, 6, 18, Math.PI * 0.94);
      flare.rotateY(Math.PI / 2);
      flare.rotateX(0.03 * Math.PI);
      flare.translate(sx * (wMax - 0.032), r + 0.008, wz);
      trimParts.push(flare);
    }

    // Side lower rocker skirt, mirror stalk, wiper blades
    trimParts.push(new THREE.BoxGeometry(0.08, 0.068, 2.02).translate(sx * (wMax - 0.065), yFloor + 0.015, 0));
    trimParts.push(new THREE.BoxGeometry(0.11, 0.042, 0.055).translate(sx * (wMax - 0.045), isSuv ? 1.00 : 0.89, 0.58));
    trimParts.push(new THREE.BoxGeometry(0.46, 0.020, 0.028).rotateZ(0.08).translate(sx * 0.24 - 0.08, isSuv ? 0.97 : 0.86, isSuv ? 0.95 : 0.90));
    // Chrome window beltline trim + sculpted door handles
    alloyParts.push(new THREE.BoxGeometry(0.022, 0.020, isSuv ? 2.52 : 2.18).translate(sx * 0.79, isSuv ? 0.975 : 0.865, isSuv ? -0.45 : -0.32));
    alloyParts.push(new THREE.BoxGeometry(0.036, 0.026, 0.165).translate(sx * (wMax + 0.012), isSuv ? 0.85 : 0.74, 0.10));
    alloyParts.push(new THREE.BoxGeometry(0.036, 0.026, 0.165).translate(sx * (wMax + 0.012), isSuv ? 0.85 : 0.74, -0.78));
  }

  // Seamless SUV rear roof spoiler extending flush from rear edge of roofGeo
  if (isSuv) {
    const sp = new THREE.BoxGeometry(1.22, 0.042, 0.14).rotateX(0.10).translate(0, 1.505, -1.89);
    bodyParts.push(sp);
  }

  // Tucked front lower intake lip & rear diffuser valence (no sticking-out shelf!)
  trimParts.push(new THREE.BoxGeometry(1.06, 0.068, 0.08).translate(0, isSuv ? 0.34 : 0.30, frontZ - 0.025));
  trimParts.push(new THREE.BoxGeometry(1.12, 0.105, 0.08).translate(0, isSuv ? 0.35 : 0.31, rearZ + 0.032));
  // Subtle front corner fog-intake pockets
  for (const sx of [-1, 1]) {
    trimParts.push(new THREE.BoxGeometry(0.24, 0.11, 0.04).rotateY(sx * 0.24).translate(sx * 0.56, isSuv ? 0.42 : 0.36, frontZ - 0.075));
  }
  // Shark-fin roof antenna
  trimParts.push(new THREE.ConeGeometry(0.044, 0.125, 6).scale(0.55, 1.0, 1.65).translate(0, (isSuv ? 1.62 : 1.43) + 0.055, isSuv ? -1.42 : -0.92));
  // SUV twin satin roof rails
  if (isSuv) {
    for (const sx of [-0.54, 0.54]) {
      alloyParts.push(new THREE.BoxGeometry(0.042, 0.038, 1.72).translate(sx, 1.60, -0.70));
    }
  }
  // Flush chrome front grille bar & round emblem
  alloyParts.push(new THREE.BoxGeometry(0.84, 0.024, 0.03).translate(0, isSuv ? 0.62 : 0.51, frontZ + 0.022));
  alloyParts.push(new THREE.CylinderGeometry(0.048, 0.048, 0.032, 16).rotateX(Math.PI / 2).translate(0, isSuv ? 0.62 : 0.51, frontZ + 0.028));

  // Recessed dark wheel wells + beveled radial tires + 10-spoke alloy rims
  for (const [wx, wz] of [[-track, wf], [track, wf], [-track, wr], [track, wr]]) {
    const well = new THREE.CylinderGeometry(r + 0.040, r + 0.040, 0.34, 16);
    well.rotateZ(Math.PI / 2);
    well.translate(wx * 0.88, r + 0.015, wz);
    trimParts.push(well);
    buildWheelParts(wx, wz, r, 0.23, tireParts, alloyParts, trimParts);
  }
  // Tucked twin polished exhaust tips
  for (const sx of [-0.44, 0.44]) {
    alloyParts.push(new THREE.CylinderGeometry(0.038, 0.038, 0.09, 12).rotateX(Math.PI / 2).translate(sx, isSuv ? 0.34 : 0.30, rearZ + 0.018));
  }

  // 6. Flush textured radiator grille panel
  const grille = new THREE.PlaneGeometry(0.86, isSuv ? 0.20 : 0.16).translate(0, isSuv ? 0.58 : 0.47, frontZ + 0.015);

  // 7. Curved 4-point wrap-around LED HEADLIGHTS (symmetrical UVs, pushed clearly proud of rounded nose!)
  const hy0 = isSuv ? 0.725 : 0.60;
  const hh = 0.11;
  const hX = isSuv ? [0.36, 0.56, 0.71, 0.82] : [0.35, 0.54, 0.69, 0.78];
  const hZ = isSuv
    ? [frontZ + 0.032, frontZ + 0.028, frontZ - 0.022, frontZ - 0.13]
    : [frontZ + 0.032, frontZ + 0.026, frontZ - 0.030, frontZ - 0.13];
  const headL = buildCurvedStrip(
    [
      [-hX[3], hy0 + hh * 0.44, hZ[3]], [-hX[2], hy0 + hh * 0.48, hZ[2]],
      [-hX[1], hy0 + hh * 0.50, hZ[1]], [-hX[0], hy0 + hh * 0.50, hZ[0]],
    ],
    [
      [-hX[3], hy0 - hh * 0.44, hZ[3]], [-hX[2], hy0 - hh * 0.48, hZ[2]],
      [-hX[1], hy0 - hh * 0.50, hZ[1]], [-hX[0], hy0 - hh * 0.50, hZ[0]],
    ],
    false
  );
  const headR = buildCurvedStrip(
    [
      [hX[3], hy0 + hh * 0.44, hZ[3]], [hX[2], hy0 + hh * 0.48, hZ[2]],
      [hX[1], hy0 + hh * 0.50, hZ[1]], [hX[0], hy0 + hh * 0.50, hZ[0]],
    ],
    [
      [hX[3], hy0 - hh * 0.44, hZ[3]], [hX[2], hy0 - hh * 0.48, hZ[2]],
      [hX[1], hy0 - hh * 0.50, hZ[1]], [hX[0], hy0 - hh * 0.50, hZ[0]],
    ],
    true
  );
  const head = mergeGeos([headL, headR]);

  // 8. Curved 4-point wrap-around smoked ruby LED TAILLIGHTS (proud of rear corners, fully visible rear & 3/4!)
  const ty0 = isSuv ? 0.80 : 0.72;
  const th = 0.11;
  const tX = isSuv ? [0.34, 0.62, 0.81, 0.86] : [0.34, 0.60, 0.79, 0.84];
  const tZ = isSuv
    ? [rearZ - 0.018, rearZ - 0.014, rearZ + 0.095, rearZ + 0.20]
    : [rearZ - 0.018, rearZ - 0.014, rearZ + 0.095, rearZ + 0.19];
  const tailL = buildCurvedStrip(
    [
      [-tX[3], ty0 + th * 0.42, tZ[3]], [-tX[2], ty0 + th * 0.48, tZ[2]],
      [-tX[1], ty0 + th * 0.50, tZ[1]], [-tX[0], ty0 + th * 0.50, tZ[0]],
    ],
    [
      [-tX[3], ty0 - th * 0.42, tZ[3]], [-tX[2], ty0 - th * 0.48, tZ[2]],
      [-tX[1], ty0 - th * 0.50, tZ[1]], [-tX[0], ty0 - th * 0.50, tZ[0]],
    ],
    true
  );
  const tailR = buildCurvedStrip(
    [
      [tX[0], ty0 + th * 0.50, tZ[0]], [tX[1], ty0 + th * 0.50, tZ[1]],
      [tX[2], ty0 + th * 0.48, tZ[2]], [tX[3], ty0 + th * 0.42, tZ[3]],
    ],
    [
      [tX[0], ty0 - th * 0.50, tZ[0]], [tX[1], ty0 - th * 0.50, tZ[1]],
      [tX[2], ty0 - th * 0.48, tZ[2]], [tX[3], ty0 - th * 0.42, tZ[3]],
    ],
    true
  );
  const tailBar = new THREE.BoxGeometry(0.72, 0.030, 0.024).translate(0, ty0, rearZ - 0.018);
  const tail = mergeGeos([tailL, tailR, tailBar]);

  // 9. Flush front & rear Chongqing license plates
  const plateF = new THREE.PlaneGeometry(0.44, 0.14).translate(0, isSuv ? 0.44 : 0.37, frontZ + 0.018);
  const plateR = new THREE.PlaneGeometry(0.44, 0.14).rotateY(Math.PI).translate(0, isSuv ? 0.56 : 0.50, rearZ - 0.018);
  const plate = mergeGeos([plateF, plateR]);

  const shadow = new THREE.PlaneGeometry(2.42, 5.05).rotateX(-Math.PI / 2).translate(0, 0.024, 0);

  return {
    body: mergeGeos(bodyParts),
    glass: glassGeo,
    interior: mergeGeos(interiorParts),
    trim: mergeGeos(trimParts),
    tire: mergeGeos(tireParts),
    alloy: mergeGeos(alloyParts),
    head,
    tail,
    grille,
    shadow,
    plate,
  };
}

export interface CarRigResult {
  headMat: THREE.MeshStandardMaterial;
  tailMat: THREE.MeshStandardMaterial;
  beamMat: THREE.MeshBasicMaterial;
  updateTraffic: (timeSec: number, dt: number) => void;
}

/** Spawn smooth lofted multi-material Sedans & SUVs with transparent glass cabins, textured optics & plates. */
export function buildCampusVehicles(
  scene: THREE.Scene,
  parkedSpots: [number, number, number][],
  trafficPaths: [number, number][][],
  getSurfaceY: (x: number, z: number) => number,
  hfHeight: (x: number, z: number) => number,
  lightPoolTex: THREE.CanvasTexture,
  rnd: () => number
): CarRigResult {
  const sedan = buildCarGeos('sedan');
  const suv = buildCarGeos('suv');

  const bodyMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    roughness: 0.20,
    metalness: 0.56,
    clearcoat: 0.96,
    clearcoatRoughness: 0.06,
    envMapIntensity: 1.55,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x0b141c,
    transparent: true,
    opacity: 0.78,
    depthWrite: false,
    roughness: 0.04,
    metalness: 0.52,
    clearcoat: 1.0,
    clearcoatRoughness: 0.03,
    envMapIntensity: 2.35,
  });
  const interiorMat = new THREE.MeshStandardMaterial({ color: 0x171a1f, roughness: 0.90 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x181c20, roughness: 0.62, metalness: 0.16 });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x16181b, roughness: 0.92, metalness: 0.02 });
  const alloyMat = new THREE.MeshStandardMaterial({ color: 0xd0d6dc, roughness: 0.20, metalness: 0.88, envMapIntensity: 1.5 });
  const grilleMat = new THREE.MeshStandardMaterial({ map: makeGrilleTex(), roughness: 0.62, metalness: 0.25 });

  const headTex = makeHeadlightTex();
  const tailTex = makeTaillightTex();
  const headMat = new THREE.MeshStandardMaterial({
    map: headTex, emissive: 0xfff0d0, emissiveMap: headTex, emissiveIntensity: 0.32, roughness: 0.14,
  });
  const tailMat = new THREE.MeshStandardMaterial({
    map: tailTex, emissive: 0xd8201c, emissiveMap: tailTex, emissiveIntensity: 0.36, roughness: 0.18,
  });

  const plateBlueMat = new THREE.MeshStandardMaterial({ map: makeLicensePlateTex(false, '渝H·8A216'), roughness: 0.36 });
  const plateBlueMat2 = new THREE.MeshStandardMaterial({ map: makeLicensePlateTex(false, '渝H·3C947'), roughness: 0.36 });
  const plateEvMat = new THREE.MeshStandardMaterial({ map: makeLicensePlateTex(true, '渝H·D5092'), roughness: 0.36 });
  const aoMat = new THREE.MeshBasicMaterial({
    map: makeContactShadowTex(), transparent: true, opacity: 0.74, depthWrite: false,
    polygonOffset: true, polygonOffsetFactor: -2,
  });
  const beamMat = new THREE.MeshBasicMaterial({
    map: lightPoolTex, transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending,
    depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3,
  });

  const palette = [0xecedf0, 0xb6bec6, 0x1e2228, 0x5c646e, 0x263c58, 0x8e242a, 0xc6b8a2, 0x627c70, 0xd8dce0, 0x2e3b4a];
  const dummy = new THREE.Object3D();
  const color = new THREE.Color();

  const parkedSedans: [number, number, number][] = [];
  const parkedSuvs: [number, number, number][] = [];
  parkedSpots.forEach((sp, i) => {
    if ((i * 7 + 3) % 10 < 5) parkedSedans.push(sp);
    else parkedSuvs.push(sp);
  });

  const spawnParkedBatch = (geos: CarModelGeos, spots: [number, number, number][], seedOff: number) => {
    const empty = { bodyMeshes: [] as THREE.Object3D[], transforms: [] as { x: number; y: number; z: number; rotY: number; hex: number }[] };
    if (spots.length === 0) return empty;
    const bInst = new THREE.InstancedMesh(geos.body, bodyMat, spots.length);
    const gInst = new THREE.InstancedMesh(geos.glass, glassMat, spots.length);
    const inInst = new THREE.InstancedMesh(geos.interior, interiorMat, spots.length);
    const trInst = new THREE.InstancedMesh(geos.trim, trimMat, spots.length);
    const tiInst = new THREE.InstancedMesh(geos.tire, tireMat, spots.length);
    const alInst = new THREE.InstancedMesh(geos.alloy, alloyMat, spots.length);
    const grInst = new THREE.InstancedMesh(geos.grille, grilleMat, spots.length);
    const hInst = new THREE.InstancedMesh(geos.head, headMat, spots.length);
    const tlInst = new THREE.InstancedMesh(geos.tail, tailMat, spots.length);
    const shInst = new THREE.InstancedMesh(geos.shadow, aoMat, spots.length);
    bInst.castShadow = true; bInst.receiveShadow = true;
    tiInst.castShadow = true;

    const pGroups: [number[], THREE.MeshStandardMaterial][] = [
      [[], plateBlueMat], [[], plateBlueMat2], [[], plateEvMat],
    ];
    const transforms: { x: number; y: number; z: number; rotY: number; hex: number }[] = [];
    spots.forEach(([cx, cz, rotY], i) => {
      const cy = getSurfaceY(cx, cz);
      const yaw = rotY + (rnd() - 0.5) * 0.04;
      dummy.position.set(cx, cy, cz);
      dummy.rotation.set(0, yaw, 0);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      for (const m of [bInst, gInst, inInst, trInst, tiInst, alInst, grInst, hInst, tlInst, shInst]) {
        m.setMatrixAt(i, dummy.matrix);
      }
      const hex = palette[(i * 3 + seedOff + Math.floor(rnd() * 2)) % palette.length];
      color.setHex(hex);
      bInst.setColorAt(i, color);
      pGroups[(i + seedOff) % 3][0].push(i);
      transforms.push({ x: cx, y: cy, z: cz, rotY: yaw, hex });
    });
    if (bInst.instanceColor) bInst.instanceColor.needsUpdate = true;

    const bodyMeshes: THREE.Object3D[] = [bInst, inInst, gInst, trInst, tiInst, alInst, grInst, hInst, tlInst];
    for (const [idxs, mat] of pGroups) {
      if (idxs.length === 0) continue;
      const pInst = new THREE.InstancedMesh(geos.plate, mat, idxs.length);
      idxs.forEach((origI, k) => {
        bInst.getMatrixAt(origI, dummy.matrix);
        pInst.setMatrixAt(k, dummy.matrix);
      });
      scene.add(pInst);
      bodyMeshes.push(pInst);
    }
    scene.add(bInst, inInst, gInst, trInst, tiInst, alInst, grInst, hInst, tlInst, shInst);
    return { bodyMeshes, transforms };
  };
  const parkedSedanBatch = spawnParkedBatch(sedan, parkedSedans, 0);
  const parkedSuvBatch = spawnParkedBatch(suv, parkedSuvs, 2);

  // Moving perimeter traffic (6 sedans + 6 SUVs)
  interface MovingCar { idx: number; pathIdx: number; t: number; speed: number; dir: number; isSuv: boolean; }
  const moving: MovingCar[] = [];
  const halfMov = trafficPaths.length > 0 ? 6 : 0;
  const beamPlane = new THREE.PlaneGeometry(4.2, 8.8).rotateX(-Math.PI / 2).translate(0, 0.22, 6.2);

  const makeMovBatch = (geos: CarModelGeos, count: number, colorOff: number) => {
    if (count === 0) {
      return {
        list: [] as THREE.InstancedMesh[],
        bodyMeshes: [] as THREE.Object3D[],
        beamMesh: null as THREE.InstancedMesh | null,
        colors: [] as number[],
        glbCars: null as THREE.Group[] | null,
      };
    }
    const b = new THREE.InstancedMesh(geos.body, bodyMat, count);
    const inM = new THREE.InstancedMesh(geos.interior, interiorMat, count);
    const g = new THREE.InstancedMesh(geos.glass, glassMat, count);
    const tr = new THREE.InstancedMesh(geos.trim, trimMat, count);
    const ti = new THREE.InstancedMesh(geos.tire, tireMat, count);
    const al = new THREE.InstancedMesh(geos.alloy, alloyMat, count);
    const gr = new THREE.InstancedMesh(geos.grille, grilleMat, count);
    const hd = new THREE.InstancedMesh(geos.head, headMat, count);
    const tl = new THREE.InstancedMesh(geos.tail, tailMat, count);
    const pl = new THREE.InstancedMesh(geos.plate, colorOff === 1 ? plateBlueMat2 : plateEvMat, count);
    const bm = new THREE.InstancedMesh(beamPlane, beamMat, count);
    const colors: number[] = [];
    for (let i = 0; i < count; i++) {
      const hex = palette[(i * 2 + colorOff) % palette.length];
      color.setHex(hex);
      b.setColorAt(i, color);
      colors.push(hex);
    }
    if (b.instanceColor) b.instanceColor.needsUpdate = true;
    scene.add(b, inM, g, tr, ti, al, gr, hd, tl, pl, bm);
    return {
      list: [b, inM, g, tr, ti, al, gr, hd, tl, pl, bm],
      bodyMeshes: [b, inM, g, tr, ti, al, gr, hd, tl, pl] as THREE.Object3D[],
      beamMesh: bm as THREE.InstancedMesh | null,
      colors,
      glbCars: null as THREE.Group[] | null,
    };
  };
  const movSedan = makeMovBatch(sedan, halfMov, 1);
  const movSuv = makeMovBatch(suv, halfMov, 5);
  for (let i = 0; i < halfMov * 2; i++) {
    moving.push({
      idx: Math.floor(i / 2),
      pathIdx: i % trafficPaths.length,
      t: (i * 0.165) % 1,
      speed: 0.020 + rnd() * 0.015,
      dir: i % 4 < 2 ? 1 : -1,
      isSuv: i % 2 === 1,
    });
  }

  // Optional local GLB drop-in override (public/models/manifest.json); zero 404s when empty.
  const hookCarGlb = (
    slot: 'sedan' | 'suv',
    targetLength: number,
    parkedBatch: { bodyMeshes: THREE.Object3D[]; transforms: { x: number; y: number; z: number; rotY: number; hex: number }[] },
    movBatch: typeof movSedan
  ) => {
    loadActorSlot(slot, { targetLength, envMapIntensity: 1.55 }).then((asset) => {
      if (!asset) return;
      for (const m of parkedBatch.bodyMeshes) m.visible = false;
      for (const t of parkedBatch.transforms) {
        const g = cloneActor(asset);
        applyPaintTint(asset, g, t.hex, asset.spec.paintKeywords);
        g.position.set(t.x, t.y, t.z);
        g.rotation.y = t.rotY;
        scene.add(g);
      }
      if (halfMov > 0) {
        const glbCars: THREE.Group[] = [];
        for (let i = 0; i < halfMov; i++) {
          const g = cloneActor(asset);
          applyPaintTint(asset, g, movBatch.colors[i], asset.spec.paintKeywords);
          scene.add(g);
          glbCars.push(g);
        }
        for (const m of movBatch.bodyMeshes) m.visible = false;
        movBatch.glbCars = glbCars;
      }
    });
  };
  hookCarGlb('sedan', 4.6, parkedSedanBatch, movSedan);
  hookCarGlb('suv', 4.7, parkedSuvBatch, movSuv);

  const samplePoly = (pts: [number, number][], u: number): [number, number, number] => {
    const f = Math.max(0, Math.min(0.9999, u)) * (pts.length - 1);
    const i = Math.floor(f);
    const frac = f - i;
    const x = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * frac;
    const z = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * frac;
    const ang = Math.atan2(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]);
    return [x, z, ang];
  };

  const updateTraffic = (_timeSec: number, dt: number) => {
    if (moving.length === 0) return;
    for (const c of moving) {
      c.t = (c.t + c.speed * c.dir * dt + 1) % 1;
      const [x, z, ang] = samplePoly(trafficPaths[c.pathIdx], c.t);
      const laneOff = c.dir > 0 ? 3.2 : -3.2;
      const lx = x + Math.cos(ang) * laneOff;
      const lz = z - Math.sin(ang) * laneOff;
      const ly = hfHeight(lx, lz) + 0.14;
      const yaw = ang + (c.dir < 0 ? Math.PI : 0);
      dummy.position.set(lx, ly, lz);
      dummy.rotation.set(0, yaw, 0);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      const dst = c.isSuv ? movSuv : movSedan;
      if (dst.glbCars) {
        const g = dst.glbCars[c.idx];
        g.position.set(lx, ly, lz);
        g.rotation.y = yaw;
        dst.beamMesh?.setMatrixAt(c.idx, dummy.matrix);
      } else {
        for (const m of dst.list) m.setMatrixAt(c.idx, dummy.matrix);
      }
    }
    for (const dst of [movSedan, movSuv]) {
      if (dst.glbCars) {
        if (dst.beamMesh) dst.beamMesh.instanceMatrix.needsUpdate = true;
      } else {
        for (const m of dst.list) m.instanceMatrix.needsUpdate = true;
      }
    }
  };

  return { headMat, tailMat, beamMat, updateTraffic };
}

// =============================================================================
// 2. CURVED MULTI-MATERIAL CAMPUS E-BIKES / SCOOTERS
// =============================================================================

export function buildCampusScooters(
  scene: THREE.Scene,
  clusters: [number, number, number, number][],
  getSurfaceY: (x: number, z: number) => number,
  rnd: () => number
) {
  // Smooth rounded Vespa/NIU-style teardrop front apron + grounded swept rear body shell via lofting
  const apronGeo = buildLoftedMesh([
    { z: 0.24, pts: carSection({ hwBot: 0.17, hwMid: 0.20, hwTop: 0.15, yBot: 0.25, yMid: 0.34, yTop: 0.42, crown: 0.02, roundCorner: 0.03 }) },
    { z: 0.34, pts: carSection({ hwBot: 0.16, hwMid: 0.21, hwTop: 0.165, yBot: 0.26, yMid: 0.56, yTop: 0.86, crown: 0.04, roundCorner: 0.04 }) },
    { z: 0.44, pts: carSection({ hwBot: 0.12, hwMid: 0.19, hwTop: 0.145, yBot: 0.30, yMid: 0.62, yTop: 0.92, crown: 0.04, roundCorner: 0.04 }) },
    { z: 0.50, pts: carSection({ hwBot: 0.07, hwMid: 0.13, hwTop: 0.10, yBot: 0.40, yMid: 0.67, yTop: 0.84, crown: 0.02, roundCorner: 0.03 }) },
  ]);
  // Connected rear cowl reaching down onto step-through deck (no floating bean gap)
  const rearShellGeo = buildLoftedMesh([
    { z: -0.64, pts: carSection({ hwBot: 0.09, hwMid: 0.14, hwTop: 0.11, yBot: 0.45, yMid: 0.57, yTop: 0.67, crown: 0.02, roundCorner: 0.03 }) },
    { z: -0.44, pts: carSection({ hwBot: 0.15, hwMid: 0.205, hwTop: 0.17, yBot: 0.34, yMid: 0.52, yTop: 0.69, crown: 0.02, roundCorner: 0.04 }) },
    { z: -0.22, pts: carSection({ hwBot: 0.165, hwMid: 0.20, hwTop: 0.165, yBot: 0.26, yMid: 0.46, yTop: 0.65, crown: 0.02, roundCorner: 0.035 }) },
    { z: -0.02, pts: carSection({ hwBot: 0.16, hwMid: 0.185, hwTop: 0.145, yBot: 0.25, yMid: 0.37, yTop: 0.48, crown: 0.015, roundCorner: 0.03 }) },
  ]);
  const fFender = new THREE.TorusGeometry(0.215, 0.036, 8, 16, Math.PI * 0.82).rotateY(Math.PI / 2).rotateX(0.24).translate(0, 0.22, 0.54);
  const rFender = new THREE.TorusGeometry(0.212, 0.034, 8, 16, Math.PI * 0.68).rotateY(Math.PI / 2).rotateX(-0.28).translate(0, 0.23, -0.48);
  const cowl = new THREE.SphereGeometry(0.115, 14, 10).scale(1.12, 0.94, 0.98).translate(0, 0.99, 0.38);
  const bodyGeo = mergeGeos([apronGeo, rearShellGeo, fFender, rFender, cowl]);

  // Matte black rubber tires (real rounded TorusGeometry!), stitched saddle, deck, grips, LCD dash, stalks, kickstand & inner hubs
  const tireF = new THREE.TorusGeometry(0.175, 0.048, 10, 20).rotateY(Math.PI / 2).translate(0, 0.22, 0.54);
  const tireR = new THREE.TorusGeometry(0.175, 0.048, 10, 20).rotateY(Math.PI / 2).translate(0, 0.22, -0.48);
  const hubF = new THREE.CylinderGeometry(0.055, 0.055, 0.075, 12).rotateZ(Math.PI / 2).translate(0, 0.22, 0.54);
  const hubR = new THREE.CylinderGeometry(0.068, 0.068, 0.08, 12).rotateZ(Math.PI / 2).translate(0, 0.22, -0.48);
  const deck = new THREE.BoxGeometry(0.36, 0.06, 0.58).translate(0, 0.27, 0.06);
  const seat = new THREE.SphereGeometry(0.155, 12, 10).scale(1.02, 0.38, 1.95).translate(0, 0.71, -0.28);
  const barL = new THREE.CylinderGeometry(0.020, 0.020, 0.16, 8).rotateZ(Math.PI / 2).translate(-0.25, 1.03, 0.32);
  const barR = new THREE.CylinderGeometry(0.020, 0.020, 0.16, 8).rotateZ(Math.PI / 2).translate(0.25, 1.03, 0.32);
  const dashLcd = new THREE.BoxGeometry(0.12, 0.07, 0.02).rotateX(-0.55).translate(0, 1.07, 0.33);
  const stalkL = new THREE.CylinderGeometry(0.008, 0.008, 0.22, 6).rotateZ(0.26).translate(-0.21, 1.14, 0.32);
  const stalkR = new THREE.CylinderGeometry(0.008, 0.008, 0.22, 6).rotateZ(-0.26).translate(0.21, 1.14, 0.32);
  const stand = new THREE.CylinderGeometry(0.011, 0.011, 0.28, 6).rotateZ(0.38).translate(-0.17, 0.13, -0.05);
  const plateTag = new THREE.BoxGeometry(0.13, 0.08, 0.012).rotateX(0.28).translate(0, 0.43, -0.68);
  const darkGeo = mergeGeos([tireF, tireR, hubF, hubR, deck, seat, barL, barR, dashLcd, stalkL, stalkR, stand, plateTag]);

  // Chrome telescopic forks, 5-spoke scooter wheel rims, mirrors, brake levers, rear grab rail & headlight bezel
  const detailParts: THREE.BufferGeometry[] = [
    new THREE.CylinderGeometry(0.016, 0.016, 0.42, 8).rotateX(-0.22).translate(-0.075, 0.39, 0.49),
    new THREE.CylinderGeometry(0.016, 0.016, 0.42, 8).rotateX(-0.22).translate(0.075, 0.39, 0.49),
    new THREE.SphereGeometry(0.052, 10, 8).scale(1.15, 0.85, 0.35).translate(-0.24, 1.24, 0.32),
    new THREE.SphereGeometry(0.052, 10, 8).scale(1.15, 0.85, 0.35).translate(0.24, 1.24, 0.32),
    // Handbrake levers
    new THREE.BoxGeometry(0.11, 0.012, 0.018).rotateY(-0.2).translate(-0.24, 1.02, 0.365),
    new THREE.BoxGeometry(0.11, 0.012, 0.018).rotateY(0.2).translate(0.24, 1.02, 0.365),
    // Rear grab rail wrapping smoothly behind saddle (-Z)
    new THREE.TorusGeometry(0.135, 0.013, 6, 12, Math.PI).rotateX(-Math.PI / 2).translate(0, 0.71, -0.58),
    new THREE.TorusGeometry(0.072, 0.012, 6, 14).translate(0, 0.99, 0.485),
  ];
  for (const wz of [0.54, -0.48]) {
    const rimRing = new THREE.TorusGeometry(0.128, 0.012, 6, 18).rotateY(Math.PI / 2).translate(0, 0.22, wz);
    detailParts.push(rimRing);
    for (let s = 0; s < 5; s++) {
      const sp = new THREE.BoxGeometry(0.022, 0.115, 0.022).translate(0, 0.06, 0).rotateX((s * Math.PI * 2) / 5).translate(0, 0.22, wz);
      detailParts.push(sp);
    }
  }
  const detailGeo = mergeGeos(detailParts);

  // Separate glowing headlamp & wider rear ruby taillight optics
  const lampGeo = new THREE.CylinderGeometry(0.068, 0.068, 0.02, 14).rotateX(Math.PI / 2).translate(0, 0.99, 0.48);
  const tailGeo = new THREE.BoxGeometry(0.18, 0.048, 0.024).translate(0, 0.60, -0.648);

  const total = clusters.reduce((s, c) => s + c[2], 0);
  const bInst = new THREE.InstancedMesh(bodyGeo, new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.22, metalness: 0.24, clearcoat: 0.82 }), total);
  const dInst = new THREE.InstancedMesh(darkGeo, new THREE.MeshStandardMaterial({ color: 0x1a1e22, roughness: 0.84, metalness: 0.08 }), total);
  const mInst = new THREE.InstancedMesh(detailGeo, new THREE.MeshStandardMaterial({ color: 0xd8dee4, roughness: 0.20, metalness: 0.84 }), total);
  const lInst = new THREE.InstancedMesh(lampGeo, new THREE.MeshStandardMaterial({ color: 0xf4f8fc, emissive: 0xfff0cc, emissiveIntensity: 0.25, roughness: 0.14 }), total);
  const tInst = new THREE.InstancedMesh(tailGeo, new THREE.MeshStandardMaterial({ color: 0x9c181e, emissive: 0xc81e1c, emissiveIntensity: 0.28, roughness: 0.2 }), total);
  bInst.castShadow = true; dInst.castShadow = true;

  const palette = [0xecedf0, 0x3f6e9a, 0x8ea896, 0x2a323c, 0xd9b55c, 0xb84038, 0xdfd4be];
  const dummy = new THREE.Object3D();
  const c = new THREE.Color();
  const placements: { x: number; y: number; z: number; rotY: number; rotZ: number; hex: number }[] = [];
  let si = 0;
  for (const [cx, cz, count, rot] of clusters) {
    for (let k = 0; k < count; k++) {
      const sx = cx + k * 1.15 * Math.cos(rot);
      const sz = cz + k * 1.15 * Math.sin(rot);
      const sy = getSurfaceY(sx, sz);
      const rotY = rot + (rnd() - 0.5) * 0.14;
      const rotZ = rnd() > 0.5 ? 0.06 : -0.05;
      dummy.position.set(sx, sy, sz);
      dummy.rotation.set(0, rotY, rotZ);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      for (const m of [bInst, dInst, mInst, lInst, tInst]) m.setMatrixAt(si, dummy.matrix);
      const hex = palette[(si + Math.floor(rnd() * 3)) % palette.length];
      c.setHex(hex);
      bInst.setColorAt(si, c);
      placements.push({ x: sx, y: sy, z: sz, rotY, rotZ, hex });
      si++;
    }
  }
  if (bInst.instanceColor) bInst.instanceColor.needsUpdate = true;
  scene.add(bInst, dInst, mInst, lInst, tInst);

  // Optional local GLB drop-in override (public/models/manifest.json); zero 404s when empty.
  loadActorSlot('scooter', { targetLength: 1.65, envMapIntensity: 1.35 }).then((asset) => {
    if (!asset) return;
    for (const m of [bInst, dInst, mInst, lInst, tInst]) m.visible = false;
    for (const p of placements) {
      const g = cloneActor(asset);
      applyPaintTint(asset, g, p.hex, asset.spec.paintKeywords);
      g.position.set(p.x, p.y, p.z);
      g.rotation.set(0, p.rotY, p.rotZ);
      scene.add(g);
    }
  });
}

// =============================================================================
// 3. SMOOTH TEXTURED ARTICULATED WALKING COLLEGE STUDENTS
// =============================================================================

export interface WalkersRig {
  updateWalkers: (timeSec: number, dt: number) => void;
}

export function buildCampusStudents(
  scene: THREE.Scene,
  walkPaths: [number, number][][],
  getSurfaceY: (x: number, z: number) => number,
  hfHeight: (x: number, z: number) => number,
  rnd: () => number
): WalkersRig {
  interface Walker {
    pathIdx: number; pathRank: number; t: number; mps: number; dir: number; phase: number; laneOff: number;
    heightScale: number; isLongHair: boolean; hasPack: boolean; packIdx: number; hairIdx: number;
  }

  const pathLengths = walkPaths.map((pts) => {
    let len = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      len += Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]);
    }
    return Math.max(1, len);
  });

  const count = 34;
  const walkers: Walker[] = [];
  const pathCounts = new Array(walkPaths.length).fill(0);
  let packCount = 0;
  let longHairCount = 0;
  for (let i = 0; i < count; i++) {
    const pathIdx = i % walkPaths.length;
    const pathRank = pathCounts[pathIdx]++;
    const isLongHair = i % 5 === 1 || i % 5 === 3;
    const hasPack = i % 4 !== 3;
    walkers.push({
      pathIdx,
      pathRank,
      t: ((pathRank * 0.27) + rnd() * 0.08) % 0.88 + 0.06,
      mps: 1.25 + rnd() * 0.40, // Realistic 1.25–1.65 m/s synced to walk clip!
      dir: i % 2 === 0 ? 1 : -1,
      phase: rnd() * Math.PI * 2,
      laneOff: (rnd() - 0.5) * 1.45,
      heightScale: isLongHair ? 0.95 + rnd() * 0.06 : 0.98 + rnd() * 0.07,
      isLongHair,
      hasPack,
      packIdx: hasPack ? packCount++ : -1,
      hairIdx: isLongHair ? longHairCount++ : -1,
    });
  }

  // Smooth sculpted torso via high-segment LatheGeometry + rolled ribbed collar & hem ring (zero sawtooth edges!)
  const torsoPts = [
    new THREE.Vector2(0.01, -0.32),
    new THREE.Vector2(0.148, -0.32),
    new THREE.Vector2(0.155, -0.29),
    new THREE.Vector2(0.144, -0.22),
    new THREE.Vector2(0.152, -0.05),
    new THREE.Vector2(0.172, 0.12),
    new THREE.Vector2(0.194, 0.22),
    new THREE.Vector2(0.158, 0.268),
    new THREE.Vector2(0.088, 0.292),
    new THREE.Vector2(0.072, 0.312),
    new THREE.Vector2(0.058, 0.312),
    new THREE.Vector2(0.058, 0.27),
  ];
  const torsoGeo = new THREE.LatheGeometry(torsoPts, 20);
  torsoGeo.scale(1.10, 1.0, 0.72);

  // Smooth oval head + sculpted nose + rounded ears + seamless deep neck cylinder
  const headBase = new THREE.SphereGeometry(0.106, 20, 16);
  headBase.scale(0.92, 1.08, 0.98);
  headBase.rotateY(-Math.PI * 0.5); // maps painted face u=0.5 cleanly to +Z
  const neck = new THREE.CylinderGeometry(0.048, 0.056, 0.18, 12).translate(0, -0.14, -0.004);
  const nose = new THREE.SphereGeometry(0.016, 8, 8).scale(0.72, 1.08, 1.15).translate(0, -0.012, 0.100);
  const earL = new THREE.SphereGeometry(0.023, 8, 8).scale(0.42, 1.05, 0.72).translate(-0.097, -0.006, -0.004);
  const earR = new THREE.SphereGeometry(0.023, 8, 8).scale(0.42, 1.05, 0.72).translate(0.097, -0.006, -0.004);
  const headGeo = mergeGeos([headBase, neck, nose, earL, earR]);

  // Organic swept hair styles w/ soft matte strand finish, flat hugged forehead fringe & snug temples
  const shortHairGeo = mergeGeos([
    new THREE.SphereGeometry(0.111, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.49).scale(0.96, 1.08, 1.02).rotateX(-0.24).translate(0, 0.011, -0.012),
    new THREE.SphereGeometry(0.095, 14, 10).scale(0.98, 0.72, 1.05).translate(0, 0.062, -0.010),
    // Flat hugged side-swept fringe following skull curve (zero visor overhang)
    new THREE.SphereGeometry(0.044, 10, 8).scale(1.18, 0.36, 0.38).rotateX(0.32).rotateZ(-0.22).translate(-0.028, 0.072, 0.060),
    new THREE.SphereGeometry(0.040, 10, 8).scale(1.08, 0.34, 0.36).rotateX(0.32).rotateZ(0.24).translate(0.032, 0.074, 0.058),
    // Snug tapered sideburns/temples meeting ears cleanly
    new THREE.SphereGeometry(0.046, 10, 8).scale(0.54, 1.25, 0.96).translate(-0.090, 0.018, -0.006),
    new THREE.SphereGeometry(0.046, 10, 8).scale(0.54, 1.25, 0.96).translate(0.090, 0.018, -0.006),
  ]);
  const longHairGeo = mergeGeos([
    shortHairGeo.clone(),
    new THREE.SphereGeometry(0.090, 14, 10).scale(1.06, 1.65, 0.74).translate(0, -0.095, -0.072),
    new THREE.SphereGeometry(0.042, 10, 8).scale(0.95, 2.0, 0.95).rotateX(0.22).translate(0, -0.075, -0.125),
  ]);

  // Rounded clamshell campus backpack (smooth curved shape, front pocket, twin hugging straps)
  const packGeo = mergeGeos([
    new THREE.SphereGeometry(0.15, 12, 10).scale(0.98, 1.32, 0.48).translate(0, 0.03, -0.165),
    new THREE.SphereGeometry(0.11, 10, 8).scale(0.92, 0.78, 0.34).translate(0, -0.04, -0.225),
    new THREE.TorusGeometry(0.12, 0.018, 6, 12, Math.PI).rotateY(Math.PI / 2).translate(-0.095, 0.14, -0.08),
    new THREE.TorusGeometry(0.12, 0.018, 6, 12, Math.PI).rotateY(Math.PI / 2).translate(0.095, 0.14, -0.08),
  ]);

  // Seamless tapered sleeve + natural sloping shoulder cap + rolled cuff torus ring
  const sleeveGeo = mergeGeos([
    new THREE.SphereGeometry(0.056, 12, 10).scale(1.0, 1.02, 0.96),
    new THREE.CylinderGeometry(0.052, 0.046, 0.25, 12).translate(0, -0.125, 0),
    new THREE.TorusGeometry(0.045, 0.010, 6, 12).rotateX(Math.PI / 2).translate(0, -0.25, 0),
  ]);
  const handGeo = mergeGeos([
    new THREE.CylinderGeometry(0.040, 0.034, 0.25, 10).rotateX(-0.16).translate(0, -0.365, 0.022),
    new THREE.SphereGeometry(0.034, 10, 8).scale(0.85, 1.15, 0.95).translate(0, -0.495, 0.045),
  ]);

  // Smooth tapered trouser legs + rolled ankle cuff + sculpted rounded sneakers
  const legGeo = mergeGeos([
    new THREE.CylinderGeometry(0.082, 0.068, 0.39, 12).translate(0, -0.19, 0),
    new THREE.CylinderGeometry(0.067, 0.054, 0.36, 12).rotateX(0.05).translate(0, -0.545, -0.008),
    new THREE.TorusGeometry(0.053, 0.010, 6, 12).rotateX(Math.PI / 2).translate(0, -0.715, -0.014),
  ]);
  const shoeGeo = mergeGeos([
    new THREE.SphereGeometry(0.056, 10, 8).scale(0.95, 0.72, 2.05).translate(0, -0.76, 0.042),
    new THREE.CylinderGeometry(0.052, 0.055, 0.026, 12).scale(0.96, 1.0, 2.05).translate(0, -0.79, 0.042), // crisp rounded sole
  ]);

  const shadowGeo = new THREE.PlaneGeometry(0.70, 0.70).rotateX(-Math.PI / 2).translate(0, 0.03, 0);

  // Rich PBR materials with procedural CanvasTextures
  const clothTex = makeClothTex(11);
  const pantsTex = makeClothTex(29);
  const skinMat = new THREE.MeshStandardMaterial({ map: makeRealisticFaceTex(), color: 0xffffff, roughness: 0.74 });
  const skinPlainMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.74 });
  const clothMat = new THREE.MeshStandardMaterial({ map: clothTex, color: 0xffffff, roughness: 0.90 });
  const pantsMat = new THREE.MeshStandardMaterial({ map: pantsTex, color: 0xffffff, roughness: 0.92 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.56 });
  const hairMat = new THREE.MeshStandardMaterial({ map: makeHairTex(), color: 0xffffff, roughness: 0.80, metalness: 0.02 });
  const packMat = new THREE.MeshStandardMaterial({ map: pantsTex, color: 0xffffff, roughness: 0.88 });
  const shadowMat = new THREE.MeshBasicMaterial({
    map: makeContactShadowTex(), transparent: true, opacity: 0.58, depthWrite: false,
    polygonOffset: true, polygonOffsetFactor: -2,
  });

  const headInst = new THREE.InstancedMesh(headGeo, skinMat, count);
  const shortHairInst = new THREE.InstancedMesh(shortHairGeo, hairMat, count - longHairCount);
  const longHairInst = new THREE.InstancedMesh(longHairGeo, hairMat, longHairCount);
  const torsoInst = new THREE.InstancedMesh(torsoGeo, clothMat, count);
  const packInst = new THREE.InstancedMesh(packGeo, packMat, packCount);
  const sleeveL = new THREE.InstancedMesh(sleeveGeo, clothMat, count);
  const sleeveR = new THREE.InstancedMesh(sleeveGeo, clothMat, count);
  const handL = new THREE.InstancedMesh(handGeo, skinPlainMat, count);
  const handR = new THREE.InstancedMesh(handGeo, skinPlainMat, count);
  const legL = new THREE.InstancedMesh(legGeo, pantsMat, count);
  const legR = new THREE.InstancedMesh(legGeo, pantsMat, count);
  const shoeL = new THREE.InstancedMesh(shoeGeo, shoeMat, count);
  const shoeR = new THREE.InstancedMesh(shoeGeo, shoeMat, count);
  const shadInst = new THREE.InstancedMesh(shadowGeo, shadowMat, count);

  for (const m of [headInst, torsoInst, sleeveL, sleeveR, legL, legR, packInst]) {
    m.castShadow = true; m.receiveShadow = true;
  }

  const shirtPal = [0xe8eaec, 0x2f4f78, 0x9b3e3c, 0x456652, 0xcab082, 0x3b424c, 0x6f5878, 0xc47e62, 0x8ea6b8, 0x25282e, 0xd8c8be];
  const pantsPal = [0x2c3f58, 0x20242a, 0x8b7b62, 0x363a42, 0x5d7592, 0x686e74];
  const shoePal = [0xe6e8ea, 0x2b2f36, 0x8c7864, 0xdad5cc, 0x354d6e];
  const skinPal = [0xe8c3a5, 0xdcb492, 0xefd2b9, 0xd1a684];
  const hairPal = [0x1a1817, 0x2b221c, 0x3a2c22, 0x1e1d1c];
  const packPal = [0x22262c, 0x6f6758, 0x2b3e5a, 0x5a6066, 0x485848];

  const col = new THREE.Color();
  let shI = 0;
  for (let i = 0; i < count; i++) {
    const w = walkers[i];
    col.setHex(shirtPal[(i * 3 + Math.floor(rnd() * 2)) % shirtPal.length]);
    torsoInst.setColorAt(i, col); sleeveL.setColorAt(i, col); sleeveR.setColorAt(i, col);
    col.setHex(pantsPal[(i * 2 + 1) % pantsPal.length]);
    legL.setColorAt(i, col); legR.setColorAt(i, col);
    col.setHex(shoePal[i % shoePal.length]);
    shoeL.setColorAt(i, col); shoeR.setColorAt(i, col);
    col.setHex(skinPal[i % skinPal.length]);
    headInst.setColorAt(i, col); handL.setColorAt(i, col); handR.setColorAt(i, col);
    col.setHex(hairPal[i % hairPal.length]);
    if (w.isLongHair) longHairInst.setColorAt(w.hairIdx, col);
    else shortHairInst.setColorAt(shI++, col);
    if (w.hasPack) { col.setHex(packPal[i % packPal.length]); packInst.setColorAt(w.packIdx, col); }
  }
  for (const m of [torsoInst, sleeveL, sleeveR, legL, legR, shoeL, shoeR, headInst, handL, handR, shortHairInst, longHairInst, packInst]) {
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }

  const procStudentMeshes: THREE.Object3D[] = [
    headInst, shortHairInst, longHairInst, torsoInst, packInst,
    sleeveL, sleeveR, handL, handR, legL, legR, shoeL, shoeR,
  ];
  // Hide procedural dummies initially so users don't see a flash/swap while GLB characters download
  for (const m of procStudentMeshes) m.visible = false;
  shadInst.visible = false;
  scene.add(...procStudentMeshes, shadInst);

  interface GlbWalker { group: THREE.Group; mixer: THREE.AnimationMixer | null; }
  let glbWalkers: GlbWalker[] | null = null;
  let useProcFallback = false;
  const studentSlots: (readonly [keyof ModelsManifest, number])[] = [
    ['student', 1.74],
    ['student2', 1.65],
    ['student3', 1.71],
    ['student4', 1.64],
    ['student5', 1.68],
    ['student6', 1.78],
    ['student7', 1.67],
  ];
  Promise.all(
    studentSlots.map(([slot, h]) => loadActorSlot(slot, { targetHeight: h, envMapIntensity: 0.9 }))
  ).then((loaded) => {
    const assets = loaded.filter((a): a is NonNullable<typeof a> => Boolean(a));
    if (assets.length === 0) {
      useProcFallback = true;
      for (const m of procStudentMeshes) m.visible = true;
      shadInst.visible = true;
      return;
    }
    const clips = assets.map((a) => pickWalkClip(a));
    const list: GlbWalker[] = [];
    for (let i = 0; i < count; i++) {
      const w = walkers[i];
      // Round-robin per path so nearby walkers on the same plaza/corridor always wear distinct outfits!
      const pick = (w.pathRank + w.pathIdx * 2) % assets.length;
      const chosen = assets[pick];
      const clip = clips[pick];
      const g = cloneActor(chosen);
      let mixer: THREE.AnimationMixer | null = null;
      if (clip) {
        mixer = new THREE.AnimationMixer(g);
        const action = mixer.clipAction(clip);
        action.time = ((i * 0.37) % 1) * clip.duration;
        action.play();
      }
      scene.add(g);
      list.push({ group: g, mixer });
    }
    glbWalkers = list;
    shadInst.visible = true;
  });

  const samplePoly = (pts: [number, number][], u: number): [number, number, number] => {
    const f = Math.max(0, Math.min(0.9999, u)) * (pts.length - 1);
    const i = Math.floor(f);
    const frac = f - i;
    const x = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * frac;
    const z = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * frac;
    const ang = Math.atan2(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]);
    return [x, z, ang];
  };

  const dummy = new THREE.Object3D();
  const updateWalkers = (timeSec: number, dt: number) => {
    let curShort = 0;
    for (let i = 0; i < count; i++) {
      const w = walkers[i];
      const len = pathLengths[w.pathIdx];
      w.t += (w.mps / len) * w.dir * dt;
      if (w.t > 0.97) { w.t = 0.97; w.dir = -1; }
      else if (w.t < 0.03) { w.t = 0.03; w.dir = 1; }
      const [px, pz, ang] = samplePoly(walkPaths[w.pathIdx], w.t);
      const wx = px + Math.cos(ang) * w.laneOff;
      const wz = pz - Math.sin(ang) * w.laneOff;
      const isPlazaPath = w.pathIdx <= 1 || w.pathIdx === 3;
      const wy = isPlazaPath ? getSurfaceY(wx, wz) : Math.max(getSurfaceY(wx, wz), hfHeight(wx, wz) + 0.22);

      const s = w.heightScale;
      const stride = timeSec * (w.mps * 4.2) + w.phase;
      const yaw = ang + (w.dir < 0 ? Math.PI : 0);

      if (glbWalkers) {
        const gw = glbWalkers[i];
        gw.group.position.set(wx, wy, wz);
        gw.group.rotation.set(0, yaw, 0);
        gw.group.scale.setScalar(s);
        // Sync 1s walk cycle playback rate to real ground speed (~1.45 m/s per cycle) to avoid foot sliding!
        if (gw.mixer) gw.mixer.update(dt * (w.mps / 1.45));
      } else if (useProcFallback) {
        const bob = Math.abs(Math.sin(stride)) * 0.036 * s;
        const swing = Math.sin(stride) * 0.38;
        const armSwing = Math.sin(stride) * 0.32;
        const cosY = Math.cos(yaw);
        const sinY = Math.sin(yaw);

        dummy.position.set(wx, wy + 1.54 * s + bob, wz);
        dummy.rotation.set(Math.sin(stride * 2) * 0.018, yaw, 0);
        dummy.scale.setScalar(s);
        dummy.updateMatrix();
        headInst.setMatrixAt(i, dummy.matrix);
        if (w.isLongHair) longHairInst.setMatrixAt(w.hairIdx, dummy.matrix);
        else shortHairInst.setMatrixAt(curShort++, dummy.matrix);

        dummy.position.set(wx, wy + 1.11 * s + bob, wz);
        dummy.rotation.set(0.025, yaw, Math.sin(stride) * 0.02);
        dummy.updateMatrix();
        torsoInst.setMatrixAt(i, dummy.matrix);
        if (w.hasPack) packInst.setMatrixAt(w.packIdx, dummy.matrix);

        const axOff = cosY * 0.188 * s;
        const azOff = -sinY * 0.188 * s;
        dummy.position.set(wx - axOff, wy + 1.29 * s + bob, wz - azOff);
        dummy.rotation.set(-armSwing, yaw, 0.04);
        dummy.updateMatrix();
        sleeveL.setMatrixAt(i, dummy.matrix); handL.setMatrixAt(i, dummy.matrix);

        dummy.position.set(wx + axOff, wy + 1.29 * s + bob, wz + azOff);
        dummy.rotation.set(armSwing, yaw, -0.04);
        dummy.updateMatrix();
        sleeveR.setMatrixAt(i, dummy.matrix); handR.setMatrixAt(i, dummy.matrix);

        const lxOff = cosY * 0.095 * s;
        const lzOff = -sinY * 0.095 * s;
        dummy.position.set(wx - lxOff, wy + 0.80 * s + bob, wz - lzOff);
        dummy.rotation.set(swing, yaw, 0);
        dummy.updateMatrix();
        legL.setMatrixAt(i, dummy.matrix); shoeL.setMatrixAt(i, dummy.matrix);

        dummy.position.set(wx + lxOff, wy + 0.80 * s + bob, wz + lzOff);
        dummy.rotation.set(-swing, yaw, 0);
        dummy.updateMatrix();
        legR.setMatrixAt(i, dummy.matrix); shoeR.setMatrixAt(i, dummy.matrix);
      }

      dummy.position.set(wx, wy, wz);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.setScalar(s);
      dummy.updateMatrix();
      shadInst.setMatrixAt(i, dummy.matrix);
    }
    if (!glbWalkers && useProcFallback) {
      for (const m of procStudentMeshes) {
        (m as THREE.InstancedMesh).instanceMatrix.needsUpdate = true;
      }
    }
    shadInst.instanceMatrix.needsUpdate = true;
  };

  return { updateWalkers };
}
