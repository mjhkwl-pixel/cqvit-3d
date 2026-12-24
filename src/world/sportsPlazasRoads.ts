import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { CampusHeightfield, OsmRoadData } from '../core/heightfield';
import { CAMPUS_PLAZAS, CAMPUS_ROADS, CourtDef, SPORTS_VENUES } from '../data/campusData';
import { PbrMaterialSet } from '../materials/pbrLibrary';
import { createMottoStoneFace, createWideBanner } from '../materials/signage';

function rotYFromCw(rotDeg: number): number {
  return -THREE.MathUtils.degToRad(rotDeg);
}

/** Sample max terrain height across an oriented rectangle so slabs never clip underneath slopes. */
function sampleMaxRectHeight(hf: CampusHeightfield, cx: number, cz: number, w: number, d: number, rotDeg: number): number {
  let maxH = hf.getHeight(cx, cz);
  const rad = THREE.MathUtils.degToRad(rotDeg);
  const ca = Math.cos(rad);
  const sa = Math.sin(rad);
  for (const sx of [-0.48, -0.24, 0, 0.24, 0.48]) {
    for (const sz of [-0.48, -0.24, 0, 0.24, 0.48]) {
      const wx = cx + sx * w * ca - sz * d * sa;
      const wz = cz + sx * w * sa + sz * d * ca;
      maxH = Math.max(maxH, hf.getHeight(wx, wz));
    }
  }
  return maxH;
}

/** Build a terrain-conforming flat road ribbon with beveled side curb skirts so terrain never slices through. */
function buildRoadRibbon(
  points: [number, number][],
  width: number,
  hf: CampusHeightfield,
  yOffset: number,
  material: THREE.Material,
  curbMat: THREE.Material | null = null,
  segmentStep = 2.0
): THREE.Group {
  const rg = new THREE.Group();
  const dense: [number, number][] = [];
  for (let i = 0; i < points.length - 1; i++) {
    const [x0, z0] = points[i];
    const [x1, z1] = points[i + 1];
    const len = Math.hypot(x1 - x0, z1 - z0);
    const steps = Math.max(1, Math.ceil(len / segmentStep));
    for (let s = 0; s < steps; s++) {
      const t = s / steps;
      dense.push([x0 + (x1 - x0) * t, z0 + (z1 - z0) * t]);
    }
  }
  dense.push(points[points.length - 1]);

  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const skirtPos: number[] = [];
  const skirtUv: number[] = [];
  const skirtIdx: number[] = [];
  let accDist = 0;

  for (let i = 0; i < dense.length; i++) {
    const [x, z] = dense[i];
    const prev = dense[Math.max(0, i - 1)];
    const next = dense[Math.min(dense.length - 1, i + 1)];
    const tx = next[0] - prev[0];
    const tz = next[1] - prev[1];
    const tlen = Math.hypot(tx, tz) || 1;
    const nx = -tz / tlen;
    const nz = tx / tlen;

    if (i > 0) accDist += Math.hypot(x - prev[0], z - prev[1]);

    const hw = width * 0.5;
    const lx = x - nx * hw;
    const lz = z - nz * hw;
    const rx = x + nx * hw;
    const rz = z + nz * hw;
    const cy = Math.max(
      hf.getHeight(x, z),
      hf.getHeight(lx, lz),
      hf.getHeight(rx, rz),
      hf.getHeight(x - nx * hw * 0.5, z - nz * hw * 0.5),
      hf.getHeight(x + nx * hw * 0.5, z + nz * hw * 0.5)
    ) + yOffset;

    positions.push(lx, cy, lz, rx, cy, rz);
    uvs.push(0, accDist / 10.0, 1, accDist / 10.0);

    // Side retaining/curb skirt descending 1.2m so edges sit seamlessly into hills
    skirtPos.push(
      lx, cy, lz, lx - nx * 0.22, cy - 1.2, lz - nz * 0.22,
      rx, cy, rz, rx + nx * 0.22, cy - 1.2, rz + nz * 0.22
    );
    skirtUv.push(
      0, accDist / 4.0, 1, accDist / 4.0,
      0, accDist / 4.0, 1, accDist / 4.0
    );

    if (i < dense.length - 1) {
      const base = i * 2;
      // Right-handed +Y upward normal winding (previous order was inverted and back-face culled!)
      indices.push(base, base + 1, base + 2, base + 1, base + 3, base + 2);
      const sb = i * 4;
      // Outward-facing left & right curb skirts
      skirtIdx.push(sb, sb + 4, sb + 1, sb + 1, sb + 4, sb + 5);
      skirtIdx.push(sb + 2, sb + 3, sb + 6, sb + 3, sb + 7, sb + 6);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, material);
  mesh.receiveShadow = true;
  mesh.castShadow = false;
  rg.add(mesh);

  if (curbMat) {
    const sgeo = new THREE.BufferGeometry();
    sgeo.setAttribute('position', new THREE.Float32BufferAttribute(skirtPos, 3));
    sgeo.setAttribute('uv', new THREE.Float32BufferAttribute(skirtUv, 2));
    sgeo.setIndex(skirtIdx);
    sgeo.computeVertexNormals();
    const smesh = new THREE.Mesh(sgeo, curbMat);
    smesh.receiveShadow = true;
    rg.add(smesh);
  }
  return rg;
}

/** Add painted white zebra crosswalk stripes flush onto a road surface. */
function addCrosswalk(
  group: THREE.Group,
  cx: number,
  cz: number,
  rotDeg: number,
  roadW: number,
  y: number,
  mat: THREE.Material
) {
  const cg = new THREE.Group();
  cg.position.set(cx, y + 0.03, cz);
  cg.rotation.y = rotYFromCw(rotDeg);
  const stripeCount = Math.max(4, Math.floor(roadW / 1.15));
  const spacing = roadW / stripeCount;
  for (let i = 0; i < stripeCount; i++) {
    const sx = -roadW * 0.5 + (i + 0.5) * spacing;
    const stripe = new THREE.Mesh(new THREE.PlaneGeometry(0.48, 3.0).rotateX(-Math.PI / 2), mat);
    stripe.position.x = sx;
    stripe.receiveShadow = true;
    cg.add(stripe);
  }
  group.add(cg);
}

/** Build flat conforming rectangular pad matching a Plaza/Court rotation. */
function buildFlatPadMesh(
  cx: number,
  cz: number,
  w: number,
  d: number,
  rotDeg: number,
  y: number,
  mat: THREE.Material,
  uvScaleX = 1,
  uvScaleY = 1
): THREE.Mesh {
  const geo = new THREE.PlaneGeometry(w, d);
  geo.rotateX(-Math.PI / 2);
  if (uvScaleX !== 1 || uvScaleY !== 1) {
    const uv = geo.attributes.uv;
    for (let i = 0; i < uv.count; i++) {
      uv.setXY(i, uv.getX(i) * uvScaleX, uv.getY(i) * uvScaleY);
    }
  }
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(cx, y, cz);
  mesh.rotation.y = rotYFromCw(rotDeg);
  mesh.receiveShadow = true;
  return mesh;
}

function buildTrackStadium(
  group: THREE.Group,
  court: CourtDef,
  hf: CampusHeightfield,
  mats: PbrMaterialSet,
  aniso: number
) {
  const maxH = sampleMaxRectHeight(hf, court.x, court.z, court.w, court.d, court.rotDeg);
  const y = maxH + 0.35;
  const sg = new THREE.Group();
  sg.position.set(court.x, y, court.z);
  sg.rotation.y = rotYFromCw(court.rotDeg);

  // Outer terracotta EPDM oval stadium surface + solid concrete skirt below
  const rx = court.w * 0.5;
  const straight = court.d - court.w;
  const shape = new THREE.Shape();
  shape.absarc(0, straight * 0.5, rx, 0, Math.PI, false);
  shape.lineTo(-rx, -straight * 0.5);
  shape.absarc(0, -straight * 0.5, rx, Math.PI, 0, false);
  shape.closePath();

  const plinthGeo = new THREE.ExtrudeGeometry(shape, { depth: 12.0, bevelEnabled: false, curveSegments: 32 });
  plinthGeo.rotateX(Math.PI / 2);
  const plinthMesh = new THREE.Mesh(plinthGeo, mats.retainingWall);
  plinthMesh.position.y = -0.02;
  plinthMesh.receiveShadow = true;
  sg.add(plinthMesh);

  // Architectural buttress pilasters & coping trim breaking up the curved 12m retaining wall
  for (const endDir of [-1, 1]) {
    const cz = endDir * straight * 0.5;
    for (let deg = -80; deg <= 80; deg += 20) {
      const a = THREE.MathUtils.degToRad(deg);
      const px = Math.sin(a) * (rx + 0.3);
      const pz = cz + endDir * Math.cos(a) * (rx + 0.3);
      const pil = new THREE.Mesh(new THREE.BoxGeometry(0.85, 11.8, 0.9), mats.curbStone);
      pil.position.set(px, -5.92, pz);
      pil.rotation.y = endDir * a;
      sg.add(pil);
    }
  }
  // White track perimeter rim ring flush along the oval lip
  const copingGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.28, bevelEnabled: false, curveSegments: 32 });
  copingGeo.rotateX(Math.PI / 2);
  const copingMesh = new THREE.Mesh(copingGeo, mats.curbStone);
  copingMesh.scale.set(1.012, 1, 1.007);
  copingMesh.position.y = 0.01;
  sg.add(copingMesh);

  const ovalGeo = new THREE.ShapeGeometry(shape, 40);
  const pos = ovalGeo.attributes.position;
  const uv = ovalGeo.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    const px = pos.getX(i);
    const py = pos.getY(i);
    uv.setXY(i, (px + rx) / court.w, (py + court.d * 0.5) / court.d);
  }
  ovalGeo.rotateX(-Math.PI / 2);
  const trackMesh = new THREE.Mesh(ovalGeo, mats.epdmTrack);
  trackMesh.receiveShadow = true;
  sg.add(trackMesh);

  // Striped soccer pitch inside the oval + subtle inner border curb
  const turfBorder = new THREE.Mesh(new THREE.BoxGeometry(58.8, 0.08, 92.8), mats.curbStone);
  turfBorder.position.y = 0.0;
  sg.add(turfBorder);
  const turfGeo = new THREE.PlaneGeometry(58, 92);
  turfGeo.rotateX(-Math.PI / 2);
  const turf = new THREE.Mesh(turfGeo, mats.turfStripes);
  turf.position.y = 0.05;
  turf.receiveShadow = true;
  sg.add(turf);

  // 4 soccer corner flags
  const flagMatRed = new THREE.MeshStandardMaterial({ color: 0xe03e2d, roughness: 0.7, side: THREE.DoubleSide });
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const cfPole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.5, 6), mats.whiteCornice);
      cfPole.position.set(sx * 28.4, 0.75, sz * 45.2);
      const cfCloth = new THREE.Mesh(new THREE.PlaneGeometry(0.45, 0.3), flagMatRed);
      cfCloth.position.set(sx * 28.4 + 0.22, 1.35, sz * 45.2);
      sg.add(cfPole, cfCloth);
    }
  }

  // Soccer goals (both ends)
  const postMat = mats.whiteCornice;
  for (const dir of [-1, 1]) {
    const gz = dir * 45.5;
    const goal = new THREE.Group();
    goal.position.set(0, 0, gz);
    const p1 = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 2.45, 8), postMat);
    p1.position.set(-3.66, 1.22, 0);
    const p2 = p1.clone(); p2.position.x = 3.66;
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 7.45, 8), postMat);
    bar.rotation.z = Math.PI / 2;
    bar.position.set(0, 2.44, 0);
    goal.add(p1, p2, bar);
    sg.add(goal);
  }

  // --- VERIFIED REAL WEST RETAINING WALL & "五有" BANNER (wldsb_2023_field.jpg exact!) ---
  const wallX = -rx - 1.4;
  const wallLen = court.d * 0.72;
  const wallH = 4.6;
  // Embed 2.2m downward into stadium plinth so zero gap ever shows from pitch level
  const whiteWall = new THREE.Mesh(new THREE.BoxGeometry(1.1, wallH + 2.2, wallLen), mats.whiteRetainingWall);
  whiteWall.position.set(wallX, (wallH - 2.2) * 0.5, 0);
  whiteWall.castShadow = true;
  whiteWall.receiveShadow = true;
  sg.add(whiteWall);

  // Sloped stone-masonry embankment backing the white wall deeply into ground
  const embWall = new THREE.Mesh(new THREE.BoxGeometry(5.8, 8.8, wallLen + 14), mats.stoneEmbankment);
  embWall.position.set(wallX - 3.6, 1.1, 0);
  embWall.rotation.z = -0.28;
  embWall.receiveShadow = true;
  sg.add(embWall);

  // Vivid crimson-magenta horizontal "五有" banner mounted centered on white wall facing East toward 主席台!
  const banner = createWideBanner(
    '有健康身心   有文化底蕴   有精湛技艺   有创新精神   有发展潜能',
    '#d94a7b',
    '#ffffff',
    48,
    2.45,
    aniso
  );
  banner.position.set(wallX + 0.62, 2.45, 0);
  banner.rotation.y = Math.PI / 2;
  sg.add(banner);

  // Flanking concrete steps climbing the west retaining wall
  for (const sz of [-1, 1]) {
    for (let st = 0; st < 8; st++) {
      const step = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.55 + st * 0.55, 2.8), mats.curbStone);
      step.position.set(wallX - 0.2 - st * 0.42, (st * 0.55) * 0.5 + 0.22, sz * (wallLen * 0.5 + 1.8));
      sg.add(step);
    }
  }

  // Black iron vertical-picket safety railings atop west wall
  const westRailTop = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, wallLen + 10), mats.blackIronFence);
  westRailTop.position.set(wallX - 0.25, wallH + 1.1, 0);
  sg.add(westRailTop);
  for (let pz = -(wallLen + 8) * 0.5; pz <= (wallLen + 8) * 0.5; pz += 3.2) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.07, 1.18, 0.07), mats.blackIronFence);
    post.position.set(wallX - 0.25, wallH + 0.56, pz);
    sg.add(post);
  }

  // 4 sleek high-mast stadium floodlights w/ twin LED reflector banks (wldsb_2023_field.jpg!)
  const poleMat = new THREE.MeshStandardMaterial({ color: 0xc8d0d8, roughness: 0.35, metalness: 0.68 });
  const lampHeadMat = new THREE.MeshStandardMaterial({ color: 0x222a32, roughness: 0.28, emissive: 0xfff3dd, emissiveIntensity: 0.0 });
  mats.windowGlowMats.push(lampHeadMat);
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const mx = sx * (rx + 4.8);
      const mz = sz * (straight * 0.68);
      const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.42, 22, 8), poleMat);
      mast.position.set(mx, 11.0, mz);
      mast.castShadow = true;
      const cross = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.18, 0.18), poleMat);
      cross.position.set(mx, 22.0, mz);
      cross.lookAt(0, 22.0, 0);
      const head = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.72, 0.45), lampHeadMat);
      head.position.set(mx - sx * 0.3, 22.4, mz);
      head.lookAt(0, 0, 0);
      sg.add(mast, cross, head);
    }
  }

  group.add(sg);
}

