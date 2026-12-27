import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { CampusHeightfield } from '../core/heightfield';
import {
  BuildingDef,
  CAMPUS_BUILDINGS,
  MAIN_GATE,
  SECONDARY_GATES,
} from '../data/campusData';
import { PbrMaterialSet } from '../materials/pbrLibrary';
import {
  createFloatingTextSign,
  createHotelRoofSign,
  createRedBanner,
} from '../materials/signage';

const _photoLoader = new THREE.TextureLoader();
function loadPhotoTex(url: string, aniso: number): THREE.Texture {
  const t = _photoLoader.load(url);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = aniso;
  return t;
}

function rotYFromCw(rotDeg: number): number {
  return -THREE.MathUtils.degToRad(rotDeg);
}

/** Add recessed parapet wall ring + roof cap so flat roofs look architectural, never plain boxes. */
function addFlatRoofParapet(
  g: THREE.Group,
  w: number,
  d: number,
  h: number,
  mats: PbrMaterialSet,
  parapetH = 1.15,
  thickness = 0.65,
  wallMat?: THREE.Material
) {
  const wm = wallMat || mats.coolGreyWall;
  const roof = new THREE.Mesh(new THREE.BoxGeometry(w - 0.6, 0.35, d - 0.6), mats.concreteRoof);
  roof.position.y = h - 0.25;
  roof.receiveShadow = true;
  g.add(roof);

  const pN = new THREE.Mesh(new THREE.BoxGeometry(w, parapetH, thickness), wm);
  pN.position.set(0, h + parapetH * 0.5 - 0.2, -d / 2 + thickness / 2);
  const pS = pN.clone();
  pS.position.z = d / 2 - thickness / 2;
  const pW = new THREE.Mesh(new THREE.BoxGeometry(thickness, parapetH, d - thickness * 2), wm);
  pW.position.set(-w / 2 + thickness / 2, h + parapetH * 0.5 - 0.2, 0);
  const pE = pW.clone();
  pE.position.x = w / 2 - thickness / 2;
  for (const m of [pN, pS, pW, pE]) {
    m.castShadow = true;
    m.receiveShadow = true;
    g.add(m);
  }
  // Crisp white coping cap trim
  const capW = new THREE.Mesh(new THREE.BoxGeometry(w + 0.3, 0.18, thickness + 0.25), mats.whiteCornice);
  capW.position.set(0, h + parapetH - 0.14, -d / 2 + thickness / 2);
  const capS = capW.clone(); capS.position.z = d / 2 - thickness / 2;
  g.add(capW, capS);
}

/** Add rooftop stair/elevator penthouse block. */
function addPenthouse(g: THREE.Group, x: number, y: number, z: number, w: number, h: number, d: number, mat: THREE.Material, roofMat: THREE.Material) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y + h * 0.5, z);
  m.castShadow = true;
  m.receiveShadow = true;
  const cap = new THREE.Mesh(new THREE.BoxGeometry(w + 0.4, 0.25, d + 0.4), roofMat);
  cap.position.set(x, y + h + 0.1, z);
  g.add(m, cap);
}

/** Open architectural white concrete pergola trellis frame (gaokao_static_thumb.jpg & zoom_audit.png). */
function addPergola(g: THREE.Group, cx: number, y: number, cz: number, w: number, d: number, beamH: number, ribs: number, mat: THREE.Material) {
  const pg = new THREE.Group();
  pg.position.set(cx, y, cz);
  const colGeo = new THREE.BoxGeometry(0.45, beamH, 0.45);
  for (const sx of [-1, 1]) {
    for (let i = 0; i <= 3; i++) {
      const col = new THREE.Mesh(colGeo, mat);
      col.position.set(sx * (w * 0.48), beamH * 0.5, -d * 0.45 + (d * 0.9 * i) / 3);
      col.castShadow = true;
      pg.add(col);
    }
  }
  const girderGeo = new THREE.BoxGeometry(w, 0.55, 0.55);
  for (const sz of [-0.45, 0, 0.45]) {
    const gr = new THREE.Mesh(girderGeo, mat);
    gr.position.set(0, beamH + 0.25, sz * d);
    gr.castShadow = true;
    pg.add(gr);
  }
  const ribGeo = new THREE.BoxGeometry(0.32, 0.42, d);
  for (let i = 0; i <= ribs; i++) {
    const rx = -w * 0.48 + (w * 0.96 * i) / ribs;
    const rib = new THREE.Mesh(ribGeo, mat);
    rib.position.set(rx, beamH + 0.35, 0);
    rib.castShadow = true;
    pg.add(rib);
  }
  g.add(pg);
}

let cachedContactAoTex: THREE.CanvasTexture | null = null;
function getContactAoTex(): THREE.CanvasTexture {
  if (cachedContactAoTex) return cachedContactAoTex;
  const S = 128;
  const c = document.createElement('canvas');
  c.width = S;
  c.height = S;
  const ctx = c.getContext('2d')!;
  const img = ctx.createImageData(S, S);
  const d = img.data;
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const nx = Math.abs((x / (S - 1)) * 2 - 1);
      const ny = Math.abs((y / (S - 1)) * 2 - 1);
      const edge = Math.max(nx, ny);
      // Soft dark rim peaking around the building perimeter (0.68..0.82) and fading cleanly out to 1.0
      let a = 0;
      if (edge > 0.62) {
        const t = (edge - 0.62) / 0.38;
        a = Math.sin(Math.min(1, t) * Math.PI) * 0.34 * (1 - t * 0.55);
      } else {
        a = 0.28;
      }
      const i = (y * S + x) * 4;
      d[i] = 16; d[i + 1] = 20; d[i + 2] = 24;
      d[i + 3] = Math.round(Math.max(0, Math.min(255, a * 255)));
    }
  }
  ctx.putImageData(img, 0, 0);
  cachedContactAoTex = new THREE.CanvasTexture(c);
  return cachedContactAoTex;
}

/** Foundation skirt embedded deep below pad ground plus subtle contact AO collar so no building floats. */
function addSkirt(g: THREE.Group, w: number, d: number, mats: PbrMaterialSet, depth = 14.0) {
  const effDepth = Math.max(depth, 14.0);
  const skirt = new THREE.Mesh(new THREE.BoxGeometry(w + 0.4, effDepth, d + 0.4), mats.retainingWall);
  skirt.position.y = -effDepth * 0.5;
  skirt.receiveShadow = true;
  g.add(skirt);

  // Ground contact AO collar (subtle darkening where facade meets ground/plaza)
  const aoMat = new THREE.MeshBasicMaterial({
    map: getContactAoTex(),
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -3,
    polygonOffsetUnits: -4,
  });
  const collar = new THREE.Mesh(new THREE.PlaneGeometry(w + 4.4, d + 4.4), aoMat);
  collar.rotation.x = -Math.PI / 2;
  collar.position.y = 0.08;
  g.add(collar);
}

/** Build instanced bank collector record for rooftop solar water heaters. */
export interface SolarAnchor {
  x: number;
  y: number;
  z: number;
  rotY: number;
}

/** Exterior split-AC condenser anchor placed along dormitory window bays. */
export interface AcAnchor {
  x: number;
  y: number;
  z: number;
  rotY: number;
}

