import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { CampusHeightfield } from '../core/heightfield';
import {
  BuildingDef,
  CAMPUS_BUILDINGS,
  CITY_BUILDINGS,
  MAIN_GATE,
  SECONDARY_GATES,
} from '../data/campusData';
import { PbrMaterialSet } from '../materials/pbrLibrary';
import {
  createFloatingTextSign,
  createGateMonumentTexture,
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

  // Recessed 1F open colonnade core & white structural perimeter columns
  const recCore = new THREE.Mesh(new THREE.BoxGeometry(w - 5.2, colH, d - 5.2), libGlassMat);
  recCore.position.y = colH * 0.5;
  g.add(recCore);
  for (let x = -w * 0.5 + 1.2; x <= w * 0.5 - 1.2; x += 6.0) {
    if (Math.abs(x) < 8.5) continue;
    for (const side of [-1, 1]) {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.62, colH, 0.62), mats.whiteCornice);
      col.position.set(x, colH * 0.5, side * (d * 0.5 - 0.8));
      col.castShadow = true;
      g.add(col);
    }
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
  const bannerMat = new THREE.MeshStandardMaterial({
    map: loadPhotoTex('./textures/lib_door_banner.jpg', aniso),
    roughness: 0.45,
  });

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
    // White monumental portico surround frame
    const frameW = 15.2;
    const frameH = 10.6;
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
      const pier = new THREE.Mesh(new THREE.BoxGeometry(1.4, frameH, 2.2), finMat);
      pier.position.set(sx * (frameW * 0.5 - 0.7), frameH * 0.5, faceZ + side * 0.85);
      pier.castShadow = true;
      g.add(pier);
    }
    // Dark recessed lobby glass & crisp white 黔江图书馆 lintel banner inside portico
    const backGlass = new THREE.Mesh(new THREE.PlaneGeometry(frameW - 2.8, 8.8), mats.glassCurtain);
    backGlass.position.set(0, 4.9, faceZ + side * 0.14);
    if (side === -1) backGlass.rotation.y = Math.PI;
    g.add(backGlass);
    const doorBan = new THREE.Mesh(new THREE.PlaneGeometry(frameW - 2.8, 1.9), bannerMat);
    doorBan.position.set(0, 4.4, faceZ + side * 0.22);
    if (side === -1) doorBan.rotation.y = Math.PI;
    g.add(doorBan);
    const entryDoors = new THREE.Mesh(new THREE.BoxGeometry(5.6, 2.8, 0.25), mats.blackIronFence);
    entryDoors.position.set(0, 2.1, faceZ + side * 0.22);
    g.add(entryDoors);

    // Wide framed black outdoor LED display screen mounted directly above the portico!
    const ledFrame = new THREE.Mesh(new THREE.BoxGeometry(15.6, 7.6, 1.3), finMat);
    ledFrame.position.set(0, 14.3, faceZ + side * 1.15);
    ledFrame.castShadow = true;
    const ledPanel = new THREE.Mesh(new THREE.PlaneGeometry(14.6, 6.6), ledScreenMat);
    ledPanel.position.set(0, 14.3, faceZ + side * 1.82);
    if (side === -1) ledPanel.rotation.y = Math.PI;
    g.add(ledFrame, ledPanel);

    // Wide pale-grey grand staircase stepping smoothly down from portico threshold onto plaza
    for (let s = 0; s < 8; s++) {
      const sy = 0.72 - s * 0.14;
      const sz = faceZ + side * (1.8 + s * 0.65);
      const st = new THREE.Mesh(new THREE.BoxGeometry(14.8 + s * 0.25, 1.8, 0.72), mats.curbStone);
      st.position.set(0, sy - 0.85, sz);
      st.receiveShadow = true;
      g.add(st);
    }
  };
  buildLibPortal(1);  // South face (towards 南门 / P02)
  buildLibPortal(-1); // North face (towards 博雅广场 / P01)

  // --- Signature 3-tier Engraved Movable-Type Plinth & Confucius Horse-Cart Bronze Sculpture (photo foreground!) ---
  const buildSculpture = (sz: number, faceDir: number) => {
    const sg = new THREE.Group();
    sg.position.set(0, 0.12, sz);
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

    // Thick 9-layer extruded 3D bronze sculptural relief plates from exact photo silhouettes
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
  // Place iconic Confucius sculpture directly in front of the South approach too so arriving from South Gate showcases it!
  buildSculpture(d * 0.5 + 16.5, 1);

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

  // 4. Pale sage-green monolithic shear wall material (signature left flank in photo!)
  const sageMat = new THREE.MeshStandardMaterial({
    color: 0x8ea9a1, roughness: 0.80, metalness: 0.04, envMapIntensity: 0.34,
  });
  const sageTrimMat = new THREE.MeshStandardMaterial({
    color: 0x7b968e, roughness: 0.78, metalness: 0.05, envMapIntensity: 0.36,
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

function buildGrandstand(b: BuildingDef, g: THREE.Group, mats: PbrMaterialSet) {
  // 主席台 matched directly to real wldsb_2018_field.jpg!
  const { w, d, height: h } = b;
  addSkirt(g, w + 1.2, d + 1.2, mats, 5.5);

  // Flanking concrete stepped spectator bleachers facing West (-X)
  const steps = 8;
  for (let i = 0; i < steps; i++) {
    const sw = w / steps;
    const sh = 0.75 + i * 0.52;
    const step = new THREE.Mesh(new THREE.BoxGeometry(sw + 0.2, sh, d - 2), mats.retainingWall);
    step.position.set(-w * 0.5 + (i + 0.5) * sw, sh * 0.5, 0);
    step.castShadow = true;
    step.receiveShadow = true;
    g.add(step);
  }

  // Central flat ceremonial podium stage + green apron trim + potted green foliage row (wldsb_2018_field.jpg)
  const stageLen = 42;
  const stageH = 1.65;
  const stage = new THREE.Mesh(new THREE.BoxGeometry(w + 2.5, stageH, stageLen), mats.concreteFlat);
  stage.position.set(-1.5, stageH * 0.5, 0);
  stage.castShadow = true;
  stage.receiveShadow = true;
  g.add(stage);

  const stageApron = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.22, stageLen - 0.8), mats.pottedPlant);
  stageApron.position.set(-w * 0.5 - 2.2, stageH + 0.08, 0);
  g.add(stageApron);

  // Potted green foliage shrubs lined along podium front edge
  for (let pz = -stageLen * 0.44; pz <= stageLen * 0.44; pz += 3.0) {
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.24, 0.46, 8), mats.graniteMonument);
    pot.position.set(-w * 0.5 - 2.2, stageH + 0.24, pz);
    const plant = new THREE.Mesh(new THREE.DodecahedronGeometry(0.45, 0), mats.pottedPlant);
    plant.scale.set(0.9, 1.15, 0.9);
    plant.position.set(-w * 0.5 - 2.2, stageH + 0.72, pz);
    g.add(pot, plant);
  }

  // Black iron vertical-picket safety railings flanking podium wings & ends (wldsb_2018_field.jpg!)
  const railH = 1.1;
  const rTop = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, d - 2), mats.blackIronFence);
  rTop.position.set(-w * 0.5 - 0.3, stageH + railH, 0);
  const rBot = rTop.clone(); rBot.position.y = stageH + 0.16;
  g.add(rTop, rBot);
  for (let pz = -d * 0.48; pz <= d * 0.48; pz += 1.9) {
    const picket = new THREE.Mesh(new THREE.BoxGeometry(0.06, railH, 0.06), mats.blackIronFence);
    picket.position.set(-w * 0.5 - 0.3, stageH + railH * 0.5, pz);
    g.add(picket);
  }

  // Rear architectural backdrop wall
  const back = new THREE.Mesh(new THREE.BoxGeometry(0.85, h - 0.8, d), mats.coolGreyWall);
  back.position.set(w * 0.5 - 0.4, (h - 0.8) * 0.5, 0);
  back.castShadow = true;
  g.add(back);

  // Exposed light-grey steel space-truss awning canopy on round silver-white columns (wldsb_2018_field.jpg!)
  const canopyY = h + 0.2;
  const canopyW = w + 5.8;
  const deck = new THREE.Mesh(new THREE.BoxGeometry(canopyW, 0.22, d + 2), mats.trussGrey);
  deck.position.set(-1.5, canopyY + 0.65, 0);
  deck.rotation.z = 0.12;
  deck.castShadow = true;
  deck.receiveShadow = true;
  g.add(deck);

  // Front & rear steel box-truss longitudinal girders + open transverse truss rafters
  const frontGirder = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.55, d + 1.8), mats.steelRailing);
  frontGirder.position.set(-1.5 - canopyW * 0.46, canopyY - 0.18, 0);
  const rearGirder = frontGirder.clone();
  rearGirder.position.set(-1.5 + canopyW * 0.46, canopyY + 0.85, 0);
  g.add(frontGirder, rearGirder);

  for (let rz = -d * 0.46; rz <= d * 0.46; rz += 8.5) {
    const rafter = new THREE.Mesh(new THREE.BoxGeometry(canopyW - 0.4, 0.38, 0.26), mats.steelRailing);
    rafter.position.set(-1.5, canopyY + 0.25, rz);
    rafter.rotation.z = 0.12;
    g.add(rafter);
    // Diagonal space-truss cross-brace bars along the canopy chord
    const brace = new THREE.Mesh(new THREE.BoxGeometry(canopyW * 0.44, 0.1, 0.1), mats.trussGrey);
    brace.position.set(-1.5 - canopyW * 0.2, canopyY - 0.25, rz);
    brace.rotation.z = 0.24;
    const brace2 = brace.clone();
    brace2.position.set(-1.5 + canopyW * 0.2, canopyY + 0.18, rz);
    brace2.rotation.z = -0.14;
    g.add(brace, brace2);
  }
  // Flanking podium entry stairs connecting track apron to raised ceremonial platform
  for (const sz of [-1, 1]) {
    for (let st = 0; st < 4; st++) {
      const s = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.42 + st * 0.38, 3.6), mats.curbStone);
      s.position.set(-w * 0.5 - 3.0 + st * 0.85, (0.42 + st * 0.38) * 0.5, sz * (stageLen * 0.5 + 1.8));
      g.add(s);
    }
  }
  for (let z = -d * 0.44; z <= d * 0.44; z += 18) {
    // Rear & front round silver-white tubular steel columns matching wldsb_2018_field.jpg
    const colRear = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, h + 0.8, 10), mats.whiteCornice);
    colRear.position.set(w * 0.32, (h + 0.8) * 0.5, z);
    colRear.castShadow = true;
    const colFront = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.24, h - 0.3, 10), mats.whiteCornice);
    colFront.position.set(-w * 0.44, (h - 0.3) * 0.5, z);
    colFront.castShadow = true;
    g.add(colRear, colFront);
  }
}