function buildCourtWithHoops(group: THREE.Group, court: CourtDef, hf: CampusHeightfield, mats: PbrMaterialSet) {
  let maxH = hf.getHeight(court.x, court.z);
  const rad = THREE.MathUtils.degToRad(court.rotDeg);
  const ca = Math.cos(rad); const sa = Math.sin(rad);
  for (const sx of [-0.45, 0, 0.45]) {
    for (const sz of [-0.45, 0, 0.45]) {
      const wx = court.x + sx * court.w * ca - sz * court.d * sa;
      const wz = court.z + sx * court.w * sa + sz * court.d * ca;
      maxH = Math.max(maxH, hf.getHeight(wx, wz));
    }
  }
  const y = maxH + 0.18;
  const makeBadmintonMat = () => {
    const bc = document.createElement('canvas');
    bc.width = 512; bc.height = 512;
    const bctx = bc.getContext('2d')!;
    bctx.fillStyle = '#2d7a55';
    bctx.fillRect(0, 0, 512, 512);
    const cols = court.cols || 1;
    const rows = court.rows || 1;
    const cw = 512 / cols;
    const ch = 512 / rows;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = c * cw + cw * 0.14;
        const y = r * ch + ch * 0.10;
        const w2 = cw * 0.72;
        const h2 = ch * 0.80;
        bctx.fillStyle = '#248c59';
        bctx.fillRect(x, y, w2, h2);
        bctx.strokeStyle = 'rgba(248,250,252,0.92)';
        bctx.lineWidth = 4;
        bctx.strokeRect(x, y, w2, h2);
        // Singles sidelines & center/service lines
        bctx.lineWidth = 2.5;
        bctx.strokeRect(x + w2 * 0.08, y, w2 * 0.84, h2);
        bctx.beginPath();
        bctx.moveTo(x, y + h2 * 0.5); bctx.lineTo(x + w2, y + h2 * 0.5);
        bctx.moveTo(x, y + h2 * 0.35); bctx.lineTo(x + w2, y + h2 * 0.35);
        bctx.moveTo(x, y + h2 * 0.65); bctx.lineTo(x + w2, y + h2 * 0.65);
        bctx.moveTo(x + w2 * 0.5, y); bctx.lineTo(x + w2 * 0.5, y + h2 * 0.35);
        bctx.moveTo(x + w2 * 0.5, y + h2 * 0.65); bctx.lineTo(x + w2 * 0.5, y + h2);
        bctx.stroke();
      }
    }
    const tex = new THREE.CanvasTexture(bc);
    tex.colorSpace = THREE.SRGBColorSpace;
    return new THREE.MeshStandardMaterial({ map: tex, roughness: 0.78, metalness: 0.02 });
  };

  const makeDroneFieldMat = () => {
    const dc = document.createElement('canvas');
    dc.width = 512; dc.height = 1024;
    const dctx = dc.getContext('2d')!;
    dctx.fillStyle = '#368a52';
    dctx.fillRect(0, 0, 512, 1024);
    // mowed turf stripes
    for (let y = 0; y < 1024; y += 64) {
      dctx.fillStyle = y % 128 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)';
      dctx.fillRect(0, y, 512, 64);
    }
    dctx.strokeStyle = 'rgba(244,250,245,0.88)';
    dctx.lineWidth = 8;
    dctx.strokeRect(24, 24, 464, 976);
    // Central target circle + crosshair
    for (const cy of [340, 684]) {
      dctx.beginPath(); dctx.arc(256, cy, 88, 0, Math.PI * 2); dctx.stroke();
      dctx.lineWidth = 4;
      dctx.beginPath(); dctx.arc(256, cy, 42, 0, Math.PI * 2); dctx.stroke();
      dctx.beginPath();
      dctx.moveTo(150, cy); dctx.lineTo(362, cy);
      dctx.moveTo(256, cy - 105); dctx.lineTo(256, cy + 105);
      dctx.stroke();
      dctx.lineWidth = 8;
    }
    dctx.fillStyle = 'rgba(255,255,255,0.92)';
    dctx.font = 'bold 42px "Noto Sans SC", sans-serif';
    dctx.textAlign = 'center';
    dctx.textBaseline = 'middle';
    dctx.fillText('无人机训练场', 256, 512);
    const tex = new THREE.CanvasTexture(dc);
    tex.colorSpace = THREE.SRGBColorSpace;
    return new THREE.MeshStandardMaterial({ map: tex, roughness: 0.86, metalness: 0.0 });
  };

  const mat =
    court.kind === 'basketballMint'
      ? mats.courtMint
      : court.kind === 'basketballDark'
      ? mats.courtDark
      : court.kind === 'tennis'
      ? mats.courtTennis
      : court.kind === 'badminton'
      ? makeBadmintonMat()
      : court.kind === 'droneField'
      ? makeDroneFieldMat()
      : mats.courtVolley;

  const cg = new THREE.Group();
  cg.position.set(court.x, y, court.z);
  cg.rotation.y = rotYFromCw(court.rotDeg);

  // Solid deep concrete slab so no corner floats or bleeds through on slopes (S02 diff is 6.5m!)
  const baseGeo = new THREE.BoxGeometry(court.w + 1.2, 9.0, court.d + 1.2);
  const base = new THREE.Mesh(baseGeo, mats.retainingWall);
  base.position.y = -4.51;
  base.receiveShadow = true;
  cg.add(base);

  const surf = new THREE.Mesh(new THREE.PlaneGeometry(court.w, court.d).rotateX(-Math.PI / 2), mat);
  surf.position.y = 0.01;
  surf.receiveShadow = true;
  cg.add(surf);

  // Basketball hoops for both basketball blocks
  if (court.kind === 'basketballMint' || court.kind === 'basketballDark') {
    const cols = court.cols || 1;
    const rows = court.rows || 1;
    const cw = court.w / cols;
    const ch = court.d / rows;
    const poleMat = new THREE.MeshStandardMaterial({ color: 0x3b4d5e, roughness: 0.4, metalness: 0.6 });
    const boardMat = new THREE.MeshStandardMaterial({ color: 0xf4f7fa, roughness: 0.25, metalness: 0.1 });
    const rimMat = new THREE.MeshStandardMaterial({ color: 0xd94e28, roughness: 0.35, metalness: 0.5 });

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const cx = -court.w / 2 + (c + 0.5) * cw;
        const cz = -court.d / 2 + (r + 0.5) * ch;
        for (const end of [-1, 1]) {
          const hz = cz + end * (ch * 0.43);
          const pole = new THREE.Mesh(new THREE.BoxGeometry(0.18, 3.25, 0.18), poleMat);
          pole.position.set(cx, 1.62, hz + end * 0.8);
          pole.castShadow = true;
          const arm = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 1.1), poleMat);
          arm.position.set(cx, 3.05, hz + end * 0.35);
          const board = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.05, 0.08), boardMat);
          board.position.set(cx, 3.18, hz - end * 0.15);
          const rim = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.025, 6, 14), rimMat);
          rim.rotation.x = Math.PI / 2;
          rim.position.set(cx, 2.95, hz - end * 0.45);
          const net = new THREE.Mesh(
            new THREE.CylinderGeometry(0.22, 0.13, 0.42, 8, 1, true),
            new THREE.MeshBasicMaterial({ color: 0xf4f4f2, wireframe: true })
          );
          net.position.set(cx, 2.74, hz - end * 0.45);
          cg.add(pole, arm, board, rim, net);
        }
      }
    }
  }

  // Tennis, volleyball & badminton center nets with white top tapes
  if (court.kind === 'tennis' || court.kind === 'volleyball' || court.kind === 'badminton') {
    const cols = court.cols || 1;
    const rows = court.rows || 1;
    const cw = court.w / cols;
    const ch = court.d / rows;
    const netH = court.kind === 'tennis' ? 0.95 : court.kind === 'badminton' ? 0.72 : 2.25;
    const netBot = court.kind === 'tennis' ? 0.02 : court.kind === 'badminton' ? 0.82 : 1.25;
    const netMat = mats.chainLinkMesh;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const cx = -court.w / 2 + (c + 0.5) * cw;
        const cz = -court.d / 2 + (r + 0.5) * ch;
        const netW = cw * 0.72;
        const nMesh = new THREE.Mesh(new THREE.PlaneGeometry(netW, netH), netMat);
        nMesh.position.set(cx, netBot + netH * 0.5, cz);
        const tape = new THREE.Mesh(new THREE.BoxGeometry(netW, 0.07, 0.06), mats.whiteCornice);
        tape.position.set(cx, netBot + netH, cz);
        for (const end of [-1, 1]) {
          const np = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, netBot + netH + 0.12, 6), mats.blackIronFence);
          np.position.set(cx + end * (netW * 0.5 + 0.1), (netBot + netH + 0.12) * 0.5, cz);
          cg.add(np);
        }
        cg.add(nMesh, tape);
      }
    }
  }

  // Open turf edge for droneField; chain-link perimeter fence for ball courts
  if (court.kind !== 'droneField') {
    const postGeo = new THREE.CylinderGeometry(0.06, 0.06, court.kind === 'badminton' ? 2.6 : 3.6, 6);
    const fenceH = court.kind === 'badminton' ? 2.55 : 3.55;
    const railMat = mats.steelRailing;
    const perimPts = [
      [-court.w / 2, -court.d / 2],
      [court.w / 2, -court.d / 2],
      [court.w / 2, court.d / 2],
      [-court.w / 2, court.d / 2],
    ];
    for (let i = 0; i < 4; i++) {
      const a = perimPts[i];
      const b = perimPts[(i + 1) % 4];
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const steps = Math.max(2, Math.round(len / 8));
      for (let s = 0; s < steps; s++) {
        const t = s / steps;
        const p = new THREE.Mesh(postGeo, railMat);
        p.position.set(a[0] + (b[0] - a[0]) * t, fenceH * 0.5, a[1] + (b[1] - a[1]) * t);
        cg.add(p);
      }
      const angY = -Math.atan2(b[1] - a[1], b[0] - a[0]);
      const mx = (a[0] + b[0]) * 0.5;
      const mz = (a[1] + b[1]) * 0.5;
      const topRail = new THREE.Mesh(new THREE.BoxGeometry(len, 0.08, 0.08), railMat);
      topRail.position.set(mx, fenceH, mz);
      topRail.rotation.y = angY;
      const midRail = topRail.clone(); midRail.position.y = fenceH * 0.5;
      const wire = new THREE.Mesh(new THREE.PlaneGeometry(len, fenceH - 0.1), mats.chainLinkMesh);
      wire.position.set(mx, fenceH * 0.5, mz);
      wire.rotation.y = angY;
      cg.add(topRail, midRail, wire);
    }
  }

  group.add(cg);
}