function buildLibrary(b: BuildingDef, g: THREE.Group, mats: PbrMaterialSet, aniso: number) {
  const { w, d, height: h } = b;
  addSkirt(g, w + 2, d + 12, mats, 14.0);

  // --- Custom cool steel-grey reflective glazing & louver backdrop matching real photo ---
  const glC = document.createElement('canvas');
  glC.width = 512; glC.height = 256;
  const gctx = glC.getContext('2d')!;
  gctx.fillStyle = '#5a636c';
  gctx.fillRect(0, 0, 512, 256);
  const fH = 256 / 4;
  let lrng = 42;
  const lr = () => { lrng = (lrng * 16807) % 2147483647; return (lrng - 1) / 2147483646; };
  for (let r = 0; r < 4; r++) {
    const ry = r * fH;
    // spandrel grey beam
    gctx.fillStyle = '#737c85';
    gctx.fillRect(0, ry, 512, fH * 0.22);
    for (let c = 0; c < 16; c++) {
      const bx = c * 32;
      const v = lr();
      gctx.fillStyle = v > 0.7 ? '#9aa6b0' : v > 0.35 ? '#5c6b78' : '#3a4650';
      gctx.fillRect(bx + 2, ry + fH * 0.22, 28, fH * 0.76);
      // occasional slightly open darker tilt-window panel matching photo
      if (r === 1 && v > 0.82) {
        gctx.fillStyle = '#242b33';
        gctx.fillRect(bx + 4, ry + fH * 0.26, 22, fH * 0.56);
      }
    }
  }
  const libGlassTex = new THREE.CanvasTexture(glC);
  libGlassTex.wrapS = libGlassTex.wrapT = THREE.RepeatWrapping;
  libGlassTex.colorSpace = THREE.SRGBColorSpace;
  libGlassTex.anisotropy = aniso;
  libGlassTex.repeat.set(2, 1);
  const libGlassMat = new THREE.MeshStandardMaterial({
    map: libGlassTex, roughness: 0.24, metalness: 0.34,
  });

  // Main upper block (2F-5F sitting above recessed 1F open colonnade)
  const colH = 3.8;
  const upperH = h - colH;
  const upperCore = new THREE.Mesh(new THREE.BoxGeometry(w, upperH, d), [
    libGlassMat, libGlassMat, mats.concreteRoof, mats.coolGreyWall, libGlassMat, libGlassMat,
  ]);
  upperCore.position.y = colH + upperH * 0.5;
  upperCore.castShadow = true;
  upperCore.receiveShadow = true;
  g.add(upperCore);

  // Solid raised pale-granite colonnade apron (prevents terrain grass from poking through 1F floor!)
  const apronMat = new THREE.MeshStandardMaterial({ color: 0xc2c5c4, roughness: 0.84, metalness: 0.02 });
  const colonnadeApron = new THREE.Mesh(new THREE.BoxGeometry(w + 2.4, 0.36, d + 8.4), apronMat);
  colonnadeApron.position.set(0, -0.02, 0);
  colonnadeApron.receiveShadow = true;
  g.add(colonnadeApron);

  // Bright white-mullion 1F glass lobby wall (matching video k14_lib_lobby!)
  const lobC = document.createElement('canvas');
  lobC.width = 512; lobC.height = 192;
  const lbctx = lobC.getContext('2d')!;
  const lbg = lbctx.createLinearGradient(0, 0, 0, 192);
  lbg.addColorStop(0, '#cfd8d4');
  lbg.addColorStop(0.55, '#9fb2ac');
  lbg.addColorStop(1, '#7c8d87');
  lbctx.fillStyle = lbg;
  lbctx.fillRect(0, 0, 512, 192);
  // soft vertical interior blinds sheen
  for (let x = 0; x < 512; x += 12) {
    lbctx.fillStyle = (x / 12) % 2 === 0 ? 'rgba(255,255,255,0.14)' : 'rgba(60,72,68,0.10)';
    lbctx.fillRect(x, 0, 6, 192);
  }
  lbctx.strokeStyle = '#eef0ee';
  lbctx.lineWidth = 6;
  for (let x = 0; x <= 512; x += 64) {
    lbctx.beginPath(); lbctx.moveTo(x, 0); lbctx.lineTo(x, 192); lbctx.stroke();
  }
  lbctx.beginPath(); lbctx.moveTo(0, 62); lbctx.lineTo(512, 62); lbctx.stroke();
  lbctx.beginPath(); lbctx.moveTo(0, 188); lbctx.lineTo(512, 188); lbctx.stroke();
  const lobTex = new THREE.CanvasTexture(lobC);
  lobTex.wrapS = THREE.RepeatWrapping;
  lobTex.repeat.set(3, 1);
  lobTex.colorSpace = THREE.SRGBColorSpace;
  lobTex.anisotropy = aniso;
  const lobGlassMat = new THREE.MeshStandardMaterial({ map: lobTex, roughness: 0.28, metalness: 0.22 });

  // Coffered white suspended ceiling grid texture for 1F colonnade soffit (video k13_colonnade!)
  const ceilC = document.createElement('canvas');
  ceilC.width = 256; ceilC.height = 128;
  const cctx2 = ceilC.getContext('2d')!;
  cctx2.fillStyle = '#dde0de';
  cctx2.fillRect(0, 0, 256, 128);
  cctx2.strokeStyle = '#484c50';
  cctx2.lineWidth = 3;
  for (let x = 0; x <= 256; x += 32) { cctx2.beginPath(); cctx2.moveTo(x, 0); cctx2.lineTo(x, 128); cctx2.stroke(); }
  for (let y = 0; y <= 128; y += 32) { cctx2.beginPath(); cctx2.moveTo(0, y); cctx2.lineTo(256, y); cctx2.stroke(); }
  const ceilTex = new THREE.CanvasTexture(ceilC);
  ceilTex.wrapS = ceilTex.wrapT = THREE.RepeatWrapping;
  ceilTex.repeat.set(8, 2);
  ceilTex.colorSpace = THREE.SRGBColorSpace;
  const ceilMat = new THREE.MeshStandardMaterial({ map: ceilTex, roughness: 0.72, side: THREE.DoubleSide });

  // Recessed 1F open colonnade core, heavy matte-grey concrete piers, globe wall sconces & coffered soffit
  const pierMat = new THREE.MeshStandardMaterial({ color: 0x8d9194, roughness: 0.80, metalness: 0.04 });
  const sconceGlobeMat = new THREE.MeshStandardMaterial({
    color: 0xf4dca8, emissive: 0xffc870, emissiveIntensity: 0.32, roughness: 0.35,
  });
  mats.windowGlowMats.push(sconceGlobeMat);
  const recCore = new THREE.Mesh(new THREE.BoxGeometry(w - 5.2, colH, d - 5.6), lobGlassMat);
  recCore.position.y = colH * 0.5;
  g.add(recCore);

  for (const side of [-1, 1]) {
    const soffit = new THREE.Mesh(new THREE.PlaneGeometry(w + 0.4, 3.8).rotateX(Math.PI / 2), ceilMat);
    soffit.position.set(0, colH - 0.04, side * (d * 0.5 - 1.3));
    g.add(soffit);
  }
  // Translucent polycarbonate rain-drip eave projecting past 2F slab on South colonnade (video k13!)
  const dripMat = new THREE.MeshStandardMaterial({
    color: 0xdce4ea, transparent: true, opacity: 0.42, roughness: 0.25, metalness: 0.15, side: THREE.DoubleSide,
  });
  const rainEave = new THREE.Mesh(new THREE.PlaneGeometry(w + 0.6, 1.35).rotateX(-Math.PI * 0.5 + 0.14), dripMat);
  rainEave.position.set(0, colH + 0.16, d * 0.5 + 0.58);
  g.add(rainEave);

  for (let x = -w * 0.5 + 1.4; x <= w * 0.5 - 1.4; x += 6.2) {
    if (Math.abs(x) < 8.4) continue;
    for (const side of [-1, 1]) {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.92, colH, 0.92), pierMat);
      col.position.set(x, colH * 0.5, side * (d * 0.5 - 0.85));
      col.castShadow = true;
      col.receiveShadow = true;
      g.add(col);
      // Warm amber globe wall sconce mounted on both south & north colonnade piers (video k13/k14 & p_03m58s!)
      const scGlobe = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), sconceGlobeMat);
      scGlobe.position.set(x, 2.55, side * (d * 0.5 - 0.28));
      const scBracket = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.10, 0.18), mats.blackIronFence);
      scBracket.position.set(x, 2.40, side * (d * 0.5 - 0.36));
      g.add(scGlobe, scBracket);
    }
  }

  // Linear perforated drainage strip across north granite apron (video p_03m54s & user photo!)
  {
    const drC = document.createElement('canvas');
    drC.width = 256; drC.height = 32;
    const dctx = drC.getContext('2d')!;
    dctx.fillStyle = '#73706a';
    dctx.fillRect(0, 0, 256, 32);
    dctx.fillStyle = '#2a2d30';
    for (let dx = 16; dx < 256; dx += 32) {
      dctx.beginPath(); dctx.arc(dx, 10, 3.2, 0, Math.PI * 2); dctx.fill();
      dctx.beginPath(); dctx.arc(dx, 22, 3.2, 0, Math.PI * 2); dctx.fill();
    }
    const drTex = new THREE.CanvasTexture(drC);
    drTex.wrapS = THREE.RepeatWrapping; drTex.repeat.set(22, 1);
    drTex.colorSpace = THREE.SRGBColorSpace;
    const drainStrip = new THREE.Mesh(
      new THREE.PlaneGeometry(w + 1.0, 0.56).rotateX(-Math.PI / 2),
      new THREE.MeshStandardMaterial({ map: drTex, roughness: 0.78, metalness: 0.25 })
    );
    drainStrip.position.set(0, 0.172, -d * 0.5 + 0.85);
    drainStrip.receiveShadow = true;
    g.add(drainStrip);
  }

  // Dense vertical white/silver aluminum brise-soleil louvers across ALL 4 faces (NO maroon stripes!)
  const finMat = new THREE.MeshStandardMaterial({ color: 0xe6eaee, roughness: 0.42, metalness: 0.25 });
  const finNS = new THREE.BoxGeometry(0.24, upperH + 0.2, 0.85);
  for (let x = -w * 0.5 + 0.9; x <= w * 0.5 - 0.9; x += 1.38) {
    if (Math.abs(x) < 7.6) continue; // central portico + LED screen gap
    for (const side of [-1, 1]) {
      const fin = new THREE.Mesh(finNS, finMat);
      fin.position.set(x, colH + upperH * 0.5, side * (d * 0.5 + 0.36));
      fin.castShadow = true;
      g.add(fin);
    }
  }
  const finEW = new THREE.BoxGeometry(0.85, upperH + 0.2, 0.24);
  for (let z = -d * 0.5 + 1.2; z <= d * 0.5 - 1.2; z += 1.55) {
    for (const side of [-1, 1]) {
      const fin = new THREE.Mesh(finEW, finMat);
      fin.position.set(side * (w * 0.5 + 0.36), colH + upperH * 0.5, z);
      g.add(fin);
    }
  }
  // Crisp thin horizontal white aluminum fascia rails wrapping 2F-5F
  for (let f = 0; f <= 4; f++) {
    const ry = colH + (upperH * f) / 4;
    const railNS = new THREE.Mesh(new THREE.BoxGeometry(w + 1.1, 0.30, 0.95), finMat);
    const railS = railNS.clone(); railS.position.set(0, ry, d * 0.5 + 0.32);
    const railN = railNS.clone(); railN.position.set(0, ry, -d * 0.5 - 0.32);
    g.add(railS, railN);
  }

  // --- Signature Central Entrance Portico, Wide Black LED Display Screen & Grand Staircase (BOTH N & S faces!) ---
  const lsc = document.createElement('canvas');
  lsc.width = 1024; lsc.height = 160;
  const lsctx = lsc.getContext('2d')!;
  lsctx.fillStyle = '#e8ebe9';
  lsctx.fillRect(0, 0, 1024, 160);
  lsctx.fillStyle = '#1f2328';
  lsctx.font = 'bold 82px "STKaiti", "KaiTi", "Noto Serif SC", serif';
  lsctx.textAlign = 'center'; lsctx.textBaseline = 'middle';
  lsctx.fillText('黔 江 图 书 馆', 512, 64);
  lsctx.font = 'bold 28px "Noto Sans SC", sans-serif';
  lsctx.fillStyle = '#363c42';
  lsctx.fillText('QIANJIANG   LIBRARY', 512, 128);
  const libSignTex = new THREE.CanvasTexture(lsc);
  libSignTex.colorSpace = THREE.SRGBColorSpace;
  libSignTex.anisotropy = aniso;
  const bannerMat = new THREE.MeshStandardMaterial({ map: libSignTex, roughness: 0.45 });

  const ledScreenMat = new THREE.MeshPhysicalMaterial({
    color: 0x121d28,
    roughness: 0.14,
    metalness: 0.65,
    clearcoat: 0.95,
    clearcoatRoughness: 0.06,
    envMapIntensity: 1.75,
  });

  // Helper to build the iconic white-framed portico + black LED screen + wide grey stairs on each front (side: -1 North, +1 South)
  const buildLibPortal = (side: -1 | 1) => {
    const faceZ = side * (d * 0.5);
    const frameW = 15.2;
    const frameH = 10.6;
    const floorY = 0.16;
    const landD = 4.6;
    const landOuterZ = faceZ + side * landD; // ±31.1
    const stairBotZ = faceZ + side * (landD + 6.6); // ±37.7

    // Monumental 2F white portico frame (raised strictly above colH = 3.8m so 1F stays open on East/West!)
    const fTop = new THREE.Mesh(new THREE.BoxGeometry(frameW, 1.35, 2.2), finMat);
    fTop.position.set(0, frameH - 0.5, faceZ + side * 0.85);
    g.add(fTop);
    for (const sx of [-2.8, 2.8]) {
      const soffitBar = new THREE.Mesh(
        new THREE.PlaneGeometry(2.2, 0.35).rotateX(Math.PI / 2),
        new THREE.MeshBasicMaterial({ color: 0xf4f7fa })
      );
      soffitBar.position.set(sx, frameH - 1.19, faceZ + side * 1.1);
      g.add(soffitBar);
    }
    for (const sx of [-1, 1]) {
      const upperPier = new THREE.Mesh(new THREE.BoxGeometry(1.4, frameH - colH, 2.2), finMat);
      upperPier.position.set(sx * (frameW * 0.5 - 0.7), colH + (frameH - colH) * 0.5, faceZ + side * 0.85);
      upperPier.castShadow = true;
      // Corner concrete pier supporting the 2F entrance landing deck (leaves East/West under-stair access wide open!)
      const cornerCol = new THREE.Mesh(new THREE.BoxGeometry(0.92, colH, 0.92), pierMat);
      cornerCol.position.set(sx * (frameW * 0.5 - 0.55), colH * 0.5, faceZ + side * (landD - 0.45));
      cornerCol.castShadow = true; cornerCol.receiveShadow = true;
      const scGlobe = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), sconceGlobeMat);
      scGlobe.position.set(sx * (frameW * 0.5 - 0.55), 2.55, faceZ + side * (landD + 0.08));
      const scBracket = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.10, 0.18), mats.blackIronFence);
      scBracket.position.set(sx * (frameW * 0.5 - 0.55), 2.40, faceZ + side * (landD + 0.01));
      g.add(upperPier, cornerCol, scGlobe, scBracket);
    }

    // 2F Entrance Landing Platform + white coffered under-soffit
    const landSlab = new THREE.Mesh(new THREE.BoxGeometry(frameW, 0.38, landD + 0.4), pierMat);
    landSlab.position.set(0, colH - 0.18, faceZ + side * (landD * 0.5));
    landSlab.castShadow = true; landSlab.receiveShadow = true;
    const landTop = new THREE.Mesh(new THREE.BoxGeometry(frameW + 0.08, 0.08, landD + 0.44), apronMat);
    landTop.position.set(0, colH + 0.02, faceZ + side * (landD * 0.5));
    landTop.receiveShadow = true;
    const landSoffit = new THREE.Mesh(new THREE.PlaneGeometry(frameW - 0.2, landD + 0.2).rotateX(Math.PI / 2), ceilMat);
    landSoffit.position.set(0, colH - 0.38, faceZ + side * (landD * 0.5));
    g.add(landSlab, landTop, landSoffit);

    // 2F Recessed Library Main Entrance Glass Wall, Double Doors & 黔江图书馆 Sign (BOTH South & North!)
    const upperGlass = new THREE.Mesh(new THREE.PlaneGeometry(frameW - 2.8, 5.55), lobGlassMat);
    upperGlass.position.set(0, colH + 2.85, faceZ + side * 0.14);
    if (side === -1) upperGlass.rotation.y = Math.PI;
    g.add(upperGlass);
    const entryDoors2F = new THREE.Mesh(
      new THREE.BoxGeometry(5.8, 2.85, 0.24),
      new THREE.MeshStandardMaterial({ color: 0x263138, roughness: 0.24, metalness: 0.48 })
    );
    entryDoors2F.position.set(0, colH + 1.44, faceZ + side * 0.22);
    const doorBan = new THREE.Mesh(new THREE.PlaneGeometry(frameW - 2.8, 1.72), bannerMat);
    doorBan.position.set(0, colH + 3.92, faceZ + side * 0.26);
    if (side === -1) doorBan.rotation.y = Math.PI;
    g.add(entryDoors2F, doorBan);

    // Monumental Straight Exterior Concrete Grand Staircase (1F plaza y=0.16 -> 2F landing y=3.80!)
    const stairW = 14.0;
    const steps = 18;
    const yTop = colH + 0.02;
    const yBot = floorY;
    const run = Math.abs(stairBotZ - landOuterZ);
    const rise = yTop - yBot;
    const sLen = Math.hypot(run, rise);
    const sAng = Math.atan2(rise, run);
    for (let i = 0; i < steps; i++) {
      const t = i / (steps - 1);
      const sy = yBot + 0.09 + t * (rise - 0.14);
      const sz = stairBotZ + (landOuterZ - stairBotZ) * t;
      const tread = new THREE.Mesh(new THREE.BoxGeometry(stairW, 0.22, 0.44), mats.curbStone);
      tread.position.set(0, sy, sz);
      tread.receiveShadow = true; tread.castShadow = true;
      g.add(tread);
    }
    // Sloped concrete structural underside soffit + side cheek walls (keeps tall under-stair space OPEN!)
    const midZ = (stairBotZ + landOuterZ) * 0.5;
    const midY = (yBot + yTop) * 0.5;
    const soffitSlab = new THREE.Mesh(new THREE.BoxGeometry(stairW + 0.28, 0.34, sLen + 0.18), pierMat);
    soffitSlab.position.set(0, midY - 0.20, midZ);
    soffitSlab.rotation.x = side > 0 ? sAng : -sAng;
    soffitSlab.castShadow = true; soffitSlab.receiveShadow = true;
    g.add(soffitSlab);

    for (const sx of [-1, 1]) {
      const cheek = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.52, sLen + 0.15), pierMat);
      cheek.position.set(sx * (stairW * 0.5 + 0.08), midY + 0.10, midZ);
      cheek.rotation.x = side > 0 ? sAng : -sAng;
      cheek.castShadow = true;
      // Mid-span concrete support column keeping under-stair colonnade open
      const supCol = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.95, 0.42), pierMat);
      supCol.position.set(sx * (stairW * 0.5 - 0.35), 1.05, faceZ + side * (landD + 3.1));
      supCol.castShadow = true;
      // Low triangular-toe knee plinth strictly under bottommost 1.4m where headroom < 1.1m
      const toeWall = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.68, 1.5), pierMat);
      toeWall.position.set(sx * (stairW * 0.5 - 0.25), floorY + 0.30, stairBotZ - side * 0.85);
      g.add(cheek, supCol, toeWall);
    }
    // 4 brushed stainless-steel tubular handrails + balusters along the grand staircase
    for (const rx of [-6.95, -2.35, 2.35, 6.95]) {
      const hRail = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, sLen + 0.25, 6), mats.steelRailing);
      hRail.position.set(rx, midY + 0.94, midZ);
      hRail.rotation.x = Math.PI * 0.5 + (side > 0 ? sAng : -sAng);
      g.add(hRail);
      for (const bt of [0.02, 0.34, 0.67, 0.98]) {
        const pz = stairBotZ + (landOuterZ - stairBotZ) * bt;
        const py = yBot + rise * bt;
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.96, 6), mats.steelRailing);
        post.position.set(rx, py + 0.48, pz);
        g.add(post);
      }
    }

    // Solid granite apron strictly under each grand staircase foot & under-stair hall so terrain grass never peeks through
    const stairPad = new THREE.Mesh(new THREE.BoxGeometry(frameW + 1.2, 0.36, 8.6), apronMat);
    stairPad.position.set(0, -0.02, faceZ + side * (landD + 3.4));
    stairPad.receiveShadow = true;
    g.add(stairPad);

    // --- 1F UNDER-STAIR / UNDER-LANDING SPACE ---
    if (side === 1) {
      // South 1F under-stair colonnade: clean white-mullion glass lobby + brown double door (video 02:30-02:34)
      const sWallZ = faceZ - 1.6;
      const backLob = new THREE.Mesh(new THREE.PlaneGeometry(frameW - 1.8, colH - 0.38), lobGlassMat);
      backLob.position.set(0, floorY + (colH - 0.54) * 0.5, sWallZ);
      const sDoor = new THREE.Mesh(
        new THREE.BoxGeometry(2.4, 2.4, 0.14),
        new THREE.MeshStandardMaterial({ color: 0x5c3c28, roughness: 0.62 })
      );
      sDoor.position.set(0, floorY + 1.2, sWallZ + 0.08);
      g.add(backLob, sDoor);
    } else {
      // North 1F UNDER-STAIR HALL (exact 邮政快递 label 24.5,125 & video p_04m04s..p_04m10s!):
      // TWO REAL WALK-IN 3D INTERIOR ROOMS physically INSIDE underneath the 2F Landing (-26.5..-31.1)
      // AND the sloped 1F->2F Grand Staircase (-31.1..-33.0), with BOTH storefronts FACING SOUTH (+Z)
      // opening onto the covered north colonnade walkway (z = -23.7 .. -27.2)!
      const frontZ = faceZ - 0.70; // -27.20 (world z=125.8, covered colonnade walkway south of this!)
      const backZ = -32.60;        // world z=120.4 (5.40m deep real interior under landing + sloped stair!)
      const roomD = frontZ - backZ; // 5.40m
      const midRoomZ = (frontZ + backZ) * 0.5; // -29.90
      const landBackZ = landOuterZ; // -31.10 (where flat soffit transitions to sloped stair soffit)
      const flatCeilY = colH - 0.44; // 3.36 (strictly below landSoffit bottom 3.42)
      const backTopY = 2.52;         // strictly below soffitSlab underside (2.593) at z=-32.60 — zero dark clip seam!
      const tileY = floorY + 0.016;  // 0.176
      const wallT = 0.22;
      const roomW = 6.08;
      const svcX = -3.12;  // WEST half (LEFT when looking North into the south-facing doors, matches p_04m06s!)
      const postX = 3.12;  // EAST half (RIGHT when looking North, daylight window on East +X wall!)

      // Bright interior materials (subtle self-bounce emissive so sheltered rooms stay crisp without extra PointLights!)
      const intWallWhite = new THREE.MeshStandardMaterial({
        color: 0xeaf0ec, emissive: 0xdce6e0, emissiveIntensity: 0.26, roughness: 0.72,
      });
      const intWallMint = new THREE.MeshStandardMaterial({
        color: 0xd8ebe5, emissive: 0xbedcd2, emissiveIntensity: 0.24, roughness: 0.72,
      });
      const intWallExt = pierMat;
      const tileC = document.createElement('canvas');
      tileC.width = 256; tileC.height = 256;
      const tfctx = tileC.getContext('2d')!;
      tfctx.fillStyle = '#dde1de'; tfctx.fillRect(0, 0, 256, 256);
      tfctx.strokeStyle = 'rgba(130,136,132,0.45)'; tfctx.lineWidth = 3;
      for (let i = 0; i <= 256; i += 64) {
        tfctx.beginPath(); tfctx.moveTo(i, 0); tfctx.lineTo(i, 256); tfctx.stroke();
        tfctx.beginPath(); tfctx.moveTo(0, i); tfctx.lineTo(256, i); tfctx.stroke();
      }
      const tileTex = new THREE.CanvasTexture(tileC);
      tileTex.wrapS = tileTex.wrapT = THREE.RepeatWrapping;
      tileTex.repeat.set(3, 3);
      tileTex.colorSpace = THREE.SRGBColorSpace;
      const intFloorMat = new THREE.MeshStandardMaterial({
        map: tileTex, emissive: 0xcbd2ce, emissiveIntensity: 0.16, roughness: 0.34, metalness: 0.05,
      });
      const ledPanelMat = new THREE.MeshBasicMaterial({ color: 0xfcfffd });
      const intCeilMat = new THREE.MeshStandardMaterial({
        map: ceilTex, emissive: 0xdde6e2, emissiveIntensity: 0.22, roughness: 0.65, side: THREE.DoubleSide,
      });
      const alumMat = new THREE.MeshStandardMaterial({ color: 0xcad0d4, roughness: 0.32, metalness: 0.58 });
      const clearGlassMat = new THREE.MeshPhysicalMaterial({
        color: 0xd8eef2, transparent: true, opacity: 0.16, roughness: 0.08, metalness: 0.15, side: THREE.DoubleSide,
        depthWrite: false,
      });
      const woodDoorMat = new THREE.MeshStandardMaterial({ color: 0x5d3528, roughness: 0.55 });
      const deskWhiteMat = new THREE.MeshStandardMaterial({ color: 0xe6e8e4, emissive: 0xcad0cc, emissiveIntensity: 0.12, roughness: 0.52 });
      const darkScreenMat = new THREE.MeshStandardMaterial({ color: 0x1e262e, roughness: 0.24, metalness: 0.4 });
      const chairBlueMat = new THREE.MeshStandardMaterial({ color: 0x2f74b5, roughness: 0.52 });
      const darkGreenMat = new THREE.MeshStandardMaterial({ color: 0x165a34, emissive: 0x0c341d, emissiveIntensity: 0.16, roughness: 0.48 });

      // Shared walk-in tiled floor & sloped interior drywall ceiling under the landing + staircase
      const intFloor = new THREE.Mesh(new THREE.BoxGeometry(12.6, 0.04, roomD), intFloorMat);
      intFloor.position.set(0, tileY - 0.02, midRoomZ);
      intFloor.receiveShadow = true;
      g.add(intFloor);

      // Sloped interior ceiling strictly beneath the sloped stair section (-31.10 .. -33.00)
      const slopeRun = landBackZ - backZ; // 1.90m
      const slopeRise = flatCeilY - backTopY; // 1.02m
      const slopeLen = Math.hypot(slopeRun, slopeRise);
      const slopeAng = Math.atan2(slopeRise, slopeRun);
      const slopeCeil = new THREE.Mesh(new THREE.PlaneGeometry(12.5, slopeLen), intCeilMat);
      slopeCeil.position.set(0, (flatCeilY + backTopY) * 0.5, (landBackZ + backZ) * 0.5);
      slopeCeil.rotation.x = Math.PI * 0.5 - slopeAng;
      g.add(slopeCeil);

      // Flat interior coffered ceiling beneath 2F landing (-27.20 .. -31.10) + glowing LED light panels
      const flatCeil = new THREE.Mesh(new THREE.PlaneGeometry(12.5, frontZ - landBackZ).rotateX(Math.PI * 0.5), intCeilMat);
      flatCeil.position.set(0, flatCeilY - 0.01, (frontZ + landBackZ) * 0.5);
      g.add(flatCeil);
      for (const lx of [-4.4, -2.0, 2.2, 4.3]) {
        const led = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 0.92).rotateX(Math.PI * 0.5), ledPanelMat);
        led.position.set(lx, flatCeilY - 0.03, -29.2);
        g.add(led);
      }

      // Helper: trapezoidal side wall fitting flush under flat landing + sloped staircase (shape x = -z)
      const makeTrapWallGeo = (hasWindow: boolean) => {
        const sh = new THREE.Shape();
        sh.moveTo(-frontZ, floorY);
        sh.lineTo(-backZ, floorY);
        sh.lineTo(-backZ, backTopY);
        sh.lineTo(-landBackZ, flatCeilY);
        sh.lineTo(-frontZ, flatCeilY);
        sh.closePath();
        if (hasWindow) {
          const wh = new THREE.Path();
          wh.moveTo(27.95, 1.04);
          wh.lineTo(30.65, 1.04);
          wh.lineTo(30.65, 2.38);
          wh.lineTo(27.95, 2.38);
          wh.closePath();
          sh.holes.push(wh);
        }
        const geo = new THREE.ExtrudeGeometry(sh, { depth: wallT, bevelEnabled: false });
        geo.rotateY(Math.PI * 0.5); // maps shape +X -> local -Z, shape +Z -> local +X
        return geo;
      };
      const solidTrapGeo = makeTrapWallGeo(false);
      const eastWinWallGeo = makeTrapWallGeo(true);
      const westWall = new THREE.Mesh(solidTrapGeo, [intWallMint, intWallExt]);
      westWall.position.x = -6.26 - wallT * 0.5;
      westWall.castShadow = true; westWall.receiveShadow = true;
      const midDivWall = new THREE.Mesh(solidTrapGeo, [intWallWhite, intWallWhite]);
      midDivWall.position.x = 0 - wallT * 0.5;
      midDivWall.castShadow = true; midDivWall.receiveShadow = true;
      const eastWall = new THREE.Mesh(eastWinWallGeo, [intWallMint, intWallExt]);
      eastWall.position.x = 6.26 - wallT * 0.5;
      eastWall.castShadow = true; eastWall.receiveShadow = true;
      g.add(westWall, midDivWall, eastWall);

      // Framed real daylight window inside the East (+X) exterior wall of 邮快超市 (video p_04m08s right wall!)
      const ewX = 6.26;
      const ewGlass = new THREE.Mesh(new THREE.PlaneGeometry(2.70, 1.34).rotateY(Math.PI * 0.5), clearGlassMat);
      ewGlass.position.set(ewX, 1.71, -29.30);
      g.add(ewGlass);
      for (const fz of [-27.95, -28.85, -29.75, -30.65]) {
        const mul = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.36, 0.06), alumMat);
        mul.position.set(ewX, 1.71, fz);
        g.add(mul);
      }
      for (const fy of [1.04, 2.38]) {
        const sill = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.07, 2.82), alumMat);
        sill.position.set(ewX, fy, -29.30);
        g.add(sill);
      }

      // Solid back walls closing the rooms cleanly at z = -33.00 underneath the sloped staircase
      const backWallSvc = new THREE.Mesh(new THREE.BoxGeometry(roomW + 0.12, backTopY - floorY, wallT), intWallMint);
      backWallSvc.position.set(svcX, floorY + (backTopY - floorY) * 0.5, backZ - wallT * 0.5);
      const backWallPost = new THREE.Mesh(new THREE.BoxGeometry(roomW + 0.12, backTopY - floorY, wallT), intWallMint);
      backWallPost.position.set(postX, floorY + (backTopY - floorY) * 0.5, backZ - wallT * 0.5);
      g.add(backWallSvc, backWallPost);

      // Signature diagonal white concrete soffit bracket beams (斜撑) both exterior south & interior back (video p_04m06s/08s/10s!)
      for (const bx of [-5.6, -0.75, 1.15, 5.55]) {
        const gusset = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.36, 1.25), finMat);
        gusset.position.set(bx, flatCeilY - 0.12, frontZ + 0.52);
        gusset.rotation.x = -0.28;
        g.add(gusset);
      }
      for (const bx of [-4.6, -1.6, 2.6]) {
        const intGus = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.34, 1.15), finMat);
        intGus.position.set(bx, flatCeilY - 0.24, landBackZ + 0.35);
        intGus.rotation.x = 0.34;
        g.add(intGus);
      }

      // Front center dividing pilaster between Telecom (left) & China Post (right)
      const centerPier = new THREE.Mesh(
        new THREE.BoxGeometry(0.24, flatCeilY - floorY, 0.36),
        new THREE.MeshStandardMaterial({ color: 0xd0d6d4, emissive: 0xaab0ae, emissiveIntensity: 0.14, roughness: 0.68 })
      );
      centerPier.position.set(0, floorY + (flatCeilY - floorY) * 0.5, frontZ);
      g.add(centerPier);

      // =========================================================================
      // 1. WEST / LEFT ROOM: 重庆旅游职业学院学生服务中心 / 中国电信 (FACING SOUTH +Z!)
      // =========================================================================
      const sSignC = document.createElement('canvas');
      sSignC.width = 1024; sSignC.height = 176;
      const ssctx = sSignC.getContext('2d')!;
      ssctx.fillStyle = '#1b3568'; ssctx.fillRect(0, 0, 1024, 176);
      ssctx.fillStyle = '#ffffff'; ssctx.font = 'bold 64px "Noto Sans SC", sans-serif';
      ssctx.textAlign = 'center'; ssctx.textBaseline = 'middle';
      ssctx.fillText('重庆旅游职业学院学生服务中心', 512, 92);
      const sSignTex = new THREE.CanvasTexture(sSignC);
      sSignTex.colorSpace = THREE.SRGBColorSpace; sSignTex.anisotropy = aniso;
      const navyMat = new THREE.MeshStandardMaterial({ color: 0x1b3568, roughness: 0.42 });
      const sSignMat = new THREE.MeshStandardMaterial({
        map: sSignTex, emissive: 0x2a4f96, emissiveMap: sSignTex, emissiveIntensity: 0.28, roughness: 0.34,
      });
      mats.windowGlowMats.push(sSignMat);
      // Index 4 (+Z) faces SOUTH toward Library 1F glass wall & colonnade walkway!
      const svcFascia = new THREE.Mesh(
        new THREE.BoxGeometry(roomW, 0.84, 0.34),
        [navyMat, navyMat, navyMat, navyMat, sSignMat, navyMat]
      );
      svcFascia.position.set(svcX, 2.98, frontZ + 0.14);
      g.add(svcFascia);

      // Clear transparent glass storefront + aluminum frame + open walk-in doorway on right side
      for (const fx of [svcX - roomW * 0.5 + 0.06, svcX + 0.72, svcX + roomW * 0.5 - 0.06]) {
        const mull = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.38, 0.10), alumMat);
        mull.position.set(fx, tileY + 1.19, frontZ);
        g.add(mull);
      }
      const svcHeaderBar = new THREE.Mesh(new THREE.BoxGeometry(roomW, 0.08, 0.12), alumMat);
      svcHeaderBar.position.set(svcX, tileY + 2.38, frontZ);
      g.add(svcHeaderBar);
      // Clear see-through glass pane on left bay (allows crisp view into real 3D room!)
      const svcPane = new THREE.Mesh(new THREE.PlaneGeometry(3.68, 2.32), clearGlassMat);
      svcPane.position.set(svcX - 1.14, tileY + 1.16, frontZ);
      g.add(svcPane);
      // Lower "电信校园网" translucent frosted strip across bottom of left bay (video p_04m10s!)
      const stripC = document.createElement('canvas');
      stripC.width = 512; stripC.height = 128;
      const stctx = stripC.getContext('2d')!;
      stctx.fillStyle = '#8cc6da'; stctx.fillRect(0, 0, 512, 128);
      stctx.fillStyle = '#c42426'; stctx.font = 'bold 54px "Noto Sans SC", sans-serif';
      stctx.textAlign = 'center'; stctx.textBaseline = 'middle';
      stctx.fillText('电信校园网', 256, 66);
      const stripTex = new THREE.CanvasTexture(stripC);
      stripTex.colorSpace = THREE.SRGBColorSpace; stripTex.anisotropy = aniso;
      const svcBottomStrip = new THREE.Mesh(
        new THREE.PlaneGeometry(3.66, 0.68),
        new THREE.MeshStandardMaterial({ map: stripTex, emissive: 0x6eaec4, emissiveMap: stripTex, emissiveIntensity: 0.22, roughness: 0.35, side: THREE.DoubleSide })
      );
      svcBottomStrip.position.set(svcX - 1.14, tileY + 0.35, frontZ + 0.02);
      g.add(svcBottomStrip);
      // Mid-height white frost strip "重庆旅游职业学院学生服务中心 · 5G"
      const bandC = document.createElement('canvas');
      bandC.width = 512; bandC.height = 48;
      const bnctx = bandC.getContext('2d')!;
      bnctx.fillStyle = 'rgba(232,240,242,0.88)'; bnctx.fillRect(0, 0, 512, 48);
      bnctx.fillStyle = '#1b3568'; bnctx.font = 'bold 20px "Noto Sans SC", sans-serif';
      bnctx.textAlign = 'center'; bnctx.textBaseline = 'middle';
      bnctx.fillText('重庆旅游职业学院学生服务中心  ·  5G  中国电信', 256, 25);
      const bandTex = new THREE.CanvasTexture(bandC);
      bandTex.colorSpace = THREE.SRGBColorSpace;
      const svcMidBand = new THREE.Mesh(
        new THREE.PlaneGeometry(3.66, 0.22),
        new THREE.MeshStandardMaterial({ map: bandTex, transparent: true, opacity: 0.90, side: THREE.DoubleSide })
      );
      svcMidBand.position.set(svcX - 1.14, tileY + 1.06, frontZ + 0.02);
      g.add(svcMidBand);

      // Slightly ajar open glass entry door on right bay (proves true walk-in interior!)
      const ajarDoor = new THREE.Mesh(new THREE.BoxGeometry(0.95, 2.28, 0.04), clearGlassMat);
      ajarDoor.position.set(svcX + 1.18, tileY + 1.14, frontZ - 0.38);
      ajarDoor.rotation.y = 0.72;
      g.add(ajarDoor);

      // Telecom Room 3D Interior: Back-wall banner "校园卡办理处" + 2 dark-wood interior doors + hanging blue 中国电信 sign + desks/monitors/chairs!
      const telBanC = document.createElement('canvas');
      telBanC.width = 512; telBanC.height = 80;
      const tbctx = telBanC.getContext('2d')!;
      tbctx.fillStyle = '#5bb89a'; tbctx.fillRect(0, 0, 512, 80);
      tbctx.fillStyle = '#14444a'; tbctx.font = 'bold 34px "Noto Sans SC", sans-serif';
      tbctx.textAlign = 'center'; tbctx.textBaseline = 'middle';
      tbctx.fillText('校园卡办理处 · 学生服务大厅', 256, 42);
      const telBanTex = new THREE.CanvasTexture(telBanC);
      telBanTex.colorSpace = THREE.SRGBColorSpace;
      const telBan = new THREE.Mesh(
        new THREE.PlaneGeometry(5.6, 0.34),
        new THREE.MeshStandardMaterial({ map: telBanTex, emissive: 0x459a80, emissiveMap: telBanTex, emissiveIntensity: 0.24, roughness: 0.5 })
      );
      telBan.position.set(svcX, 2.28, backZ + 0.03);
      g.add(telBan);
      for (const dx of [svcX - 1.55, svcX + 1.45]) {
        const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(1.06, 1.80, 0.08), deskWhiteMat);
        doorFrame.position.set(dx, tileY + 0.90, backZ + 0.04);
        const wDoor = new THREE.Mesh(new THREE.BoxGeometry(0.92, 1.72, 0.06), woodDoorMat);
        wDoor.position.set(dx, tileY + 0.86, backZ + 0.07);
        const handle = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.04, 0.08), alumMat);
        handle.position.set(dx + 0.30, tileY + 0.86, backZ + 0.12);
        g.add(doorFrame, wDoor, handle);
      }
      // Hanging royal-blue double-sided 中国电信 sign (video p_04m10s!)
      const ctC = document.createElement('canvas');
      ctC.width = 256; ctC.height = 112;
      const ctctx = ctC.getContext('2d')!;
      ctctx.fillStyle = '#185fc2'; ctctx.fillRect(0, 0, 256, 112);
      ctctx.fillStyle = '#ffffff'; ctctx.font = 'bold 46px "Noto Sans SC", sans-serif';
      ctctx.textAlign = 'center'; ctctx.textBaseline = 'middle';
      ctctx.fillText('中国电信', 128, 46);
      ctctx.font = 'bold 18px "Noto Sans SC", sans-serif';
      ctctx.fillText('CHINA TELECOM', 128, 86);
      const ctTex = new THREE.CanvasTexture(ctC);
      ctTex.colorSpace = THREE.SRGBColorSpace;
      const ctSign = new THREE.Mesh(
        new THREE.BoxGeometry(1.18, 0.52, 0.08),
        new THREE.MeshStandardMaterial({ map: ctTex, emissive: 0x1e60be, emissiveMap: ctTex, emissiveIntensity: 0.32, roughness: 0.35 })
      );
      ctSign.position.set(svcX + 1.15, 2.66, -29.6);
      for (const rx of [-0.42, 0.42]) {
        const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.54, 6), alumMat);
        rod.position.set(svcX + 1.15 + rx, 3.16, -29.6);
        g.add(rod);
      }
      g.add(ctSign);
      // 2 service desks with desktop monitors & blue office chairs
      for (const dx of [svcX - 1.35, svcX + 1.10]) {
        const deskTop = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.07, 0.72), deskWhiteMat);
        deskTop.position.set(dx, tileY + 0.74, -31.1);
        const deskFront = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.72, 0.08), deskWhiteMat);
        deskFront.position.set(dx, tileY + 0.36, -30.76);
        const mon = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.34, 0.04), darkScreenMat);
        mon.position.set(dx - 0.18, tileY + 1.06, -31.12);
        const stand = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.14, 0.08), alumMat);
        stand.position.set(dx - 0.18, tileY + 0.84, -31.12);
        const cSeat = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.06, 0.44), chairBlueMat);
        cSeat.position.set(dx, tileY + 0.46, -31.72);
        const cBack = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.48, 0.06), chairBlueMat);
        cBack.position.set(dx, tileY + 0.72, -31.92);
        g.add(deskTop, deskFront, mon, stand, cSeat, cBack);
      }
      // Orange campus telecom promo poster stand inside left glass corner (video p_04m06s!)
      const promoStand = new THREE.Mesh(
        new THREE.BoxGeometry(0.66, 1.38, 0.06),
        new THREE.MeshStandardMaterial({ color: 0xc94226, emissive: 0x5c1a0d, emissiveIntensity: 0.22, roughness: 0.55 })
      );
      promoStand.position.set(svcX - 2.38, tileY + 0.70, -28.05);
      g.add(promoStand);

      // =========================================================================
      // 2. EAST / RIGHT ROOM: 中国邮政 邮快超市 / EXPRESS STORE (FACING SOUTH +Z!)
      // =========================================================================
      const pSignC = document.createElement('canvas');
      pSignC.width = 1024; pSignC.height = 192;
      const psctx = pSignC.getContext('2d')!;
      psctx.fillStyle = '#f5f8f6'; psctx.fillRect(0, 0, 1024, 192);
      psctx.fillStyle = '#24b854'; psctx.fillRect(0, 166, 1024, 26);
      psctx.fillStyle = '#2aa856';
      psctx.fillRect(36, 46, 42, 8); psctx.fillRect(42, 60, 36, 8); psctx.fillRect(48, 74, 30, 8);
      psctx.fillStyle = '#4f5e56'; psctx.font = 'bold 26px "Noto Sans SC", sans-serif';
      psctx.textAlign = 'left'; psctx.textBaseline = 'middle';
      psctx.fillText('中国邮政', 94, 54);
      psctx.font = 'bold 16px "Noto Sans SC", sans-serif';
      psctx.fillText('CHINA POST', 94, 80);
      psctx.fillStyle = '#484f4c'; psctx.font = 'bold 82px "Noto Sans SC", sans-serif';
      psctx.textAlign = 'center';
      psctx.fillText('邮 快 超 市', 525, 78);
      psctx.fillStyle = '#5c6662'; psctx.font = '500 32px "Noto Sans SC", sans-serif';
      psctx.fillText('EXPRESS  STORE', 525, 134);
      psctx.fillStyle = '#36443a'; psctx.font = 'bold 20px "Noto Sans SC", sans-serif';
      psctx.textAlign = 'right';
      psctx.fillText('重庆旅游职业学院店', 1004, 152);
      const pSignTex = new THREE.CanvasTexture(pSignC);
      pSignTex.colorSpace = THREE.SRGBColorSpace; pSignTex.anisotropy = aniso;
      const pSignMat = new THREE.MeshStandardMaterial({
        map: pSignTex, emissive: 0xdff5e6, emissiveMap: pSignTex, emissiveIntensity: 0.42, roughness: 0.30,
      });
      mats.windowGlowMats.push(pSignMat);
      const postBoxMat = new THREE.MeshStandardMaterial({ color: 0xe2e8e4, roughness: 0.45 });
      // Index 4 (+Z) faces SOUTH directly onto the covered colonnade walkway!
      const postFascia = new THREE.Mesh(
        new THREE.BoxGeometry(roomW, 0.86, 0.34),
        [postBoxMat, postBoxMat, postBoxMat, postBoxMat, pSignMat, postBoxMat]
      );
      postFascia.position.set(postX, 2.98, frontZ + 0.14);
      g.add(postFascia);

      // Rolled-up metallic shutter drum right under fascia — doorway completely WIDE OPEN walk-in!
      const shutterDrum = new THREE.Mesh(new THREE.BoxGeometry(roomW - 0.44, 0.24, 0.28), alumMat);
      shutterDrum.position.set(postX, 2.48, frontZ + 0.02);
      g.add(shutterDrum);
      for (const sx of [postX - roomW * 0.5 + 0.16, postX + roomW * 0.5 - 0.16]) {
        const pil = new THREE.Mesh(new THREE.BoxGeometry(0.28, 2.38, 0.24), intWallMint);
        pil.position.set(sx, tileY + 1.19, frontZ);
        g.add(pil);
      }

      // West interior dividing wall mural: China Post logo + 邮快超市 EXPRESS STORE (matches p_04m08s left wall!)
      const wmC = document.createElement('canvas');
      wmC.width = 256; wmC.height = 256;
      const wmctx = wmC.getContext('2d')!;
      wmctx.fillStyle = '#eef4f0'; wmctx.fillRect(0, 0, 256, 256);
      wmctx.fillStyle = '#24a84e';
      wmctx.fillRect(88, 36, 80, 14); wmctx.fillRect(98, 58, 60, 14); wmctx.fillRect(108, 80, 40, 14);
      wmctx.fillStyle = '#28302c'; wmctx.font = 'bold 48px "Noto Sans SC", sans-serif';
      wmctx.textAlign = 'center'; wmctx.fillText('邮快超市', 128, 154);
      wmctx.font = '500 22px "Noto Sans SC", sans-serif';
      wmctx.fillText('EXPRESS STORE', 128, 198);
      const wmTex = new THREE.CanvasTexture(wmC);
      wmTex.colorSpace = THREE.SRGBColorSpace;
      const wallMural = new THREE.Mesh(
        new THREE.PlaneGeometry(1.75, 1.55).rotateY(Math.PI * 0.5),
        new THREE.MeshStandardMaterial({ map: wmTex, emissive: 0xd0e2d6, emissiveMap: wmTex, emissiveIntensity: 0.22, roughness: 0.6 })
      );
      wallMural.position.set(0.14, 1.85, -28.45);
      g.add(wallMural);

      // Back-wall blue China Post header banner inside 邮快超市
      const pbC = document.createElement('canvas');
      pbC.width = 512; pbC.height = 80;
      const pbctx = pbC.getContext('2d')!;
      pbctx.fillStyle = '#8cc2bc'; pbctx.fillRect(0, 0, 512, 80);
      pbctx.fillStyle = '#1f4438'; pbctx.font = 'bold 34px "Noto Sans SC", sans-serif';
      pbctx.textAlign = 'center'; pbctx.textBaseline = 'middle';
      pbctx.fillText('邮快驿站 · 寄取快递', 256, 42);
      const pbTex = new THREE.CanvasTexture(pbC);
      pbTex.colorSpace = THREE.SRGBColorSpace;
      const postBackBan = new THREE.Mesh(
        new THREE.PlaneGeometry(5.6, 0.38),
        new THREE.MeshStandardMaterial({ map: pbTex, emissive: 0x6ea8a2, emissiveMap: pbTex, emissiveIntensity: 0.24, roughness: 0.55 })
      );
      postBackBan.position.set(postX, 2.24, backZ + 0.03);
      g.add(postBackBan);

      // Dark-green China Post checkout counter + monitor + white upright QR self-scan kiosk (left side inside doorway!)
      const counter = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.96, 2.10), darkGreenMat);
      counter.position.set(0.58, tileY + 0.48, -28.65);
      const counterTop = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.06, 2.16), deskWhiteMat);
      counterTop.position.set(0.58, tileY + 0.98, -28.65);
      const qrStand = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.62, 0.26), deskWhiteMat);
      qrStand.position.set(0.72, tileY + 1.32, -28.05);
      const qrScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 0.26), new THREE.MeshBasicMaterial({ color: 0xe6f2ff }));
      qrScreen.position.set(0.72, tileY + 1.44, -27.91);
      const posMon = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.32, 0.48), darkScreenMat);
      posMon.position.set(0.52, tileY + 1.24, -28.95);
      g.add(counter, counterTop, qrStand, qrScreen, posMon);

      // Small staff desk + 2 blue plastic chairs in center-front of 邮快超市 (matches p_04m08s!)
      const sDeskTop = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.05, 0.58), deskWhiteMat);
      sDeskTop.position.set(2.55, tileY + 0.72, -29.0);
      const sDeskMod = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.52, 0.06), deskWhiteMat);
      sDeskMod.position.set(2.55, tileY + 0.44, -28.74);
      for (const cz of [-29.45, -30.05]) {
        const chS = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.05, 0.40), chairBlueMat);
        chS.position.set(3.22, tileY + 0.44, cz);
        const chB = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.42, 0.05), chairBlueMat);
        chB.position.set(3.22, tileY + 0.68, cz - 0.18);
        g.add(chS, chB);
      }
      g.add(sDeskTop, sDeskMod);

      // 3D yellow/green standing 邮快超市 roll-up banner + white 重庆邮政 hamper bin on right side (matches p_04m08s!)
      const rollC = document.createElement('canvas');
      rollC.width = 128; rollC.height = 384;
      const rlctx = rollC.getContext('2d')!;
      rlctx.fillStyle = '#24a84e'; rlctx.fillRect(0, 0, 128, 384);
      rlctx.fillStyle = '#f2d94e'; rlctx.fillRect(0, 0, 128, 66);
      rlctx.fillStyle = '#1f4438'; rlctx.font = 'bold 20px "Noto Sans SC", sans-serif';
      rlctx.textAlign = 'center'; rlctx.fillText('中国邮政', 64, 40);
      rlctx.fillStyle = '#ffffff'; rlctx.font = 'bold 54px "Noto Sans SC", sans-serif';
      rlctx.fillText('邮', 64, 140); rlctx.fillText('快', 64, 215); rlctx.fillText('超', 64, 290); rlctx.fillText('市', 64, 355);
      const rollTex = new THREE.CanvasTexture(rollC);
      rollTex.colorSpace = THREE.SRGBColorSpace;
      const rollBanner = new THREE.Mesh(
        new THREE.PlaneGeometry(0.62, 1.65),
        new THREE.MeshStandardMaterial({ map: rollTex, emissive: 0x1a7034, emissiveMap: rollTex, emissiveIntensity: 0.22, side: THREE.DoubleSide })
      );
      rollBanner.position.set(5.48, tileY + 0.85, -28.95);
      const hamper = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.72, 0.56), deskWhiteMat);
      hamper.position.set(5.42, tileY + 0.36, -27.85);
      const hamperTrim = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.14, 0.58), darkGreenMat);
      hamperTrim.position.set(5.42, tileY + 0.12, -27.85);
      g.add(rollBanner, hamper, hamperTrim);

      // 3 rows of 3D blue steel parcel shelving racks stocked with dozens of individual 3D cardboard boxes!
      const steelBlueMat = new THREE.MeshStandardMaterial({ color: 0x2c5a98, emissive: 0x10284c, emissiveIntensity: 0.18, roughness: 0.45, metalness: 0.38 });
      const boxBrown = new THREE.MeshStandardMaterial({ color: 0xb68a58, emissive: 0x4b351e, emissiveIntensity: 0.30, roughness: 0.84 });
      const boxLight = new THREE.MeshStandardMaterial({ color: 0xc99f6c, emissive: 0x573f24, emissiveIntensity: 0.30, roughness: 0.85 });
      const boxDark = new THREE.MeshStandardMaterial({ color: 0x996e40, emissive: 0x3b2814, emissiveIntensity: 0.28, roughness: 0.86 });
      const boxMats = [boxBrown, boxLight, boxDark];

      const buildShelfRack = (rx: number, rz: number, rw: number, rd: number, tiers: number, rotY = 0) => {
        const rg = new THREE.Group();
        rg.position.set(rx, tileY, rz);
        rg.rotation.y = rotY;
        const rh = tiers * 0.44 + 0.14;
        for (const px of [-rw * 0.5, rw * 0.5]) {
          for (const pz of [-rd * 0.5, rd * 0.5]) {
            const post = new THREE.Mesh(new THREE.BoxGeometry(0.045, rh, 0.045), steelBlueMat);
            post.position.set(px, rh * 0.5, pz);
            rg.add(post);
          }
        }
        for (let t = 0; t < tiers; t++) {
          const sy = 0.22 + t * 0.44;
          const shelf = new THREE.Mesh(new THREE.BoxGeometry(rw, 0.035, rd), steelBlueMat);
          shelf.position.set(0, sy, 0);
          rg.add(shelf);
          // Populate with varied 3D cardboard parcel boxes
          const cols = Math.max(2, Math.floor(rw / 0.46));
          for (let c = 0; c < cols; c++) {
            const seed = (Math.round(rx * 13) + Math.round(rz * 7) + t * 17 + c * 29) & 15;
            if (seed === 3 || seed === 11) continue; // realistic empty pickup slots
            const bw = 0.26 + (seed % 4) * 0.042;
            const bh = 0.16 + ((seed >> 1) % 4) * 0.045;
            const bd = rd * 0.72 + (seed % 3) * 0.03;
            const bx = -rw * 0.5 + (c + 0.5) * (rw / cols);
            const parcel = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), boxMats[seed % 3]);
            parcel.position.set(bx, sy + 0.018 + bh * 0.5, ((seed % 3) - 1) * 0.025);
            parcel.rotation.y = ((seed % 5) - 2) * 0.045;
            rg.add(parcel);
          }
        }
        g.add(rg);
      };
      buildShelfRack(3.25, -32.02, 4.9, 0.52, 4, 0);                 // Full back rack under stair slope
      buildShelfRack(3.85, -30.55, 3.3, 0.50, 4, 0);                 // Mid aisle rack visible straight from doorway!
      buildShelfRack(0.55, -30.65, 1.9, 0.48, 4, Math.PI * 0.5);     // Left side rack behind checkout counter

      // East-facing directional sign right at the open colonnade entrance (+X side, matches user red arrow!)
      const sideC = document.createElement('canvas');
      sideC.width = 512; sideC.height = 160;
      const sdctx = sideC.getContext('2d')!;
      sdctx.fillStyle = '#1b6d3f'; sdctx.fillRect(0, 0, 512, 160);
      sdctx.strokeStyle = '#e8f5ec'; sdctx.lineWidth = 8; sdctx.strokeRect(8, 8, 496, 144);
      sdctx.fillStyle = '#ffffff'; sdctx.font = 'bold 42px "Noto Sans SC", sans-serif';
      sdctx.textAlign = 'center'; sdctx.textBaseline = 'middle';
      sdctx.fillText('← 邮快超市 · 中国电信', 256, 60);
      sdctx.font = 'bold 26px "Noto Sans SC", sans-serif';
      sdctx.fillStyle = '#d9f2e1';
      sdctx.fillText('二楼楼梯下（大门朝南）', 256, 116);
      const sideTex = new THREE.CanvasTexture(sideC);
      sideTex.colorSpace = THREE.SRGBColorSpace; sideTex.anisotropy = aniso;
      const sideSign = new THREE.Mesh(
        new THREE.PlaneGeometry(2.2, 0.68),
        new THREE.MeshStandardMaterial({ map: sideTex, emissive: 0x164a2b, emissiveMap: sideTex, emissiveIntensity: 0.28, roughness: 0.38, side: THREE.DoubleSide })
      );
      sideSign.position.set(frameW * 0.5 - 0.08, 3.00, frontZ + 1.55);
      sideSign.rotation.y = Math.PI * 0.5;
      g.add(sideSign);

      // 3D outdoor parcel boxes, woven sacks & tubular U-handle blue flatbed trolley along the south-facing colonnade threshold
      // Kept cleanly to the flanks so both walk-in entrances remain unobstructed!
      const sackWhite = new THREE.MeshStandardMaterial({ color: 0xe6e8ea, roughness: 0.90 });
      const sackRed = new THREE.MeshStandardMaterial({ color: 0xb82b2e, roughness: 0.86 });
      const trolleyBlue = new THREE.MeshStandardMaterial({ color: 0x1e74ba, roughness: 0.45, metalness: 0.35 });
      for (const [px, py, pz, pw, ph, pd, mat] of [
        [-5.65, 0.22, frontZ + 0.55, 0.56, 0.44, 0.46, boxBrown],
        [-5.63, 0.62, frontZ + 0.53, 0.52, 0.36, 0.42, boxLight],
        [-5.66, 0.96, frontZ + 0.55, 0.44, 0.30, 0.38, boxBrown],
        [-5.02, 0.18, frontZ + 0.58, 0.62, 0.34, 0.44, boxLight],
      ] as [number, number, number, number, number, number, THREE.Material][]) {
        const m = new THREE.Mesh(new THREE.BoxGeometry(pw, ph, pd), mat);
        m.position.set(px, floorY + py, pz);
        m.castShadow = true; m.receiveShadow = true;
        g.add(m);
      }
      for (const [sx, sy, sz, rx, ry, rz, mat] of [
        [-4.25, 0.22, frontZ + 0.56, 0.48, 0.24, 0.34, sackWhite],
        [-4.25, 0.48, frontZ + 0.58, 0.42, 0.20, 0.30, sackRed],
        [-3.45, 0.22, frontZ + 0.56, 0.46, 0.22, 0.34, sackRed],
        [-3.85, 0.48, frontZ + 0.58, 0.48, 0.20, 0.32, sackWhite],
      ] as [number, number, number, number, number, number, THREE.Material][]) {
        const sk = new THREE.Mesh(new THREE.DodecahedronGeometry(1.0, 1).scale(rx, ry, rz), mat);
        sk.position.set(sx, floorY + sy, sz);
        sk.castShadow = true;
        g.add(sk);
      }
      const tx = 4.65, tz = frontZ + 0.95;
      const deck = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.08, 0.68), trolleyBlue);
      deck.position.set(tx, floorY + 0.16, tz);
      for (const hz of [-0.28, 0.28]) {
        const hPost = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.86, 6), mats.steelRailing);
        hPost.position.set(tx + 0.48, floorY + 0.58, tz + hz);
        g.add(hPost);
      }
      const hBar = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.60, 6).rotateX(Math.PI / 2), mats.steelRailing);
      hBar.position.set(tx + 0.48, floorY + 1.0, tz);
      const tLoad = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.44, 0.50), boxBrown);
      tLoad.position.set(tx - 0.08, floorY + 0.42, tz);
      g.add(deck, hBar, tLoad);
    }

    // Wide framed black outdoor LED display screen mounted directly above the 2F portico!
    const ledFrame = new THREE.Mesh(new THREE.BoxGeometry(15.6, 7.4, 1.3), finMat);
    ledFrame.position.set(0, 14.5, faceZ + side * 1.15);
    ledFrame.castShadow = true;
    const ledPanel = new THREE.Mesh(new THREE.PlaneGeometry(14.6, 6.4), ledScreenMat);
    ledPanel.position.set(0, 14.5, faceZ + side * 1.82);
    if (side === -1) ledPanel.rotation.y = Math.PI;
    g.add(ledFrame, ledPanel);
  };
  buildLibPortal(1);  // South face: 2F entrance + monumental 1F->2F grand staircase
  buildLibPortal(-1); // North face: 2F entrance + monumental 1F->2F grand staircase + walk-in south-facing under-stair China Post & Telecom!

  // --- Signature 3-tier Engraved Movable-Type Plinth & Confucius Horse-Cart Bronze Sculpture (east lawn island per video k09/k10!) ---
  const buildSculpture = (sx: number, sz: number, faceDir: number, scaleXYZ: [number, number, number] = [1, 1, 1]) => {
    const sg = new THREE.Group();
    sg.position.set(sx, 0.22, sz);
    sg.scale.set(scaleXYZ[0], scaleXYZ[1], scaleXYZ[2]);
    if (faceDir < 0) sg.rotation.y = Math.PI;

    // Real 3-tier carved stone movable-type blocks straight from uploaded photo (split into 3 authentic UV bands!)
    const tiers = [
      { w: 28.0, h: 0.65, d: 3.4, y: 0.32, vOff: 0.0 },
      { w: 25.0, h: 0.62, d: 2.6, y: 0.96, vOff: 0.33 },
      { w: 22.0, h: 0.58, d: 1.9, y: 1.56, vOff: 0.66 },
    ];
    for (const tr of tiers) {
      const t = loadPhotoTex('./textures/lib_plinth_strip.jpg', aniso);
      t.repeat.set(1, 0.34);
      t.offset.set(0, tr.vOff);
      const tMat = new THREE.MeshStandardMaterial({ map: t, roughness: 0.80, metalness: 0.02 });
      const m = new THREE.Mesh(new THREE.BoxGeometry(tr.w, tr.h, tr.d), [
        mats.curbStone, mats.curbStone, mats.plazaGranite, mats.curbStone, tMat, tMat,
      ]);
      m.position.y = tr.y;
      m.castShadow = true;
      m.receiveShadow = true;
      sg.add(m);
    }

    // Thick 6-layer extruded 3D bronze sculptural relief plates from exact photo silhouettes
    const baseY = 1.85;
    const addBronzeSculpt = (
      url: string,
      cx: number,
      wWorld: number,
      hWorld: number,
      thickness: number
    ) => {
      const tex = loadPhotoTex(url, aniso);
      const outerMat = new THREE.MeshStandardMaterial({
        map: tex,
        alphaTest: 0.45,
        roughness: 0.46,
        metalness: 0.42,
        side: THREE.DoubleSide,
      });
      const coreMat = new THREE.MeshStandardMaterial({
        map: tex,
        color: 0x8d8886,
        alphaTest: 0.45,
        roughness: 0.52,
        metalness: 0.42,
        side: THREE.DoubleSide,
      });
      const layers = 6;
      const geo = new THREE.PlaneGeometry(wWorld, hWorld);
      for (let i = 0; i < layers; i++) {
        const zOff = (i / (layers - 1) - 0.5) * thickness;
        const isEdge = i === 0 || i === layers - 1;
        const m = new THREE.Mesh(geo, isEdge ? outerMat : coreMat);
        m.position.set(cx, baseY + hWorld * 0.5 - 0.03, zOff);
        m.castShadow = isEdge;
        m.receiveShadow = isEdge;
        sg.add(m);
      }
    };

    // Exact proportions & horizontal layout from lib_sculpt_crop.png (x in world meters on 22m top plinth)
    addBronzeSculpt('./textures/lib_sculpture_cart.png', -6.35, 6.75, 3.15, 0.22);
    addBronzeSculpt('./textures/lib_sculpture_confucius.png', -1.25, 2.08, 3.74, 0.16);
    addBronzeSculpt('./textures/lib_sculpture_d1.png', 3.45, 1.75, 3.38, 0.16);
    addBronzeSculpt('./textures/lib_sculpture_d2.png', 5.35, 1.86, 3.38, 0.16);
    addBronzeSculpt('./textures/lib_sculpture_d3.png', 8.45, 1.95, 3.58, 0.16);

    g.add(sg);
  };
  // Positioned dead-center straight in front of the Library south grand staircase (world 24.5, 197.0)!
  buildSculpture(0, d * 0.5 + 17.5, 1, [1, 1, 1]);

  // Parapet + central dark glass skylight atrium
  addFlatRoofParapet(g, w, d, h, mats, 1.4, 0.85, finMat);
  const atriumFrame = new THREE.Mesh(new THREE.BoxGeometry(19.5, 1.6, 19.5), mats.darkRoofMetal);
  atriumFrame.position.set(0, h + 0.65, 0);
  const atriumGlass = new THREE.Mesh(new THREE.BoxGeometry(17.5, 0.4, 17.5), mats.glassAtrium);
  atriumGlass.position.set(0, h + 1.48, 0);
  g.add(atriumFrame, atriumGlass);
  for (let i = -3; i <= 3; i++) {
    const barX = new THREE.Mesh(new THREE.BoxGeometry(17.8, 0.55, 0.28), mats.steelRailing);
    barX.position.set(0, h + 1.58, i * 2.5);
    const barZ = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.55, 17.8), mats.steelRailing);
    barZ.position.set(i * 2.5, h + 1.58, 0);
    g.add(barX, barZ);
  }

  // 4 Quadrant rooftop stair/elevator penthouses
  addPenthouse(g, -18, h, -17, 7.5, 4.2, 6.5, mats.coolGreyWall, mats.concreteRoof);
  addPenthouse(g, 18, h, -17, 7.5, 4.2, 6.5, mats.coolGreyWall, mats.concreteRoof);
  addPenthouse(g, -18, h, 17, 7.5, 4.2, 6.5, mats.coolGreyWall, mats.concreteRoof);
  addPenthouse(g, 18, h, 17, 7.5, 4.2, 6.5, mats.coolGreyWall, mats.concreteRoof);

  // Signature wide-spaced traditional crimson hollow-frame rooftop characters: 圖    書    館 (BOTH N & S!)
  const makeCharFrame = (ch: string) => {
    const cc = document.createElement('canvas');
    cc.width = 256; cc.height = 256;
    const cctx = cc.getContext('2d')!;
    cctx.clearRect(0, 0, 256, 256);
    cctx.strokeStyle = '#9e262b';
    cctx.lineWidth = 10;
    cctx.strokeRect(18, 18, 220, 220);
    cctx.fillStyle = '#a82228';
    cctx.textAlign = 'center'; cctx.textBaseline = 'middle';
    cctx.font = '900 185px "STKaiti", "KaiTi", "Noto Sans SC", serif';
    cctx.fillText(ch, 128, 136);
    const t = new THREE.CanvasTexture(cc);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = aniso;
    return new THREE.MeshStandardMaterial({
      map: t, transparent: true, alphaTest: 0.25, roughness: 0.35, metalness: 0.22, side: THREE.DoubleSide,
    });
  };
  const roofChars: [string, number][] = [['圖', -14.5], ['書', 0], ['館', 14.5]];
  for (const [ch, cx] of roofChars) {
    const cMat = makeCharFrame(ch);
    for (const side of [-1, 1]) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 4.4), cMat);
      m.position.set(cx, h + 3.45, side * (d * 0.5 - 0.55));
      g.add(m);
      const strut = new THREE.Mesh(new THREE.BoxGeometry(0.24, 2.5, 0.24), mats.steelRailing);
      strut.position.set(cx, h + 1.4, side * (d * 0.5 - 0.85));
      g.add(strut);
    }
  }
}