function buildMainGate(scene: THREE.Scene, hf: CampusHeightfield, mats: PbrMaterialSet, aniso: number) {
  const gy = hf.getHeight(MAIN_GATE.x, MAIN_GATE.z);
  const gg = new THREE.Group();
  gg.position.set(MAIN_GATE.x, gy, MAIN_GATE.z);

  // Dark mottled granite monument wall facing South (+Z) (nseac.jpg exact!)
  const wallTex = createGateMonumentTexture(aniso);
  const wallFrontMat = new THREE.MeshStandardMaterial({
    map: wallTex,
    roughness: 0.32,
    metalness: 0.12,
  });
  const wall = new THREE.Mesh(
    new THREE.BoxGeometry(MAIN_GATE.wallW, MAIN_GATE.wallH, MAIN_GATE.wallD),
    [
      mats.graniteMonument,
      mats.graniteMonument,
      mats.graniteMonument,
      mats.graniteMonument,
      wallFrontMat,
      mats.graniteMonument,
    ]
  );
  wall.position.y = MAIN_GATE.wallH * 0.5 + 0.08;
  wall.castShadow = true;
  wall.receiveShadow = true;
  gg.add(wall);

  // Ground plinth flush beneath monument wall bottom
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(MAIN_GATE.wallW + 1.4, 0.48, 2.3), mats.graniteMonument);
  plinth.position.y = -0.2;
  gg.add(plinth);

  // Bold red 3D upright calligraphy "重庆旅游职业学院" perched right on top of monument wall (nseac.jpg!)
  const signFront = createFloatingTextSign('重庆旅游职业学院', '#bc1d22', null, 112, 16.8, 3.8, aniso);
  signFront.position.set(0, MAIN_GATE.wallH + 1.45, 0.2);
  gg.add(signFront);
  for (let x = -6.5; x <= 6.5; x += 2.6) {
    const strut = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.55, 0.12), mats.steelRailing);
    strut.position.set(x, MAIN_GATE.wallH + 0.45, 0.12);
    gg.add(strut);
  }

  // Stacked sandstone/charcoal stone masonry gate piers flanking central monument wall
  for (const sx of [-1, 1]) {
    const innerPier = new THREE.Mesh(new THREE.BoxGeometry(MAIN_GATE.pierW, MAIN_GATE.pierH, 1.55), mats.stripedPier);
    innerPier.position.set(sx * (MAIN_GATE.wallW * 0.5 + MAIN_GATE.pierW * 0.5 + 0.1), MAIN_GATE.pierH * 0.5, 0);
    innerPier.castShadow = true;
    innerPier.receiveShadow = true;
    const cap = new THREE.Mesh(new THREE.BoxGeometry(MAIN_GATE.pierW + 0.18, 0.18, 1.72), mats.curbStone);
    cap.position.set(innerPier.position.x, MAIN_GATE.pierH + 0.08, 0);
    gg.add(innerPier, cap);

    const outerPier = innerPier.clone();
    outerPier.position.x = sx * (MAIN_GATE.wallW * 0.5 + MAIN_GATE.pierW + MAIN_GATE.openingW);
    const ocap = cap.clone(); ocap.position.x = outerPier.position.x;
    gg.add(outerPier, ocap);

    // Silver stainless-steel telescopic scissor-lattice retractable gate (with bottom wheel rollers!)
    const foldLen = sx === -1 ? 8.4 : 6.4;
    const gateStart = sx * (MAIN_GATE.wallW * 0.5 + MAIN_GATE.pierW + 0.3);
    const barCount = Math.floor(foldLen / 0.55);
    for (let i = 0; i < barCount; i++) {
      const bx = gateStart + sx * (i * 0.55 + 0.28);
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.82, 0.08), mats.steelRailing);
      post.position.set(bx, 0.96, 0.15);
      gg.add(post);
      if (i % 2 === 0) {
        const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.12, 8).rotateX(Math.PI / 2), mats.blackIronFence);
        wheel.position.set(bx, 0.07, 0.15);
        gg.add(wheel);
      }
      if (i < barCount - 1) {
        const d1 = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.55, 0.05), mats.steelRailing);
        d1.position.set(bx + sx * 0.27, 0.97, 0.15);
        d1.rotation.z = 0.36;
        const d2 = d1.clone();
        d2.rotation.z = -0.36;
        gg.add(d1, d2);
      }
    }
    const topRail = new THREE.Mesh(new THREE.BoxGeometry(foldLen, 0.1, 0.18), mats.steelRailing);
    topRail.position.set(gateStart + sx * foldLen * 0.5, 1.88, 0.15);
    const botRail = topRail.clone(); botRail.position.y = 0.18;
    gg.add(topRail, botRail);

    // Vehicle barrier gate boom pedestal (道闸) inside carriageway — pivot cleanly at pedestal top!
    const pedX = sx * (MAIN_GATE.wallW * 0.5 + MAIN_GATE.pierW + MAIN_GATE.openingW - 1.2);
    const ped = new THREE.Mesh(new THREE.BoxGeometry(0.36, 1.05, 0.36), new THREE.MeshStandardMaterial({ color: 0x3b4d63, roughness: 0.4 }));
    ped.position.set(pedX, 0.52, -1.6);
    const boomLen = 4.2;
    const boomGeo = new THREE.BoxGeometry(boomLen, 0.11, 0.06);
    boomGeo.translate(-sx * boomLen * 0.5, 0, 0);
    const boom = new THREE.Mesh(
      boomGeo,
      mats.barrierStripe
    );
    boom.position.set(pedX, 0.96, -1.6);
    if (sx === 1) boom.rotation.z = -0.82; // east exit arm raised upward cleanly!
    const ledCap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.12, 0.14, 0.08, 10),
      new THREE.MeshStandardMaterial({ color: sx === 1 ? 0x2ecc71 : 0xe74c3c, emissive: sx === 1 ? 0x2ecc71 : 0xe74c3c, emissiveIntensity: 0.55 })
    );
    ledCap.position.set(pedX, 1.09, -1.6);
    gg.add(ped, boom, ledCap);

    // Corner granite bollards flanking monument wall
    for (let k = 0; k < 2; k++) {
      const bol = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.72, 10), mats.curbStone);
      bol.position.set(sx * (MAIN_GATE.wallW * 0.5 - 1.2 - k * 3.8), 0.36, 1.75);
      bol.castShadow = true;
      gg.add(bol);
    }

    // Low granite planter troughs framing outer gate piers
    const pTrough = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.42, 1.3), mats.curbStone);
    pTrough.position.set(sx * (MAIN_GATE.wallW * 0.5 + MAIN_GATE.pierW + MAIN_GATE.openingW + 1.8), 0.21, 0.4);
    const pBush = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.58, 0.9), mats.hedgeBurgundy);
    pBush.position.set(pTrough.position.x, 0.56, 0.4);
    pBush.castShadow = true;
    gg.add(pTrough, pBush);
  }

  // Subtle linear ground-wash uplight bars illuminating dark granite monument wall at dawn/dusk
  const uplightMat = new THREE.MeshStandardMaterial({ color: 0x3b3d42, emissive: 0xffd28c, emissiveIntensity: 0.0 });
  mats.windowGlowMats.push(uplightMat);
  for (const ux of [-6.0, -2.0, 2.0, 6.0]) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.08, 0.18), uplightMat);
    bar.position.set(ux, 0.08, 0.78);
    gg.add(bar);
  }

  // Subtle security guard booth (门卫室) set back behind west gate opening
  const booth = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.75, 2.6), mats.coolGreyWall);
  booth.position.set(-MAIN_GATE.wallW * 0.5 - MAIN_GATE.pierW - MAIN_GATE.openingW - 2.6, 1.38, -2.5);
  booth.castShadow = true;
  const boothGlass = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.1, 2.7), mats.glassCurtain);
  boothGlass.position.set(booth.position.x, 1.65, booth.position.z);
  const boothCap = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.25, 3.2), mats.graniteMonument);
  boothCap.position.set(booth.position.x, 2.86, booth.position.z);
  gg.add(booth, boothGlass, boothCap);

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
        buildGrandstand(b, g, mats);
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
        const rf = new THREE.Mesh(new THREE.BoxGeometry(b.w - 0.8, 0.9, b.d - 0.8), mats.darkRoofMetal);
        rf.position.y = b.height + 0.25;
        g.add(mesh, rf);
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
  for (const c of CITY_BUILDINGS) buildOne(c, false);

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

  // Secondary campus gates: 西门 (vehicle/courier entrance) & 东门 (shops entrance)
  for (const sgDef of SECONDARY_GATES) {
    const gy = hf.getHeight(sgDef.x, sgDef.z);
    const gg = new THREE.Group();
    gg.position.set(sgDef.x, gy, sgDef.z);
    gg.rotation.y = rotYFromCw(sgDef.rotDeg);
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