export interface AnimatedFlag {
  geo: THREE.PlaneGeometry;
  baseZ: Float32Array;
  phase: number;
}

export type SurfaceHeightFn = (x: number, z: number) => number;

interface ElevatedSurface {
  cx: number;
  cz: number;
  w: number;
  d: number;
  rotDeg: number;
  y: number;
  oval?: boolean;
}

function sampleCrosswalkY(hf: CampusHeightfield, cx: number, cz: number, rotDeg: number, roadW: number, yOffset: number): number {
  const rad = THREE.MathUtils.degToRad(rotDeg);
  const nx = Math.cos(rad);
  const nz = -Math.sin(rad);
  const hw = roadW * 0.5;
  return Math.max(
    hf.getHeight(cx, cz),
    hf.getHeight(cx - nx * hw, cz - nz * hw),
    hf.getHeight(cx + nx * hw, cz + nz * hw),
    hf.getHeight(cx - nx * hw * 0.5, cz - nz * hw * 0.5),
    hf.getHeight(cx + nx * hw * 0.5, cz + nz * hw * 0.5)
  ) + yOffset;
}

export function buildSportsPlazasRoads(
  scene: THREE.Scene,
  hf: CampusHeightfield,
  osmRoads: OsmRoadData,
  mats: PbrMaterialSet,
  aniso: number
): { flags: AnimatedFlag[]; trackY: number; getSurfaceY: SurfaceHeightFn } {
  const group = new THREE.Group();
  const dynamicGroup = new THREE.Group();
  const flags: AnimatedFlag[] = [];
  const elevatedSurfaces: ElevatedSurface[] = [];
  let trackY = 12;

  // --- 1. Surrounding OSM Arterial Roads (strictly outside campus perimeter so highways never slice dorms/plazas!) ---
  const insideCampusCore = (x: number, z: number) =>
    x > -104 && x < 208 && z > -332 && z < 342;
  for (const r of osmRoads.roads) {
    if (r.bridge) continue;
    const width = r.type === 'primary' ? 16 : r.type === 'trunk' ? 14 : r.type === 'residential' ? 10 : 7;
    let chunk: [number, number][] = [];
    const flush = () => {
      if (chunk.length >= 2) {
        group.add(buildRoadRibbon(chunk, width, hf, 0.28, mats.asphaltLane, mats.curbStone, 5));
      }
      chunk = [];
    };
    for (const [x, z] of r.points) {
      if (Math.abs(x) < 620 && Math.abs(z) < 620 && !insideCampusCore(x, z)) {
        chunk.push([x, z]);
      } else {
        flush();
      }
    }
    flush();
  }

  // --- 2. Internal Campus Roads & Walkways (5-point max + 1.2m curb skirts!) ---
  for (const road of CAMPUS_ROADS) {
    const mat = road.kind === 'campusWalk' ? mats.plazaGranite : mats.asphaltLane;
    group.add(buildRoadRibbon(road.points, road.width, hf, 0.36, mat, mats.curbStone, 2.0));
  }

  // Crisp white zebra crosswalks at key pedestrian intersections
  const whitePaint = new THREE.MeshStandardMaterial({
    color: 0xf0f2f2, roughness: 0.72, metalness: 0.0,
    polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -5,
  });
  addCrosswalk(group, 62, 118, 2, 7.2, sampleCrosswalkY(hf, 62, 118, 2, 7.2, 0.38), whitePaint);
  addCrosswalk(group, 24, 52, 90, 6.6, sampleCrosswalkY(hf, 24, 52, 90, 6.6, 0.38), whitePaint);
  addCrosswalk(group, -9, 38, 0, 7.2, sampleCrosswalkY(hf, -9, 38, 0, 7.2, 0.38), whitePaint);
  addCrosswalk(group, 63, 210, 0, 7.2, sampleCrosswalkY(hf, 63, 210, 0, 7.2, 0.38), whitePaint);

  // --- 3. Sports Venues (Track + Courts) ---
  for (const venue of SPORTS_VENUES) {
    if (venue.kind === 'track') {
      trackY = sampleMaxRectHeight(hf, venue.x, venue.z, venue.w, venue.d, venue.rotDeg) + 0.35;
      elevatedSurfaces.push({
        cx: venue.x, cz: venue.z, w: venue.w, d: venue.d, rotDeg: venue.rotDeg, y: trackY, oval: true,
      });
      buildTrackStadium(group, venue, hf, mats, aniso);
    } else {
      buildCourtWithHoops(group, venue, hf, mats);
    }
  }

  // --- 4. Plazas & Courtyards ---
  const emblemTex = new THREE.TextureLoader().load('./textures/emblem.jpg');
  emblemTex.colorSpace = THREE.SRGBColorSpace;
  emblemTex.anisotropy = aniso;

  for (const p of CAMPUS_PLAZAS) {
    const isElevated = p.kind === 'southAxis' || p.kind === 'granite' || p.kind === 'diamond' || p.kind === 'oval' || p.kind === 'parking';
    const py = p.id === 'P03_main'
      ? Math.max(hf.getHeight(p.x, p.z) + 0.25, 2.15)
      : p.id === 'PK_SE'
      ? hf.getHeight(125, 313) + 0.14
      : isElevated
      ? sampleMaxRectHeight(hf, p.x, p.z, p.w, p.d, p.rotDeg) + 0.18
      : hf.getHeight(p.x, p.z) + 0.14;
    if (isElevated) {
      elevatedSurfaces.push({
        cx: p.x,
        cz: p.z,
        w: p.w,
        d: p.d,
        rotDeg: p.rotDeg,
        y: p.kind === 'oval' ? py + 0.05 : py,
        oval: p.kind === 'oval',
      });
    }

    if (p.kind === 'southAxis') {
      // Main stepped esplanade (博雅广场) — sampled across full rect so East side is NEVER buried!
      const base = new THREE.Mesh(new THREE.BoxGeometry(p.w, 6.0, p.d), mats.retainingWall);
      base.position.set(p.x, py - 3.02, p.z);
      base.receiveShadow = true;
      group.add(base);

      group.add(buildFlatPadMesh(p.x, p.z, p.w, p.d, 0, py, mats.plazaGranite, 1.4, 4.5));
      // Two warm terracotta parterre/plaza bands visible in q_south.png!
      group.add(buildFlatPadMesh(p.x, 226, p.w - 8, 19, 0, py + 0.05, mats.plazaTerracotta, 1.5, 1));
      group.add(buildFlatPadMesh(p.x, 260, p.w - 8, 20, 0, py + 0.05, mats.plazaTerracotta, 1.5, 1));

      // Flanking granite-curbed shrub planters with trimmed green & burgundy hedges!
      for (const side of [-1, 1]) {
        const px = p.x + side * (p.w * 0.5 - 1.2);
        const curb = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.5, p.d - 22), mats.curbStone);
        curb.position.set(px, py + 0.25, p.z - 2);
        curb.castShadow = true;
        curb.receiveShadow = true;
        group.add(curb);

        for (let hz = 200; hz <= 326; hz += 14) {
          const isBurg = Math.round((hz - 200) / 14) % 2 === 1;
          const hedge = new THREE.Mesh(
            new THREE.BoxGeometry(1.5, 0.72, 10.2),
            isBurg ? mats.hedgeBurgundy : mats.hedgeGreen
          );
          hedge.position.set(px, py + 0.72, hz);
          hedge.castShadow = true;
          hedge.receiveShadow = true;
          group.add(hedge);
        }
      }

      // Official school motto granite stone ("修己明志 精艺济用") placed cleanly on east flank so Confucius sculpture & library door are unobstructed
      const mottoTex = createMottoStoneFace(aniso);
      const mottoPlinth = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.65, 2.2), mats.curbStone);
      mottoPlinth.position.set(p.x + 14.5, py + 0.32, 216);
      mottoPlinth.receiveShadow = true;
      const mottoFrontMat = new THREE.MeshStandardMaterial({ map: mottoTex, roughness: 0.45, metalness: 0.06 });
      const mottoStone = new THREE.Mesh(
        new THREE.BoxGeometry(6.4, 2.3, 0.9),
        [mats.graniteMonument, mats.graniteMonument, mats.graniteMonument, mats.graniteMonument, mottoFrontMat, mottoFrontMat]
      );
      mottoStone.position.set(p.x + 14.5, py + 1.8, 216);
      mottoStone.castShadow = true;
      mottoStone.receiveShadow = true;
      group.add(mottoPlinth, mottoStone);

      // 3 Ceremonial Flagpoles with vertex-animated flags (kept inside dynamicGroup!)
      const polePositions: [number, number, number][] = [
        [p.x, py, 294],
        [p.x - 4.2, py, 294],
        [p.x + 4.2, py, 294],
      ];
      const flagColors = [0xc22229, 0x1e3f8a, 0xc22229];
      polePositions.forEach(([fx, fy, fz], idx) => {
        const h = idx === 0 ? 15.5 : 13.5;
        const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.72, 0.45, 12), mats.graniteMonument);
        plinth.position.set(fx, fy + 0.22, fz);
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.14, h, 10), mats.steelRailing);
        pole.position.set(fx, fy + h * 0.5, fz);
        pole.castShadow = true;
        const finial = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), new THREE.MeshStandardMaterial({ color: 0xe6b84a, metalness: 0.8, roughness: 0.25 }));
        finial.position.set(fx, fy + h + 0.1, fz);

        const fg = new THREE.PlaneGeometry(3.2, 2.1, 14, 6);
        fg.translate(1.6, 0, 0);
        const baseZ = new Float32Array(fg.attributes.position.count);
        for (let k = 0; k < baseZ.length; k++) baseZ[k] = fg.attributes.position.getZ(k);
        const flagMesh = new THREE.Mesh(
          fg,
          new THREE.MeshStandardMaterial({
            color: flagColors[idx],
            roughness: 0.75,
            side: THREE.DoubleSide,
          })
        );
        flagMesh.position.set(fx + 0.08, fy + h - 1.25, fz);
        flagMesh.castShadow = true;
        flags.push({ geo: fg, baseZ, phase: idx * 1.4 });
        group.add(plinth, pole, finial);
        dynamicGroup.add(flagMesh);
      });
    } else if (p.kind === 'diamond') {
      const dy = py;
      const dg = new THREE.Group();
      dg.position.set(p.x, dy, p.z);
      dg.rotation.y = rotYFromCw(p.rotDeg);
      const dBase = new THREE.Mesh(new THREE.BoxGeometry(p.w + 0.4, 6.2, p.d + 0.4), mats.retainingWall);
      dBase.position.y = -3.12;
      dBase.receiveShadow = true;
      dg.add(dBase);
      const uReps = Math.max(1, Math.round(p.w / 6.5));
      const vReps = Math.max(1, Math.round(p.d / 6.5));
      dg.add(buildFlatPadMesh(0, 0, p.w, p.d, 0, 0.01, mats.plazaDiamond, uReps, vReps));

      if (p.id === 'P03_main') {
        for (const bz of [-16, 16]) {
          const ring = new THREE.Mesh(new THREE.CylinderGeometry(3.6, 3.8, 0.48, 20), mats.curbStone);
          ring.position.set(0, 0.24, bz);
          const turfTop = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.2, 0.52, 20), mats.pottedPlant);
          turfTop.position.set(0, 0.26, bz);
          const innerShrub = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.8, 0.72, 16), mats.hedgeBurgundy);
          innerShrub.position.set(0, 0.44, bz);
          dg.add(ring, turfTop, innerShrub);
        }
        const rTop = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.08, p.d - 4), mats.blackIronFence);
        rTop.position.set(p.w * 0.5 - 0.15, 0.95, 0);
        dg.add(rTop);
        for (let rz = -p.d * 0.46; rz <= p.d * 0.46; rz += 3.5) {
          const post = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.98, 0.08), mats.blackIronFence);
          post.position.set(p.w * 0.5 - 0.15, 0.48, rz);
          dg.add(post);
        }
      }
      group.add(dg);
    } else if (p.kind === 'oval') {
      const og = new THREE.Group();
      og.position.set(p.x, py, p.z);
      og.rotation.y = rotYFromCw(p.rotDeg);
      const oval = new THREE.Mesh(
        new THREE.CylinderGeometry(14, 15, 3.2, 32).scale(1.0, 1.0, 1.55),
        mats.plazaGranite
      );
      oval.position.y = -1.55;
      oval.receiveShadow = true;
      og.add(oval);
      // Darker granite coping rim framing the oval terrace edge
      const rimOval = new THREE.Mesh(
        new THREE.TorusGeometry(14.0, 0.28, 8, 40).scale(1.0, 1.55, 1.0),
        mats.graniteMonument
      );
      rimOval.rotation.x = Math.PI / 2;
      rimOval.position.y = 0.04;
      og.add(rimOval);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(4.6, 0.36, 8, 24), mats.curbStone);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 0.22;
      og.add(ring);
      const c1 = new THREE.Mesh(new THREE.BoxGeometry(27, 0.16, 2.2), mats.plazaTerracotta);
      const c2 = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.16, 42), mats.plazaTerracotta);
      c1.position.y = 0.08; c2.position.y = 0.08;
      og.add(c1, c2);

      // 4 quadrant ornamental shrub beds framing the cross-walkways
      for (const qx of [-1, 1]) {
        for (const qz of [-1, 1]) {
          const isBurg = (qx + qz) === 0;
          const bCurb = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.4, 0.42, 16), mats.curbStone);
          bCurb.position.set(qx * 6.8, 0.21, qz * 11.2);
          bCurb.receiveShadow = true;
          const shrub = new THREE.Mesh(
            new THREE.CylinderGeometry(2.6, 2.8, 0.62, 14),
            isBurg ? mats.hedgeBurgundy : mats.hedgeGreen
          );
          shrub.position.set(qx * 6.8, 0.56, qz * 11.2);
          shrub.castShadow = true;
          const centerTuft = new THREE.Mesh(
            new THREE.CylinderGeometry(1.1, 1.3, 0.46, 10),
            isBurg ? mats.hedgeGreen : mats.hedgeBurgundy
          );
          centerTuft.position.set(qx * 6.8, 0.88, qz * 11.2);
          og.add(bCurb, shrub, centerTuft);
        }
      }

      const gazR = 4.0;
      const gazH = 3.4;
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, gazH, 8), mats.woodBench);
        post.position.set(Math.cos(a) * gazR, gazH * 0.5, Math.sin(a) * gazR);
        post.castShadow = true;
        og.add(post);
      }
      const gazEave = new THREE.Mesh(new THREE.CylinderGeometry(gazR + 0.18, gazR + 0.18, 0.24, 6), mats.woodBench);
      gazEave.position.y = gazH;
      const gazRoof = new THREE.Mesh(new THREE.ConeGeometry(gazR + 1.2, 1.8, 6), mats.darkRoofMetal);
      gazRoof.position.y = gazH + 0.9;
      gazRoof.castShadow = true;
      const gazFinial = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), mats.woodBench);
      gazFinial.position.y = gazH + 1.9;
      og.add(gazEave, gazRoof, gazFinial);

      group.add(og);
    } else if (p.kind === 'parking') {
      const pBase = new THREE.Mesh(new THREE.BoxGeometry(p.w + 0.6, 10.0, p.d + 0.6), mats.retainingWall);
      pBase.position.set(p.x, py - 5.02, p.z);
      pBase.rotation.y = rotYFromCw(p.rotDeg);
      pBase.receiveShadow = true;
      group.add(pBase);
      group.add(buildFlatPadMesh(p.x, p.z, p.w, p.d, p.rotDeg, py, mats.asphaltRoad, 4, 2));
      const pg = new THREE.Group();
      pg.position.set(p.x, py + 0.03, p.z);
      pg.rotation.y = rotYFromCw(p.rotDeg);
      for (let sx = -p.w * 0.42; sx <= p.w * 0.42; sx += 4.6) {
        const line = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 5.2).rotateX(-Math.PI / 2), whitePaint);
        line.position.set(sx, 0, -p.d * 0.24);
        pg.add(line);
        if (p.d >= 20) {
          const lineS = line.clone();
          lineS.position.z = p.d * 0.24;
          pg.add(lineS);
        }
      }
      const pCode = p.id === 'PK_SE' ? 'P1 停车区' : p.id === 'P3_park' ? 'P3 停车区' : p.id === 'P12_park' ? 'P12 停车区' : '';
      if (pCode) {
        const pc = document.createElement('canvas');
        pc.width = 512; pc.height = 128;
        const pctx = pc.getContext('2d')!;
        pctx.clearRect(0, 0, 512, 128);
        pctx.fillStyle = 'rgba(245,247,250,0.82)';
        pctx.font = 'bold 64px "Noto Sans SC", sans-serif';
        pctx.textAlign = 'center';
        pctx.textBaseline = 'middle';
        pctx.fillText(pCode, 256, 64);
        const pTex = new THREE.CanvasTexture(pc);
        pTex.colorSpace = THREE.SRGBColorSpace;
        const decal = new THREE.Mesh(
          new THREE.PlaneGeometry(16, 4).rotateX(-Math.PI / 2),
          new THREE.MeshBasicMaterial({ map: pTex, transparent: true, polygonOffset: true, polygonOffsetFactor: -3 })
        );
        decal.position.set(0, 0.02, 0);
        pg.add(decal);
      }
      group.add(pg);
    } else {
      const pBase = new THREE.Mesh(new THREE.BoxGeometry(p.w + 0.4, 4.8, p.d + 0.4), mats.retainingWall);
      pBase.position.set(p.x, py - 2.42, p.z);
      pBase.rotation.y = rotYFromCw(p.rotDeg);
      pBase.receiveShadow = true;
      group.add(pBase);
      group.add(buildFlatPadMesh(p.x, p.z, p.w, p.d, p.rotDeg, py, mats.plazaGranite, 1.4, 1.2));
      if (p.id === 'P01') {
        const embMesh = new THREE.Mesh(
          new THREE.CircleGeometry(6.8, 36).rotateX(-Math.PI / 2),
          new THREE.MeshStandardMaterial({
            map: emblemTex,
            roughness: 0.45,
            metalness: 0.08,
            polygonOffset: true,
            polygonOffsetFactor: -3,
          })
        );
        embMesh.position.set(p.x, py + 0.06, p.z + 2);
        embMesh.receiveShadow = true;
        group.add(embMesh);
        for (const [dx, dz, rw, rd] of [
          [0, -9, 18, 0.8],
          [0, 13, 18, 0.8],
          [-9, 2, 0.8, 22],
          [9, 2, 0.8, 22],
        ]) {
          const trim = new THREE.Mesh(new THREE.BoxGeometry(rw, 0.18, rd), mats.graniteMonument);
          trim.position.set(p.x + dx, py + 0.08, p.z + dz);
          group.add(trim);
        }
      } else if (p.id === 'PK_NE') {
        // 陀螺无人机训练基地 (official map blue landing pad on real concrete court east of B16/B17)
        const dc = document.createElement('canvas');
        dc.width = 512; dc.height = 384;
        const dctx = dc.getContext('2d')!;
        dctx.fillStyle = '#4a88b5';
        dctx.fillRect(0, 0, 512, 384);
        dctx.strokeStyle = 'rgba(240,248,255,0.88)';
        dctx.lineWidth = 6;
        dctx.strokeRect(18, 18, 476, 348);
        // Dual drone landing H-circles
        for (const cx of [145, 367]) {
          dctx.beginPath();
          dctx.arc(cx, 192, 74, 0, Math.PI * 2);
          dctx.stroke();
          dctx.lineWidth = 4;
          dctx.beginPath();
          dctx.arc(cx, 192, 56, 0, Math.PI * 2);
          dctx.stroke();
          dctx.fillStyle = 'rgba(240,248,255,0.9)';
          dctx.font = 'bold 54px sans-serif';
          dctx.textAlign = 'center';
          dctx.textBaseline = 'middle';
          dctx.fillText('H', cx, 195);
          dctx.lineWidth = 6;
        }
        dctx.fillStyle = 'rgba(255,255,255,0.92)';
        dctx.font = 'bold 28px "Noto Sans SC", sans-serif';
        dctx.textAlign = 'center';
        dctx.fillText('陀螺无人机训练基地', 256, 56);
        const dTex = new THREE.CanvasTexture(dc);
        dTex.colorSpace = THREE.SRGBColorSpace;
        dTex.anisotropy = aniso;
        const droneMat = new THREE.MeshStandardMaterial({
          map: dTex, roughness: 0.72, metalness: 0.04,
          polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -3,
        });
        const dronePad = new THREE.Mesh(
          new THREE.PlaneGeometry(p.w - 2, p.d - 2).rotateX(-Math.PI / 2),
          droneMat
        );
        dronePad.position.set(p.x, py + 0.06, p.z);
        dronePad.rotation.y = rotYFromCw(p.rotDeg);
        dronePad.receiveShadow = true;
        group.add(dronePad);
      }
    }
  }

  // --- 4c. Forklift Training Base (叉车实训基地) yellow/black painted grid bay south of B17 ---
  {
    const fx = 36;
    const fz = -270;
    const fy = sampleMaxRectHeight(hf, fx, fz, 26, 14, 2) + 0.14;
    elevatedSurfaces.push({ cx: fx, cz: fz, w: 26, d: 14, rotDeg: 2, y: fy });
    const pBase = new THREE.Mesh(new THREE.BoxGeometry(26.4, 6.0, 14.4), mats.retainingWall);
    pBase.position.set(fx, fy - 3.01, fz);
    pBase.rotation.y = rotYFromCw(2);
    group.add(pBase);
    group.add(buildFlatPadMesh(fx, fz, 26, 14, 2, fy, mats.concreteFlat, 2, 1));
    const yellowMat = new THREE.MeshStandardMaterial({ color: 0xe3b432, roughness: 0.65, polygonOffset: true, polygonOffsetFactor: -3 });
    for (const sz of [-6.4, 0, 6.4]) {
      const bar = new THREE.Mesh(new THREE.PlaneGeometry(24, 0.25).rotateX(-Math.PI / 2), yellowMat);
      bar.position.set(fx, fy + 0.02, fz + sz);
      bar.rotation.y = rotYFromCw(2);
      group.add(bar);
    }
    for (const sx of [-12, -4, 4, 12]) {
      const bar = new THREE.PlaneGeometry(0.25, 13).rotateX(-Math.PI / 2);
      const bm = new THREE.Mesh(bar, yellowMat);
      bm.position.set(fx + sx, fy + 0.02, fz);
      bm.rotation.y = rotYFromCw(2);
      group.add(bm);
    }
    // Yellow/black diagonal hazard safety curbs lining pad perimeter
    for (const sz of [-7.1, 7.1]) {
      const hCurb = new THREE.Mesh(new THREE.BoxGeometry(26.4, 0.22, 0.35), mats.hazardCurb);
      hCurb.position.set(fx, fy + 0.11, fz + sz);
      hCurb.rotation.y = rotYFromCw(2);
      group.add(hCurb);
    }
    // Realistic yellow/black training forklift prop parked cleanly inside grid bay
    const fl = new THREE.Group();
    fl.position.set(fx + 6.5, fy, fz + 2.2);
    fl.rotation.y = -0.35;
    const flYellow = new THREE.MeshStandardMaterial({ color: 0xe3a81e, roughness: 0.36, metalness: 0.28 });
    const flDark = new THREE.MeshStandardMaterial({ color: 0x22262b, roughness: 0.55, metalness: 0.45 });
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.72, 2.05), flYellow);
    chassis.position.set(0, 0.62, 0);
    chassis.castShadow = true;
    const counter = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.92, 0.68), flDark);
    counter.position.set(0, 0.78, -0.82);
    counter.castShadow = true;
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.55, 0.56), flDark);
    seat.position.set(0, 1.24, -0.15);
    const roofCap = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.08, 1.38), flDark);
    roofCap.position.set(0, 2.08, -0.12);
    fl.add(chassis, counter, seat, roofCap);
    for (const px of [-0.52, 0.52]) {
      for (const pz of [-0.74, 0.52]) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.15, 0.06), flDark);
        post.position.set(px, 1.5, pz);
        fl.add(post);
      }
      // 4 rubber tires + steel wheel hubs
      for (const [wz, wr] of [[-0.72, 0.28], [0.68, 0.35]] as [number, number][]) {
        const tire = new THREE.Mesh(new THREE.CylinderGeometry(wr, wr, 0.22, 12).rotateZ(Math.PI / 2), flDark);
        tire.position.set(px * 1.12, wr, wz);
        tire.castShadow = true;
        fl.add(tire);
      }
      // Vertical mast channels & steel fork tines
      const mast = new THREE.Mesh(new THREE.BoxGeometry(0.11, 2.55, 0.14), flDark);
      mast.position.set(px * 0.68, 1.38, 1.15);
      const tine = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.05, 1.18), mats.steelRailing);
      tine.position.set(px * 0.52, 0.18, 1.72);
      fl.add(mast, tine);
    }
    const carriage = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.42, 0.08), flDark);
    carriage.position.set(0, 0.38, 1.24);
    fl.add(carriage);
    group.add(fl);
  }

  // --- 4d. Engineered 3D Ground Features (sidewalks, dorm courts, orchard rows, gazebo steps, garden lawn) ---
  {
    // Local muted granite sidewalk paver material (avoids stretched 6x6 bright plazaGranite repeats)
    const swC = document.createElement('canvas');
    swC.width = 128; swC.height = 128;
    const swCtx = swC.getContext('2d')!;
    swCtx.fillStyle = '#9aa0a4';
    swCtx.fillRect(0, 0, 128, 128);
    const swRnd = (s: number) => {
      let x = s;
      return () => { x = (x * 16807) % 2147483647; return (x - 1) / 2147483646; };
    };
    const sr = swRnd(409);
    for (let gy = 0; gy < 4; gy++) {
      for (let gx = 0; gx < 2; gx++) {
        const v = 146 + Math.floor(sr() * 20);
        swCtx.fillStyle = `rgb(${v},${v + 2},${v + 4})`;
        swCtx.fillRect(gx * 64 + 2, gy * 32 + 2, 60, 28);
      }
    }
    for (let i = 0; i < 900; i++) {
      const v = 115 + Math.floor(sr() * 70);
      swCtx.fillStyle = `rgba(${v},${v},${v},0.28)`;
      swCtx.fillRect(sr() * 128, sr() * 128, 2, 2);
    }
    const swTex = new THREE.CanvasTexture(swC);
    swTex.wrapS = swTex.wrapT = THREE.RepeatWrapping;
    swTex.colorSpace = THREE.SRGBColorSpace;
    swTex.repeat.set(1, 2);
    const sidewalkMat = new THREE.MeshStandardMaterial({
      map: swTex, roughness: 0.88, metalness: 0.02,
      polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2,
    });

    // Continuous 2.2m granite sidewalk hugging R_east_spine west curb (clear of tree row at roadX - 7.1)
    const eastWalkPts: [number, number][] = [
      [60.9, 326], [59.3, 260], [58.3, 175], [57.3, 100], [62.3, 46],
    ];
    group.add(buildRoadRibbon(eastWalkPts, 2.2, hf, 0.22, sidewalkMat, mats.curbStone, 2.5));

    // Pedestrian walkway connectors from west dorm row (B11-B15) to R_west_spine
    for (const dz of [-154, -115, -73, -31]) {
      const dw = buildRoadRibbon([[-32, dz], [-20, dz]], 3.2, hf, 0.22, sidewalkMat, mats.curbStone, 2.5);
      group.add(dw);
    }

    // 3D stepped granite footpath climbing east from R_west_spine down/up to P04 Hilltop Oval Gazebo
    // Each step has a deep solid foundation reaching below the hillside slope + dark granite cheek walls & steel rails
    const y0 = hf.getHeight(-14, -203);
    const y1 = sampleMaxRectHeight(hf, 14, -203, 28, 44, 25) + 0.14;
    const stairSteps = 14;
    const stepLen = 14.0 / stairSteps;
    for (let i = 0; i < stairSteps; i++) {
      const t = i / (stairSteps - 1);
      const sx = THREE.MathUtils.lerp(-14, 0, t);
      const sy = THREE.MathUtils.lerp(y0 + 0.16, y1 - 0.02, t);
      const gBelow = Math.min(
        hf.getHeight(sx, -203),
        hf.getHeight(sx, -204.8),
        hf.getHeight(sx, -201.2)
      );
      const botY = Math.min(gBelow - 1.8, sy - 4.0);
      const treadH = Math.max(0.6, sy - botY);
      const step = new THREE.Mesh(new THREE.BoxGeometry(stepLen + 0.18, treadH, 3.4), sidewalkMat);
      step.position.set(sx, botY + treadH * 0.5, -203);
      step.receiveShadow = true;
      step.castShadow = true;
      group.add(step);

      // flanking stepped granite cheek walls
      for (const side of [-1, 1]) {
        const chTop = sy + 0.30;
        const chH = Math.max(0.8, chTop - botY);
        const cheek = new THREE.Mesh(new THREE.BoxGeometry(stepLen + 0.2, chH, 0.28), mats.graniteMonument);
        cheek.position.set(sx, botY + chH * 0.5, -203 + side * 1.82);
        cheek.receiveShadow = true;
        cheek.castShadow = true;
        group.add(cheek);
        // Steel handrail posts every 3rd step and at ends
        if (i === 0 || i === stairSteps - 1 || i % 3 === 0) {
          const post = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.85, 6), mats.blackIronFence);
          post.position.set(sx, chTop + 0.42, -203 + side * 1.82);
          group.add(post);
        }
      }
    }
    // Continuous sloped handrails on both sides of the P04 staircase
    const railLen = Math.hypot(14.0, (y1 - 0.02) - (y0 + 0.16));
    const railPitch = Math.atan2((y1 - 0.02) - (y0 + 0.16), 14.0);
    for (const side of [-1, 1]) {
      const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, railLen + 0.2, 8), mats.blackIronFence);
      rail.rotation.z = railPitch - Math.PI * 0.5;
      rail.position.set(-7.0, (y0 + 0.16 + y1 - 0.02) * 0.5 + 1.12, -203 + side * 1.82);
      group.add(rail);
    }

    // NW Orchard continuous terrain-conforming tilled soil mound ridges (-84..-34, -247..-195)
    const slC = document.createElement('canvas');
    slC.width = 128; slC.height = 128;
    const slCtx = slC.getContext('2d')!;
    slCtx.fillStyle = '#5c4937';
    slCtx.fillRect(0, 0, 128, 128);
    const slR = swRnd(811);
    for (let i = 0; i < 1600; i++) {
      const shade = 65 + Math.floor(slR() * 48);
      slCtx.fillStyle = `rgba(${shade},${Math.floor(shade * 0.78)},${Math.floor(shade * 0.58)},0.45)`;
      const rad = 1 + slR() * 2.5;
      slCtx.fillRect(slR() * 128, slR() * 128, rad, rad);
    }
    const soilTex = new THREE.CanvasTexture(slC);
    soilTex.wrapS = soilTex.wrapT = THREE.RepeatWrapping;
    soilTex.colorSpace = THREE.SRGBColorSpace;
    const soilMat = new THREE.MeshStandardMaterial({
      map: soilTex, roughness: 0.97, metalness: 0.0,
    });
    const zStart = -247;
    const zEnd = -195;
    const zSteps = 26;
    for (let ox = -84; ox <= -34; ox += 8.2) {
      const pos: number[] = [];
      const uvs: number[] = [];
      const idx: number[] = [];
      for (let s = 0; s <= zSteps; s++) {
        const t = s / zSteps;
        const z = THREE.MathUtils.lerp(zStart, zEnd, t);
        const taper = Math.min(1, t / 0.07, (1 - t) / 0.07);
        const ridgeH = 0.36 * taper;
        const x0 = ox - 1.65, x1 = ox - 0.85, x2 = ox + 0.85, x3 = ox + 1.65;
        pos.push(
          x0, hf.getHeight(x0, z) - 0.32, z,
          x1, hf.getHeight(x1, z) + ridgeH, z,
          x2, hf.getHeight(x2, z) + ridgeH, z,
          x3, hf.getHeight(x3, z) - 0.32, z
        );
        const v = (z - zStart) / 6.0;
        uvs.push(0, v, 0.32, v, 0.68, v, 1, v);
        if (s < zSteps) {
          const b = s * 4;
          const n = (s + 1) * 4;
          // Right-handed outward/upward winding for all 3 trapezoidal facets
          idx.push(b + 0, n + 0, b + 1, b + 1, n + 0, n + 1);
          idx.push(b + 1, n + 1, b + 2, b + 2, n + 1, n + 2);
          idx.push(b + 2, n + 2, b + 3, b + 3, n + 2, n + 3);
        }
      }
      const rGeo = new THREE.BufferGeometry();
      rGeo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      rGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
      rGeo.setIndex(idx);
      rGeo.computeVertexNormals();
      const ridge = new THREE.Mesh(rGeo, soilMat);
      ridge.receiveShadow = true;
      ridge.castShadow = true;
      group.add(ridge);
    }

    // 乒乓球场 / 羽毛球场 terrace on north half of former horticulture lot (122, 152, 54×42)
    {
      const tx = 122;
      const tz = 152;
      const tw = 54;
      const td = 42;
      const ty = sampleMaxRectHeight(hf, tx, tz, tw, td, 3) + 0.16;
      elevatedSurfaces.push({ cx: tx, cz: tz, w: tw, d: td, rotDeg: 0, y: ty });
      const base = new THREE.Mesh(new THREE.BoxGeometry(tw + 0.8, 10.0, td + 0.8), mats.retainingWall);
      base.position.set(tx, ty - 5.02, tz);
      base.receiveShadow = true;
      group.add(base);
      group.add(buildFlatPadMesh(tx, tz, tw, td, 0, ty, mats.concreteFlat, 6, 5));

      // West half: 2 crisp emerald-green badminton courts with white lines & low center nets
      const bc = document.createElement('canvas');
      bc.width = 256; bc.height = 512;
      const bctx = bc.getContext('2d')!;
      bctx.fillStyle = '#268a58';
      bctx.fillRect(0, 0, 256, 512);
      bctx.strokeStyle = 'rgba(248,250,252,0.92)';
      bctx.lineWidth = 6;
      bctx.strokeRect(20, 24, 216, 464);
      bctx.lineWidth = 3;
      bctx.strokeRect(36, 24, 184, 464);
      bctx.beginPath();
      bctx.moveTo(20, 256); bctx.lineTo(236, 256);
      bctx.moveTo(20, 188); bctx.lineTo(236, 188);
      bctx.moveTo(20, 324); bctx.lineTo(236, 324);
      bctx.moveTo(128, 24); bctx.lineTo(128, 188);
      bctx.moveTo(128, 324); bctx.lineTo(128, 488);
      bctx.stroke();
      const badTex = new THREE.CanvasTexture(bc);
      badTex.colorSpace = THREE.SRGBColorSpace;
      const badMat = new THREE.MeshStandardMaterial({ map: badTex, roughness: 0.78 });
      for (const bx of [-16, -5]) {
        const bm = new THREE.Mesh(new THREE.PlaneGeometry(8.6, 16.4).rotateX(-Math.PI / 2), badMat);
        bm.position.set(tx + bx, ty + 0.04, tz);
        bm.receiveShadow = true;
        group.add(bm);
        // Net posts & thin white top tape
        for (const end of [-1, 1]) {
          const post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.55, 6), mats.blackIronFence);
          post.position.set(tx + bx + end * 3.8, ty + 0.78, tz);
          group.add(post);
        }
        const tape = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.06, 0.05), mats.whiteCornice);
        tape.position.set(tx + bx, ty + 1.52, tz);
        const net = new THREE.Mesh(new THREE.PlaneGeometry(7.6, 0.70), mats.chainLinkMesh);
        net.position.set(tx + bx, ty + 1.15, tz);
        group.add(tape, net);
      }

      // East half: 4 outdoor blue/white 3D table tennis tables
      const ttTopMat = new THREE.MeshStandardMaterial({ color: 0x2665a8, roughness: 0.38, metalness: 0.08 });
      const ttLineMat = new THREE.MeshBasicMaterial({ color: 0xf4f7fa });
      for (let r = 0; r < 2; r++) {
        for (let c = 0; c < 2; c++) {
          const px = tx + 8.5 + c * 9.0;
          const pz = tz - 8.0 + r * 14.0;
          const top = new THREE.Mesh(new THREE.BoxGeometry(2.74, 0.08, 1.52), ttTopMat);
          top.position.set(px, ty + 0.78, pz);
          top.castShadow = true;
          const edge = new THREE.Mesh(new THREE.PlaneGeometry(2.74, 0.05).rotateX(-Math.PI / 2), ttLineMat);
          edge.position.set(px, ty + 0.825, pz);
          const net = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.16, 1.62), mats.whiteCornice);
          net.position.set(px, ty + 0.90, pz);
          const ped = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.74, 0.9), mats.blackIronFence);
          ped.position.set(px, ty + 0.37, pz);
          group.add(top, edge, net, ped);
        }
      }
    }
    // Walk connector from P01 north plaza to Library entrance & from canteen south to R_mid_cross
    group.add(buildRoadRibbon([[24, 123], [24, 129]], 9.5, hf, 0.22, sidewalkMat, mats.curbStone, 2.0));
    group.add(buildRoadRibbon([[-46, 56], [-18, 56], [-9, 48]], 4.2, hf, 0.24, sidewalkMat, mats.curbStone, 2.0));
  }

  // --- 4b. Crisp South Gate Foreground Apron, Sidewalk & Single Clean Crosswalk ---
  const gateY = hf.getHeight(24, 348) + 0.32;
  group.add(buildFlatPadMesh(24, 358, 168, 26, 0, gateY, mats.asphaltRoad, 20, 3.2));
  group.add(buildFlatPadMesh(24, 344, 156, 8.5, 0, gateY + 0.06, mats.plazaGranite, 16, 1.0));
  const curbLine = new THREE.Mesh(new THREE.BoxGeometry(156, 0.18, 0.35), mats.curbStone);
  curbLine.position.set(24, gateY + 0.09, 348.3);
  group.add(curbLine);
  addCrosswalk(group, 24, 356, 0, 18, gateY + 0.04, whitePaint);

  // --- 5. Campus Perimeter Wall (InstancedMesh along OSM boundary, open at South Gate) ---
  const bpts = osmRoads.boundary;
  const wallSegs: { mx: number; my: number; mz: number; len: number; rot: number }[] = [];
  for (let i = 0; i < bpts.length - 1; i++) {
    const [x0, z0] = bpts[i];
    const [x1, z1] = bpts[i + 1];
    const segLen = Math.hypot(x1 - x0, z1 - z0);
    const steps = Math.max(1, Math.ceil(segLen / 22));
    for (let s = 0; s < steps; s++) {
      const t0 = s / steps;
      const t1 = (s + 1) / steps;
      const ax = x0 + (x1 - x0) * t0;
      const az = z0 + (z1 - z0) * t0;
      const bx = x0 + (x1 - x0) * t1;
      const bz = z0 + (z1 - z0) * t1;
      const mx = (ax + bx) * 0.5;
      const mz = (az + bz) * 0.5;
      if (mz > 330 && mx > -8 && mx < 58) continue;
      wallSegs.push({
        mx, my: hf.getHeight(mx, mz) + 0.6, mz,
        len: Math.hypot(bx - ax, bz - az) + 0.25,
        rot: -Math.atan2(bz - az, bx - ax),
      });
    }
  }
  if (wallSegs.length > 0) {
    const wInst = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 2.2, 0.45), mats.retainingWall, wallSegs.length);
    wInst.castShadow = true;
    wInst.receiveShadow = true;
    const dummy = new THREE.Object3D();
    wallSegs.forEach((ws, idx) => {
      dummy.position.set(ws.mx, ws.my, ws.mz);
      dummy.rotation.set(0, ws.rot, 0);
      dummy.scale.set(ws.len, 1, 1);
      dummy.updateMatrix();
      wInst.setMatrixAt(idx, dummy.matrix);
    });
    dynamicGroup.add(wInst);
  }

  // Batch static single-material meshes in group to drastically reduce WebGL draw calls!
  group.updateMatrixWorld(true);
  const buckets = new Map<THREE.Material, { geos: THREE.BufferGeometry[]; cast: boolean; recv: boolean }>();
  const keep: THREE.Mesh[] = [];
  group.traverse((obj) => {
    if (!(obj instanceof THREE.Mesh)) return;
    if (Array.isArray(obj.material) || obj.material.transparent) {
      keep.push(obj);
      return;
    }
    const mat = obj.material;
    let g = obj.geometry.clone();
    if (g.index) g = g.toNonIndexed();
    if (!g.attributes.normal) g.computeVertexNormals();
    if (!g.attributes.uv) {
      g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
    }
    for (const k of Object.keys(g.attributes)) {
      if (k !== 'position' && k !== 'normal' && k !== 'uv') g.deleteAttribute(k);
    }
    g.applyMatrix4(obj.matrixWorld);
    let b = buckets.get(mat);
    if (!b) { b = { geos: [], cast: false, recv: false }; buckets.set(mat, b); }
    b.geos.push(g);
    b.cast = b.cast || obj.castShadow;
    b.recv = b.recv || obj.receiveShadow;
  });
  const batched = new THREE.Group();
  for (const [mat, bucket] of buckets) {
    if (!bucket.geos.length) continue;
    const merged = mergeGeometries(bucket.geos, false);
    if (!merged) continue;
    const m = new THREE.Mesh(merged, mat);
    m.castShadow = bucket.cast;
    m.receiveShadow = bucket.recv;
    batched.add(m);
  }
  for (const obj of keep) {
    const clone = obj.clone();
    clone.position.setFromMatrixPosition(obj.matrixWorld);
    clone.quaternion.setFromRotationMatrix(obj.matrixWorld);
    clone.scale.setFromMatrixScale(obj.matrixWorld);
    batched.add(clone);
  }

  const getSurfaceY: SurfaceHeightFn = (x: number, z: number) => {
    let y = hf.getHeight(x, z) + 0.14;
    for (const s of elevatedSurfaces) {
      const rad = THREE.MathUtils.degToRad(-s.rotDeg);
      const dx = x - s.cx;
      const dz = z - s.cz;
      const lx = dx * Math.cos(rad) - dz * Math.sin(rad);
      const lz = dx * Math.sin(rad) + dz * Math.cos(rad);
      const inside = s.oval
        ? (lx * lx) / ((s.w * 0.5 + 0.5) * (s.w * 0.5 + 0.5)) + (lz * lz) / ((s.d * 0.5 + 0.5) * (s.d * 0.5 + 0.5)) <= 1
        : Math.abs(lx) <= s.w * 0.5 + 0.6 && Math.abs(lz) <= s.d * 0.5 + 0.6;
      if (inside) y = Math.max(y, s.y);
    }
    return y;
  };

  scene.add(batched, dynamicGroup);
  return { flags, trackY, getSurfaceY };
}