function buildSeTower(b: BuildingDef, g: THREE.Group, mats: PbrMaterialSet, aniso: number) {
  const pw = 45.0;  // wide 2-story stone-clad podium width (m)
  const pd = 24.0;  // podium depth (m)
  const ph = 9.2;   // 2-story podium height (m)
  const towerW = 32.8;
  const towerD = 18.4;
  const towerFloors = 11; // exact count above 2F podium from photo!
  const floorH = 3.23;
  const towerH = towerFloors * floorH; // ~35.53m -> total roof 44.73m
  const towerCX = -1.2;
  const towerCZ = -1.0;

  // Foundation skirt constrained under podium footprint so grand stairs & sloped planter stay unobstructed
  addSkirt(g, pw + 0.6, pd + 0.6, mats, 16.0);

  // --- Local procedural textures matching the real photo exactly ---
  // 1. Large-format light warm-grey granite panel cladding for 2F podium
  const stC = document.createElement('canvas');
  stC.width = 512; stC.height = 256;
  const stCtx = stC.getContext('2d')!;
  stCtx.fillStyle = '#c5c3bc';
  stCtx.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 4500; i++) {
    const v = 175 + ((i * 53) % 34);
    stCtx.fillStyle = `rgba(${v},${v - 1},${v - 5},0.28)`;
    stCtx.fillRect((i * 197) % 512, (i * 89) % 256, 2, 2);
  }
  stCtx.strokeStyle = 'rgba(72,70,66,0.52)';
  stCtx.lineWidth = 2;
  for (let x = 0; x <= 512; x += 64) {
    stCtx.beginPath(); stCtx.moveTo(x, 0); stCtx.lineTo(x, 256); stCtx.stroke();
  }
  for (let y = 0; y <= 256; y += 32) {
    stCtx.beginPath(); stCtx.moveTo(0, y); stCtx.lineTo(512, y); stCtx.stroke();
  }
  const stoneTex = new THREE.CanvasTexture(stC);
  stoneTex.wrapS = stoneTex.wrapT = THREE.RepeatWrapping;
  stoneTex.colorSpace = THREE.SRGBColorSpace;
  stoneTex.anisotropy = aniso;
  stoneTex.repeat.set(3, 1);
  const podiumStoneMat = new THREE.MeshStandardMaterial({
    map: stoneTex, roughness: 0.78, metalness: 0.04,
  });

  // 2. Crisp white-mullion grid windows (podium 1F/2F)
  const makeGridWinTex = (frosted: boolean) => {
    const wc = document.createElement('canvas');
    wc.width = 256; wc.height = 128;
    const wctx = wc.getContext('2d')!;
    const grad = wctx.createLinearGradient(0, 0, 0, 128);
    if (frosted) {
      grad.addColorStop(0, '#cfd8dc');
      grad.addColorStop(0.5, '#dde4e6');
      grad.addColorStop(1, '#c2cdd2');
    } else {
      grad.addColorStop(0, '#3e5361');
      grad.addColorStop(0.5, '#587180');
      grad.addColorStop(1, '#314450');
    }
    wctx.fillStyle = grad;
    wctx.fillRect(0, 0, 256, 128);
    // subtle sky reflections
    if (!frosted) {
      wctx.fillStyle = 'rgba(205,225,238,0.18)';
      wctx.beginPath();
      wctx.moveTo(20, 128); wctx.lineTo(95, 0); wctx.lineTo(135, 0); wctx.lineTo(60, 128);
      wctx.fill();
    }
    wctx.strokeStyle = '#e8ecee';
    wctx.lineWidth = 6;
    wctx.strokeRect(3, 3, 250, 122);
    wctx.lineWidth = 4;
    for (let cx = 1; cx < 4; cx++) {
      wctx.beginPath(); wctx.moveTo((cx * 256) / 4, 0); wctx.lineTo((cx * 256) / 4, 128); wctx.stroke();
    }
    for (let cy = 1; cy < 3; cy++) {
      wctx.beginPath(); wctx.moveTo(0, (cy * 128) / 3); wctx.lineTo(256, (cy * 128) / 3); wctx.stroke();
    }
    const t = new THREE.CanvasTexture(wc);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = aniso;
    return t;
  };
  const winDarkMat = new THREE.MeshStandardMaterial({
    map: makeGridWinTex(false), roughness: 0.22, metalness: 0.35,
  });
  const winFrostMat = new THREE.MeshStandardMaterial({
    map: makeGridWinTex(true), roughness: 0.38, metalness: 0.12,
  });

  // 3. Upper tower 11F × 8-bay grey-blue reflective curtain-wall texture
  const tc = document.createElement('canvas');
  tc.width = 512; tc.height = 512;
  const tctx = tc.getContext('2d')!;
  tctx.fillStyle = '#aeb6b9';
  tctx.fillRect(0, 0, 512, 512);
  const bayW = 512 / 8;
  const rowH = 512 / towerFloors;
  let rng = 97;
  const trnd = () => { rng = (rng * 16807) % 2147483647; return (rng - 1) / 2147483646; };
  for (let r = 0; r < towerFloors; r++) {
    const ry = r * rowH;
    // Aluminum spandrel band across top of row
    tctx.fillStyle = '#c9cdcc';
    tctx.fillRect(0, ry, 512, rowH * 0.26);
    tctx.fillStyle = '#9ea5a6';
    tctx.fillRect(0, ry + rowH * 0.22, 512, 2);
    // Double-glazed panes per bay
    for (let c = 0; c < 8; c++) {
      const bx = c * bayW;
      const gTop = ry + rowH * 0.26;
      const gH = rowH * 0.72;
      const tint = trnd();
      const grad = tctx.createLinearGradient(0, gTop, 0, gTop + gH);
      if (tint > 0.65) {
        grad.addColorStop(0, '#6e838c');
        grad.addColorStop(0.55, '#8fa3ab');
        grad.addColorStop(1, '#5d7179');
      } else if (tint > 0.25) {
        grad.addColorStop(0, '#5a6f78');
        grad.addColorStop(0.55, '#7c9099');
        grad.addColorStop(1, '#4d616a');
      } else {
        grad.addColorStop(0, '#4f626a');
        grad.addColorStop(0.55, '#687b83');
        grad.addColorStop(1, '#43545c');
      }
      tctx.fillStyle = grad;
      tctx.fillRect(bx + 3, gTop, bayW - 6, gH);
      // subtle interior white blinds on select panes
      if (tint > 0.74) {
        tctx.fillStyle = 'rgba(225,232,232,0.42)';
        tctx.fillRect(bx + 5, gTop + gH * 0.1, bayW - 10, gH * 0.48);
      }
      // fine vertical inner mullions (3 panes per bay)
      tctx.strokeStyle = 'rgba(225,230,232,0.72)';
      tctx.lineWidth = 1.6;
      tctx.beginPath();
      tctx.moveTo(bx + bayW * 0.33, gTop); tctx.lineTo(bx + bayW * 0.33, gTop + gH);
      tctx.moveTo(bx + bayW * 0.67, gTop); tctx.lineTo(bx + bayW * 0.67, gTop + gH);
      // crisp horizontal transom & lower guardrail rail
      tctx.moveTo(bx + 3, gTop + gH * 0.72); tctx.lineTo(bx + bayW - 3, gTop + gH * 0.72);
      tctx.stroke();
    }
  }
  const curtainTex = new THREE.CanvasTexture(tc);
  curtainTex.colorSpace = THREE.SRGBColorSpace;
  curtainTex.anisotropy = aniso;
  const curtainMat = new THREE.MeshPhysicalMaterial({
    map: curtainTex,
    roughness: 0.14,
    metalness: 0.56,
    clearcoat: 0.95,
    clearcoatRoughness: 0.05,
    envMapIntensity: 2.15,
  });

  // 4. Pale mint/sage-green monolithic shear wall material (signature left flank in photo & video k01/k03!)
  const sageMat = new THREE.MeshStandardMaterial({
    color: 0xaad0c6, roughness: 0.78, metalness: 0.04, envMapIntensity: 0.34,
  });
  const sageTrimMat = new THREE.MeshStandardMaterial({
    color: 0x93bcb1, roughness: 0.76, metalness: 0.05, envMapIntensity: 0.36,
  });

  // --- 2-Story Podium Base ---
  const podium = new THREE.Mesh(new THREE.BoxGeometry(pw, ph, pd), podiumStoneMat);
  podium.position.set(0, ph * 0.5, 0);
  podium.castShadow = true;
  podium.receiveShadow = true;
  g.add(podium);

  // Clean podium coping lip
  const podCap = new THREE.Mesh(new THREE.BoxGeometry(pw + 0.5, 0.32, pd + 0.5), mats.whiteCornice);
  podCap.position.set(0, ph + 0.14, 0);
  g.add(podCap);

  // Recessed Main Entrance Lobby (left-of-center directly under 酒店实训大楼 sign!)
  const entX = -8.6;
  const entW = 11.4;
  const frontZ = pd * 0.5;
  // Real golden-amber recessed hotel lobby interior straight from uploaded photo (both stainless-steel glass door portals + central pier + lit steps!)
  const lobbyTex = loadPhotoTex('./textures/hotel_lobby_int.jpg', aniso);
  const lobbyIntMat = new THREE.MeshStandardMaterial({
    map: lobbyTex,
    emissive: 0x4c2b0a,
    emissiveMap: lobbyTex,
    emissiveIntensity: 0.52,
    roughness: 0.36,
    metalness: 0.14,
  });
  const lobbyBack = new THREE.Mesh(new THREE.PlaneGeometry(entW - 0.6, 3.85), lobbyIntMat);
  lobbyBack.position.set(entX, 1.92, frontZ + 0.08);
  g.add(lobbyBack);
  // Crisp outer brushed-steel surround + subtle clear dark reflective glass overlay
  const steelFrameMat = new THREE.MeshStandardMaterial({ color: 0xb4b8bc, roughness: 0.28, metalness: 0.78, envMapIntensity: 1.5 });
  const lobbyGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0x1c2830,
    transparent: true,
    opacity: 0.22,
    roughness: 0.08,
    metalness: 0.52,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
    envMapIntensity: 2.2,
  });
  const lobbyGlass = new THREE.Mesh(new THREE.PlaneGeometry(entW - 0.8, 3.65), lobbyGlassMat);
  lobbyGlass.position.set(entX, 1.92, frontZ + 0.16);
  g.add(lobbyGlass);
  // Twin vertical side reveals giving crisp architectural recess depth
  for (const dx of [-5.5, 5.5]) {
    const reveal = new THREE.Mesh(new THREE.BoxGeometry(0.32, 3.85, 0.5), steelFrameMat);
    reveal.position.set(entX + dx, 1.92, frontZ + 0.12);
    g.add(reveal);
  }
  // Cantilevered flat dark-grey entrance canopy
  const canopy = new THREE.Mesh(new THREE.BoxGeometry(entW + 1.4, 0.42, 3.1), mats.darkRoofMetal);
  canopy.position.set(entX, 4.12, frontZ + 1.45);
  canopy.castShadow = true;
  canopy.receiveShadow = true;
  g.add(canopy);
  // Subtle warm soffit strip under canopy
  const soffit = new THREE.Mesh(
    new THREE.PlaneGeometry(entW - 0.4, 0.32).rotateX(Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: 0xffd592 })
  );
  soffit.position.set(entX, 3.88, frontZ + 1.3);
  g.add(soffit);
  // 2F band window above entrance canopy
  const entWin2 = new THREE.Mesh(new THREE.PlaneGeometry(entW - 0.6, 2.5), winDarkMat);
  entWin2.position.set(entX, 6.05, frontZ + 0.14);
  g.add(entWin2);

  // Red raised 3D podium fascia sign: 酒店实训大楼 (sized strictly inside piers -14.7..-2.5!)
  const fasciaSign = createFloatingTextSign('酒店实训大楼', '#b92026', null, 130, 10.2, 1.95, aniso);
  fasciaSign.position.set(entX, 8.15, frontZ + 0.28);
  g.add(fasciaSign);

  // Right-side 1F & 2F grid-mullion windows across the 4 podium bays (x = -1.5 .. +21.0)
  for (let bi = 0; bi < 4; bi++) {
    const bx = 0.8 + bi * 5.6;
    const w1 = new THREE.Mesh(new THREE.PlaneGeometry(4.9, 2.9), bi === 1 || bi === 2 ? winFrostMat : winDarkMat);
    w1.position.set(bx, 2.05, frontZ + 0.12);
    const w2 = new THREE.Mesh(new THREE.PlaneGeometry(4.9, 2.6), winDarkMat);
    w2.position.set(bx, 6.05, frontZ + 0.12);
    g.add(w1, w2);
  }
  // Small left-edge 2F window left of entrance
  const wLeft2 = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 2.6), winDarkMat);
  wLeft2.position.set(-16.8, 6.05, frontZ + 0.12);
  g.add(wLeft2);

  // Protruding slender vertical stone pilasters across podium front (2F piers rising slightly past parapet)
  for (const px of [-14.7, -2.5, 3.6, 9.2, 14.8, 20.6]) {
    const pil = new THREE.Mesh(new THREE.BoxGeometry(0.46, ph + 0.85, 0.58), podiumStoneMat);
    pil.position.set(px, (ph + 0.85) * 0.5, frontZ + 0.24);
    pil.castShadow = true;
    g.add(pil);
    // small square cap detail matching photo
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.22, 0.72), mats.whiteCornice);
    cap.position.set(px, ph + 0.85, frontZ + 0.24);
    g.add(cap);
  }

  // --- Full-Width South Grand Granite Staircase & Sloped Shrub Planter ---
  const terraceD = 4.6;
  const terrace = new THREE.Mesh(new THREE.BoxGeometry(pw + 1.2, 3.6, terraceD), mats.plazaGranite);
  terrace.position.set(0, -1.78, frontZ + terraceD * 0.5);
  terrace.receiveShadow = true;
  g.add(terrace);

  const risers = 9;
  for (let s = 0; s < risers; s++) {
    const sy = -0.18 - s * 0.24;
    const sz = frontZ + terraceD + 0.25 + s * 0.48;
    const step = new THREE.Mesh(new THREE.BoxGeometry(pw + 1.2, 2.8, 0.52), mats.curbStone);
    step.position.set(0, sy - 1.32, sz);
    step.receiveShadow = true;
    g.add(step);
  }
  // Sloped stone-edged shrub planter dividing the stairs right-of-center (x = +3.2)
  const pSlopeGroup = new THREE.Group();
  pSlopeGroup.position.set(3.2, -1.15, frontZ + terraceD + 2.25);
  pSlopeGroup.rotation.x = 0.44;
  const pFrame = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.72, 4.9), podiumStoneMat);
  const pShrub = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.48, 4.4), mats.hedgeBurgundy);
  pShrub.position.y = 0.34;
  pSlopeGroup.add(pFrame, pShrub);
  g.add(pSlopeGroup);
  // Subtle left/right cheek curbs flanking grand stairs
  for (const sx of [-pw * 0.5 - 0.55, pw * 0.5 + 0.55]) {
    const curb = new THREE.Mesh(new THREE.BoxGeometry(0.6, 2.2, 5.2), podiumStoneMat);
    curb.position.set(sx, -1.1, frontZ + terraceD + 2.4);
    g.add(curb);
  }

  // --- 11-Story Upper Glass Curtain-Wall Tower ---
  const shaft = new THREE.Mesh(new THREE.BoxGeometry(towerW, towerH, towerD), [
    podiumStoneMat,
    sageMat,
    mats.concreteRoof,
    mats.concreteRoof,
    curtainMat,
    curtainMat,
  ]);
  shaft.position.set(towerCX, ph + towerH * 0.5, towerCZ);
  shaft.castShadow = true;
  shaft.receiveShadow = true;
  g.add(shaft);

  // 9 real 3D projecting vertical structural pilasters dividing the 8 glass bays (South + North)
  const tFrontZ = towerCZ + towerD * 0.5;
  const tBackZ = towerCZ - towerD * 0.5;
  for (let i = 0; i <= 8; i++) {
    const mx = towerCX - towerW * 0.5 + (towerW * i) / 8;
    const pil = new THREE.Mesh(new THREE.BoxGeometry(0.42, towerH, 0.44), mats.whiteCornice);
    pil.position.set(mx, ph + towerH * 0.5, tFrontZ + 0.16);
    pil.castShadow = true;
    const pilN = pil.clone();
    pilN.position.z = tBackZ - 0.16;
    g.add(pil, pilN);
  }
  // 11 real 3D horizontal white-grey floor spandrel ledges across South face
  for (let f = 1; f <= towerFloors; f++) {
    const ly = ph + f * floorH - 0.12;
    const sp = new THREE.Mesh(new THREE.BoxGeometry(towerW + 0.3, 0.32, 0.34), mats.whiteCornice);
    sp.position.set(towerCX, ly, tFrontZ + 0.12);
    g.add(sp);
  }

  // Signature pale sage-green monolithic shear wall on the LEFT (-X) flank with stepped cornice!
  const wallX = towerCX - towerW * 0.5 - 2.2;
  const leftWing = new THREE.Mesh(new THREE.BoxGeometry(4.6, towerH + 0.85, towerD + 0.8), sageMat);
  leftWing.position.set(wallX, ph + (towerH + 0.85) * 0.5, towerCZ);
  leftWing.castShadow = true;
  leftWing.receiveShadow = true;
  g.add(leftWing);
  // 3-step horizontal cornice crown molding wrapping the top of the sage-green wing
  for (let ci = 0; ci < 3; ci++) {
    const cw = 4.9 + ci * 0.42;
    const cd = towerD + 1.1 + ci * 0.42;
    const trim = new THREE.Mesh(new THREE.BoxGeometry(cw, 0.32, cd), sageTrimMat);
    trim.position.set(wallX - ci * 0.15, ph + towerH + 0.15 + ci * 0.42, towerCZ);
    g.add(trim);
  }

  // --- Exposed Cantilevered Roof Steel Warren Truss & Crimson University Signage ---
  const roofY = ph + towerH; // 44.73m
  const trussH = 2.95;
  const trussFrontZ = tFrontZ + 1.05;
  const trussW = towerW + 4.8;
  const trussCX = towerCX - 1.4;

  // Flat dark-grey overhang canopy slab at top of truss
  const roofSlab = new THREE.Mesh(new THREE.BoxGeometry(trussW + 1.2, 0.42, 3.6), mats.coolGreyWall);
  roofSlab.position.set(trussCX, roofY + trussH + 0.12, tFrontZ + 0.4);
  roofSlab.castShadow = true;
  g.add(roofSlab);

  // Truss top & bottom horizontal steel chords
  const chordGeo = new THREE.BoxGeometry(trussW, 0.22, 0.22);
  const botChord = new THREE.Mesh(chordGeo, mats.steelRailing);
  botChord.position.set(trussCX, roofY + 0.18, trussFrontZ);
  const topChord = botChord.clone();
  topChord.position.y = roofY + trussH - 0.18;
  g.add(botChord, topChord);

  // Diagonal Warren truss struts clearly visible on the top-left corner above sage wing!
  const trussBays = 10;
  const baySpan = trussW / trussBays;
  const diagLen = Math.hypot(baySpan, trussH - 0.35);
  const diagAngle = Math.atan2(trussH - 0.35, baySpan);
  for (let i = 0; i <= trussBays; i++) {
    const px = trussCX - trussW * 0.5 + i * baySpan;
    const vPost = new THREE.Mesh(new THREE.BoxGeometry(0.18, trussH, 0.18), mats.steelRailing);
    vPost.position.set(px, roofY + trussH * 0.5, trussFrontZ);
    g.add(vPost);
    if (i < trussBays) {
      const diag = new THREE.Mesh(new THREE.BoxGeometry(diagLen, 0.15, 0.15), mats.steelRailing);
      diag.position.set(px + baySpan * 0.5, roofY + trussH * 0.5, trussFrontZ);
      diag.rotation.z = i % 2 === 0 ? diagAngle : -diagAngle;
      g.add(diag);
    }
  }

  // Steel horizontal backing rails cleanly behind rooftop crimson letters
  for (const ry of [roofY + trussH + 1.3, roofY + trussH + 3.1]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(26.5, 0.12, 0.12), mats.steelRailing);
    rail.position.set(towerCX + 2.6, ry, trussFrontZ - 0.18);
    g.add(rail);
  }
  for (const sx of [-9.0, -2.0, 5.0, 12.0]) {
    const st = new THREE.Mesh(new THREE.BoxGeometry(0.14, 3.6, 0.14), mats.steelRailing);
    st.position.set(towerCX + sx, roofY + trussH + 1.8, trussFrontZ - 0.22);
    g.add(st);
  }

  // Official circular crimson-red school emblem recolored directly from emblem.jpg!
  const emblemMat = new THREE.MeshStandardMaterial({
    map: loadPhotoTex('./textures/hotel_emblem_red.png', aniso),
    transparent: true,
    alphaTest: 0.35,
    roughness: 0.32,
    metalness: 0.14,
    side: THREE.DoubleSide,
  });
  const emblem = new THREE.Mesh(new THREE.CircleGeometry(2.35, 36), emblemMat);
  emblem.position.set(towerCX - 13.0, roofY + trussH + 2.85, trussFrontZ + 0.18);
  g.add(emblem);

  // Crimson bilingual university sign: 重庆旅游职业学院 + English subtitle
  const roofSign = createHotelRoofSign(26.5, 4.4, aniso);
  roofSign.position.set(towerCX + 3.0, roofY + trussH + 2.65, trussFrontZ + 0.20);
  g.add(roofSign);
  // Subtle rooftop elevator penthouse behind truss
  addPenthouse(g, towerCX + 8.0, roofY, towerCZ - 2.0, 9.5, 3.8, 7.2, mats.coolGreyWall, mats.concreteRoof);
}

function buildAuditorium(b: BuildingDef, g: THREE.Group, mats: PbrMaterialSet, aniso: number) {
  const { w, d, height: h } = b;
  addSkirt(g, w + 14, d + 16, mats, 6.0);

  // Rear rectangular main hall (windows on all 4 facades!) — 餐饮实训室
  const main = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [
    mats.coralEndWall,
    mats.coralEndWall,
    mats.concreteRoof,
    mats.concreteRoof,
    mats.teachingFacade,
    mats.teachingFacade,
  ]);
  main.position.y = h * 0.5;
  main.castShadow = true;
  main.receiveShadow = true;
  g.add(main);
  addFlatRoofParapet(g, w, d, h, mats, 1.0, 0.65, mats.whiteCornice);

  // Iconic open-grid white concrete rooftop pergola trellis (zoom_audit.png exact!)
  addPergola(g, 0, h + 0.1, -1, w - 2, d - 2, 2.6, 18, mats.whiteCornice);

  if (b.extra?.wallSign) {
    const ws = createFloatingTextSign(b.extra.wallSign, '#b91f24', null, 112, 18, 4.2, aniso);
    ws.position.set(0, h + 4.1, d * 0.5 - 0.5);
    g.add(ws);
  }

  // Sweeping convex 3-story semicircular curved south atrium drum!
  const drumR = 26;
  const drumH = 13.5;
  const arcGeo = new THREE.CylinderGeometry(drumR, drumR, drumH, 28, 1, false, -0.78, 1.56);
  const drum = new THREE.Mesh(arcGeo, mats.glassCurtain);
  drum.position.set(3, drumH * 0.5, d * 0.5 - 14);
  drum.castShadow = true;
  drum.receiveShadow = true;
  g.add(drum);

  // Curved white concrete horizontal balcony bands + roof rim wrapping south drum
  for (const ry of [0.3, 4.6, 9.0, drumH + 0.1]) {
    const bandGeo = new THREE.CylinderGeometry(drumR + 0.85, drumR + 0.85, 0.9, 28, 1, true, -0.82, 1.64);
    const band = new THREE.Mesh(bandGeo, mats.whiteCornice);
    band.position.set(3, ry, d * 0.5 - 14);
    band.material = mats.whiteCornice.clone();
    band.material.side = THREE.DoubleSide;
    band.castShadow = true;
    g.add(band);
  }
  const drumRoof = new THREE.Mesh(
    new THREE.CylinderGeometry(drumR + 0.6, drumR + 0.6, 0.6, 28, 1, false, -0.8, 1.6),
    mats.concreteRoof
  );
  drumRoof.position.set(3, drumH + 0.25, d * 0.5 - 14);
  g.add(drumRoof);

  // East 2-story annex block (zoom_audit.png)
  const annex = new THREE.Mesh(new THREE.BoxGeometry(10, 9.5, d + 4), mats.coolGreyWall);
  annex.position.set(w * 0.5 + 5.2, 4.75, 2);
  annex.castShadow = true;
  annex.receiveShadow = true;
  g.add(annex);
}

function buildTeachingWing(b: BuildingDef, g: THREE.Group, mats: PbrMaterialSet, solarAnchors: SolarAnchor[], worldMat: THREE.Matrix4, aniso: number) {
  const { w, d, height: h } = b;
  addSkirt(g, w, d, mats, 6.0);

  // Core grey/maroon facade volume (gaokao_static_thumb.jpg exact palette for 第一/二/三教学楼!)
  const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [
    mats.coolGreyWall,
    mats.maroonTile,
    mats.concreteRoof,
    mats.concreteRoof,
    mats.teachingFacade,
    mats.teachingFacade,
  ]);
  body.position.y = h * 0.5;
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);

  // White square-tile horizontal & diagonal cornice bands on maroon west gable (gaokao_static_thumb.jpg!)
  for (let f = 1; f <= 4; f++) {
    const band = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.62, d + 0.5), mats.whiteCornice);
    band.position.set(-w * 0.5 - 0.12, f * 3.75, 0);
    g.add(band);
  }
  const diag = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.72, d * 0.92), mats.whiteCornice);
  diag.position.set(-w * 0.5 - 0.16, h * 0.72, 0);
  diag.rotation.x = 0.24;
  g.add(diag);

  // Sawtooth recessed vertical concrete fin bays + bronze perforated louver pilasters on South facade
  for (let i = 0; i < 6; i++) {
    const bx = -w * 0.5 + 4.8 + i * ((w - 9.6) / 5);
    const fin = new THREE.Mesh(new THREE.BoxGeometry(1.15, h - 0.6, 2.0), mats.coolGreyWall);
    fin.position.set(bx, h * 0.5, d * 0.5 + 0.75);
    fin.castShadow = true;
    g.add(fin);
    if (i % 2 === 0 || i === 5) {
      const lv = new THREE.Mesh(new THREE.BoxGeometry(2.0, h - 1.2, 0.5), mats.bronzeLouver);
      lv.position.set(bx + 1.0, h * 0.5, d * 0.5 + 1.5);
      lv.castShadow = true;
      g.add(lv);
    }
  }

  // East corner bronze pilaster tower
  const eastCorner = new THREE.Mesh(new THREE.BoxGeometry(3.4, h + 1.4, 3.6), mats.bronzeLouver);
  eastCorner.position.set(w * 0.5 - 1.5, (h + 1.4) * 0.5, d * 0.5 - 1.5);
  g.add(eastCorner);

  addFlatRoofParapet(g, w, d, h, mats, 1.0, 0.6, mats.coolGreyWall);
  addPergola(g, w * 0.22, h, 0, w * 0.34, d * 0.7, 2.2, 6, mats.whiteCornice);
  addPenthouse(g, w * 0.28, h, -3, 6.2, 3.8, 5.2, mats.coolGreyWall, mats.concreteRoof);

  if (b.extra?.gableSign) {
    const gsign = createFloatingTextSign(b.extra.gableSign, '#1f2328', null, 96, 3.4, 11.2, aniso, true);
    gsign.position.set(w * 0.5 + 0.14, h * 0.55, -2.0);
    gsign.rotation.y = Math.PI / 2;
    g.add(gsign);
    const banner = createRedBanner('修己明志 精艺济用', 1.15, 11.5, aniso);
    banner.position.set(w * 0.5 + 0.18, h * 0.45, d * 0.42);
    banner.rotation.y = Math.PI / 2;
    g.add(banner);
  }

  if (b.solar) {
    const tmp = new THREE.Vector3();
    const cols = Math.floor((w - 14) / 5.5);
    for (let k = 0; k < cols; k++) {
      tmp.set(-w * 0.38 + k * 5.5, h + 0.1, -d * 0.18).applyMatrix4(worldMat);
      solarAnchors.push({ x: tmp.x, y: tmp.y, z: tmp.z, rotY: rotYFromCw(b.rotDeg) });
    }
  }
}

function buildDormSlab(
  b: BuildingDef,
  g: THREE.Group,
  mats: PbrMaterialSet,
  solarAnchors: SolarAnchor[],
  acAnchors: AcAnchor[],
  worldMat: THREE.Matrix4,
  variant: 'warm' | 'blue' | 'east' = 'warm'
) {
  const { w, d, height: h } = b;
  addSkirt(g, w, d, mats, 6.5);
  const fMat = variant === 'blue' ? mats.dormBlueFacade : variant === 'east' ? mats.dormEastFacade : mats.dormFacade;
  const endMat = variant === 'blue' ? mats.coolGreyWall : variant === 'east' ? mats.maroonTile : mats.coralEndWall;

  const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [
    endMat, endMat, mats.concreteRoof, mats.concreteRoof, fMat, fMat,
  ]);
  body.position.y = h * 0.5;
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);

  // Recessed vertical stairwell cutout louvers + slot windows on both gable ends (±w/2, matches 依仁苑 photo!)
  for (const sx of [-1, 1]) {
    const gx = sx * (w * 0.5 + 0.04);
    const stairBand = new THREE.Mesh(new THREE.BoxGeometry(0.14, h - 1.2, 2.2), mats.whiteCornice);
    stairBand.position.set(gx, h * 0.5, 0.4);
    g.add(stairBand);
    const flCount = Math.max(4, b.floors);
    for (let f = 0; f < flCount; f++) {
      const fy = ((f + 0.55) / flCount) * h;
      const opening = new THREE.Mesh(new THREE.BoxGeometry(0.22, (h / flCount) * 0.44, 1.45), mats.glassCurtain);
      opening.position.set(gx, fy, 0.4);
      const sill = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.14, 1.75), mats.coolGreyWall);
      sill.position.set(gx, fy - (h / flCount) * 0.25, 0.4);
      const slit = new THREE.Mesh(new THREE.BoxGeometry(0.18, (h / flCount) * 0.36, 0.65), mats.glassCurtain);
      slit.position.set(gx, fy, -d * 0.26);
      g.add(opening, sill, slit);
    }
  }

  // Ground-floor recessed lobby entrance awning + steps on south face
  const canopy = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.34, 2.2), mats.whiteCornice);
  canopy.position.set(0, 3.35, d * 0.5 + 1.05);
  canopy.castShadow = true;
  const doorGlass = new THREE.Mesh(new THREE.BoxGeometry(4.8, 2.8, 0.25), mats.glassCurtain);
  doorGlass.position.set(0, 1.5, d * 0.5 + 0.08);
  const entryStep = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.32, 1.8), mats.curbStone);
  entryStep.position.set(0, 0.16, d * 0.5 + 0.9);
  g.add(canopy, doorGlass, entryStep);

  // Collect exterior split-AC condenser anchors along south & north window bays
  const acTmp = new THREE.Vector3();
  const baseRot = rotYFromCw(b.rotDeg);
  const bays = 6;
  const bayW = w / bays;
  const flH = h / b.floors;
  for (let f = 1; f < b.floors; f++) {
    const ly = f * flH + 1.05;
    for (let bi = 0; bi < bays; bi++) {
      if ((f + bi) % 2 === 0 && bi > 0 && bi < bays - 1) continue; // subtle varied occupancy
      const lx = -w * 0.5 + (bi + 0.18) * bayW;
      acTmp.set(lx, ly, d * 0.5 + 0.32).applyMatrix4(worldMat);
      acAnchors.push({ x: acTmp.x, y: acTmp.y, z: acTmp.z, rotY: baseRot });
      acTmp.set(lx, ly, -d * 0.5 - 0.32).applyMatrix4(worldMat);
      acAnchors.push({ x: acTmp.x, y: acTmp.y, z: acTmp.z, rotY: baseRot + Math.PI });
    }
  }

  // Protruding stairwell towers on roof/facade (visible in q_mid.png!)
  addPenthouse(g, -w * 0.28, h, -d * 0.2, 5.2, 3.4, 5.0, mats.coolGreyWall, mats.concreteRoof);
  addPenthouse(g, w * 0.28, h, -d * 0.2, 5.2, 3.4, 5.0, mats.coolGreyWall, mats.concreteRoof);
  addFlatRoofParapet(g, w, d, h, mats, 0.9, 0.55, mats.coolGreyWall);

  // Rooftop solar water heater banks facing south
  if (b.solar) {
    const tmp = new THREE.Vector3();
    const cols = Math.floor((w - 10) / 5.2);
    for (let row = 0; row < 2; row++) {
      for (let c = 0; c < cols; c++) {
        const lx = -w * 0.5 + 7 + c * 5.2;
        const lz = -d * 0.2 + row * 6.5 + 2.5;
        tmp.set(lx, h + 0.1, lz).applyMatrix4(worldMat);
        solarAnchors.push({ x: tmp.x, y: tmp.y, z: tmp.z, rotY: rotYFromCw(b.rotDeg) });
      }
    }
  }
}

function createCanteenGridGlassTex(cols: number, rows: number, aniso: number, withLights = true): THREE.CanvasTexture {
  const W = 512;
  const H = 256;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d')!;
  // Deep sky-tinted dark dining hall glass gradient
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, '#3a556e');
  grad.addColorStop(0.45, '#1e2c3a');
  grad.addColorStop(1, '#121922');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // Subtle interior dining hall fluorescent ceiling strips & silhouettes
  if (withLights) {
    ctx.strokeStyle = 'rgba(232, 240, 248, 0.50)';
    ctx.lineWidth = 4;
    for (let i = 0; i < 6; i++) {
      const lx = 36 + i * (W / 5.6);
      ctx.beginPath();
      ctx.moveTo(lx - 18, 12);
      ctx.lineTo(lx + 24, 92);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(195, 204, 212, 0.16)';
    ctx.fillRect(0, H * 0.72, W, H * 0.28);
  }

  // Crisp white exterior window grid mullions matching photo
  ctx.strokeStyle = '#e8ecef';
  ctx.lineWidth = 5;
  for (let i = 0; i <= cols; i++) {
    const x = (i * W) / cols;
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
  }
  for (let j = 0; j <= rows; j++) {
    const y = (j * H) / rows;
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = aniso;
  return tex;
}

function buildBlueGym(b: BuildingDef, g: THREE.Group, mats: PbrMaterialSet, aniso: number) {
  // 1:1 食堂 (学生活动中心 · 学生食堂 · 筷乐食间) rebuilt from user's real photo!
  const { w, d } = b; // w = 66, d = 36
  const fz = d * 0.5; // +18 south main facade line
  addSkirt(g, w, d, mats, 10.0);

  // Calibrated real architectural materials
  const charcoalMat = new THREE.MeshStandardMaterial({
    color: 0x4b5159, roughness: 0.84, metalness: 0.05, envMapIntensity: 0.30,
  });
  const whiteWallMat = new THREE.MeshStandardMaterial({
    color: 0xd9dde2, roughness: 0.74, metalness: 0.03, envMapIntensity: 0.32,
  });
  const slabLightMat = new THREE.MeshStandardMaterial({
    color: 0xc2c7cc, roughness: 0.76, metalness: 0.04, envMapIntensity: 0.30,
  });
  const soffitDarkMat = new THREE.MeshStandardMaterial({
    color: 0x262d36, roughness: 0.86, metalness: 0.08, envMapIntensity: 0.25,
  });
  const copingDarkMat = new THREE.MeshStandardMaterial({
    color: 0x353b42, roughness: 0.62, metalness: 0.35, envMapIntensity: 0.65,
  });
  const crimsonFrameMat = new THREE.MeshStandardMaterial({
    color: 0xaa1d28, roughness: 0.42, metalness: 0.14, envMapIntensity: 0.48,
  });
  const umbrellaMat = new THREE.MeshStandardMaterial({
    color: 0x8a2c38, roughness: 0.78, metalness: 0.0, side: THREE.DoubleSide, envMapIntensity: 0.25,
  });
  const railingMat = new THREE.MeshStandardMaterial({
    color: 0xd8dee4, roughness: 0.30, metalness: 0.72, envMapIntensity: 1.35,
  });
  const glassWideMat = new THREE.MeshPhysicalMaterial({
    map: createCanteenGridGlassTex(6, 3, aniso, true),
    roughness: 0.12,
    metalness: 0.48,
    clearcoat: 0.92,
    clearcoatRoughness: 0.06,
    envMapIntensity: 1.85,
  });
  const glassPavilionMat = new THREE.MeshPhysicalMaterial({
    map: createCanteenGridGlassTex(7, 2, aniso, true),
    roughness: 0.10,
    metalness: 0.52,
    clearcoat: 0.95,
    clearcoatRoughness: 0.05,
    envMapIntensity: 1.95,
  });
  const darkWindowGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0x1b2b3b,
    roughness: 0.10,
    metalness: 0.70,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
    envMapIntensity: 2.05,
  });

  // Helper: continuous vertical picket balustrade railing
  const addRailingSegment = (p1x: number, p1z: number, p2x: number, p2z: number, baseY: number, rh = 1.15) => {
    const dx = p2x - p1x;
    const dz = p2z - p1z;
    const len = Math.hypot(dx, dz);
    const rg = new THREE.Group();
    rg.position.set((p1x + p2x) * 0.5, baseY, (p1z + p2z) * 0.5);
    rg.rotation.y = Math.atan2(dx, dz) - Math.PI / 2;
    const topBar = new THREE.Mesh(new THREE.BoxGeometry(len, 0.08, 0.08), railingMat);
    topBar.position.y = rh;
    const botBar = new THREE.Mesh(new THREE.BoxGeometry(len, 0.06, 0.06), railingMat);
    botBar.position.y = 0.12;
    rg.add(topBar, botBar);
    const count = Math.max(2, Math.floor(len / 0.34));
    for (let i = 0; i <= count; i++) {
      const px = -len * 0.5 + (len * i) / count;
      const isPost = i === 0 || i === count || i % 7 === 0;
      const pick = new THREE.Mesh(
        new THREE.BoxGeometry(isPost ? 0.07 : 0.03, isPost ? rh : rh - 0.12, isPost ? 0.07 : 0.03),
        railingMat
      );
      pick.position.set(px, isPost ? rh * 0.5 : 0.12 + (rh - 0.12) * 0.5, 0);
      rg.add(pick);
    }
    g.add(rg);
  };

  // --- Rear Main Volume (solid back core supporting curved front, terrace & roof) ---
  const coreH = 14.9;
  const coreRear = new THREE.Mesh(new THREE.BoxGeometry(w, coreH, d - 8.5), [
    mats.maroonTile,   // +X east flank (real maroon ceramic tile strip seen at extreme right edge!)
    whiteWallMat,      // -X west
    mats.concreteRoof, // +Y roof
    mats.concreteRoof, // -Y
    soffitDarkMat,     // +Z recessed rear interior face behind 3F open-air terrace
    whiteWallMat,      // -Z north rear
  ]);
  coreRear.position.set(0, coreH * 0.5, -4.25);
  coreRear.castShadow = true;
  coreRear.receiveShadow = true;
  g.add(coreRear);

  // Subtle rear north windows so the back doesn't look blank from campus north side
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 8; col++) {
      const wx = -24 + col * 6.8;
      const rw = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.2, 0.2), darkWindowGlassMat);
      rw.position.set(wx, 6.2 + row * 4.2, -d * 0.5 - 0.08);
      g.add(rw);
    }
  }

  // --- Base Stone Curb Steps (3 risers along the full front above dark asphalt apron) ---
  const curbMat = mats.curbStone;
  for (let s = 0; s < 3; s++) {
    const step = new THREE.Mesh(new THREE.BoxGeometry(66, 0.12, 1.35 - s * 0.36), curbMat);
    step.position.set(0, 0.14 + s * 0.11, fz + 0.55 - s * 0.18);
    step.receiveShadow = true;
    g.add(step);
  }
  const baseY = 0.42;

  // Clean dark asphalt forecourt apron raised cleanly above local ground bumps (no pale grid peek!)
  const apron = new THREE.Mesh(new THREE.BoxGeometry(70, 0.24, 11.2), mats.asphaltRoad);
  apron.position.set(0, 0.01, fz + 5.6);
  apron.receiveShadow = true;
  g.add(apron);

  // --- ZONE A: Left Curved 2F White-Grid Glass Wing + 3F Open-Air Covered Terrace (x: -33 -> -6) ---
  const segPts: [number, number][] = [
    [-33.0, fz - 5.2],
    [-26.2, fz - 2.6],
    [-19.5, fz - 1.0],
    [-12.8, fz - 0.2],
    [-6.0, fz],
  ];
  // Fill curved interior floor slab & roof soffit cleanly
  for (let i = 0; i < segPts.length - 1; i++) {
    const [x1, z1] = segPts[i];
    const [x2, z2] = segPts[i + 1];
    const mx = (x1 + x2) * 0.5;
    const mz = (z1 + z2) * 0.5;
    const dx = x2 - x1;
    const dz = z2 - z1;
    const len = Math.hypot(dx, dz) + 0.22;
    const ang = -Math.atan2(dz, dx);

    const bayG = new THREE.Group();
    bayG.position.set(mx, 0, mz);
    bayG.rotation.y = ang;

    // 1F + 2F glass curtain walls
    const depthBay = 9.0 + (fz - mz);
    const fill12 = new THREE.Mesh(new THREE.BoxGeometry(len, 10.2, depthBay), slabLightMat);
    fill12.position.set(0, 5.1, -depthBay * 0.5 - 0.15);
    fill12.castShadow = true;
    fill12.receiveShadow = true;
    bayG.add(fill12);

    const g1 = new THREE.Mesh(new THREE.PlaneGeometry(len - 0.45, 4.15), glassWideMat);
    g1.position.set(0, baseY + 2.08, 0.04);
    const g2 = new THREE.Mesh(new THREE.PlaneGeometry(len - 0.45, 4.25), glassWideMat);
    g2.position.set(0, 7.22, 0.04);
    bayG.add(g1, g2);

    // Concrete horizontal spandrel bands (between 1F/2F and above 2F)
    const sp1 = new THREE.Mesh(new THREE.BoxGeometry(len + 0.1, 0.65, 0.36), slabLightMat);
    sp1.position.set(0, 4.80, 0.08);
    const sp2 = new THREE.Mesh(new THREE.BoxGeometry(len + 0.1, 1.05, 0.46), slabLightMat);
    sp2.position.set(0, 9.95, 0.12);
    sp2.castShadow = true;
    bayG.add(sp1, sp2);

    // Structural concrete vertical column pier on left end of bay (supports 3F roof canopy too!)
    const pier = new THREE.Mesh(new THREE.BoxGeometry(0.68, 14.9, 0.62), slabLightMat);
    pier.position.set(-len * 0.5 + 0.25, 7.45, 0.12);
    pier.castShadow = true;
    pier.receiveShadow = true;
    bayG.add(pier);

    // 3F sweeping roof fascia + dark soffit ceiling overhanging the open-air terrace
    const roofDeck = new THREE.Mesh(new THREE.BoxGeometry(len + 0.4, 0.72, depthBay + 1.4), [
      slabLightMat, slabLightMat, mats.concreteRoof, soffitDarkMat, whiteWallMat, slabLightMat,
    ]);
    roofDeck.position.set(0, 14.95, -depthBay * 0.5 + 0.55);
    roofDeck.castShadow = true;
    const roofLip = new THREE.Mesh(new THREE.BoxGeometry(len + 0.45, 0.26, 0.24), copingDarkMat);
    roofLip.position.set(0, 15.32, 1.15);
    bayG.add(roofDeck, roofLip);

    // Far-left bay crimson-red secondary doorway (matches photo!)
    if (i === 1) {
      const sideDoor = new THREE.Group();
      sideDoor.position.set(-1.1, baseY, 0.12);
      for (const sx of [-1.25, 1.25]) {
        const jam = new THREE.Mesh(new THREE.BoxGeometry(0.28, 3.05, 0.34), crimsonFrameMat);
        jam.position.set(sx, 1.52, 0);
        sideDoor.add(jam);
      }
      const head = new THREE.Mesh(new THREE.BoxGeometry(2.78, 0.28, 0.34), crimsonFrameMat);
      head.position.set(0, 3.05, 0);
      sideDoor.add(head);
      bayG.add(sideDoor);
    }

    g.add(bayG);
    addRailingSegment(x1, z1 + 0.16, x2, z2 + 0.16, 10.48, 1.12);
  }

  // Two dark-maroon outdoor patio umbrellas + small café tables in front of left curved glass wing
  for (const [ux, uz] of [[-22.2, fz + 2.3], [-17.8, fz + 2.8]]) {
    const ug = new THREE.Group();
    ug.position.set(ux, 0.04, uz);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 2.55, 8), copingDarkMat);
    pole.position.y = 1.28;
    const canopy = new THREE.Mesh(new THREE.ConeGeometry(2.05, 0.62, 8), umbrellaMat);
    canopy.position.y = 2.65;
    canopy.castShadow = true;
    const table = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.08, 1.05), copingDarkMat);
    table.position.y = 0.78;
    const tLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.24, 0.76, 8), copingDarkMat);
    tLeg.position.y = 0.38;
    ug.add(pole, canopy, table, tLeg);
    g.add(ug);
  }

  // --- ZONE B: Center Projecting Charcoal-Grey Pavilion — 筷乐食间 (x: -6 -> +8, projects +2.8m) ---
  const pavW = 14.0;
  const pavX = 1.0; // spans -6 -> +8
  const pavProj = 2.8;
  const pavZ = fz + pavProj; // +20.8

  // Solid charcoal outer shell (stops at 2F roof parapet y=10.55)
  const pavShell = new THREE.Mesh(new THREE.BoxGeometry(pavW, 10.55, pavProj + 1.2), charcoalMat);
  pavShell.position.set(pavX, 10.55 * 0.5, fz + pavProj * 0.5 - 0.6);
  pavShell.castShadow = true;
  pavShell.receiveShadow = true;
  g.add(pavShell);

  // Subtle dark coping band across pavilion top + terrace picket railing
  const pavCap = new THREE.Mesh(new THREE.BoxGeometry(pavW + 0.2, 0.28, pavProj + 1.4), copingDarkMat);
  pavCap.position.set(pavX, 10.58, fz + pavProj * 0.5 - 0.55);
  g.add(pavCap);
  addRailingSegment(-5.8, pavZ - 0.1, 7.8, pavZ - 0.1, 10.70, 1.12);
  addRailingSegment(7.8, fz + 0.1, 7.8, pavZ - 0.1, 10.70, 1.12);

  // 1F flanking glass curtain windows + East return glass
  const pavG1 = new THREE.Mesh(new THREE.PlaneGeometry(pavW - 0.9, 4.15), glassPavilionMat);
  pavG1.position.set(pavX, baseY + 2.08, pavZ + 0.04);
  const pavG1Side = new THREE.Mesh(new THREE.PlaneGeometry(pavProj - 0.55, 4.15), glassWideMat);
  pavG1Side.rotation.y = Math.PI / 2;
  pavG1Side.position.set(pavX + pavW * 0.5 + 0.04, baseY + 2.08, fz + pavProj * 0.5);
  // 2F panoramic glass window + East return glass
  const pavG2 = new THREE.Mesh(new THREE.PlaneGeometry(pavW - 0.9, 3.85), glassPavilionMat);
  pavG2.position.set(pavX, 8.15, pavZ + 0.04);
  const pavG2Side = new THREE.Mesh(new THREE.PlaneGeometry(pavProj - 0.55, 3.85), glassWideMat);
  pavG2Side.rotation.y = Math.PI / 2;
  pavG2Side.position.set(pavX + pavW * 0.5 + 0.04, 8.15, fz + pavProj * 0.5);
  g.add(pavG1, pavG1Side, pavG2, pavG2Side);

  // Thin dark horizontal drip overhang directly under 筷乐食间 sign
  const pavOverhang = new THREE.Mesh(new THREE.BoxGeometry(pavW + 0.3, 0.18, 0.55), copingDarkMat);
  pavOverhang.position.set(pavX, 4.58, pavZ + 0.25);
  pavOverhang.castShadow = true;
  g.add(pavOverhang);

  // Photo-extracted real white calligraphy sign: 筷乐食间
  const signTex = loadPhotoTex('./textures/canteen_sign.png', aniso);
  const signMat = new THREE.MeshStandardMaterial({
    map: signTex,
    transparent: true,
    alphaTest: 0.18,
    roughness: 0.35,
    emissive: 0x22262c,
    emissiveMap: signTex,
    emissiveIntensity: 0.35,
  });
  const signMesh = new THREE.Mesh(new THREE.PlaneGeometry(6.8, 1.48), signMat);
  signMesh.position.set(pavX - 0.2, 5.42, pavZ + 0.12);
  g.add(signMesh);

  // Bold crimson-red boxed portal frame + dark recessed entrance + folded red security grille bars
  const redDoorX = pavX - 0.5;
  const rdW = 4.55;
  const rdH = 3.55;
  const rdBack = new THREE.Mesh(new THREE.PlaneGeometry(rdW - 0.85, rdH - 0.4), new THREE.MeshStandardMaterial({
    color: 0x0f1216, emissive: 0x2c1d10, emissiveIntensity: 0.45, roughness: 0.85,
  }));
  rdBack.position.set(redDoorX, baseY + (rdH - 0.4) * 0.5, pavZ + 0.10);
  const rdLeft = new THREE.Mesh(new THREE.BoxGeometry(0.46, rdH, 0.65), crimsonFrameMat);
  rdLeft.position.set(redDoorX - rdW * 0.5 + 0.23, baseY + rdH * 0.5, pavZ + 0.28);
  const rdRight = rdLeft.clone();
  rdRight.position.x = redDoorX + rdW * 0.5 - 0.23;
  const rdTop = new THREE.Mesh(new THREE.BoxGeometry(rdW, 0.46, 0.65), crimsonFrameMat);
  rdTop.position.set(redDoorX, baseY + rdH - 0.23, pavZ + 0.28);
  rdLeft.castShadow = rdRight.castShadow = rdTop.castShadow = true;
  // Open red folding grille bars inside the doorway
  for (const gx of [-1.42, -1.26, -0.18, 0.18, 1.26, 1.42]) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.05, rdH - 0.48, 0.06), crimsonFrameMat);
    bar.position.set(redDoorX + gx, baseY + (rdH - 0.48) * 0.5, pavZ + 0.22);
    g.add(bar);
  }
  g.add(rdBack, rdLeft, rdRight, rdTop);

  // Center zone 3F open-air dark-soffit overhang canopy (continuous with Zone A & Zone C!)
  const midRoof = new THREE.Mesh(new THREE.BoxGeometry(pavW + 0.4, 0.72, 11.2), [
    slabLightMat, slabLightMat, mats.concreteRoof, soffitDarkMat, whiteWallMat, slabLightMat,
  ]);
  midRoof.position.set(pavX, 14.95, fz - 4.2);
  midRoof.castShadow = true;
  const midLip = new THREE.Mesh(new THREE.BoxGeometry(pavW + 0.45, 0.26, 0.24), copingDarkMat);
  midLip.position.set(pavX, 15.32, fz + 1.35);
  const midCol = new THREE.Mesh(new THREE.BoxGeometry(0.68, 4.5, 0.62), slabLightMat);
  midCol.position.set(pavX - 6.8, 12.6, fz + 0.15);
  const midCol2 = midCol.clone();
  midCol2.position.x = pavX + 6.8;
  g.add(midRoof, midLip, midCol, midCol2);

  // --- ZONE C: Right 3-Story White Block + Dark Charcoal Base + RIGHT UPSTAIRS STAIRWELL DOOR (x: +8 -> +33) ---
  const rwW = 25.0;
  const rwX = 20.5; // spans +8 -> +33
  const rwFront = fz; // +18

  // 1F solid dark charcoal-grey wall (split around the deeply recessed stairwell doorway at x = +13.6!)
  const doorX = 13.6;
  const doorW = 4.35;
  const doorH = 3.35;
  const wall1FH = 4.65;

  // Left solid wall chunk (+8 -> +11.42)
  const wLeftW = (doorX - doorW * 0.5) - 8.0;
  const wLeft = new THREE.Mesh(new THREE.BoxGeometry(wLeftW, wall1FH, 9.0), charcoalMat);
  wLeft.position.set(8.0 + wLeftW * 0.5, wall1FH * 0.5, rwFront - 4.5);
  wLeft.castShadow = true; wLeft.receiveShadow = true;
  // Right solid wall chunk (+15.78 -> +33)
  const wRightStart = doorX + doorW * 0.5;
  const wRightW = 33.0 - wRightStart;
  const wRight = new THREE.Mesh(new THREE.BoxGeometry(wRightW, wall1FH, 9.0), charcoalMat);
  wRight.position.set(wRightStart + wRightW * 0.5, wall1FH * 0.5, rwFront - 4.5);
  wRight.castShadow = true; wRight.receiveShadow = true;
  // Header above stairwell door
  const wHeadH = wall1FH - (baseY + doorH);
  const wHead = new THREE.Mesh(new THREE.BoxGeometry(doorW + 0.1, wHeadH, 9.0), charcoalMat);
  wHead.position.set(doorX, baseY + doorH + wHeadH * 0.5, rwFront - 4.5);
  wHead.castShadow = true; wHead.receiveShadow = true;
  g.add(wLeft, wRight, wHead);

  // **Deeply Recessed Upstairs Stairwell Vestibule ("右边还有一个门 可以上楼")**
  const stairDepth = 5.4;
  const stairShell = new THREE.Mesh(new THREE.BoxGeometry(doorW + 0.6, doorH + 0.5, 0.35), new THREE.MeshStandardMaterial({
    color: 0x1e2228, roughness: 0.9,
  }));
  stairShell.position.set(doorX, baseY + doorH * 0.5, rwFront - stairDepth);
  const stairFloor = new THREE.Mesh(new THREE.BoxGeometry(doorW + 0.2, 0.2, stairDepth), soffitDarkMat);
  stairFloor.position.set(doorX, baseY - 0.08, rwFront - stairDepth * 0.5);
  const stairCeil = new THREE.Mesh(new THREE.BoxGeometry(doorW + 0.2, 0.2, stairDepth), soffitDarkMat);
  stairCeil.position.set(doorX, baseY + doorH + 0.05, rwFront - stairDepth * 0.5);
  // Visible warm stairwell strip light inside
  const stairLight = new THREE.Mesh(
    new THREE.PlaneGeometry(1.8, 0.24).rotateX(Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: 0xfff3d4 })
  );
  stairLight.position.set(doorX, baseY + doorH - 0.06, rwFront - 2.6);
  g.add(stairShell, stairFloor, stairCeil, stairLight);

  // Real ascending concrete staircase treads rising UP inside the doorway!
  const stepMat = new THREE.MeshStandardMaterial({ color: 0x9aa0a6, roughness: 0.80 });
  for (let st = 0; st < 8; st++) {
    const tread = new THREE.Mesh(new THREE.BoxGeometry(doorW - 0.9, 0.24, 0.38), stepMat);
    tread.position.set(doorX, baseY + 0.18 + st * 0.26, rwFront - 1.55 - st * 0.36);
    g.add(tread);
  }
  // Staircase handrails leading up inside
  const railBarL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 3.3), railingMat);
  railBarL.position.set(doorX - 1.65, baseY + 1.9, rwFront - 2.8);
  railBarL.rotation.x = 0.62;
  const railBarR = railBarL.clone();
  railBarR.position.x = doorX + 1.65;
  g.add(railBarL, railBarR);

  // Outer dark aluminum doorframe & open folding black steel accordion grille gates (exact match to door crop!)
  for (const dx of [-doorW * 0.5 + 0.14, doorW * 0.5 - 0.14]) {
    const jam = new THREE.Mesh(new THREE.BoxGeometry(0.28, doorH, 0.34), copingDarkMat);
    jam.position.set(doorX + dx, baseY + doorH * 0.5, rwFront + 0.06);
    g.add(jam);
  }
  const doorLintel = new THREE.Mesh(new THREE.BoxGeometry(doorW, 0.24, 0.34), copingDarkMat);
  doorLintel.position.set(doorX, baseY + doorH - 0.1, rwFront + 0.06);
  g.add(doorLintel);
  for (const gx of [-1.85, -1.72, -1.59, -0.58, -0.44, 0.85, 0.98, 1.80]) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.045, doorH - 0.24, 0.055), copingDarkMat);
    bar.position.set(doorX + gx, baseY + (doorH - 0.24) * 0.5, rwFront + 0.04);
    g.add(bar);
  }

  // Thin cantilevered dark steel rain canopy directly over the right stairwell door
  const stCanopy = new THREE.Mesh(new THREE.BoxGeometry(5.1, 0.12, 1.65), copingDarkMat);
  stCanopy.position.set(doorX, baseY + doorH + 0.16, rwFront + 0.85);
  stCanopy.castShadow = true;
  g.add(stCanopy);
  for (const rx of [-2.0, -0.7, 0.7, 2.0]) {
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.10, 1.55), copingDarkMat);
    rib.position.set(doorX + rx, baseY + doorH + 0.08, rwFront + 0.82);
    g.add(rib);
  }

  // Concrete wheelchair / service ramp on right side of stairwell door + short stainless steel bollard
  const rampGeo = new THREE.BoxGeometry(3.8, 0.36, 1.38);
  const ramp = new THREE.Mesh(rampGeo, mats.concreteFlat);
  ramp.position.set(doorX + 4.3, 0.12, rwFront + 0.65);
  ramp.rotation.z = -0.095;
  ramp.receiveShadow = true;
  const bollard = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.92, 10), railingMat);
  bollard.position.set(doorX + 2.25, 0.54, rwFront + 1.32);
  g.add(ramp, bollard);

  // Two tall vertical dark-framed ground-floor windows right of the stairwell door
  for (const wx of [24.8, 29.2]) {
    const frame = new THREE.Mesh(new THREE.BoxGeometry(1.82, 3.05, 0.24), copingDarkMat);
    frame.position.set(wx, baseY + 1.98, rwFront + 0.02);
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(1.56, 2.82), darkWindowGlassMat);
    pane.position.set(wx, baseY + 1.98, rwFront + 0.15);
    const bar = new THREE.Mesh(new THREE.BoxGeometry(1.60, 0.08, 0.08), whiteWallMat);
    bar.position.set(wx, baseY + 1.98, rwFront + 0.17);
    g.add(frame, pane, bar);
  }

  // Upper 2F & 3F clean bright white stucco wall (y: 4.65 -> 13.0)
  const whiteUpperH = 8.35;
  const whiteUpper = new THREE.Mesh(new THREE.BoxGeometry(rwW, whiteUpperH, 9.0), [
    mats.maroonTile, // +X extreme right maroon tile flank matching photo edge!
    whiteWallMat,
    soffitDarkMat,   // dark shaded floor inside top covered open-air gallery (no bright sky reflection!)
    charcoalMat,
    whiteWallMat,
    whiteWallMat,
  ]);
  whiteUpper.position.set(rwX, wall1FH + whiteUpperH * 0.5, rwFront - 4.5);
  whiteUpper.castShadow = true;
  whiteUpper.receiveShadow = true;
  g.add(whiteUpper);

  // Dark shaded back wall closing the recessed 3F open-air gallery (y: 13.0 -> 15.0)
  const logBack = new THREE.Mesh(new THREE.BoxGeometry(rwW, 2.1, 4.0), soffitDarkMat);
  logBack.position.set(rwX, 14.0, rwFront - 7.0);
  g.add(logBack);

  // 2 rows x 6 cols of tall vertical rectangular windows on upper white wall (1 awning tilted open!)
  for (let row = 0; row < 2; row++) {
    const wy = row === 0 ? 7.05 : 10.85;
    for (let col = 0; col < 6; col++) {
      const wx = 10.8 + col * 3.85;
      const winG = new THREE.Group();
      winG.position.set(wx, wy, rwFront + 0.02);
      const recess = new THREE.Mesh(new THREE.PlaneGeometry(1.52, 2.48), darkWindowGlassMat);
      recess.position.z = 0.03;
      const mul = new THREE.Mesh(new THREE.BoxGeometry(1.54, 0.07, 0.06), whiteWallMat);
      mul.position.set(0, -0.05, 0.05);
      // Outer crisp white aluminum frame trim
      for (const sx of [-0.79, 0.79]) {
        const vf = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.58, 0.10), slabLightMat);
        vf.position.set(sx, 0, 0.04);
        winG.add(vf);
      }
      winG.add(recess, mul);
      // Slightly open outward awning sash on 3F col 3 (matches real photo!)
      if (row === 1 && col === 3) {
        const sash = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.95, 0.06), darkWindowGlassMat);
        sash.position.set(0, -0.58, 0.22);
        sash.rotation.x = -0.35;
        winG.add(sash);
      }
      g.add(winG);
    }
  }

  // Top covered open-air loggia band across the right white block (y: 13.0 -> 15.1)
  const logPierXs = [8.4, 20.5, 32.5];
  for (const px of logPierXs) {
    const pier = new THREE.Mesh(new THREE.BoxGeometry(0.85, 2.25, 0.75), whiteWallMat);
    pier.position.set(px, 13.95, rwFront - 0.35);
    pier.castShadow = true;
    g.add(pier);
  }
  const rwRoof = new THREE.Mesh(new THREE.BoxGeometry(rwW + 0.5, 0.72, 10.6), [
    mats.maroonTile, slabLightMat, mats.concreteRoof, soffitDarkMat, whiteWallMat, slabLightMat,
  ]);
  rwRoof.position.set(rwX, 14.95, rwFront - 4.0);
  rwRoof.castShadow = true;
  const rwLip = new THREE.Mesh(new THREE.BoxGeometry(rwW + 0.55, 0.26, 0.26), copingDarkMat);
  rwLip.position.set(rwX, 15.32, rwFront + 1.35);
  g.add(rwRoof, rwLip);
}

function buildBlueShed(b: BuildingDef, g: THREE.Group, mats: PbrMaterialSet) {
  const { w, d, height: h } = b;
  addSkirt(g, w, d, mats, 5.5);
  const walls = new THREE.Mesh(new THREE.BoxGeometry(w, h * 0.7, d), mats.concreteFlat);
  walls.position.y = h * 0.35;
  walls.castShadow = true;
  walls.receiveShadow = true;
  g.add(walls);

  const gable = new THREE.Shape();
  gable.moveTo(-d * 0.5 - 0.8, 0);
  gable.lineTo(0, h * 0.34);
  gable.lineTo(d * 0.5 + 0.8, 0);
  gable.closePath();
  const rgeo = new THREE.ExtrudeGeometry(gable, { depth: w + 1.0, bevelEnabled: false });
  rgeo.rotateY(Math.PI / 2);
  rgeo.translate(-(w + 1.0) * 0.5, h * 0.68, 0);
  const roof = new THREE.Mesh(rgeo, mats.blueMetalRoof);
  roof.castShadow = true;
  roof.receiveShadow = true;
  g.add(roof);
}

function buildGrandstand(b: BuildingDef, g: THREE.Group, mats: PbrMaterialSet, aniso: number) {
  // 主席台 & 东侧蓝色看台 1:1 reconstructed from uploaded stadium photo!
  const { w, d, height: h } = b;
  addSkirt(g, w + 1.2, d + 1.2, mats, 6.2);

  // Sky-blue painted concrete bleacher texture with subtle step joints & weathering
  const blc = document.createElement('canvas');
  blc.width = 512; blc.height = 128;
  const blctx = blc.getContext('2d')!;
  blctx.fillStyle = '#5eb2dc';
  blctx.fillRect(0, 0, 512, 128);
  for (let i = 0; i < 3500; i++) {
    const v = 180 + ((i * 37) % 42);
    blctx.fillStyle = `rgba(${v - 75},${v},${v + 28},0.16)`;
    blctx.fillRect((i * 197) % 512, (i * 83) % 128, 4, 2);
  }
  blctx.strokeStyle = 'rgba(28,72,102,0.34)';
  blctx.lineWidth = 2;
  for (let x = 0; x < 512; x += 64) {
    blctx.beginPath(); blctx.moveTo(x, 0); blctx.lineTo(x, 128); blctx.stroke();
  }
  const blueTex = new THREE.CanvasTexture(blc);
  blueTex.colorSpace = THREE.SRGBColorSpace;
  blueTex.wrapS = blueTex.wrapT = THREE.RepeatWrapping;
  blueTex.repeat.set(6, 1);
  blueTex.anisotropy = aniso;
  const skyBlueMat = new THREE.MeshStandardMaterial({ map: blueTex, roughness: 0.80, metalness: 0.03 });
  const riserDarkMat = new THREE.MeshStandardMaterial({ color: 0x3f8cb4, roughness: 0.85, metalness: 0.02 });
  const redBannerMat = new THREE.MeshStandardMaterial({ color: 0xa92a32, roughness: 0.65 });

  // 1. Bright sky-blue concrete stepped spectator bleachers facing West (-X) across full 128m span
  const steps = 9;
  const stepW = (w - 0.8) / steps;
  for (let i = 0; i < steps; i++) {
    const sh = 0.68 + i * 0.50;
    const step = new THREE.Mesh(
      new THREE.BoxGeometry(stepW + 0.16, sh, d - 1.2),
      [riserDarkMat, skyBlueMat, skyBlueMat, riserDarkMat, skyBlueMat, skyBlueMat]
    );
    step.position.set(-w * 0.5 + 0.4 + (i + 0.5) * stepW, sh * 0.5, 0);
    step.castShadow = true;
    step.receiveShadow = true;
    g.add(step);
  }

  // Upper concrete retaining wall backing bleachers + continuous crimson college banner!
  const wallH = 6.9;
  const back = new THREE.Mesh(new THREE.BoxGeometry(1.1, wallH, d), mats.concreteFlat);
  back.position.set(w * 0.5 - 0.5, wallH * 0.5, 0);
  back.castShadow = true;
  back.receiveShadow = true;
  g.add(back);

  const bc = document.createElement('canvas');
  bc.width = 2048; bc.height = 128;
  const bctx = bc.getContext('2d')!;
  bctx.fillStyle = '#ae2a33';
  bctx.fillRect(0, 0, 2048, 128);
  bctx.fillStyle = 'rgba(255,255,255,0.22)';
  bctx.fillRect(0, 6, 2048, 4);
  bctx.fillRect(0, 118, 2048, 4);
  bctx.fillStyle = '#fbf7f2';
  bctx.font = 'bold 54px "Noto Sans SC", "Microsoft YaHei", sans-serif';
  bctx.textAlign = 'center';
  bctx.textBaseline = 'middle';
  bctx.fillText('文化艺术学院   外语外贸学院   酒店管理学院   旅游管理学院   康养护理学院', 1024, 65);
  const bTex = new THREE.CanvasTexture(bc);
  bTex.colorSpace = THREE.SRGBColorSpace;
  bTex.anisotropy = aniso;
  const collegeBanner = new THREE.Mesh(
    new THREE.PlaneGeometry(d - 6, 1.55),
    new THREE.MeshStandardMaterial({ map: bTex, roughness: 0.62, side: THREE.DoubleSide })
  );
  collegeBanner.position.set(w * 0.5 - 1.12, 5.75, 0);
  collegeBanner.rotation.y = -Math.PI * 0.5;
  g.add(collegeBanner);

  // Black iron vertical-picket safety railing atop east upper retaining wall + colorful pennants
  const railH = 1.18;
  const railX = w * 0.5 - 0.65;
  const rTop = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, d - 1), mats.blackIronFence);
  rTop.position.set(railX, wallH + railH, 0);
  const rBot = rTop.clone(); rBot.position.y = wallH + 0.16;
  g.add(rTop, rBot);
  const pennantCols = [0xd93832, 0xe8bc38, 0x3b8ea5, 0x4ca864];
  for (let pz = -d * 0.48; pz <= d * 0.48; pz += 2.6) {
    const picket = new THREE.Mesh(new THREE.BoxGeometry(0.06, railH, 0.06), mats.blackIronFence);
    picket.position.set(railX, wallH + railH * 0.5, pz);
    g.add(picket);
    if (Math.round(Math.abs(pz)) % 10 === 0) {
      const fPole = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 1.55, 5), mats.whiteCornice);
      fPole.position.set(railX, wallH + railH + 0.72, pz);
      const flag = new THREE.Mesh(
        new THREE.ConeGeometry(0.28, 0.65, 3),
        new THREE.MeshStandardMaterial({ color: pennantCols[Math.abs(Math.round(pz)) % pennantCols.length], roughness: 0.7 })
      );
      flag.rotation.z = -Math.PI * 0.5;
      flag.position.set(railX - 0.30, wallH + railH + 1.15, pz);
      g.add(fPole, flag);
    }
  }

  // 2. Central 34m Ceremonial Podium (主席台) with Arched Steel-Truss Vault Canopy & Red Under-Wall (photo exact!)
  const stageLen = 34;
  const stageH = 2.4;
  const podium = new THREE.Mesh(new THREE.BoxGeometry(w + 1.4, stageH, stageLen), mats.whiteCornice);
  podium.position.set(-0.6, stageH * 0.5, 0);
  podium.castShadow = true;
  podium.receiveShadow = true;
  g.add(podium);

  // Red front doorway facade wall recessed under the arched canopy
  const redUnder = new THREE.Mesh(new THREE.BoxGeometry(0.45, 2.25, stageLen - 5.5), redBannerMat);
  redUnder.position.set(-w * 0.5 + 1.4, stageH + 1.12, 0);
  const redFascia = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.68, stageLen - 1.2), redBannerMat);
  redFascia.position.set(-w * 0.5 - 1.15, stageH - 0.34, 0);
  g.add(redUnder, redFascia);

  // Stepped white angled wing cheeks framing the podium ends
  for (const sx of [-1, 1]) {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(w + 0.8, 3.6, 0.65), mats.whiteCornice);
    wing.position.set(-0.4, 2.5, sx * (stageLen * 0.5 + 0.1));
    wing.rotation.z = -0.22;
    wing.castShadow = true;
    g.add(wing);
  }

  // Slim round white steel columns carrying the vaulted dark-grey truss roof canopy
  const canopyBaseY = h - 0.1;
  for (const cz of [-stageLen * 0.44, -stageLen * 0.15, stageLen * 0.15, stageLen * 0.44]) {
    const colF = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, canopyBaseY - 1.2, 8), mats.whiteCornice);
    colF.position.set(-w * 0.46, 1.2 + (canopyBaseY - 1.2) * 0.5, cz);
    colF.castShadow = true;
    const colR = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.24, canopyBaseY, 8), mats.whiteCornice);
    colR.position.set(w * 0.36, canopyBaseY * 0.5, cz);
    colR.castShadow = true;
    g.add(colF, colR);
  }

  // Arched vaulted steel-truss roof shell seated directly on top of white columns (matching stadium photo!)
  const archR = (w + 5.4) * 0.58;
  const vaultGeo = new THREE.CylinderGeometry(archR, archR, stageLen + 2.4, 16, 1, true, Math.PI * 0.22, Math.PI * 0.56);
  vaultGeo.rotateZ(Math.PI * 0.5);
  vaultGeo.rotateY(Math.PI * 0.5);
  const vaultMat = new THREE.MeshStandardMaterial({ color: 0x3b4046, roughness: 0.55, metalness: 0.52, side: THREE.DoubleSide });
  const vault = new THREE.Mesh(vaultGeo, vaultMat);
  vault.scale.set(1.0, 0.38, 1.0);
  vault.position.set(-0.5, canopyBaseY - 2.60, 0);
  vault.castShadow = true;
  vault.receiveShadow = true;
  g.add(vault);

  // Steel arch tie-beams & rafters joining the column heads cleanly under the vaulted canopy
  for (let rz = -stageLen * 0.44; rz <= stageLen * 0.44; rz += stageLen * 0.293) {
    const rib = new THREE.Mesh(new THREE.BoxGeometry(w + 1.8, 0.28, 0.24), mats.steelRailing);
    rib.position.set(-0.5, canopyBaseY - 0.05, rz);
    g.add(rib);
  }
}

function buildMainGate(scene: THREE.Scene, hf: CampusHeightfield, mats: PbrMaterialSet, aniso: number) {
  const gatePadY = hf.getHeight(24, 348) + 0.32;
  const gy = gatePadY + 0.06;
  const gg = new THREE.Group();
  gg.position.set(MAIN_GATE.x, gy, MAIN_GATE.z);

  // Local crisp stone/plaque/sign textures (100% offline, photo-faithful!)
  const stoneLightMat = new THREE.MeshStandardMaterial({
    color: 0xd0d3d2,
    map: mats.concreteFlat.map,
    normalMap: mats.concreteFlat.normalMap,
    normalScale: new THREE.Vector2(0.35, 0.35),
    roughness: 0.72,
    metalness: 0.04,
  });
  const stoneMidMat = new THREE.MeshStandardMaterial({
    color: 0xaab0b2,
    map: mats.concreteFlat.map,
    normalMap: mats.concreteFlat.normalMap,
    normalScale: new THREE.Vector2(0.4, 0.4),
    roughness: 0.78,
    metalness: 0.04,
  });
  const pinkPierMat = new THREE.MeshStandardMaterial({ color: 0xcab0a8, roughness: 0.82, metalness: 0.02 });
  const yellowBarrierMat = new THREE.MeshStandardMaterial({ color: 0xe3b424, roughness: 0.48, metalness: 0.25 });
  const blackBarrierMat = new THREE.MeshStandardMaterial({ color: 0x22262c, roughness: 0.55, metalness: 0.45 });

  // 1. Yellow diamond-hatched No-Parking intersection grid across South Gate foreground apron (+Z)
  const yc = document.createElement('canvas');
  yc.width = 512; yc.height = 256;
  const yctx = yc.getContext('2d')!;
  yctx.fillStyle = '#3b4046';
  yctx.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 4000; i++) {
    const v = 46 + ((i * 53) % 24);
    yctx.fillStyle = `rgba(${v},${v + 2},${v + 4},0.34)`;
    yctx.fillRect((i * 193) % 512, (i * 83) % 256, 2, 2);
  }
  yctx.strokeStyle = 'rgba(218,178,76,0.58)';
  yctx.lineWidth = 6;
  yctx.strokeRect(8, 8, 496, 240);
  yctx.save();
  yctx.beginPath(); yctx.rect(8, 8, 496, 240); yctx.clip();
  for (let d = -260; d <= 780; d += 52) {
    yctx.beginPath(); yctx.moveTo(d, 0); yctx.lineTo(d + 256, 256); yctx.stroke();
    yctx.beginPath(); yctx.moveTo(d, 256); yctx.lineTo(d + 256, 0); yctx.stroke();
  }
  yctx.restore();
  const yTex = new THREE.CanvasTexture(yc);
  yTex.colorSpace = THREE.SRGBColorSpace;
  yTex.anisotropy = aniso;
  const yellowGrid = new THREE.Mesh(
    new THREE.PlaneGeometry(54, 14.5).rotateX(-Math.PI / 2),
    new THREE.MeshStandardMaterial({ map: yTex, roughness: 0.88, polygonOffset: true, polygonOffsetFactor: -3 })
  );
  yellowGrid.position.set(0, -0.025, 13.7);
  yellowGrid.receiveShadow = true;
  gg.add(yellowGrid);

  // 2. Low Light-Grey Stepped Granite Monument Wall + Dark Calligraphy Plaque (photo 2 exact, 2048x220 matches 14.5x1.55m aspect!)
  const mc = document.createElement('canvas');
  mc.width = 2048; mc.height = 220;
  const mctx = mc.getContext('2d')!;
  mctx.fillStyle = '#dfddd4';
  mctx.fillRect(0, 0, 2048, 220);
  for (let i = 0; i < 12000; i++) {
    const v = 198 + ((i * 37) % 30);
    mctx.fillStyle = `rgba(${v},${v - 2},${v - 8},0.28)`;
    mctx.fillRect((i * 197) % 2048, (i * 89) % 220, 3, 2);
  }
  // Subtle masonry joints
  mctx.strokeStyle = 'rgba(130,128,120,0.32)';
  mctx.lineWidth = 2;
  for (let x = 256; x < 2048; x += 256) {
    mctx.beginPath(); mctx.moveTo(x, 0); mctx.lineTo(x, 220); mctx.stroke();
  }
  mctx.fillStyle = '#1e2024';
  mctx.font = 'bold 124px "Noto Serif SC", "Songti SC", "STXingkai", serif';
  mctx.textAlign = 'center';
  mctx.textBaseline = 'middle';
  mctx.fillText('重  庆  旅  游  职  业  学  院', 1024, 114);
  const plaqueTex = new THREE.CanvasTexture(mc);
  plaqueTex.colorSpace = THREE.SRGBColorSpace;
  plaqueTex.anisotropy = aniso;
  const plaqueMat = new THREE.MeshStandardMaterial({ map: plaqueTex, roughness: 0.52, metalness: 0.06 });

  const monW = MAIN_GATE.wallW; // 17.5m (matches collision.ts!)
  const monH = 2.65;
  const monD = 1.25;
  const monWall = new THREE.Mesh(new THREE.BoxGeometry(monW, monH, monD), stoneMidMat);
  monWall.position.set(0, monH * 0.5, 0);
  monWall.castShadow = true;
  monWall.receiveShadow = true;
  const monPlaque = new THREE.Mesh(new THREE.BoxGeometry(monW - 3.0, 1.55, 0.14), plaqueMat);
  monPlaque.position.set(0, 1.48, monD * 0.5 + 0.05);
  const monCap = new THREE.Mesh(new THREE.BoxGeometry(monW + 0.25, 0.18, monD + 0.18), stoneLightMat);
  monCap.position.set(0, monH + 0.06, 0);
  // Subtle lower stepped wing extensions flanking monument wall
  for (const sx of [-1, 1]) {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.95, 1.15), stoneMidMat);
    wing.position.set(sx * (monW * 0.5 + 0.75), 0.975, 0);
    wing.castShadow = true;
    gg.add(wing);
  }
  const monBase = new THREE.Mesh(new THREE.BoxGeometry(monW + 3.2, 0.55, 2.5), stoneLightMat);
  monBase.position.set(0, -0.22, 0.2);
  // Low crimson shrub planter bed directly in front of monument wall base
  const shrubBed = new THREE.Mesh(new THREE.BoxGeometry(monW - 1.2, 0.36, 1.05), mats.curbStone);
  shrubBed.position.set(0, 0.18, monD * 0.5 + 0.65);
  const shrubFill = new THREE.Mesh(new THREE.BoxGeometry(monW - 1.8, 0.42, 0.72), mats.hedgeBurgundy);
  shrubFill.position.set(0, 0.42, monD * 0.5 + 0.65);
  gg.add(monWall, monPlaque, monCap, monBase, shrubBed, shrubFill);

  // Subtle linear ground-wash uplight bars at monument base for dawn/dusk
  const uplightMat = new THREE.MeshStandardMaterial({ color: 0x3b3d42, emissive: 0xffd28c, emissiveIntensity: 0.0 });
  mats.windowGlowMats.push(uplightMat);
  for (const ux of [-5.2, 0.0, 5.2]) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.07, 0.16), uplightMat);
    bar.position.set(ux, 0.08, monD * 0.5 + 1.24);
    gg.add(bar);
  }

  // Helper: yellow/black collapsible scissor barrier (拒马 / 铁马护栏)
  const addYellowBarrierRow = (x0: number, z0: number, count: number, rotY = 0) => {
    const bg = new THREE.Group();
    bg.position.set(x0, 0, z0);
    bg.rotation.y = rotY;
    const totalW = count * 1.15;
    for (let i = 0; i < count; i++) {
      const bx = -totalW * 0.5 + (i + 0.5) * 1.15;
      for (const s of [-1, 1]) {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.18, 0.07), yellowBarrierMat);
        leg.position.set(bx + s * 0.28, 0.56, 0);
        leg.rotation.z = s * 0.28;
        const bar = new THREE.Mesh(new THREE.BoxGeometry(0.07, 1.12, 0.06), blackBarrierMat);
        bar.position.set(bx, 0.56, 0);
        bar.rotation.z = s * 0.42;
        bg.add(leg, bar);
      }
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.08, 0.55), blackBarrierMat);
      foot.position.set(bx, 0.04, 0);
      bg.add(foot);
    }
    const topBar = new THREE.Mesh(new THREE.BoxGeometry(totalW, 0.12, 0.09), yellowBarrierMat);
    topBar.position.set(0, 1.05, 0);
    const botBar = new THREE.Mesh(new THREE.BoxGeometry(totalW, 0.10, 0.09), yellowBarrierMat);
    botBar.position.set(0, 0.24, 0);
    bg.add(topBar, botBar);
    gg.add(bg);
  };

  // Yellow collapsible barriers strictly along east vehicle lane (leaving monument plaque unobstructed per video k01!)
  addYellowBarrierRow(19.6, 3.4, 7, 0);

  // Blue "出口" exit lane sign beside west retractable gate (video k_gate_yellow!)
  {
    const exc = document.createElement('canvas');
    exc.width = 256; exc.height = 192;
    const ectx = exc.getContext('2d')!;
    ectx.fillStyle = '#1b5fa8';
    ectx.fillRect(0, 0, 256, 192);
    ectx.strokeStyle = '#ffffff';
    ectx.lineWidth = 10;
    ectx.strokeRect(10, 10, 236, 172);
    ectx.fillStyle = '#ffffff';
    ectx.font = 'bold 96px "Noto Sans SC", sans-serif';
    ectx.textAlign = 'center';
    ectx.textBaseline = 'middle';
    ectx.fillText('出口', 128, 98);
    const exTex = new THREE.CanvasTexture(exc);
    exTex.colorSpace = THREE.SRGBColorSpace;
    exTex.anisotropy = aniso;
    const exSign = new THREE.Mesh(
      new THREE.PlaneGeometry(0.92, 0.70),
      new THREE.MeshStandardMaterial({ map: exTex, roughness: 0.42, side: THREE.DoubleSide })
    );
    exSign.position.set(-10.2, 1.48, 0.85);
    const exPost = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.55, 6), mats.steelRailing);
    exPost.position.set(-10.2, 0.775, 0.83);
    gg.add(exSign, exPost);
  }

  // Reflective granite sphere bollards (石球 with red stripe dots) along rounded front apron + 2 cones (photo 1 & 2)
  const redDotMat = new THREE.MeshStandardMaterial({ color: 0xcc2c24, roughness: 0.45 });
  const coneMat = new THREE.MeshStandardMaterial({ color: 0xe66224, roughness: 0.55 });
  const addSphereBollard = (sx: number, sz: number) => {
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 10), stoneLightMat);
    ball.position.set(sx, 0.30, sz);
    ball.castShadow = true;
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.315, 0.025, 6, 16), redDotMat);
    band.rotation.x = Math.PI / 2;
    band.position.set(sx, 0.34, sz);
    const bPad = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.08, 10), stoneMidMat);
    bPad.position.set(sx, 0.04, sz);
    gg.add(ball, band, bPad);
  };
  for (const [bx, bz] of [
    [-7.6, 4.4], [-4.8, 4.9], [-1.8, 5.1], [1.4, 5.1], [4.6, 4.9], [7.6, 4.4], [9.4, 2.8],
    [-9.8, 3.2], [11.6, 1.8], [13.5, 4.2], [15.4, 4.2],
  ]) {
    addSphereBollard(bx, bz);
  }
  for (const [cx, cz] of [[-8.6, 3.8], [6.6, 4.6], [14.8, 5.2]]) {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.62, 8), coneMat);
    cone.position.set(cx, 0.31, cz);
    const stripe = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 0.12, 8), mats.whiteCornice);
    stripe.position.set(cx, 0.34, cz);
    gg.add(cone, stripe);
  }

  // 3. West side (-X): red/white retractable gate + low stone piers + "安全保卫和学生处" guard canopy & beige umbrella (photo 2)
  const wPierL = new THREE.Mesh(new THREE.BoxGeometry(1.45, 2.15, 1.45), stoneMidMat);
  wPierL.position.set(-19.4, 1.075, 0);
  wPierL.castShadow = true;
  const wPierCap = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.16, 1.62), stoneLightMat);
  wPierCap.position.set(-19.4, 2.22, 0);
  gg.add(wPierL, wPierCap);

  const redGateMat = new THREE.MeshStandardMaterial({ color: 0xc22f2b, roughness: 0.4, metalness: 0.35 });
  const gateSpan = 8.4;
  for (let i = 0; i < 14; i++) {
    const gx = -18.3 + i * (gateSpan / 13);
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.07, 1.55, 0.08), i % 2 === 0 ? mats.steelRailing : redGateMat);
    post.position.set(gx, 0.80, 0.1);
    gg.add(post);
  }
  const wTopR = new THREE.Mesh(new THREE.BoxGeometry(gateSpan, 0.10, 0.16), redGateMat);
  wTopR.position.set(-14.1, 1.56, 0.1);
  const wBotR = new THREE.Mesh(new THREE.BoxGeometry(gateSpan, 0.10, 0.16), mats.steelRailing);
  wBotR.position.set(-14.1, 0.18, 0.1);
  gg.add(wTopR, wBotR);

  // "安全保卫和学生处" grey security pavilion on far west (-X) + beige square umbrella (exact 6.67:1 canvas!)
  const wHouse = new THREE.Mesh(new THREE.BoxGeometry(6.4, 3.35, 3.8), stoneLightMat);
  wHouse.position.set(-23.6, 1.675, -0.4);
  wHouse.castShadow = true;
  const wEave = new THREE.Mesh(new THREE.BoxGeometry(6.9, 0.24, 4.3), stoneMidMat);
  wEave.position.set(-23.6, 3.42, -0.4);
  const wWin = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.25, 0.12), mats.glassCurtain);
  wWin.position.set(-23.2, 1.65, 1.52);
  const wsc = document.createElement('canvas');
  wsc.width = 1024; wsc.height = 154;
  const wsctx = wsc.getContext('2d')!;
  wsctx.fillStyle = '#2d3338';
  wsctx.font = 'bold 92px "Noto Sans SC", "Microsoft YaHei", sans-serif';
  wsctx.textAlign = 'center';
  wsctx.textBaseline = 'middle';
  wsctx.fillText('安全保卫和学生处', 512, 80);
  const wsTex = new THREE.CanvasTexture(wsc);
  wsTex.colorSpace = THREE.SRGBColorSpace;
  wsTex.anisotropy = aniso;
  const wSign = new THREE.Mesh(
    new THREE.PlaneGeometry(4.8, 0.72),
    new THREE.MeshStandardMaterial({ map: wsTex, transparent: true, alphaTest: 0.25, roughness: 0.45 })
  );
  wSign.position.set(-23.8, 2.86, 1.54);
  gg.add(wHouse, wEave, wWin, wSign);

  // Beige square umbrella beside west security pavilion (photo 2 left!)
  const umbClothMat = new THREE.MeshStandardMaterial({ color: 0xc2b7a2, roughness: 0.88, side: THREE.DoubleSide });
  const uPole = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 2.65, 8), blackBarrierMat);
  uPole.position.set(-20.4, 1.32, 2.25);
  const uCanopy = new THREE.Mesh(new THREE.ConeGeometry(2.0, 0.58, 4), umbClothMat);
  uCanopy.position.set(-20.4, 2.52, 2.25);
  uCanopy.rotation.y = Math.PI * 0.25;
  uCanopy.castShadow = true;
  gg.add(uPole, uCanopy);

  // 4. East side (+X, Hotel side): Welcome Banner + Blue Speed Limit 25 Sign + Grey Guard Booth + "P" A-frame + Pink-Pier Fence (photo 1 & 2)
  const wbc = document.createElement('canvas');
  wbc.width = 1024; wbc.height = 172;
  const wbctx = wbc.getContext('2d')!;
  const wbGrad = wbctx.createLinearGradient(0, 0, 1024, 172);
  wbGrad.addColorStop(0, '#1e6e9e');
  wbGrad.addColorStop(0.55, '#3b96b8');
  wbGrad.addColorStop(1, '#26787e');
  wbctx.fillStyle = wbGrad;
  wbctx.fillRect(0, 0, 1024, 172);
  wbctx.strokeStyle = 'rgba(255,255,255,0.55)';
  wbctx.lineWidth = 6;
  wbctx.strokeRect(8, 8, 1008, 156);
  wbctx.fillStyle = '#ffffff';
  wbctx.font = 'bold 76px "Noto Sans SC", "Microsoft YaHei", sans-serif';
  wbctx.textAlign = 'center';
  wbctx.textBaseline = 'middle';
  wbctx.fillText('重庆旅游职业学院欢迎您', 512, 88);
  const wbTex = new THREE.CanvasTexture(wbc);
  wbTex.colorSpace = THREE.SRGBColorSpace;
  wbTex.anisotropy = aniso;
  const welcomeSign = new THREE.Mesh(
    new THREE.PlaneGeometry(9.2, 1.55),
    new THREE.MeshStandardMaterial({ map: wbTex, roughness: 0.55, side: THREE.DoubleSide })
  );
  welcomeSign.position.set(14.8, 1.05, -3.2);
  const wPost1 = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.9, 6), mats.steelRailing);
  wPost1.position.set(10.6, 0.95, -3.2);
  const wPost2 = wPost1.clone(); wPost2.position.x = 19.0;
  gg.add(welcomeSign, wPost1, wPost2);

  // Blue "25" campus speed-limit sign near east vehicle entry lane (exact square 256x256!)
  const spc = document.createElement('canvas');
  spc.width = 256; spc.height = 256;
  const spctx = spc.getContext('2d')!;
  spctx.fillStyle = '#1f5fa6';
  spctx.fillRect(0, 0, 256, 256);
  spctx.strokeStyle = '#ffffff';
  spctx.lineWidth = 10;
  spctx.strokeRect(12, 12, 232, 232);
  spctx.fillStyle = '#f8fafc';
  spctx.beginPath(); spctx.arc(128, 114, 72, 0, Math.PI * 2); spctx.fill();
  spctx.strokeStyle = '#222b36';
  spctx.lineWidth = 6;
  spctx.stroke();
  spctx.fillStyle = '#1e242c';
  spctx.font = 'bold 82px "Noto Sans SC", sans-serif';
  spctx.textAlign = 'center';
  spctx.textBaseline = 'middle';
  spctx.fillText('25', 128, 118);
  spctx.fillStyle = '#ffffff';
  spctx.font = 'bold 34px "Noto Sans SC", sans-serif';
  spctx.fillText('限 速', 128, 214);
  const spTex = new THREE.CanvasTexture(spc);
  spTex.colorSpace = THREE.SRGBColorSpace;
  spTex.anisotropy = aniso;
  const spdSign = new THREE.Mesh(
    new THREE.PlaneGeometry(0.86, 0.86),
    new THREE.MeshStandardMaterial({ map: spTex, roughness: 0.42, side: THREE.DoubleSide })
  );
  spdSign.position.set(10.8, 1.58, -0.8);
  const spdPost = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.9, 6), mats.steelRailing);
  spdPost.position.set(10.8, 0.95, -0.82);
  gg.add(spdSign, spdPost);

  // East Guard Booth (门卫室: sleek grey rectangular flat-roof house + framed windows + roof AC unit, photo 1 exact!)
  const eBx = 18.6;
  const eBz = -0.8;
  const eBooth = new THREE.Mesh(new THREE.BoxGeometry(5.2, 2.95, 3.6), stoneLightMat);
  eBooth.position.set(eBx, 1.475, eBz);
  eBooth.castShadow = true; eBooth.receiveShadow = true;
  const eBase = new THREE.Mesh(new THREE.BoxGeometry(5.32, 0.42, 3.72), stoneMidMat);
  eBase.position.set(eBx, 0.21, eBz);
  const eRoof = new THREE.Mesh(new THREE.BoxGeometry(5.9, 0.28, 4.3), stoneMidMat);
  eRoof.position.set(eBx, 3.05, eBz);
  eRoof.castShadow = true;
  const eGlassMat = new THREE.MeshStandardMaterial({ color: 0x3f5466, roughness: 0.16, metalness: 0.55 });
  const eWinS = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.15, 0.10), eGlassMat);
  eWinS.position.set(eBx + 0.85, 1.62, eBz + 1.81);
  const eWinSFrameT = new THREE.Mesh(new THREE.BoxGeometry(2.24, 0.08, 0.14), mats.whiteCornice);
  eWinSFrameT.position.set(eBx + 0.85, 2.20, eBz + 1.81);
  const eWinSFrameB = eWinSFrameT.clone(); eWinSFrameB.position.y = 1.04;
  const eWinSFrameL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.24, 0.14), mats.whiteCornice);
  eWinSFrameL.position.set(eBx + 0.85 - 1.08, 1.62, eBz + 1.81);
  const eWinSFrameR = eWinSFrameL.clone(); eWinSFrameR.position.x = eBx + 0.85 + 1.08;
  const eWinSMul = eWinSFrameL.clone(); eWinSMul.position.x = eBx + 0.85;
  const eWinW = new THREE.Mesh(new THREE.BoxGeometry(0.10, 1.15, 1.8), eGlassMat);
  eWinW.position.set(eBx - 2.61, 1.62, eBz + 0.2);
  const eWinWMul = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.24, 0.08), mats.whiteCornice);
  eWinWMul.position.set(eBx - 2.61, 1.62, eBz + 0.2);
  const eDoor = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.1, 0.95), blackBarrierMat);
  eDoor.position.set(eBx - 2.61, 1.05, eBz - 0.9);
  const eAc = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.56, 0.36), mats.whiteCornice);
  eAc.position.set(eBx + 1.65, 3.47, eBz + 0.85);
  gg.add(eBooth, eBase, eRoof, eWinS, eWinSFrameT, eWinSFrameB, eWinSFrameL, eWinSFrameR, eWinSMul, eWinW, eWinWMul, eDoor, eAc);

  // Leaning blue "P" parking A-frame sign in front of east guard house (photo 1, exact 256x340 aspect!)
  const pc = document.createElement('canvas');
  pc.width = 256; pc.height = 340;
  const pctx = pc.getContext('2d')!;
  pctx.fillStyle = '#1b62b8';
  pctx.fillRect(0, 0, 256, 340);
  pctx.strokeStyle = '#ffffff';
  pctx.lineWidth = 10;
  pctx.strokeRect(12, 12, 232, 316);
  pctx.fillStyle = '#ffffff';
  pctx.font = 'bold 186px "Noto Sans SC", sans-serif';
  pctx.textAlign = 'center';
  pctx.textBaseline = 'middle';
  pctx.fillText('P', 128, 138);
  pctx.fillRect(28, 252, 200, 56);
  pctx.fillStyle = '#1b62b8';
  pctx.font = 'bold 30px "Noto Sans SC", sans-serif';
  pctx.fillText('外来车辆停放', 128, 281);
  const pTex = new THREE.CanvasTexture(pc);
  pTex.colorSpace = THREE.SRGBColorSpace;
  pTex.anisotropy = aniso;
  const pSign = new THREE.Mesh(
    new THREE.PlaneGeometry(0.72, 0.96),
    new THREE.MeshStandardMaterial({ map: pTex, roughness: 0.42, side: THREE.DoubleSide })
  );
  pSign.position.set(eBx - 2.1, 0.50, eBz + 2.55);
  pSign.rotation.x = -0.22;
  const pLeg = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.92, 0.05), mats.steelRailing);
  pLeg.position.set(eBx - 2.1, 0.46, eBz + 2.34);
  pLeg.rotation.x = 0.22;
  gg.add(pSign, pLeg);

  // Pale-pink stone piers & vertical iron picket perimeter fence running east behind yellow barriers (photo 1!)
  for (let i = 0; i < 6; i++) {
    const fx = 21.8 + i * 5.2;
    const fPier = new THREE.Mesh(new THREE.BoxGeometry(0.68, 2.45, 0.68), pinkPierMat);
    fPier.position.set(fx, 1.225, 0.4);
    fPier.castShadow = true;
    const fCap = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.14, 0.82), stoneLightMat);
    fCap.position.set(fx, 2.50, 0.4);
    gg.add(fPier, fCap);
    if (i < 5) {
      const lowWall = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.72, 0.34), pinkPierMat);
      lowWall.position.set(fx + 2.6, 0.36, 0.4);
      const railT = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.08, 0.08), mats.steelRailing);
      railT.position.set(fx + 2.6, 2.15, 0.4);
      const railB = railT.clone(); railB.position.y = 0.82;
      gg.add(lowWall, railT, railB);
      for (let p = 0; p < 11; p++) {
        const picket = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.38, 6), mats.steelRailing);
        picket.position.set(fx + 0.52 + p * 0.41, 1.48, 0.4);
        gg.add(picket);
      }
    }
  }

  // Vehicle barrier gate boom pedestal inside east entry lane
  const ped = new THREE.Mesh(new THREE.BoxGeometry(0.36, 1.05, 0.36), new THREE.MeshStandardMaterial({ color: 0x3b4d63, roughness: 0.4 }));
  ped.position.set(14.8, 0.52, -0.5);
  const boomGeo = new THREE.BoxGeometry(4.2, 0.11, 0.06);
  boomGeo.translate(-2.1, 0, 0);
  const boom = new THREE.Mesh(boomGeo, mats.barrierStripe);
  boom.position.set(14.8, 0.96, -0.5);
  boom.rotation.z = -0.82;
  gg.add(ped, boom);

  batchStaticGroup(gg, scene);
}

/** Merge static single-material meshes inside a group to drastically cut WebGL draw calls. */
function batchStaticGroup(root: THREE.Group, targetScene: THREE.Scene) {
  root.updateMatrixWorld(true);
  const buckets = new Map<THREE.Material, { geos: THREE.BufferGeometry[]; cast: boolean; recv: boolean }>();
  const keep: THREE.Mesh[] = [];

  root.traverse((obj) => {
    if (!(obj instanceof THREE.Mesh)) return;
    if (Array.isArray(obj.material)) {
      // Multi-material box meshes stay intact or split per group
      const matArr = obj.material;
      const g = obj.geometry;
      if (g.groups && g.groups.length > 0 && g.index) {
        for (const grp of g.groups) {
          const mat = matArr[grp.materialIndex ?? 0];
          if (!mat || mat.transparent) { keep.push(obj); return; }
        }
        for (const grp of g.groups) {
          const mat = matArr[grp.materialIndex ?? 0];
          const srcIdx = g.index.array;
          const posAttr = g.attributes.position;
          const normAttr = g.attributes.normal;
          const uvAttr = g.attributes.uv;
          if (!posAttr || !normAttr || !uvAttr) continue;
          const cnt = grp.count;
          const p = new Float32Array(cnt * 3);
          const n = new Float32Array(cnt * 3);
          const u = new Float32Array(cnt * 2);
          for (let i = 0; i < cnt; i++) {
            const vi = srcIdx[grp.start + i];
            p[i * 3] = posAttr.getX(vi); p[i * 3 + 1] = posAttr.getY(vi); p[i * 3 + 2] = posAttr.getZ(vi);
            n[i * 3] = normAttr.getX(vi); n[i * 3 + 1] = normAttr.getY(vi); n[i * 3 + 2] = normAttr.getZ(vi);
            u[i * 2] = uvAttr.getX(vi); u[i * 2 + 1] = uvAttr.getY(vi);
          }
          const sub = new THREE.BufferGeometry();
          sub.setAttribute('position', new THREE.BufferAttribute(p, 3));
          sub.setAttribute('normal', new THREE.BufferAttribute(n, 3));
          sub.setAttribute('uv', new THREE.BufferAttribute(u, 2));
          sub.applyMatrix4(obj.matrixWorld);
          let b = buckets.get(mat);
          if (!b) { b = { geos: [], cast: false, recv: false }; buckets.set(mat, b); }
          b.geos.push(sub);
          b.cast = b.cast || obj.castShadow;
          b.recv = b.recv || obj.receiveShadow;
        }
      } else {
        keep.push(obj);
      }
      return;
    }

    const mat = obj.material;
    if (mat.transparent) {
      keep.push(obj);
      return;
    }
    let g = obj.geometry.clone();
    if (g.index) g = g.toNonIndexed();
    if (!g.attributes.normal) g.computeVertexNormals();
    if (!g.attributes.uv) {
      g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
    }
    // Strip extra unused attributes (e.g. tangent/color) so mergeGeometries always succeeds
    for (const attrName of Object.keys(g.attributes)) {
      if (attrName !== 'position' && attrName !== 'normal' && attrName !== 'uv') {
        g.deleteAttribute(attrName);
      }
    }
    g.applyMatrix4(obj.matrixWorld);
    let b = buckets.get(mat);
    if (!b) { b = { geos: [], cast: false, recv: false }; buckets.set(mat, b); }
    b.geos.push(g);
    b.cast = b.cast || obj.castShadow;
    b.recv = b.recv || obj.receiveShadow;
  });

  const mergedGroup = new THREE.Group();
  for (const [mat, bucket] of buckets) {
    if (bucket.geos.length === 0) continue;
    const merged = mergeGeometries(bucket.geos, false);
    if (!merged) continue;
    const m = new THREE.Mesh(merged, mat);
    m.castShadow = bucket.cast;
    m.receiveShadow = bucket.recv;
    mergedGroup.add(m);
  }
  for (const obj of keep) {
    const clone = obj.clone();
    clone.position.setFromMatrixPosition(obj.matrixWorld);
    clone.quaternion.setFromRotationMatrix(obj.matrixWorld);
    clone.scale.setFromMatrixScale(obj.matrixWorld);
    mergedGroup.add(clone);
  }
  targetScene.add(mergedGroup);
}

export function buildAllBuildings(
  scene: THREE.Scene,
  hf: CampusHeightfield,
  mats: PbrMaterialSet,
  aniso: number
): { solarAnchors: SolarAnchor[]; acAnchors: AcAnchor[] } {
  const solarAnchors: SolarAnchor[] = [];
  const acAnchors: AcAnchor[] = [];
  const root = new THREE.Group();

  const buildOne = (b: BuildingDef, castShadow = true) => {
    const g = new THREE.Group();
    let gy = hf.getHeight(b.x, b.z);
    if (b.id === 'B02') gy += 2.20; // flush bottom of 9 grand risers onto PK_SE (3.14m)!
    g.position.set(b.x, gy, b.z);
    g.rotation.y = rotYFromCw(b.rotDeg);
    g.updateMatrixWorld(true);

    switch (b.archetype) {
      case 'library':
        buildLibrary(b, g, mats, aniso);
        break;
      case 'seTower':
        buildSeTower(b, g, mats, aniso);
        break;
      case 'auditorium':
        buildAuditorium(b, g, mats, aniso);
        break;
      case 'teaching':
        buildTeachingWing(b, g, mats, solarAnchors, g.matrixWorld, aniso);
        break;
      case 'dorm':
        buildDormSlab(b, g, mats, solarAnchors, acAnchors, g.matrixWorld, 'warm');
        break;
      case 'dormBlue':
        buildDormSlab(b, g, mats, solarAnchors, acAnchors, g.matrixWorld, 'blue');
        break;
      case 'dormEast':
        buildDormSlab(b, g, mats, solarAnchors, acAnchors, g.matrixWorld, 'east');
        break;
      case 'blueGym':
        buildBlueGym(b, g, mats, aniso);
        break;
      case 'blueShed':
        buildBlueShed(b, g, mats);
        if (b.extra?.wallSign) {
          const ws = createFloatingTextSign(b.extra.wallSign, '#f8e6be', '#2b558a', 102, 18, 3.6, aniso);
          ws.position.set(0, b.height * 0.42, b.d * 0.5 + 0.25);
          g.add(ws);
        }
        break;
      case 'grandstand':
        buildGrandstand(b, g, mats, aniso);
        break;
      case 'northTraining': {
        addSkirt(g, b.w, b.d, mats, 5.5);
        const body = new THREE.Mesh(new THREE.BoxGeometry(b.w, b.height, b.d), mats.academicRedFacade);
        body.position.y = b.height * 0.5;
        body.castShadow = true;
        body.receiveShadow = true;
        g.add(body);
        addFlatRoofParapet(g, b.w, b.d, b.height, mats, 1.0, 0.6, mats.coolGreyWall);
        addPenthouse(g, -b.w * 0.25, b.height, 0, 7, 3.6, 6, mats.coolGreyWall, mats.concreteRoof);
        addPenthouse(g, b.w * 0.22, b.height, 0, 7, 3.6, 6, mats.coolGreyWall, mats.concreteRoof);
        if (b.extra?.wallSign) {
          const ws = createFloatingTextSign(b.extra.wallSign, '#f8e6be', '#8f2523', 102, 13, 3.2, aniso);
          ws.position.set(0, b.height * 0.65, b.d * 0.5 + 0.35);
          g.add(ws);
        }
        break;
      }
      case 'academicPlain': {
        addSkirt(g, b.w, b.d, mats, 5.5);
        const fm = b.marqueeRed ? mats.academicRedFacade : mats.teachingFacade;
        const body = new THREE.Mesh(new THREE.BoxGeometry(b.w, b.height, b.d), [
          b.marqueeRed ? mats.maroonTile : mats.coolGreyWall,
          b.marqueeRed ? mats.maroonTile : mats.coolGreyWall,
          mats.concreteRoof,
          mats.concreteRoof,
          fm,
          fm,
        ]);
        body.position.y = b.height * 0.5;
        body.castShadow = true;
        body.receiveShadow = true;
        g.add(body);
        addFlatRoofParapet(g, b.w, b.d, b.height, mats, 1.0, 0.6, mats.coolGreyWall);
        addPenthouse(g, b.w * 0.25, b.height, -2, 6, 3.5, 5, mats.coolGreyWall, mats.concreteRoof);
        if (b.extra?.wallSign) {
          const wsW = createFloatingTextSign(b.extra.wallSign, '#f8f4e8', b.marqueeRed ? '#7f1d1d' : '#1e3a5f', 104, 12, 3.0, aniso);
          wsW.rotation.y = -Math.PI * 0.5;
          wsW.position.set(-b.w * 0.5 - 0.35, b.height * 0.80, 0);
          const wsS = createFloatingTextSign(b.extra.wallSign, '#f8f4e8', b.marqueeRed ? '#7f1d1d' : '#1e3a5f', 104, 12, 3.0, aniso);
          wsS.position.set(0, b.height * 0.82, b.d * 0.5 + 0.35);
          g.add(wsW, wsS);
        }
        if (b.extra?.hasEastAnnex) {
          const ax = new THREE.Mesh(
            new THREE.BoxGeometry(b.extra.annexW || 12, b.extra.annexH || 5, b.extra.annexD || 30),
            mats.darkRoofMetal
          );
          ax.position.set(b.w * 0.5 + 8, (b.extra.annexH || 5) * 0.5, 6);
          ax.castShadow = true;
          g.add(ax);
        }
        break;
      }
      case 'swCluster': {
        addSkirt(g, b.w, b.d, mats, 6.0);
        const body = new THREE.Mesh(new THREE.BoxGeometry(b.w, b.height, b.d), [
          mats.coolGreyWall,
          mats.coolGreyWall,
          mats.concreteRoof,
          mats.concreteRoof,
          mats.teachingFacade,
          mats.teachingFacade,
        ]);
        body.position.y = b.height * 0.5;
        body.castShadow = true;
        body.receiveShadow = true;
        g.add(body);
        addFlatRoofParapet(g, b.w, b.d, b.height, mats, 0.9, 0.55, mats.whiteCornice);
        break;
      }
      case 'swTurret': {
        // 民族技艺传承中心 angled cube wings (coral-maroon glazed tiles matching map & gaokao_static_thumb.jpg!)
        addSkirt(g, b.w, b.d, mats, 6.5);
        const tur = new THREE.Mesh(
          new THREE.BoxGeometry(b.w * 0.95, b.height, b.d * 0.95),
          [
            mats.coralEndWall,
            mats.coralEndWall,
            mats.concreteRoof,
            mats.concreteRoof,
            mats.maroonTile,
            mats.maroonTile,
          ]
        );
        tur.position.y = b.height * 0.5;
        tur.castShadow = true;
        tur.receiveShadow = true;
        g.add(tur);
        for (let f = 1; f <= 3; f++) {
          const trim = new THREE.Mesh(new THREE.BoxGeometry(b.w + 0.3, 0.45, b.d + 0.3), mats.whiteCornice);
          trim.position.y = (f * b.height) / 4;
          g.add(trim);
        }
        break;
      }
      case 'solarOffCampus': {
        addSkirt(g, b.w, b.d, mats, 8.0);
        const body = new THREE.Mesh(new THREE.BoxGeometry(b.w, b.height, b.d), mats.cityDarkFacade);
        body.position.y = b.height * 0.5;
        body.castShadow = true;
        body.receiveShadow = true;
        g.add(body);
        const pv = new THREE.Mesh(new THREE.BoxGeometry(b.w - 1.2, 0.35, b.d - 1.2), mats.solarPanel);
        pv.position.y = b.height + 0.25;
        pv.receiveShadow = true;
        g.add(pv);
        if (b.extra?.bluePenthouses) {
          addPenthouse(g, b.w * 0.38, b.height + 0.3, -b.d * 0.25, 9, 4.5, 9, mats.whiteCornice, mats.blueMetalRoof);
          addPenthouse(g, b.w * 0.38, b.height + 0.3, b.d * 0.2, 9, 4.5, 9, mats.whiteCornice, mats.blueMetalRoof);
        }
        break;
      }
      case 'utilityShed': {
        addSkirt(g, b.w, b.d, mats, 3.0);
        const body = new THREE.Mesh(new THREE.BoxGeometry(b.w, b.height, b.d), mats.concreteFlat);
        body.position.y = b.height * 0.5;
        body.castShadow = true;
        const rf = new THREE.Mesh(new THREE.BoxGeometry(b.w + 0.8, 0.35, b.d + 0.8), mats.blueMetalRoof);
        rf.position.y = b.height + 0.18;
        g.add(body, rf);
        if (b.id === 'U01c') {
          const cs = createFloatingTextSign('校医务室', '#b91f24', '#f4f6f8', 96, 5.2, 1.35, aniso);
          cs.position.set(-b.w * 0.5 - 0.14, b.height * 0.65, 0);
          cs.rotation.y = -Math.PI / 2;
          g.add(cs);
        }
        break;
      }
      case 'cityTower': {
        addSkirt(g, b.w, b.d, mats, 8.0);
        const mesh = new THREE.Mesh(new THREE.BoxGeometry(b.w, b.height, b.d), mats.cityDarkFacade);
        mesh.position.y = b.height * 0.5;
        mesh.castShadow = castShadow;
        mesh.receiveShadow = true;
        const crown = new THREE.Mesh(new THREE.BoxGeometry(b.w + 0.65, 1.05, b.d + 0.65), mats.whiteCornice);
        crown.position.y = b.height + 0.28;
        const rf = new THREE.Mesh(new THREE.BoxGeometry(b.w * 0.56, 2.4, b.d * 0.52), mats.coolGreyWall);
        rf.position.y = b.height + 1.4;
        const rfCap = new THREE.Mesh(new THREE.BoxGeometry(b.w * 0.60, 0.35, b.d * 0.56), mats.darkRoofMetal);
        rfCap.position.y = b.height + 2.75;
        for (const sx of [-1, 1]) {
          for (const sz of [-1, 1]) {
            const pier = new THREE.Mesh(new THREE.BoxGeometry(0.95, b.height, 0.95), mats.whiteCornice);
            pier.position.set(sx * (b.w * 0.5 - 0.1), b.height * 0.5, sz * (b.d * 0.5 - 0.1));
            g.add(pier);
          }
        }
        g.add(mesh, crown, rf, rfCap);
        break;
      }
      case 'citySlab': {
        // 贵丰公馆小区 & 峡谷美地 (warm cream windowed long facades + coral-red narrow gable ends!)
        addSkirt(g, b.w, b.d, mats, 8.0);
        const wideX = b.w >= b.d;
        const matX = wideX ? mats.coralEndWall : mats.cityFacade;
        const matZ = wideX ? mats.cityFacade : mats.coralEndWall;
        const mesh = new THREE.Mesh(new THREE.BoxGeometry(b.w, b.height, b.d), [
          matX,
          matX,
          mats.concreteRoof,
          mats.concreteRoof,
          matZ,
          matZ,
        ]);
        mesh.position.y = b.height * 0.5;
        mesh.castShadow = castShadow;
        mesh.receiveShadow = true;
        const rf = new THREE.Mesh(new THREE.BoxGeometry(b.w - 0.8, 0.85, b.d - 0.8), mats.concreteRoof);
        rf.position.y = b.height + 0.25;
        g.add(mesh, rf);
        break;
      }
      case 'cityPodium': {
        addSkirt(g, b.w, b.d, mats, 6.0);
        const mesh = new THREE.Mesh(new THREE.BoxGeometry(b.w, b.height, b.d), mats.cityFacade);
        mesh.position.y = b.height * 0.5;
        mesh.castShadow = false;
        mesh.receiveShadow = true;
        const gr = new THREE.Mesh(new THREE.BoxGeometry(b.w - 1.4, 0.5, b.d - 1.4), mats.greenRoof);
        gr.position.y = b.height + 0.15;
        g.add(mesh, gr);
        break;
      }
    }

    root.add(g);
  };

  for (const b of CAMPUS_BUILDINGS) buildOne(b, true);

  // Build 3-story open grey colonnade skybridges cleanly connecting 第一↔第二↔第三教学楼 (B20a-c)!
  // Exact 3 horizontal white tubular rails per floor & thick grey piers matching gaokao_1551083269_full.jpg!
  const pairs: [string, string][] = [['B20a', 'B20b'], ['B20b', 'B20c']];
  for (const [idA, idB] of pairs) {
    const bA = CAMPUS_BUILDINGS.find((x) => x.id === idA)!;
    const bB = CAMPUS_BUILDINGS.find((x) => x.id === idB)!;
    const rad = THREE.MathUtils.degToRad(bA.rotDeg);
    const ca = Math.cos(rad);
    const sa = Math.sin(rad);
    const ax = bA.x + (bA.w * 0.36) * ca - (bA.d * 0.5) * sa;
    const az = bA.z + (bA.w * 0.36) * sa + (bA.d * 0.5) * ca;
    const bx = bB.x + (bB.w * 0.24) * ca - (-bB.d * 0.5) * sa;
    const bz = bB.z + (bB.w * 0.24) * sa + (-bB.d * 0.5) * ca;
    const mx = (ax + bx) * 0.5;
    const mz = (az + bz) * 0.5;
    const len = Math.hypot(bx - ax, bz - az) + 1.5;
    const bridgeW = 4.8;
    const rotY = -Math.atan2(bz - az, bx - ax);
    const baseY = Math.min(hf.getHeight(bA.x, bA.z), hf.getHeight(bB.x, bB.z));

    const sg = new THREE.Group();
    sg.position.set(mx, baseY, mz);
    sg.rotation.y = rotY;
    for (let fl = 0; fl < 3; fl++) {
      const fy = 3.8 * (fl + 1);
      const slab = new THREE.Mesh(new THREE.BoxGeometry(len, 0.72, bridgeW), mats.coolGreyWall);
      slab.position.y = fy;
      slab.castShadow = true;
      slab.receiveShadow = true;
      sg.add(slab);
      for (const side of [-1, 1]) {
        // 3 horizontal white tubular rails per floor (photo exact!)
        for (const ry of [0.42, 0.78, 1.14]) {
          const rail = new THREE.Mesh(new THREE.BoxGeometry(len, 0.08, 0.07), mats.whiteCornice);
          rail.position.set(0, fy + ry, side * (bridgeW * 0.46));
          sg.add(rail);
        }
        // Intermediate guardrail stanchions
        for (let sx = -len * 0.42; sx <= len * 0.42; sx += 3.2) {
          const st = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.18, 0.08), mats.whiteCornice);
          st.position.set(sx, fy + 0.58, side * (bridgeW * 0.46));
          sg.add(st);
        }
      }
    }
    const roof = new THREE.Mesh(new THREE.BoxGeometry(len, 1.05, bridgeW + 0.4), mats.coolGreyWall);
    roof.position.y = 14.9;
    roof.castShadow = true;
    const roofCap = new THREE.Mesh(new THREE.BoxGeometry(len + 0.2, 0.22, bridgeW + 0.6), mats.whiteCornice);
    roofCap.position.y = 15.5;
    sg.add(roof, roofCap);
    for (const px of [-len * 0.26, len * 0.26]) {
      for (const side of [-1, 1]) {
        const col = new THREE.Mesh(new THREE.BoxGeometry(0.88, 26.0, 0.88), mats.coolGreyWall);
        col.position.set(px, 2.0, side * (bridgeW * 0.45));
        col.castShadow = true;
        sg.add(col);
      }
    }
    root.add(sg);
  }

  // Secondary campus gates: 西门 (vehicle/courier entrance) & 东门 (1:1 real-photo pedestrian gate)
  for (const sgDef of SECONDARY_GATES) {
    const gy = hf.getHeight(sgDef.x, sgDef.z);
    const gg = new THREE.Group();
    gg.position.set(sgDef.x, gy, sgDef.z);
    gg.rotation.y = rotYFromCw(sgDef.rotDeg);

    if (sgDef.id === 'G03') {
      buildEastGate(gg, mats, aniso);
      root.add(gg);
      continue;
    }

    for (const sx of [-1, 1]) {
      const pier = new THREE.Mesh(new THREE.BoxGeometry(1.45, 3.6, 1.45), mats.stripedPier);
      pier.position.set(sx * (sgDef.width * 0.5), 1.8, 0);
      pier.castShadow = true;
      const cap = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.18, 1.65), mats.curbStone);
      cap.position.set(pier.position.x, 3.68, 0);
      gg.add(pier, cap);
    }
    const booth = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.8, 2.6), mats.coolGreyWall);
    booth.position.set(-sgDef.width * 0.5 - 2.0, 1.4, 0);
    const bWin = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.0, 2.7), mats.glassCurtain);
    bWin.position.set(booth.position.x, 1.68, 0);
    const boom = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.1, 0.06), new THREE.MeshStandardMaterial({ color: 0xd93832 }));
    boom.position.set(-sgDef.width * 0.5 + 2.4, 0.98, 0.4);
    const sign = createFloatingTextSign(sgDef.label, '#f8e6be', '#8e2226', 110, 4.4, 1.4, aniso);
    sign.position.set(0, 4.0, 0);
    gg.add(booth, bWin, boom, sign);
    root.add(gg);
  }

  buildMainGate(scene, hf, mats, aniso);
  batchStaticGroup(root, scene);
  return { solarAnchors, acAnchors };
}

/**
 * 1:1 reconstruction of 东门 (G03) from user-provided photo (looking from outside -Z inward +Z):
 * - Left (+X south): yellow express parcel cabinet with rain canopy + stainless 4-tier food-delivery rack full of bags
 * - Center-left: flat-roofed Security Booth (light panel left facade, 3 brick-red pilasters + 2 narrow windows, right walk-through portal, roof AC & CCTV)
 * - Right (-X north): light mint floor strip, 4 stainless face-scan turnstiles w/ core-value placards, 2 beige market umbrellas, granite sphere bollards
 * - Foreground (-Z outside apron): yellow diamond-hatched No-Parking zone over asphalt
 */
function buildEastGate(gg: THREE.Group, mats: PbrMaterialSet, aniso: number) {
  // Deep concrete plinth skirt anchoring East Gate cleanly into elevated 12.8m east ridge
  const apronBase = new THREE.Mesh(new THREE.BoxGeometry(16.2, 8.0, 10.6), mats.retainingWall);
  apronBase.position.set(0.4, -4.00, -0.4);
  apronBase.receiveShadow = true;
  gg.add(apronBase);

  // 1. Yellow diamond-hatched no-parking apron texture (-Z outside facing street)
  const yc = document.createElement('canvas');
  yc.width = 512; yc.height = 256;
  const yctx = yc.getContext('2d')!;
  yctx.fillStyle = '#3f444a';
  yctx.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 4500; i++) {
    const v = 50 + ((i * 47) % 28);
    yctx.fillStyle = `rgba(${v},${v + 2},${v + 4},0.35)`;
    yctx.fillRect((i * 197) % 512, (i * 89) % 256, 2, 2);
  }
  yctx.strokeStyle = 'rgba(232,194,76,0.88)';
  yctx.lineWidth = 7;
  yctx.strokeRect(10, 10, 492, 236);
  yctx.save();
  yctx.beginPath(); yctx.rect(10, 10, 492, 236); yctx.clip();
  yctx.lineWidth = 6;
  for (let d = -260; d <= 780; d += 56) {
    yctx.beginPath(); yctx.moveTo(d, 0); yctx.lineTo(d + 256, 256); yctx.stroke();
    yctx.beginPath(); yctx.moveTo(d, 256); yctx.lineTo(d + 256, 0); yctx.stroke();
  }
  yctx.restore();
  const yTex = new THREE.CanvasTexture(yc);
  yTex.colorSpace = THREE.SRGBColorSpace;
  yTex.anisotropy = aniso;
  const yellowGrid = new THREE.Mesh(
    new THREE.PlaneGeometry(14.8, 5.4).rotateX(-Math.PI / 2),
    new THREE.MeshStandardMaterial({ map: yTex, roughness: 0.86, polygonOffset: true, polygonOffsetFactor: -2 })
  );
  yellowGrid.position.set(0.6, 0.03, -3.5);
  yellowGrid.receiveShadow = true;
  gg.add(yellowGrid);

  // Light seafoam-mint anti-slip pedestrian floor strip under turnstiles (-X north)
  const mintFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(6.8, 4.2).rotateX(-Math.PI / 2),
    new THREE.MeshStandardMaterial({ color: 0x89b3a3, roughness: 0.82, polygonOffset: true, polygonOffsetFactor: -3 })
  );
  mintFloor.position.set(-3.9, 0.035, 0.2);
  mintFloor.receiveShadow = true;
  gg.add(mintFloor);

  // 2. Local textures for Security Booth panels & brick-red pilasters
  const pc = document.createElement('canvas');
  pc.width = 256; pc.height = 256;
  const pctx = pc.getContext('2d')!;
  pctx.fillStyle = '#e5e7e6';
  pctx.fillRect(0, 0, 256, 256);
  pctx.strokeStyle = 'rgba(130,136,142,0.55)';
  pctx.lineWidth = 3;
  for (let y = 0; y <= 256; y += 64) {
    pctx.beginPath(); pctx.moveTo(0, y); pctx.lineTo(256, y); pctx.stroke();
  }
  for (let x = 0; x <= 256; x += 128) {
    pctx.beginPath(); pctx.moveTo(x, 0); pctx.lineTo(x, 256); pctx.stroke();
  }
  const panelTex = new THREE.CanvasTexture(pc);
  panelTex.colorSpace = THREE.SRGBColorSpace;
  panelTex.anisotropy = aniso;
  const boothPanelMat = new THREE.MeshStandardMaterial({ map: panelTex, roughness: 0.56, metalness: 0.08 });

  const brc = document.createElement('canvas');
  brc.width = 128; brc.height = 128;
  const brctx = brc.getContext('2d')!;
  brctx.fillStyle = '#9f4139';
  brctx.fillRect(0, 0, 128, 128);
  brctx.strokeStyle = 'rgba(218,196,184,0.34)';
  brctx.lineWidth = 2;
  for (let row = 0; row < 8; row++) {
    const ry = row * 16;
    brctx.beginPath(); brctx.moveTo(0, ry); brctx.lineTo(128, ry); brctx.stroke();
    const off = (row % 2) * 16;
    for (let x = off; x < 128; x += 32) {
      brctx.beginPath(); brctx.moveTo(x, ry); brctx.lineTo(x, ry + 16); brctx.stroke();
    }
  }
  const brickTex = new THREE.CanvasTexture(brc);
  brickTex.colorSpace = THREE.SRGBColorSpace;
  brickTex.wrapS = brickTex.wrapT = THREE.RepeatWrapping;
  brickTex.repeat.set(1, 3);
  brickTex.anisotropy = aniso;
  const brickRedMat = new THREE.MeshStandardMaterial({
    map: brickTex,
    roughness: 0.72,
    metalness: 0.04,
  });
  const darkInteriorMat = new THREE.MeshStandardMaterial({ color: 0x5c636b, roughness: 0.88 });
  const roofDarkMat = new THREE.MeshStandardMaterial({ color: 0x454947, roughness: 0.92 });
  const steelMat = mats.steelRailing;

  // 3. Security Booth (保安亭: centered at x=+2.7, z=0.5, width=6.0m, depth=3.8m, height=3.1m)
  const bx = 2.7;
  const bz = 0.5;
  const bw = 6.0;
  const bd = 3.8;
  const bh = 3.05;

  // Back wall (+Z campus side) & left side wall (+X south) & recessed roof slab
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, 0.28), boothPanelMat);
  backWall.position.set(bx, bh * 0.5, bz + bd * 0.5 - 0.14);
  backWall.castShadow = true; backWall.receiveShadow = true;
  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.28, bh, bd), boothPanelMat);
  leftWall.position.set(bx + bw * 0.5 - 0.14, bh * 0.5, bz);
  leftWall.castShadow = true; leftWall.receiveShadow = true;
  // Side slit window on left (+X) wall
  const leftWin = new THREE.Mesh(new THREE.BoxGeometry(0.32, 1.1, 0.9), mats.glassCurtain);
  leftWin.position.set(bx + bw * 0.5 - 0.14, 1.65, bz + 0.1);
  // Inner partition wall separating enclosed room from open walk-through portal on the right (-X)
  const midWall = new THREE.Mesh(new THREE.BoxGeometry(0.22, bh, bd - 0.3), boothPanelMat);
  midWall.position.set(bx - 1.05, bh * 0.5, bz);
  // Mid-slate interior back wall inside walk-through check bay so guard stands out clearly
  const portalBack = new THREE.Mesh(new THREE.BoxGeometry(1.85, bh - 0.1, 0.12), darkInteriorMat);
  portalBack.position.set(bx - 2.02, (bh - 0.1) * 0.5, bz + 0.65);

  // Outer front facade (-Z street side): left panel cladding + 3 brick-red pilasters + 2 narrow glass windows + right portal!
  const frontLeftPanel = new THREE.Mesh(new THREE.BoxGeometry(2.65, bh, 0.26), boothPanelMat);
  frontLeftPanel.position.set(bx + 1.68, bh * 0.5, bz - bd * 0.5 + 0.13);
  frontLeftPanel.castShadow = true; frontLeftPanel.receiveShadow = true;

  // 3 brick-red pilasters flanking 2 vertical slit windows (matches photo exact!)
  for (const pxOff of [0.22, -0.35, -0.92]) {
    const pil = new THREE.Mesh(new THREE.BoxGeometry(0.28, bh, 0.30), brickRedMat);
    pil.position.set(bx + pxOff, bh * 0.5, bz - bd * 0.5 + 0.14);
    pil.castShadow = true;
    gg.add(pil);
  }
  for (const wxOff of [-0.065, -0.635]) {
    const slitWin = new THREE.Mesh(new THREE.BoxGeometry(0.32, 2.25, 0.12), mats.glassCurtain);
    slitWin.position.set(bx + wxOff, 1.38, bz - bd * 0.5 + 0.14);
    gg.add(slitWin);
  }
  // Right outer corner brick-red pillar framing walk-through archway + brick-red fascia header above windows & doorway
  const rightCornerPil = new THREE.Mesh(new THREE.BoxGeometry(0.34, bh, 0.34), brickRedMat);
  rightCornerPil.position.set(bx - bw * 0.5 + 0.17, bh * 0.5, bz - bd * 0.5 + 0.16);
  rightCornerPil.castShadow = true;
  const rightRearPil = rightCornerPil.clone();
  rightRearPil.position.z = bz + bd * 0.5 - 0.17;
  const frontHeader = new THREE.Mesh(new THREE.BoxGeometry(3.45, 0.42, 0.32), brickRedMat);
  frontHeader.position.set(bx - 1.30, bh - 0.21, bz - bd * 0.5 + 0.15);
  const rightBeam = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.42, bd), brickRedMat);
  rightBeam.position.set(bx - bw * 0.5 + 0.17, bh - 0.21, bz);

  // Dark security guard silhouette + red armband + desk inside the right walk-through portal
  const guardMat = new THREE.MeshStandardMaterial({ color: 0x1a202c, roughness: 0.85 });
  const guardBody = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.05, 0.26), guardMat);
  guardBody.position.set(bx - 1.98, 1.15, bz - 0.15);
  const guardArmband = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.12, 0.28), new THREE.MeshStandardMaterial({ color: 0xcc2c24, roughness: 0.55 }));
  guardArmband.position.set(bx - 1.74, 1.36, bz - 0.15);
  const guardHead = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 6), new THREE.MeshStandardMaterial({ color: 0x26262a, roughness: 0.7 }));
  guardHead.position.set(bx - 1.98, 1.76, bz - 0.15);
  const guardDesk = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.88, 0.48), new THREE.MeshStandardMaterial({ color: 0x3b424c, roughness: 0.6 }));
  guardDesk.position.set(bx - 2.02, 0.44, bz - 0.55);

  // Recessed flat concrete roof & parapet coping
  const roofSlab = new THREE.Mesh(new THREE.BoxGeometry(bw - 0.2, 0.22, bd - 0.2), roofDarkMat);
  roofSlab.position.set(bx, bh - 0.12, bz);
  roofSlab.receiveShadow = true;
  const pH = 0.44;
  const pF = new THREE.Mesh(new THREE.BoxGeometry(bw + 0.14, pH, 0.24), boothPanelMat);
  pF.position.set(bx, bh + pH * 0.5 - 0.05, bz - bd * 0.5 + 0.06);
  const pB = pF.clone(); pB.position.z = bz + bd * 0.5 - 0.06;
  const pL = new THREE.Mesh(new THREE.BoxGeometry(0.24, pH, bd + 0.14), boothPanelMat);
  pL.position.set(bx + bw * 0.5 - 0.06, bh + pH * 0.5 - 0.05, bz);
  const pR = pL.clone(); pR.position.x = bx - bw * 0.5 + 0.06;

  // Rooftop AC outdoor unit (visible above parapet) + 2 sleek angled white bullet CCTV cameras
  const acBox = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.62, 0.36), new THREE.MeshStandardMaterial({ color: 0xe6e8e8, roughness: 0.48 }));
  acBox.position.set(bx + 1.55, bh + 0.42, bz - bd * 0.5 + 0.52);
  const acFan = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.38, 12).rotateX(Math.PI / 2), mats.blackIronFence);
  acFan.position.copy(acBox.position);
  for (const cx of [bx + 2.85, bx - 0.15]) {
    const camMount = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.12, 0.10), mats.whiteCornice);
    camMount.position.set(cx, bh + 0.20, bz - bd * 0.5 - 0.08);
    const camArm = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.28, 6).rotateX(Math.PI / 2), steelMat);
    camArm.position.set(cx, bh + 0.18, bz - bd * 0.5 - 0.20);
    const camHead = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.068, 0.28, 8).rotateX(Math.PI / 2), mats.whiteCornice);
    camHead.position.set(cx, bh + 0.15, bz - bd * 0.5 - 0.32);
    camHead.rotation.x = 0.28;
    const camLens = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.04, 8).rotateX(Math.PI / 2), mats.blackIronFence);
    camLens.position.set(cx, bh + 0.11, bz - bd * 0.5 - 0.45);
    camLens.rotation.x = 0.28;
    gg.add(camMount, camArm, camHead, camLens);
  }
  gg.add(
    backWall, leftWall, leftWin, midWall, portalBack,
    frontLeftPanel, rightCornerPil, rightRearPil, frontHeader, rightBeam,
    guardBody, guardArmband, guardHead, guardDesk,
    roofSlab, pF, pB, pL, pR, acBox, acFan
  );

  // 4. Stainless-steel 4-tier Food Delivery Rack (外卖架) packed against left front booth wall (+X side)
  const rx = bx + 1.55;
  const rz = bz - bd * 0.5 - 0.48;
  const rw = 3.15;
  const rh = 2.08;
  const rd = 0.62;
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.06, rh, 0.06), steelMat);
      post.position.set(rx + sx * (rw * 0.48), rh * 0.5, rz + sz * (rd * 0.45));
      gg.add(post);
    }
  }
  const rackBack = new THREE.Mesh(new THREE.BoxGeometry(rw, rh, 0.05), new THREE.MeshStandardMaterial({ color: 0x8f969c, roughness: 0.45, metalness: 0.55 }));
  rackBack.position.set(rx, rh * 0.5, rz + rd * 0.46);
  const rackTop = new THREE.Mesh(new THREE.BoxGeometry(rw + 0.16, 0.07, rd + 0.18), steelMat);
  rackTop.position.set(rx, rh + 0.03, rz - 0.04);
  gg.add(rackBack, rackTop);

  // 4 horizontal shelves + dense colorful takeout bags & white receipt slips (matches real photo!)
  const bagColors = [0xf2f0eb, 0xd8b689, 0xd8463e, 0xe8bc42, 0x7cb68e, 0x6ea6d4, 0xe89eb2, 0x3b444e, 0xffffff, 0xc87442];
  const bagMats = bagColors.map((hex) => new THREE.MeshStandardMaterial({ color: hex, roughness: 0.78 }));
  const slipMat = new THREE.MeshBasicMaterial({ color: 0xfafaf8 });
  for (let tier = 0; tier < 4; tier++) {
    const sy = 0.34 + tier * 0.46;
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(rw - 0.04, 0.04, rd), steelMat);
    shelf.position.set(rx, sy, rz);
    gg.add(shelf);
    const bagCount = 11;
    for (let b = 0; b < bagCount; b++) {
      const seed = tier * 31 + b * 17;
      if (seed % 7 === 0) continue; // natural gaps
      const bw2 = 0.18 + (seed % 4) * 0.025;
      const bh2 = 0.24 + (seed % 3) * 0.045;
      const bd2 = 0.22 + (seed % 2) * 0.06;
      const bx2 = rx - rw * 0.42 + b * ((rw * 0.84) / (bagCount - 1));
      const bag = new THREE.Mesh(new THREE.BoxGeometry(bw2, bh2, bd2), bagMats[seed % bagMats.length]);
      bag.position.set(bx2, sy + 0.02 + bh2 * 0.5, rz - 0.06 + ((seed % 3) - 1) * 0.05);
      bag.rotation.y = ((seed % 5) - 2) * 0.14;
      gg.add(bag);
      if (seed % 3 !== 0) {
        const slip = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 0.14), slipMat);
        slip.position.set(bx2 + 0.02, sy + bh2 * 0.52, rz - bd2 * 0.5 - 0.11);
        slip.rotation.y = Math.PI;
        gg.add(slip);
      }
    }
  }

  // 5. Yellow Express Parcel Locker Cabinet (快递柜) on the far left (+X side of takeout rack)
  const lc = document.createElement('canvas');
  lc.width = 256; lc.height = 256;
  const lctx = lc.getContext('2d')!;
  lctx.fillStyle = '#e2c643';
  lctx.fillRect(0, 0, 256, 256);
  for (let r = 0; r < 6; r++) {
    for (let c = 0; c < 4; c++) {
      lctx.fillStyle = (r === 2 && c === 1) ? '#232830' : '#f3eed3';
      lctx.fillRect(c * 60 + 12, r * 38 + 16, 48, 30);
      lctx.strokeStyle = '#8a7420';
      lctx.lineWidth = 3;
      lctx.strokeRect(c * 60 + 12, r * 38 + 16, 48, 30);
    }
  }
  const lockerTex = new THREE.CanvasTexture(lc);
  lockerTex.colorSpace = THREE.SRGBColorSpace;
  lockerTex.anisotropy = aniso;
  const lockerMat = new THREE.MeshStandardMaterial({ map: lockerTex, roughness: 0.42, metalness: 0.15 });
  const yellowTrimMat = new THREE.MeshStandardMaterial({ color: 0xdec242, roughness: 0.48, metalness: 0.18 });
  const lockerX = rx + rw * 0.5 + 1.05;
  const locker = new THREE.Mesh(
    new THREE.BoxGeometry(1.75, 2.08, 0.72),
    [yellowTrimMat, yellowTrimMat, yellowTrimMat, yellowTrimMat, yellowTrimMat, lockerMat]
  );
  locker.position.set(lockerX, 1.04, rz);
  locker.castShadow = true;
  const lockerCanopy = new THREE.Mesh(
    new THREE.BoxGeometry(1.98, 0.08, 1.38),
    new THREE.MeshStandardMaterial({ color: 0xe6d162, roughness: 0.36, transparent: true, opacity: 0.88 })
  );
  lockerCanopy.position.set(lockerX, 2.26, rz - 0.16);
  lockerCanopy.rotation.x = -0.18;
  gg.add(locker, lockerCanopy);

  // 6. Stainless Face-Scan Turnstile Row (4 pedestrian lanes on right/-X side)
  const makeCoreValuePlacard = (topLine: string, botLine: string) => {
    const vc = document.createElement('canvas');
    vc.width = 128; vc.height = 300;
    const vctx = vc.getContext('2d')!;
    vctx.fillStyle = '#9e2624';
    vctx.fillRect(0, 0, 128, 300);
    vctx.strokeStyle = 'rgba(248,240,224,0.65)';
    vctx.lineWidth = 6;
    vctx.strokeRect(8, 8, 112, 284);
    vctx.fillStyle = '#faf4e6';
    vctx.font = 'bold 46px "Noto Sans SC", "Microsoft YaHei", sans-serif';
    vctx.textAlign = 'center';
    vctx.textBaseline = 'middle';
    vctx.fillText(topLine, 64, 96);
    vctx.fillText(botLine, 64, 204);
    const vt = new THREE.CanvasTexture(vc);
    vt.colorSpace = THREE.SRGBColorSpace;
    vt.anisotropy = aniso;
    return new THREE.Mesh(
      new THREE.PlaneGeometry(0.24, 0.56),
      new THREE.MeshStandardMaterial({ map: vt, roughness: 0.45, side: THREE.DoubleSide })
    );
  };
  const mottoPairs: [string, string][] = [['文明', '和谐'], ['自由', '平等'], ['公正', '法治'], ['诚信', '友善']];
  for (let i = 0; i < 5; i++) {
    const tx = -0.75 - i * 1.48;
    const ped = new THREE.Mesh(new THREE.BoxGeometry(0.26, 1.05, 1.35), steelMat);
    ped.position.set(tx, 0.525, 0.15);
    ped.castShadow = true;
    const pedTop = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.06, 1.38), mats.blackIronFence);
    pedTop.position.set(tx, 1.06, 0.15);
    gg.add(ped, pedTop);

    // Vertical facial-recognition terminal pole + black screen facing street (-Z)
    if (i < 4) {
      const scanPole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.55, 6), steelMat);
      scanPole.position.set(tx, 1.32, 0.12);
      const scanHead = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.30, 0.07), mats.blackIronFence);
      scanHead.position.set(tx, 1.60, 0.10);
      scanHead.rotation.x = 0.18;
      // Core values portrait red placard mounted cleanly on front face (-Z) of turnstile pedestal
      const sign = makeCoreValuePlacard(mottoPairs[i][0], mottoPairs[i][1]);
      sign.position.set(tx, 0.56, -0.54);
      sign.rotation.y = Math.PI;
      gg.add(scanPole, scanHead, sign);
    }

    // Stainless swing rail / picket divider inside far-right gate lane
    if (i === 3) {
      const railBar = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.08, 0.06), steelMat);
      railBar.position.set(tx - 0.74, 0.85, 0.15);
      const railLow = railBar.clone(); railLow.position.y = 0.32;
      gg.add(railBar, railLow);
      for (let b = 0; b < 5; b++) {
        const picket = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.54, 6), steelMat);
        picket.position.set(tx - 0.28 - b * 0.23, 0.58, 0.15);
        gg.add(picket);
      }
    }
  }

  // 7. Two large beige square double-tiered market umbrellas sheltering the turnstiles
  const umbClothMat = new THREE.MeshStandardMaterial({ color: 0xcdc4b2, roughness: 0.88, side: THREE.DoubleSide });
  for (const ux of [-1.85, -4.65]) {
    const uPole = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 2.75, 8), mats.blackIronFence);
    uPole.position.set(ux, 1.38, 1.05);
    const uBase = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.12, 0.55), mats.graniteMonument);
    uBase.position.set(ux, 0.06, 1.05);
    const uCanopy = new THREE.Mesh(new THREE.ConeGeometry(2.05, 0.62, 4), umbClothMat);
    uCanopy.position.set(ux, 2.66, 1.05);
    uCanopy.rotation.y = Math.PI * 0.25;
    uCanopy.castShadow = true;
    const uTierTop = new THREE.Mesh(new THREE.ConeGeometry(0.88, 0.28, 4), umbClothMat);
    uTierTop.position.set(ux, 2.98, 1.05);
    uTierTop.rotation.y = Math.PI * 0.25;
    gg.add(uPole, uBase, uCanopy, uTierTop);
  }

  // 8. Granite sphere bollards (石球) along turnstile apron
  for (const bxBall of [-1.55, -3.95, -6.15]) {
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.28, 14, 12), mats.graniteMonument);
    ball.position.set(bxBall, 0.26, -1.15);
    ball.castShadow = true;
    const bPad = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.08, 12), mats.curbStone);
    bPad.position.set(bxBall, 0.04, -1.15);
    gg.add(ball, bPad);
  }

  // Paved pedestrian apron connecting turnstiles & booth interior back to campus road R_mid_cross (+Z)
  const rearWalk = new THREE.Mesh(new THREE.PlaneGeometry(11.6, 5.2).rotateX(-Math.PI / 2), mats.plazaGranite);
  rearWalk.position.set(-1.6, 0.02, 4.6);
  rearWalk.receiveShadow = true;
  gg.add(rearWalk);
}
