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
  segmentStep = 2.0,
  pinAnchor?: (x: number, z: number) => number | null,
  outSamples?: { x: number; z: number; y: number; nx: number; nz: number }[]
): THREE.Group {
  const rg = new THREE.Group();
  let dense: [number, number][] = [];
  if (points.length >= 3) {
    // Gentle Catmull-Rom curve prevents jagged polygonal corners while passing through exact junction nodes
    const curvePts = points.map(([x, z]) => new THREE.Vector3(x, 0, z));
    const curve = new THREE.CatmullRomCurve3(curvePts, false, 'centripetal', 0.35);
    let totalLen = 0;
    for (let i = 0; i < points.length - 1; i++) {
      totalLen += Math.hypot(points[i + 1][0] - points[i][0], points[i + 1][1] - points[i][1]);
    }
    const segCount = Math.max(4, Math.ceil(totalLen / segmentStep));
    for (let i = 0; i <= segCount; i++) {
      const p = curve.getPoint(i / segCount);
      dense.push([p.x, p.z]);
    }
    // Preserve exact endpoints so T-junctions & cul-de-sacs snap cleanly
    dense[0] = points[0];
    dense[dense.length - 1] = points[points.length - 1];
  } else {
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
  }

  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const skirtPos: number[] = [];
  const skirtUv: number[] = [];
  const skirtIdx: number[] = [];
  let accDist = 0;

  // Precompute terrain-hugging cross-section heights and smooth longitudinally to eliminate kinks
  const samples = dense.map(([x, z], i) => {
    const prev = dense[Math.max(0, i - 1)];
    const next = dense[Math.min(dense.length - 1, i + 1)];
    const tx = next[0] - prev[0];
    const tz = next[1] - prev[1];
    const tlen = Math.hypot(tx, tz) || 1;
    const nx = -tz / tlen;
    const nz = tx / tlen;
    const hw = width * 0.5;
    const lx = x - nx * hw;
    const lz = z - nz * hw;
    const rx = x + nx * hw;
    const rz = z + nz * hw;
    const hc = hf.getHeight(x, z);
    const hMax = Math.max(
      hc,
      hf.getHeight(lx, lz),
      hf.getHeight(rx, rz),
      hf.getHeight(x - nx * hw * 0.5, z - nz * hw * 0.5),
      hf.getHeight(x + nx * hw * 0.5, z + nz * hw * 0.5)
    );
    const pinned = pinAnchor ? pinAnchor(x, z) : null;
    const rawY = pinned !== null ? pinned : (hc * 0.42 + hMax * 0.58) + yOffset;
    return { x, z, nx, nz, lx, lz, rx, rz, rawY, hc: hc + 0.08, locked: pinned !== null };
  });

  const smoothY = samples.map((s) => s.rawY);
  const smoothPasses = Math.max(6, Math.min(18, Math.round(samples.length * 0.30)));
  const bufY = new Array<number>(smoothY.length);
  for (let p = 0; p < smoothPasses; p++) {
    bufY[0] = smoothY[0];
    bufY[smoothY.length - 1] = smoothY[smoothY.length - 1];
    for (let i = 1; i < smoothY.length - 1; i++) {
      bufY[i] = smoothY[i - 1] * 0.25 + smoothY[i] * 0.5 + smoothY[i + 1] * 0.25;
    }
    for (let i = 0; i < smoothY.length; i++) {
      if (samples[i].locked) {
        smoothY[i] = samples[i].rawY;
      } else {
        smoothY[i] = Math.max(bufY[i], samples[i].hc);
      }
    }
  }

  for (let i = 0; i < samples.length; i++) {
    const { x, z, nx, nz, lx, lz, rx, rz } = samples[i];
    const prev = samples[Math.max(0, i - 1)];
    if (i > 0) accDist += Math.hypot(x - prev.x, z - prev.z);
    const cy = smoothY[i];
    if (outSamples) outSamples.push({ x, z, y: cy, nx, nz });

    positions.push(lx, cy, lz, rx, cy, rz);
    uvs.push(0, accDist / 10.0, 1, accDist / 10.0);

    // Deep battered side curb skirts descending 5.2m so road edges tuck cleanly into steep Chongqing slopes
    skirtPos.push(
      lx, cy, lz, lx - nx * 1.15, cy - 5.2, lz - nz * 1.15,
      rx, cy, rz, rx + nx * 1.15, cy - 5.2, rz + nz * 1.15
    );
    skirtUv.push(
      0, accDist / 4.0, 1, accDist / 4.0,
      0, accDist / 4.0, 1, accDist / 4.0
    );

    if (i < samples.length - 1) {
      const base = i * 2;
      indices.push(base, base + 1, base + 2, base + 1, base + 3, base + 2);
      const sb = i * 4;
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

/** Add painted white zebra crosswalk stripes, flanking stop bars, and low speed bumps flush onto a road surface. */
function addCrosswalk(
  group: THREE.Group,
  cx: number,
  cz: number,
  rotDeg: number,
  roadW: number,
  hf: CampusHeightfield,
  yOffset: number,
  mat: THREE.Material,
  bumpMat?: THREE.Material,
  flatY?: number
) {
  const cg = new THREE.Group();
  const y = flatY !== undefined ? flatY : sampleCrosswalkY(hf, cx, cz, rotDeg, roadW, yOffset);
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
  const rad = THREE.MathUtils.degToRad(rotDeg);
  const fwdX = Math.sin(rad);
  const fwdZ = Math.cos(rad);
  // Flanking white stop bars & low-profile rubber speed humps sampled individually at exact road elevation
  for (const dir of [-1, 1]) {
    const barOff = dir * 2.45;
    const barY = flatY !== undefined ? 0 : sampleCrosswalkY(hf, cx + fwdX * barOff, cz + fwdZ * barOff, rotDeg, roadW, yOffset) - y;
    const stopBar = new THREE.Mesh(new THREE.PlaneGeometry(roadW * 0.44, 0.24).rotateX(-Math.PI / 2), mat);
    stopBar.position.set(dir * roadW * 0.22, barY + 0.004, barOff);
    stopBar.receiveShadow = true;
    cg.add(stopBar);
  }
  if (bumpMat) {
    for (const dir of [-1, 1]) {
      const bOff = dir * 3.35;
      const bY = flatY !== undefined ? 0 : sampleCrosswalkY(hf, cx + fwdX * bOff, cz + fwdZ * bOff, rotDeg, roadW, yOffset) - y;
      const bump = new THREE.Mesh(new THREE.BoxGeometry(roadW * 0.88, 0.065, 0.32), bumpMat);
      bump.position.set(0, bY + 0.015, bOff);
      bump.receiveShadow = true;
      cg.add(bump);
    }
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

  const plinthGeo = new THREE.ExtrudeGeometry(shape, { depth: 20.0, bevelEnabled: false, curveSegments: 32 });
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

  // Sage/teal-green synthetic turf apron framing outer track corners (exact match to uploaded stadium photo!)
  const greenApronMat = new THREE.MeshStandardMaterial({
    color: 0x3b735f, roughness: 0.88, polygonOffset: true, polygonOffsetFactor: -1,
  });
  const greenApron = new THREE.Mesh(new THREE.PlaneGeometry(court.w + 4.5, court.d + 2.0).rotateX(-Math.PI / 2), greenApronMat);
  greenApron.position.y = -0.02;
  greenApron.receiveShadow = true;
  sg.add(greenApron);

  // Crisp white track lane numbers (1..8) near east straightaway curve transition
  const lnc = document.createElement('canvas');
  lnc.width = 512; lnc.height = 96;
  const lnctx = lnc.getContext('2d')!;
  lnctx.fillStyle = 'rgba(255,255,255,0.9)';
  lnctx.font = 'bold 54px "Noto Sans SC", sans-serif';
  lnctx.textAlign = 'center';
  lnctx.textBaseline = 'middle';
  for (let l = 1; l <= 8; l++) {
    lnctx.fillText(String(l), (l - 0.5) * (512 / 8), 48);
  }
  const lnTex = new THREE.CanvasTexture(lnc);
  lnTex.colorSpace = THREE.SRGBColorSpace;
  lnTex.anisotropy = aniso;
  const laneNums = new THREE.Mesh(
    new THREE.PlaneGeometry(11.5, 2.2).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ map: lnTex, transparent: true, opacity: 0.9, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 })
  );
  laneNums.position.set(rx - 6.8, 0.03, 36.0);
  sg.add(laneNums);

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

  // Soft radial glow texture shared by floodlight halos & pitch illumination pool (zero extra PointLights!)
  const glowCanvas = document.createElement('canvas');
  glowCanvas.width = 128;
  glowCanvas.height = 128;
  const gctx = glowCanvas.getContext('2d')!;
  const grad = gctx.createRadialGradient(64, 64, 2, 64, 64, 64);
  grad.addColorStop(0, 'rgba(255, 246, 224, 0.95)');
  grad.addColorStop(0.28, 'rgba(255, 232, 188, 0.46)');
  grad.addColorStop(0.62, 'rgba(220, 226, 255, 0.14)');
  grad.addColorStop(1, 'rgba(255, 240, 200, 0.0)');
  gctx.fillStyle = grad;
  gctx.fillRect(0, 0, 128, 128);
  const glowTex = new THREE.CanvasTexture(glowCanvas);
  const floodHaloMat = new THREE.MeshBasicMaterial({
    map: glowTex,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const pitchPoolMat = new THREE.MeshBasicMaterial({
    map: glowTex,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -4,
    polygonOffsetUnits: -6,
  });

  // Ground-level stadium floodlight illumination wash across turf & track
  const pitchPool = new THREE.Mesh(new THREE.PlaneGeometry(court.w * 1.15, court.d * 1.08).rotateX(-Math.PI / 2), pitchPoolMat);
  pitchPool.position.set(0, 0.10, 0);
  sg.add(pitchPool);

  const beamMats: THREE.ShaderMaterial[] = [];
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const mx = sx * (rx + 4.8);
      const mz = sz * (straight * 0.68);
      const basePlinth = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.68, 0.85, 8), mats.curbStone);
      basePlinth.position.set(mx, 0.42, mz);
      const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.42, 22, 8), poleMat);
      mast.position.set(mx, 11.0, mz);
      mast.castShadow = true;
      const cross = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.18, 0.18), poleMat);
      cross.position.set(mx, 22.0, mz);
      cross.lookAt(0, 22.0, 0);
      const head = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.72, 0.45), lampHeadMat);
      head.position.set(mx - sx * 0.3, 22.4, mz);
      head.lookAt(0, 0, 0);

      // Soft additive volumetric halo flaring off each LED reflector bank at dusk/dawn
      const halo = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), floodHaloMat);
      halo.position.set(mx - sx * 0.65, 22.3, mz - sz * 0.2);
      halo.lookAt(0, 6, 0);

      // Soft Fresnel-faded atmospheric light shaft (zero hard silhouette edges)
      const beamMat = new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        uniforms: {
          uOpacity: { value: 0.0 },
          uColor: { value: new THREE.Color(0xffeacc) },
        },
        vertexShader: /* glsl */ `
          varying vec2 vUv;
          varying vec3 vNormalView;
          varying vec3 vViewDir;
          void main() {
            vUv = uv;
            vec4 mv = modelViewMatrix * vec4(position, 1.0);
            vNormalView = normalize(normalMatrix * normal);
            vViewDir = normalize(-mv.xyz);
            gl_Position = projectionMatrix * mv;
          }
        `,
        fragmentShader: /* glsl */ `
          uniform float uOpacity;
          uniform vec3 uColor;
          varying vec2 vUv;
          varying vec3 vNormalView;
          varying vec3 vViewDir;
          void main() {
            float edge = pow(abs(dot(normalize(vNormalView), normalize(vViewDir))), 2.4);
            float vFade = smoothstep(0.0, 0.85, vUv.y) * smoothstep(1.0, 0.82, vUv.y);
            float alpha = edge * vFade * uOpacity;
            gl_FragColor = vec4(uColor * alpha, alpha);
          }
        `,
      });
      const beam = new THREE.Mesh(new THREE.ConeGeometry(12.5, 29, 20, 1, true), beamMat);
      beam.position.set(mx * 0.72, 12.2, mz * 0.72);
      beam.quaternion.setFromUnitVectors(
        new THREE.Vector3(0, 1, 0),
        new THREE.Vector3(mx, 22.4, mz).normalize()
      );
      sg.add(basePlinth, mast, cross, head, halo, beam);
      beamMats.push(beamMat);
    }
  }

  group.add(sg);
  return { floodHaloMat, pitchPoolMat, beamMats };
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
  const y = court.kind === 'badminton'
    ? hf.getHeight(court.x, court.z) + 0.48
    : maxH + 0.18;
  const makeBadmintonMat = () => {
    const bc = document.createElement('canvas');
    bc.width = 1024; bc.height = 1024;
    const bctx = bc.getContext('2d')!;
    // Emerald/teal outer apron matching real badminton court photo
    bctx.fillStyle = '#3ca082';
    bctx.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 4500; i++) {
      bctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.035)';
      bctx.fillRect((i * 197) % 1024, (i * 89) % 1024, 3, 2);
    }
    const cols = court.cols || 1;
    const rows = court.rows || 1;
    const cw = 1024 / cols;
    const ch = 1024 / rows;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = c * cw + cw * 0.11;
        const y = r * ch + ch * 0.10;
        const w2 = cw * 0.78;
        const h2 = ch * 0.80;
        // Terracotta/coral-orange interior court surface matching real photo
        bctx.fillStyle = '#cf7454';
        bctx.fillRect(x, y, w2, h2);
        bctx.strokeStyle = 'rgba(248,250,252,0.92)';
        bctx.lineWidth = 6;
        bctx.strokeRect(x, y, w2, h2);
        // Singles sidelines & center/service lines
        bctx.lineWidth = 4;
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
    return new THREE.MeshStandardMaterial({ map: tex, roughness: 0.72, metalness: 0.03 });
  };

  const makeBasketballS03Mat = () => {
    const W = 512, H = 1536; // matches 34x96 world aspect ratio (~1:2.82) so circles stay round!
    const sc = document.createElement('canvas');
    sc.width = W; sc.height = H;
    const sctx = sc.getContext('2d')!;
    // Muted sage/seafoam teal-green surface matching real basketball court photo
    sctx.fillStyle = '#5c8d7a';
    sctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 6500; i++) {
      const a = i % 3 === 0 ? 0.04 : 0.03;
      sctx.fillStyle = i % 2 === 0 ? `rgba(255,255,255,${a})` : `rgba(20,30,28,${a})`;
      sctx.fillRect((i * 193) % W, (i * 97) % H, 3, 3);
    }
    const rows = court.rows || 3;
    const ch = H / rows;
    // Slate-blue outer frame & dividing corridor bands between parallel courts
    sctx.fillStyle = '#485b73';
    for (let r = 0; r <= rows; r++) {
      const by = r === 0 ? 0 : r === rows ? H - 22 : r * ch - 18;
      sctx.fillRect(0, by, W, r === 0 || r === rows ? 22 : 36);
    }
    // 3 parallel full courts oriented EAST-WEST (along X / width)
    for (let r = 0; r < rows; r++) {
      const x0 = 32;
      const y0 = r * ch + 46;
      const cw2 = W - 64;
      const ch2 = ch - 92;
      const cy = y0 + ch2 * 0.5;
      // Subtle worn chalky foot-traffic patches inside paint keys
      for (const kx of [x0 + cw2 * 0.16, x0 + cw2 * 0.84]) {
        const g = sctx.createRadialGradient(kx, cy, 8, kx, cy, 78);
        g.addColorStop(0, 'rgba(218,224,218,0.22)');
        g.addColorStop(1, 'rgba(218,224,218,0)');
        sctx.fillStyle = g;
        sctx.beginPath(); sctx.arc(kx, cy, 78, 0, Math.PI * 2); sctx.fill();
      }
      // Dark slate-blue center circle (true round!)
      const cRad = 44;
      sctx.fillStyle = '#465a73';
      sctx.beginPath(); sctx.arc(W / 2, cy, cRad, 0, Math.PI * 2); sctx.fill();
      // Crisp white court lines
      sctx.strokeStyle = 'rgba(244,248,246,0.90)';
      sctx.lineWidth = 5;
      sctx.strokeRect(x0, y0, cw2, ch2);
      sctx.beginPath(); sctx.moveTo(W / 2, y0); sctx.lineTo(W / 2, y0 + ch2); sctx.stroke();
      sctx.beginPath(); sctx.arc(W / 2, cy, cRad, 0, Math.PI * 2); sctx.stroke();
      // Left & right keys, free-throw circles & 3-pt arcs
      const keyW = cw2 * 0.19;
      const keyH = ch2 * 0.34;
      sctx.strokeRect(x0, cy - keyH * 0.5, keyW, keyH);
      sctx.strokeRect(x0 + cw2 - keyW, cy - keyH * 0.5, keyW, keyH);
      sctx.beginPath(); sctx.arc(x0 + keyW, cy, keyH * 0.35, -Math.PI * 0.5, Math.PI * 0.5); sctx.stroke();
      sctx.beginPath(); sctx.arc(x0 + cw2 - keyW, cy, keyH * 0.35, Math.PI * 0.5, Math.PI * 1.5); sctx.stroke();
      sctx.beginPath(); sctx.arc(x0 + 26, cy, ch2 * 0.42, -Math.PI * 0.44, Math.PI * 0.44); sctx.stroke();
      sctx.beginPath(); sctx.arc(x0 + cw2 - 26, cy, ch2 * 0.42, Math.PI * 0.56, Math.PI * 1.44); sctx.stroke();
    }
    const tex = new THREE.CanvasTexture(sc);
    tex.colorSpace = THREE.SRGBColorSpace;
    return new THREE.MeshStandardMaterial({ map: tex, roughness: 0.78, metalness: 0.02, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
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
      ? makeBasketballS03Mat()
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
  const baseGeo = new THREE.BoxGeometry(court.w + 1.2, 16.0, court.d + 1.2);
  const base = new THREE.Mesh(baseGeo, mats.retainingWall);
  base.position.y = -8.01;
  base.receiveShadow = true;
  cg.add(base);

  const surf = new THREE.Mesh(new THREE.PlaneGeometry(court.w, court.d).rotateX(-Math.PI / 2), mat);
  surf.position.y = 0.01;
  surf.receiveShadow = true;
  cg.add(surf);

  // Basketball hoops for both basketball blocks
  if (court.kind === 'basketballDark') {
    // 1:1 reconstruction of S03 portable hydraulic hoops oriented EAST-WEST (matching photo!)
    const rows = court.rows || 3;
    const ch = court.d / rows;
    const greenStandMat = new THREE.MeshStandardMaterial({ color: 0x267448, roughness: 0.42, metalness: 0.35 });
    const tealStandMat = new THREE.MeshStandardMaterial({ color: 0x2f9b94, roughness: 0.40, metalness: 0.32 });
    const glassBoardMat = new THREE.MeshStandardMaterial({
      color: 0xdff0f4, transparent: true, opacity: 0.42, roughness: 0.12, metalness: 0.18, side: THREE.DoubleSide,
    });
    const whiteFrameMat = mats.whiteCornice;
    const rimMat = new THREE.MeshStandardMaterial({ color: 0xd94e28, roughness: 0.35, metalness: 0.5 });

    for (let r = 0; r < rows; r++) {
      const cz = -court.d / 2 + (r + 0.5) * ch;
      for (const end of [-1, 1]) {
        const sMat = end < 0 ? greenStandMat : tealStandMat;
        const hx = end * (court.w * 0.44);
        const hg = new THREE.Group();
        hg.position.set(hx, 0, cz);
        hg.rotation.y = end < 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
        // Heavy wheeled counterweight base box
        const boxBase = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.52, 1.85), sMat);
        boxBase.position.set(0, 0.28, -0.95);
        boxBase.castShadow = true;
        // Slanted hydraulic main stanchion + twin rear diagonal brace struts
        const mast = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.85, 0.18), sMat);
        mast.position.set(0, 1.62, -0.35);
        mast.rotation.x = 0.24;
        mast.castShadow = true;
        for (const sx of [-0.36, 0.36]) {
          const brace = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.25, 6), sMat);
          brace.position.set(sx, 1.48, -0.78);
          brace.rotation.x = 0.42;
          hg.add(brace);
        }
        const boom = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 1.25), sMat);
        boom.position.set(0, 2.98, 0.28);
        // Clear tempered glass backboard + white perimeter frame + inner shooter's square
        const board = new THREE.Mesh(new THREE.BoxGeometry(1.82, 1.06, 0.05), glassBoardMat);
        board.position.set(0, 3.16, 0.90);
        const fTop = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.07, 0.07), whiteFrameMat);
        fTop.position.set(0, 3.69, 0.90);
        const fBot = fTop.clone(); fBot.position.y = 2.63;
        const fL = new THREE.Mesh(new THREE.BoxGeometry(0.07, 1.12, 0.07), whiteFrameMat);
        fL.position.set(-0.91, 3.16, 0.90);
        const fR = fL.clone(); fR.position.x = 0.91;
        const sq = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.42, 0.06), new THREE.MeshBasicMaterial({ color: 0xffffff, wireframe: true }));
        sq.position.set(0, 2.98, 0.90);
        const rim = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.026, 6, 14), rimMat);
        rim.rotation.x = Math.PI / 2;
        rim.position.set(0, 2.92, 1.20);
        const net = new THREE.Mesh(
          new THREE.CylinderGeometry(0.22, 0.13, 0.42, 8, 1, true),
          new THREE.MeshBasicMaterial({ color: 0xf4f4f2, wireframe: true })
        );
        net.position.set(0, 2.71, 1.20);
        hg.add(boxBase, mast, boom, board, fTop, fBot, fL, fR, sq, rim, net);
        cg.add(hg);
      }
    }

    // Grounded orange basketballs (removed crude low-poly box/cylinder stick figures)
    const ballMat = new THREE.MeshStandardMaterial({ color: 0xd96b27, roughness: 0.65 });
    for (const [bx, by, bz] of [[-8.6, 0.13, -30.5], [9.8, 0.13, 0.6]]) {
      const bball = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), ballMat);
      bball.position.set(bx, by, bz);
      cg.add(bball);
    }

    // Row of 4 royal-blue trash bins on SE edge plaza (right side of photo!)
    const binMat = new THREE.MeshStandardMaterial({ color: 0x1b62b8, roughness: 0.45 });
    for (let i = 0; i < 4; i++) {
      const bin = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.92, 0.56), binMat);
      bin.position.set(court.w * 0.5 + 1.8, 0.46, court.d * 0.5 - 6.0 - i * 0.78);
      bin.castShadow = true;
      const lid = new THREE.Mesh(new THREE.BoxGeometry(0.60, 0.10, 0.60), mats.blackIronFence);
      lid.position.set(bin.position.x, 0.96, bin.position.z);
      cg.add(bin, lid);
    }
  } else if (court.kind === 'basketballMint') {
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

  // Tennis, volleyball & badminton center nets with white top tapes (yellow posts for S02 badminton!)
  if (court.kind === 'tennis' || court.kind === 'volleyball' || court.kind === 'badminton') {
    const cols = court.cols || 1;
    const rows = court.rows || 1;
    const cw = court.w / cols;
    const ch = court.d / rows;
    const netH = court.kind === 'tennis' ? 0.95 : court.kind === 'badminton' ? 0.72 : 2.25;
    const netBot = court.kind === 'tennis' ? 0.02 : court.kind === 'badminton' ? 0.82 : 1.25;
    const netMat = mats.chainLinkMesh;
    const postColorMat = court.kind === 'badminton'
      ? new THREE.MeshStandardMaterial({ color: 0xe6ba28, roughness: 0.42, metalness: 0.3 })
      : mats.blackIronFence;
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
          const np = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, netBot + netH + 0.12, 6), postColorMat);
          np.position.set(cx + end * (netW * 0.5 + 0.1), (netBot + netH + 0.12) * 0.5, cz);
          cg.add(np);
        }
        cg.add(nMesh, tape);
      }
    }
  }

  // Open edges for droneField, S03 basketball & S02 badminton (matching real photos!); chain-link fence for tennis/volleyball
  if (court.kind !== 'droneField' && court.kind !== 'basketballDark' && court.kind !== 'badminton') {
    const postGeo = new THREE.CylinderGeometry(0.06, 0.06, 3.6, 6);
    const fenceH = 3.55;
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
): { flags: AnimatedFlag[]; trackY: number; getSurfaceY: SurfaceHeightFn; setNightFactor: (n: number) => void } {
  const group = new THREE.Group();
  const dynamicGroup = new THREE.Group();
  const flags: AnimatedFlag[] = [];
  const elevatedSurfaces: ElevatedSurface[] = [];
  const stadiumNightCbs: ((n: number) => void)[] = [];
  let trackY = 12;

  // --- 1. Surrounding OSM Arterial Roads removed per user request (campus-only scene) ---
  void osmRoads;

  // --- 2. Internal Campus Roads & Walkways (shared junction pinning + clean intersection pads + cul-de-sac!) ---
  const roadBaseOffset = 0.24;
  const junctionNodes: [number, number, number][] = [
    [-9, 48, 4.0],     // R_west_spine <-> R_mid_cross
    [-18, 72, 4.0],    // R_west_spine <-> R_sw_connector
    [-104, 198, 4.2],  // R_west_spine <-> R_sw_connector
    [-20, -225, 4.0],  // R_west_spine <-> R_north_loop
    [140, -252, 4.0],  // R_east_spine <-> R_north_loop
    [70, 55, 4.4],     // R_east_spine <-> R_mid_cross
    [178, 86, 4.2],    // R_mid_cross <-> R_se_service
    [66, 336, 4.0],    // R_east_spine <-> R_south_east
    [91, 332, 3.8],    // R_south_east <-> P1 (PK_SE) west driveway
  ];
  const junctionHeights = junctionNodes.map(([jx, jz, r]) => {
    const jh = hf.getHeight(jx, jz);
    const jMax = Math.max(
      jh,
      hf.getHeight(jx - 3.0, jz),
      hf.getHeight(jx + 3.0, jz),
      hf.getHeight(jx, jz - 3.0),
      hf.getHeight(jx, jz + 3.0)
    );
    return {
      x: jx,
      z: jz,
      r,
      y: jz >= 352
        ? hf.getHeight(24, 348) + 0.32
        : jx === 91 && jz === 332
        ? hf.getHeight(125, 313) + 0.16
        : (jh * 0.42 + jMax * 0.58) + roadBaseOffset,
    };
  });
  const pinRoadAnchor = (x: number, z: number): number | null => {
    for (const j of junctionHeights) {
      if (Math.hypot(x - j.x, z - j.z) <= 2.6) return j.y;
    }
    return null;
  };
  const eastSpineSamples: { x: number; z: number; y: number; nx: number; nz: number }[] = [];
  for (const road of CAMPUS_ROADS) {
    const mat = road.kind === 'campusWalk' ? mats.plazaGranite : mats.asphaltLane;
    const off = road.kind === 'campusWalk' ? 0.26 : roadBaseOffset;
    const out = road.id === 'R_east_spine' ? eastSpineSamples : undefined;
    group.add(buildRoadRibbon(road.points, road.width, hf, off, mat, mats.curbStone, 2.0, road.kind === 'campusWalk' ? undefined : pinRoadAnchor, out));
  }
  // Clean unstriped asphalt junction pads covering clashing yellow centerlines at crossings
  const jPadMat = mats.asphaltRoad.clone();
  jPadMat.polygonOffset = true;
  jPadMat.polygonOffsetFactor = -3;
  jPadMat.polygonOffsetUnits = -4;
  for (const j of junctionHeights) {
    if (j.x === 91 && j.z === 332) continue;
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(j.r, j.r + 0.35, 0.28, 18), jPadMat);
    pad.position.set(j.x, j.y - 0.125, j.z);
    pad.receiveShadow = true;
    group.add(pad);
  }
  // Clean circular turnaround cul-de-sac capping R_south_west west end (-70, 336)
  {
    const cx = -70, cz = 336;
    const cy = hf.getHeight(cx, cz) + roadBaseOffset;
    const culTop = new THREE.Mesh(new THREE.CylinderGeometry(7.2, 7.6, 0.55, 22), jPadMat);
    culTop.position.set(cx, cy - 0.26, cz);
    culTop.receiveShadow = true;
    const culRim = new THREE.Mesh(new THREE.TorusGeometry(7.25, 0.22, 6, 28).rotateX(Math.PI / 2), mats.curbStone);
    culRim.position.set(cx, cy + 0.04, cz);
    group.add(culTop, culRim);
  }

  // Crisp white zebra crosswalks + speed bumps at key pedestrian intersections
  const whitePaint = new THREE.MeshStandardMaterial({
    color: 0xf0f2f2, roughness: 0.72, metalness: 0.0,
    polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -5,
  });
  addCrosswalk(group, 62, 118, 2, 7.2, hf, 0.38, whitePaint, mats.hazardCurb);
  addCrosswalk(group, 24, 52, 90, 6.6, hf, 0.38, whitePaint, mats.hazardCurb);
  addCrosswalk(group, -9, 38, 0, 7.2, hf, 0.38, whitePaint, mats.hazardCurb);
  addCrosswalk(group, 63, 210, 0, 7.2, hf, 0.38, whitePaint, mats.hazardCurb);

  // --- 3. Sports Venues (Track + Courts) ---
  for (const venue of SPORTS_VENUES) {
    if (venue.kind === 'track') {
      trackY = sampleMaxRectHeight(hf, venue.x, venue.z, venue.w, venue.d, venue.rotDeg) + 0.35;
      elevatedSurfaces.push({
        cx: venue.x, cz: venue.z, w: venue.w, d: venue.d, rotDeg: venue.rotDeg, y: trackY, oval: true,
      });
      const fl = buildTrackStadium(group, venue, hf, mats, aniso);
      stadiumNightCbs.push((n: number) => {
        const k = Math.max(0, (n - 0.15) / 0.85);
        fl.floodHaloMat.opacity = k * 0.62;
        fl.pitchPoolMat.opacity = k * 0.24;
        for (const bm of fl.beamMats) bm.uniforms.uOpacity.value = k * 0.16;
      });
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
    const py = p.id === 'PK_SE'
      ? hf.getHeight(125, 313) + 0.14
      : p.id === 'P01'
      ? hf.getHeight(24.5, 128) + 0.14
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

      group.add(buildFlatPadMesh(p.x, p.z, p.w, p.d, 0, py, mats.plazaGranite, 1.8, 6.0));

      // Subtle reddish-brown granite runner strip across South Gate inner forecourt (video k04!)
      group.add(buildFlatPadMesh(p.x, 309, p.w - 3.0, 2.2, 0, py + 0.025, mats.plazaTerracotta, 6.0, 0.5));

      // Local rich procedural lawn & stone materials (100% offline)
      const lawnC = document.createElement('canvas');
      lawnC.width = 256; lawnC.height = 256;
      const lctx = lawnC.getContext('2d')!;
      lctx.fillStyle = '#5f8b3c';
      lctx.fillRect(0, 0, 256, 256);
      let lr = 773;
      const lRnd = () => { lr = (lr * 16807) % 2147483647; return (lr - 1) / 2147483646; };
      for (let i = 0; i < 6000; i++) {
        const gShift = Math.floor((lRnd() - 0.5) * 28);
        const isLeaf = lRnd() > 0.965;
        lctx.fillStyle = isLeaf
          ? 'rgba(138,108,64,0.42)'
          : `rgba(${90 + gShift},${138 + gShift},${58 + Math.floor(gShift * 0.6)},0.48)`;
        lctx.fillRect(lRnd() * 256, lRnd() * 256, isLeaf ? 3 : 2, isLeaf ? 3 : 2);
      }
      const lawnTex = new THREE.CanvasTexture(lawnC);
      lawnTex.wrapS = lawnTex.wrapT = THREE.RepeatWrapping;
      lawnTex.colorSpace = THREE.SRGBColorSpace;
      lawnTex.repeat.set(4, 5);
      const boyaLawnMat = new THREE.MeshStandardMaterial({
        map: lawnTex, roughness: 0.94, metalness: 0.0,
        polygonOffset: true, polygonOffsetFactor: -1,
      });
      const whiteArchMat = new THREE.MeshStandardMaterial({ color: 0xe6e7e4, roughness: 0.72, metalness: 0.02 });
      const archTrimMat = new THREE.MeshStandardMaterial({ color: 0x62666b, roughness: 0.78, metalness: 0.04 });
      const blueFenceMat = new THREE.MeshStandardMaterial({ color: 0x264b7c, roughness: 0.55, metalness: 0.18 });
      const darkWaterMat = new THREE.MeshStandardMaterial({
        color: 0x162b30, roughness: 0.14, metalness: 0.58, envMapIntensity: 1.5,
      });
      const slatePondMat = new THREE.MeshStandardMaterial({ color: 0x282d32, roughness: 0.85 });
      const lanternSlatsMat = new THREE.MeshStandardMaterial({ color: 0x3f464d, roughness: 0.58, metalness: 0.35 });
      const lanternGlowMat = new THREE.MeshStandardMaterial({
        color: 0xe8e0bd, emissive: 0xffd58f, emissiveIntensity: 0.16, roughness: 0.45,
      });
      mats.windowGlowMats.push(lanternGlowMat);

      // Helper: granite-curbed raised lawn parterre
      const addLawnParterre = (lx: number, lz: number, lw: number, ld: number) => {
        const curbOuter = new THREE.Mesh(new THREE.BoxGeometry(lw + 0.56, 0.24, ld + 0.56), mats.curbStone);
        curbOuter.position.set(lx, py + 0.06, lz);
        curbOuter.receiveShadow = true;
        const turf = new THREE.Mesh(new THREE.PlaneGeometry(lw, ld).rotateX(-Math.PI / 2), boyaLawnMat);
        turf.position.set(lx, py + 0.185, lz);
        turf.receiveShadow = true;
        group.add(curbOuter, turf);
      };

      // South lawn parterre (surrounding iconic reflecting pond & white stone arch, leaving 6m granite walkways east/west!)
      addLawnParterre(p.x, 269, 34.0, 50.0);
      // North lawn parterre (north of z=236..244 cross-walkway, housing Taihu rockery, coordinate sign & motto stone)
      addLawnParterre(p.x, 219, 34.0, 29.0);

      // --- Crimson-Red Framed "校园分布图" Campus Map Kiosk (east border of South Gate inner forecourt, video k_map_exact!) ---
      {
        const kmc = document.createElement('canvas');
        kmc.width = 1024; kmc.height = 600;
        const kctx = kmc.getContext('2d')!;
        kctx.fillStyle = '#b41f27';
        kctx.fillRect(0, 0, 1024, 600);
        // Header brand bar
        kctx.fillStyle = '#ffffff';
        kctx.beginPath(); kctx.arc(62, 54, 26, 0, Math.PI * 2); kctx.fill();
        kctx.fillStyle = '#b41f27';
        kctx.font = 'bold 20px "Noto Sans SC", sans-serif';
        kctx.textAlign = 'center'; kctx.textBaseline = 'middle';
        kctx.fillText('旅职', 62, 55);
        kctx.fillStyle = '#f8f8f8';
        kctx.textAlign = 'left';
        kctx.font = 'bold 34px "Noto Serif SC", "Noto Sans SC", serif';
        kctx.fillText('重庆旅游职业学院', 104, 54);
        // White map board interior
        kctx.fillStyle = '#f7f8fa';
        kctx.fillRect(28, 104, 968, 466);
        // Stylized campus map miniature (stadium blue oval, red library, dorm rows)
        kctx.fillStyle = '#e6ebef';
        kctx.beginPath(); kctx.moveTo(85, 220); kctx.lineTo(390, 175); kctx.lineTo(605, 315); kctx.lineTo(540, 465); kctx.lineTo(85, 445); kctx.closePath(); kctx.fill();
        kctx.fillStyle = '#1b8fd8';
        kctx.beginPath(); kctx.ellipse(178, 265, 58, 28, -0.2, 0, Math.PI * 2); kctx.fill();
        kctx.fillStyle = '#c8343a';
        kctx.fillRect(365, 305, 56, 46); // Library
        kctx.fillRect(442, 365, 36, 48); // Hotel
        kctx.fillStyle = '#7e9bc0';
        for (let i = 0; i < 4; i++) kctx.fillRect(140 + i * 32, 365, 18, 52);
        for (let i = 0; i < 3; i++) kctx.fillRect(310 + i * 34, 210, 18, 44);
        kctx.fillStyle = '#2d8f58';
        kctx.fillRect(285, 365, 26, 48); // Canteen
        // Title & legend on right side
        kctx.fillStyle = '#a61c24';
        kctx.font = 'bold 54px "Noto Sans SC", sans-serif';
        kctx.fillText('校园分布图', 655, 195);
        kctx.fillStyle = '#3c434a';
        kctx.font = '24px "Noto Sans SC", sans-serif';
        kctx.fillText('● 南门（正常通行）', 655, 275);
        kctx.fillText('● 东门（正常通行）', 655, 318);
        const legend: [string, string][] = [['#b41f27', '新生报到处'], ['#d83c42', '教学楼'], ['#7e9bc0', '宿舍楼'], ['#2d8f58', '食堂']];
        legend.forEach(([col, txt], i) => {
          kctx.fillStyle = col;
          kctx.fillRect(655, 378 + i * 38, 22, 22);
          kctx.fillStyle = '#333b42';
          kctx.font = '22px "Noto Sans SC", sans-serif';
          kctx.fillText(txt, 690, 391 + i * 38);
        });
        const kmTex = new THREE.CanvasTexture(kmc);
        kmTex.colorSpace = THREE.SRGBColorSpace;
        kmTex.anisotropy = aniso;
        const kioskRedMat = new THREE.MeshStandardMaterial({ color: 0xa61d25, roughness: 0.48, metalness: 0.12 });
        const kioskFaceMat = new THREE.MeshStandardMaterial({ map: kmTex, roughness: 0.36, metalness: 0.06 });
        const kiosk = new THREE.Mesh(
          new THREE.BoxGeometry(5.6, 3.3, 0.72),
          [kioskRedMat, kioskRedMat, kioskRedMat, kioskRedMat, kioskFaceMat, kioskRedMat]
        );
        kiosk.position.set(40.8, py + 1.65, 304.2);
        kiosk.rotation.y = -0.36;
        kiosk.castShadow = true;
        kiosk.receiveShadow = true;
        group.add(kiosk);
      }

      // --- Iconic Sunken Reflecting Pond + Blue-and-White Picket Fence + White Chinese Stone Arch (video k_arch_f018!) ---
      {
        const ax = p.x;
        const az = 269.0;
        const pw = 24.4;
        const pd = 14.6;

        // Dark slate pond basin rim + reflective water surface
        const rimN = new THREE.Mesh(new THREE.BoxGeometry(pw + 0.9, 0.34, 0.45), slatePondMat);
        rimN.position.set(ax, py + 0.24, az - pd * 0.5);
        const rimS = rimN.clone(); rimS.position.z = az + pd * 0.5;
        const rimW = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.34, pd + 0.9), slatePondMat);
        rimW.position.set(ax - pw * 0.5, py + 0.24, az);
        const rimE = rimW.clone(); rimE.position.x = ax + pw * 0.5;
        const water = new THREE.Mesh(new THREE.PlaneGeometry(pw - 0.1, pd - 0.1).rotateX(-Math.PI / 2), darkWaterMat);
        water.position.set(ax, py + 0.22, az);
        group.add(rimN, rimS, rimW, rimE, water);

        // Natural faceted grey boulder cluster emerging from pond water directly inside the arch
        const pRockMat = new THREE.MeshStandardMaterial({ color: 0x5d5b56, roughness: 0.92, flatShading: true });
        for (const [dx, dy, dz, sx, sy, sz, rot] of [
          [1.6, 0.28, 0.4, 1.55, 0.52, 0.92, 0.4],
          [0.2, 0.22, 0.85, 0.95, 0.38, 0.72, 1.3],
          [2.7, 0.20, -0.1, 0.75, 0.32, 0.58, 2.1],
        ] as [number, number, number, number, number, number, number][]) {
          const rMesh = new THREE.Mesh(new THREE.DodecahedronGeometry(1.0, 1).scale(sx, sy, sz), pRockMat);
          rMesh.position.set(ax + dx, py + dy, az + dz);
          rMesh.rotation.set(rot * 0.12, rot, 0.06);
          rMesh.castShadow = true;
          group.add(rMesh);
        }

        // Low blue-and-white picket safety railing framing all 4 sides of the pond (matches k_arch_f018!)
        const fzHalf = pd * 0.5 + 0.55;
        const fxHalf = pw * 0.5 + 0.55;
        const addFenceSpan = (x0: number, z0: number, x1: number, z1: number) => {
          const span = Math.hypot(x1 - x0, z1 - z0);
          const ang = Math.atan2(x1 - x0, z1 - z0);
          const mx = (x0 + x1) * 0.5;
          const mz = (z0 + z1) * 0.5;
          for (const ry of [0.34, 0.62]) {
            const rail = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, span), blueFenceMat);
            rail.position.set(mx, py + 0.19 + ry, mz);
            rail.rotation.y = ang;
            group.add(rail);
          }
          const picketCount = Math.floor(span / 0.42);
          for (let i = 0; i <= picketCount; i++) {
            const t = i / picketCount;
            const px = x0 + (x1 - x0) * t;
            const pz = z0 + (z1 - z0) * t;
            const isMajor = i === 0 || i === picketCount || i % 7 === 0;
            const post = new THREE.Mesh(
              new THREE.BoxGeometry(isMajor ? 0.11 : 0.045, isMajor ? 0.78 : 0.68, isMajor ? 0.11 : 0.045),
              isMajor ? whiteArchMat : blueFenceMat
            );
            post.position.set(px, py + 0.19 + (isMajor ? 0.39 : 0.34), pz);
            group.add(post);
          }
        };
        addFenceSpan(ax - fxHalf, az - fzHalf, ax + fxHalf, az - fzHalf);
        addFenceSpan(ax - fxHalf, az + fzHalf, ax + fxHalf, az + fzHalf);
        addFenceSpan(ax - fxHalf, az - fzHalf, ax - fxHalf, az + fzHalf);
        addFenceSpan(ax + fxHalf, az - fzHalf, ax + fxHalf, az + fzHalf);

        // Small yellow safety placard ("危险区域 请勿靠近") on south-east fence
        const yc = document.createElement('canvas');
        yc.width = 192; yc.height = 128;
        const yctx = yc.getContext('2d')!;
        yctx.fillStyle = '#e8c426';
        yctx.fillRect(0, 0, 192, 128);
        yctx.strokeStyle = '#1e1e1e'; yctx.lineWidth = 6;
        yctx.strokeRect(6, 6, 180, 116);
        yctx.fillStyle = '#1e1e1e';
        yctx.font = 'bold 28px "Noto Sans SC", sans-serif';
        yctx.textAlign = 'center'; yctx.textBaseline = 'middle';
        yctx.fillText('危险区域', 96, 44);
        yctx.fillText('请勿靠近', 96, 86);
        const yTex = new THREE.CanvasTexture(yc);
        yTex.colorSpace = THREE.SRGBColorSpace;
        const warnSign = new THREE.Mesh(
          new THREE.PlaneGeometry(0.95, 0.64),
          new THREE.MeshBasicMaterial({ map: yTex, side: THREE.DoubleSide })
        );
        warnSign.position.set(ax + 4.8, py + 0.64, az + fzHalf + 0.08);
        group.add(warnSign);

        // White Chinese Stone Arch Body (smooth ExtrudeGeometry parabolic-semicircular vault!)
        const archW = 11.4;
        const archH = 5.4;
        const archD = 2.25;
        const archR = 3.65;
        const aShape = new THREE.Shape();
        aShape.moveTo(-archW * 0.5, 0);
        aShape.lineTo(-archR, 0);
        aShape.absarc(0, 0, archR, Math.PI, 0, true);
        aShape.lineTo(archW * 0.5, 0);
        aShape.lineTo(archW * 0.5, archH);
        aShape.lineTo(-archW * 0.5, archH);
        aShape.closePath();

        const archGeo = new THREE.ExtrudeGeometry(aShape, { depth: archD, bevelEnabled: false, curveSegments: 32 });
        archGeo.translate(0, 0, -archD * 0.5);
        const archBody = new THREE.Mesh(archGeo, whiteArchMat);
        archBody.position.set(ax, py + 0.16, az);
        archBody.castShadow = true;
        archBody.receiveShadow = true;
        group.add(archBody);

        // Dark recessed arch inner rim band (offset strictly inward by 0.14m so zero vault Z-fighting occurs!)
        const ringShape = new THREE.Shape();
        ringShape.absarc(0, 0, archR - 0.02, Math.PI, 0, true);
        ringShape.lineTo(archR - 0.24, 0);
        ringShape.absarc(0, 0, archR - 0.24, 0, Math.PI, false);
        ringShape.closePath();
        const ringGeo = new THREE.ExtrudeGeometry(ringShape, { depth: archD + 0.14, bevelEnabled: false, curveSegments: 32 });
        ringGeo.translate(0, 0, -(archD + 0.14) * 0.5);
        const archRim = new THREE.Mesh(ringGeo, archTrimMat);
        archRim.position.set(ax, py + 0.16, az);
        group.add(archRim);

        // Attic frieze with dentils & 8 maroon-crimson plaques ("修 己 明 志 精 艺 济 用") on BOTH faces!
        const atticBotY = py + 0.16 + archH;
        const lowerCornice = new THREE.Mesh(new THREE.BoxGeometry(archW + 0.55, 0.26, archD + 0.42), archTrimMat);
        lowerCornice.position.set(ax, atticBotY + 0.13, az);
        const friezeCore = new THREE.Mesh(new THREE.BoxGeometry(archW - 0.1, 1.85, archD - 0.08), whiteArchMat);
        friezeCore.position.set(ax, atticBotY + 1.18, az);
        friezeCore.castShadow = true;
        const upperLintel = new THREE.Mesh(new THREE.BoxGeometry(archW + 0.9, 0.36, archD + 0.72), whiteArchMat);
        upperLintel.position.set(ax, atticBotY + 2.26, az);
        upperLintel.castShadow = true;
        const capRoof = new THREE.Mesh(new THREE.BoxGeometry(archW + 1.05, 0.16, archD + 0.85), archTrimMat);
        capRoof.position.set(ax, atticBotY + 2.50, az);
        group.add(lowerCornice, friezeCore, upperLintel, capRoof);

        // Classic dentil tooth strips above & below the 8 maroon tablets
        for (let dx = -archW * 0.46; dx <= archW * 0.46; dx += 0.42) {
          for (const dy of [0.34, 2.02]) {
            const dent = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.16, archD + 0.12), archTrimMat);
            dent.position.set(ax + dx, atticBotY + dy, az);
            group.add(dent);
          }
        }

        // Crisp 8-character maroon plaque canvas ("修己明志精艺济用")
        const mc = document.createElement('canvas');
        mc.width = 1024; mc.height = 144;
        const mctx = mc.getContext('2d')!;
        mctx.fillStyle = '#e6e7e4';
        mctx.fillRect(0, 0, 1024, 144);
        const chars = ['修', '己', '明', '志', '精', '艺', '济', '用'];
        const slot = 1024 / 8;
        chars.forEach((ch, idx) => {
          const sx = idx * slot;
          mctx.fillStyle = '#73292b';
          mctx.fillRect(sx + 8, 12, slot - 16, 120);
          mctx.strokeStyle = '#d4c9bc';
          mctx.lineWidth = 4;
          mctx.strokeRect(sx + 13, 17, slot - 26, 110);
          mctx.fillStyle = '#f8f2e8';
          mctx.font = 'bold 76px "STKaiti", "KaiTi", "Noto Serif SC", serif';
          mctx.textAlign = 'center'; mctx.textBaseline = 'middle';
          mctx.fillText(ch, sx + slot * 0.5, 76);
        });
        const mottoPlaqueTex = new THREE.CanvasTexture(mc);
        mottoPlaqueTex.colorSpace = THREE.SRGBColorSpace;
        mottoPlaqueTex.anisotropy = aniso;
        const mottoPlaqueMat = new THREE.MeshStandardMaterial({ map: mottoPlaqueTex, roughness: 0.55 });
        for (const side of [-1, 1]) {
          const board = new THREE.Mesh(new THREE.PlaneGeometry(archW - 0.65, 1.42), mottoPlaqueMat);
          board.position.set(ax, atticBotY + 1.18, az + side * (archD * 0.5 + 0.01));
          if (side < 0) board.rotation.y = Math.PI;
          group.add(board);
        }
      }

      // --- Layered Grey Taihu / Karst Rockery on White Pebble Bed (north lawn east half, video k08_rockery!) ---
      {
        const rx = 31.8, rz = 221.0;
        const pebbleBed = new THREE.Mesh(
          new THREE.CylinderGeometry(4.4, 4.5, 0.09, 24).scale(1.35, 1.0, 0.72),
          new THREE.MeshStandardMaterial({ color: 0xe3e4e0, roughness: 0.92 })
        );
        pebbleBed.position.set(rx, py + 0.21, rz);
        pebbleBed.receiveShadow = true;
        group.add(pebbleBed);
        const rockMat = new THREE.MeshStandardMaterial({ color: 0x9aa0a2, roughness: 0.88, flatShading: true });
        const rockDefs: [number, number, number, number, number, number, number][] = [
          [0, 0.85, 0, 2.2, 1.25, 1.35, 0.2],
          [2.1, 0.55, 0.4, 1.45, 0.85, 1.05, 0.9],
          [-2.0, 0.52, -0.35, 1.55, 0.78, 1.1, 1.6],
          [0.45, 1.45, -0.1, 1.15, 0.92, 0.85, 2.1],
          [-3.2, 0.34, 0.55, 0.92, 0.48, 0.75, 0.5],
          [3.1, 0.32, -0.45, 0.85, 0.45, 0.68, 1.1],
        ];
        for (const [dx, dy, dz, sx, sy, sz, rot] of rockDefs) {
          const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(1.0, 1).scale(sx, sy, sz), rockMat);
          rock.position.set(rx + dx, py + 0.20 + dy * 0.65, rz + dz);
          rock.rotation.set(rot * 0.2, rot, 0.08);
          rock.castShadow = true;
          rock.receiveShadow = true;
          group.add(rock);
        }
      }

      // --- Blue Campus Coordinate Landmark Sign: "108°48′E / 29°30′N" (video k08_rockery!) ---
      {
        const cc = document.createElement('canvas');
        cc.width = 512; cc.height = 192;
        const cctx = cc.getContext('2d')!;
        cctx.fillStyle = '#1d62a8';
        cctx.fillRect(0, 0, 512, 192);
        cctx.strokeStyle = 'rgba(255,255,255,0.8)'; cctx.lineWidth = 6;
        cctx.strokeRect(8, 8, 496, 176);
        cctx.fillStyle = '#ffffff';
        cctx.font = 'bold 58px "Noto Sans SC", sans-serif';
        cctx.textAlign = 'center'; cctx.textBaseline = 'middle';
        cctx.fillText("108°48'E", 256, 62);
        cctx.fillText("29°30'N", 256, 134);
        const coordTex = new THREE.CanvasTexture(cc);
        coordTex.colorSpace = THREE.SRGBColorSpace;
        coordTex.anisotropy = aniso;
        const cMat = new THREE.MeshStandardMaterial({ map: coordTex, roughness: 0.42 });
        const blueBoxMat = new THREE.MeshStandardMaterial({ color: 0x1a5494, roughness: 0.5 });
        const coordBase = new THREE.Mesh(new THREE.BoxGeometry(2.74, 0.24, 0.38), mats.curbStone);
        coordBase.position.set(27.2, py + 0.20, 211.0);
        coordBase.receiveShadow = true;
        const coordSign = new THREE.Mesh(
          new THREE.BoxGeometry(2.6, 1.0, 0.26),
          [blueBoxMat, blueBoxMat, blueBoxMat, blueBoxMat, cMat, cMat]
        );
        coordSign.position.set(27.2, py + 0.78, 211.0);
        coordSign.castShadow = true;
        group.add(coordBase, coordSign);
      }

      // --- Official School Motto Granite Stone ("修己明志 精艺济用") flanking west north lawn ---
      const mottoTex = createMottoStoneFace(aniso);
      const mottoPlinth = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.55, 1.9), mats.curbStone);
      mottoPlinth.position.set(13.5, py + 0.36, 219);
      mottoPlinth.receiveShadow = true;
      const mottoFrontMat = new THREE.MeshStandardMaterial({ map: mottoTex, roughness: 0.45, metalness: 0.06 });
      const mottoStone = new THREE.Mesh(
        new THREE.BoxGeometry(6.0, 2.15, 0.85),
        [mats.graniteMonument, mats.graniteMonument, mats.graniteMonument, mats.graniteMonument, mottoFrontMat, mottoFrontMat]
      );
      mottoStone.position.set(13.5, py + 1.68, 219);
      mottoStone.castShadow = true;
      mottoStone.receiveShadow = true;
      group.add(mottoPlinth, mottoStone);

      // --- 10 Iconic Square Vertical-Slatted Stone-Base Lantern Columns lining Boya Plaza walkways (video k06 / k12!) ---
      for (const lz of [292, 272, 250, 232, 210]) {
        for (const lx of [6.2, 41.8]) {
          const baseCol = new THREE.Mesh(new THREE.BoxGeometry(0.56, 1.48, 0.56), mats.plazaGranite);
          baseCol.position.set(lx, py + 0.74, lz);
          baseCol.castShadow = true;
          const capNeck = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.16, 0.62), mats.curbStone);
          capNeck.position.set(lx, py + 1.48, lz);
          const glowCore = new THREE.Mesh(new THREE.BoxGeometry(0.38, 2.55, 0.38), lanternGlowMat);
          glowCore.position.set(lx, py + 2.82, lz);
          const topCap = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.10, 0.52), lanternSlatsMat);
          topCap.position.set(lx, py + 4.12, lz);
          group.add(baseCol, capNeck, glowCore, topCap);
          for (const sx of [-0.21, -0.07, 0.07, 0.21]) {
            for (const face of [-0.21, 0.21]) {
              const barZ = new THREE.Mesh(new THREE.BoxGeometry(0.032, 2.58, 0.032), lanternSlatsMat);
              barZ.position.set(lx + sx, py + 2.82, lz + face);
              const barX = new THREE.Mesh(new THREE.BoxGeometry(0.032, 2.58, 0.032), lanternSlatsMat);
              barX.position.set(lx + face, py + 2.82, lz + sx);
              group.add(barZ, barX);
            }
          }
        }
      }

      // --- Slim Modern Dark-Frame Lawn Bollard Lights along grass border (video k08 / k09!) ---
      for (const bz of [284, 260, 228, 214]) {
        for (const bx of [8.2, 39.8]) {
          const bCore = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.62, 0.11), lanternGlowMat);
          bCore.position.set(bx, py + 0.48, bz);
          const bTop = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.06, 0.19), lanternSlatsMat);
          bTop.position.set(bx, py + 0.80, bz);
          for (const cx of [-0.075, 0.075]) {
            for (const cz of [-0.075, 0.075]) {
              const post = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.66, 0.025), lanternSlatsMat);
              post.position.set(bx + cx, py + 0.48, bz + cz);
              group.add(post);
            }
          }
          group.add(bCore, bTop);
        }
      }

      // 3 Ceremonial Flagpoles shifted cleanly onto West Forecourt flank (preserving panoramic center sightline to Arch & Library!)
      const polePositions: [number, number, number][] = [
        [6.0, py, 315],
        [6.0, py, 319],
        [6.0, py, 311],
      ];
      const flagColors = [0xc22229, 0x1e3f8a, 0xc22229];
      polePositions.forEach(([fx, fy, fz], idx) => {
        const h = idx === 0 ? 15.0 : 13.0;
        const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.68, 0.42, 12), mats.graniteMonument);
        plinth.position.set(fx, fy + 0.21, fz);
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
      const pBase = new THREE.Mesh(new THREE.BoxGeometry(p.w + 0.6, 14.0, p.d + 0.6), mats.retainingWall);
      pBase.position.set(p.x, py - 7.02, p.z);
      pBase.rotation.y = rotYFromCw(p.rotDeg);
      pBase.receiveShadow = true;
      group.add(pBase);
      group.add(buildFlatPadMesh(p.x, p.z, p.w, p.d, p.rotDeg, py, mats.asphaltRoad, 4, 2));
      const pg = new THREE.Group();
      pg.position.set(p.x, py + 0.03, p.z);
      pg.rotation.y = rotYFromCw(p.rotDeg);

      // Raised concrete perimeter curb framing parking lot edges
      const curbH = 0.22;
      const curbT = 0.36;
      const nCurb = new THREE.Mesh(new THREE.BoxGeometry(p.w + curbT, curbH, curbT), mats.curbStone);
      nCurb.position.set(0, curbH * 0.5 - 0.03, -p.d * 0.5);
      const sCurb = nCurb.clone();
      sCurb.position.z = p.d * 0.5;
      const wCurb = new THREE.Mesh(new THREE.BoxGeometry(curbT, curbH, p.d + curbT), mats.curbStone);
      wCurb.position.set(-p.w * 0.5, curbH * 0.5 - 0.03, 0);
      const eCurb = wCurb.clone();
      eCurb.position.x = p.w * 0.5;
      if (p.id === 'PK_SE') {
        const wN = new THREE.Mesh(new THREE.BoxGeometry(curbT, curbH, 10.6), mats.curbStone);
        wN.position.set(-p.w * 0.5, curbH * 0.5 - 0.03, -6.7);
        const wS = new THREE.Mesh(new THREE.BoxGeometry(curbT, curbH, 4.6), mats.curbStone);
        wS.position.set(-p.w * 0.5, curbH * 0.5 - 0.03, 9.7);
        pg.add(nCurb, sCurb, wN, wS, eCurb);
      } else {
        pg.add(nCurb, sCurb, wCurb, eCurb);
      }

      if (p.d > p.w) {
        // Long north-south strip parking (e.g. P12_park): stalls perpendicular to west/east curbs
        for (let sz = -p.d * 0.42; sz <= p.d * 0.42; sz += 4.6) {
          const line = new THREE.Mesh(new THREE.PlaneGeometry(5.0, 0.14).rotateX(-Math.PI / 2), whitePaint);
          line.position.set(-p.w * 0.26, 0, sz);
          pg.add(line);
          if (sz + 4.6 <= p.d * 0.42) {
            const stop = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.12, 1.85), mats.hazardCurb);
            stop.position.set(-p.w * 0.39, 0.03, sz + 2.3);
            pg.add(stop);
          }
        }
      } else {
        // Wide east-west double-row lot (PK_SE, P3_park): crisp stall stripes, back line, and concrete wheel-stops
        const rowOffset = p.d * 0.24;
        const xs: number[] = [];
        for (let sx = -p.w * 0.42; sx <= p.w * 0.42; sx += 4.6) {
          xs.push(sx);
          const line = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 5.2).rotateX(-Math.PI / 2), whitePaint);
          line.position.set(sx, 0, -rowOffset);
          pg.add(line);
          if (p.d >= 20) {
            const lineS = line.clone();
            lineS.position.z = rowOffset;
            pg.add(lineS);
          }
        }
        if (xs.length >= 2) {
          const span = xs[xs.length - 1] - xs[0];
          const midX = (xs[0] + xs[xs.length - 1]) * 0.5;
          const backN = new THREE.Mesh(new THREE.PlaneGeometry(span, 0.14).rotateX(-Math.PI / 2), whitePaint);
          backN.position.set(midX, 0, -rowOffset - 2.6);
          pg.add(backN);
          if (p.d >= 20) {
            const backS = backN.clone();
            backS.position.z = rowOffset + 2.6;
            pg.add(backS);
          }
          // Concrete wheel-stops centered inside every stall bay
          for (let i = 0; i < xs.length - 1; i++) {
            const cx = (xs[i] + xs[i + 1]) * 0.5;
            const stopN = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.12, 0.18), mats.hazardCurb);
            stopN.position.set(cx, 0.03, -rowOffset - 1.55);
            pg.add(stopN);
            if (p.d >= 20) {
              const stopS = stopN.clone();
              stopS.position.z = rowOffset + 1.55;
              pg.add(stopS);
            }
          }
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
        if (p.d > p.w) decal.rotation.y = Math.PI / 2;
        pg.add(decal);
      }
      group.add(pg);
    } else {
      const pBase = new THREE.Mesh(new THREE.BoxGeometry(p.w + 0.4, 12.0, p.d + 0.4), mats.retainingWall);
      pBase.position.set(p.x, py - 6.02, p.z);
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
    const pBase = new THREE.Mesh(new THREE.BoxGeometry(26.4, 10.0, 14.4), mats.retainingWall);
    pBase.position.set(fx, fy - 5.01, fz);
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
      [60.9, 326], [59.3, 260], [58.3, 175], [57.3, 100], [64.4, 52],
    ];
    group.add(buildRoadRibbon(eastWalkPts, 2.2, hf, 0.20, sidewalkMat, mats.curbStone, 2.5));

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
      const ty = sampleMaxRectHeight(hf, tx, tz, tw, td, 0) + 0.26;
      elevatedSurfaces.push({ cx: tx, cz: tz, w: tw, d: td, rotDeg: 0, y: ty });
      const base = new THREE.Mesh(new THREE.BoxGeometry(tw + 0.8, 14.0, td + 0.8), mats.retainingWall);
      base.position.set(tx, ty - 7.02, tz);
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
    // Walk connector from canteen south to R_mid_cross (P01 now joins B01 apron seamlessly)
    group.add(buildRoadRibbon([[-46, 56], [-18, 56], [-9, 48]], 4.2, hf, 0.24, sidewalkMat, mats.curbStone, 2.0));
  }

  // --- 4b. Crisp South Gate Foreground Apron & Sidewalk (trimmed tightly to campus entrance notch) ---
  const gateY = hf.getHeight(24, 348) + 0.32;
  group.add(buildFlatPadMesh(25, 356, 66, 19, 0, gateY, mats.asphaltRoad, 7, 2.2));
  group.add(buildFlatPadMesh(25, 344, 66, 8.5, 0, gateY + 0.06, mats.plazaGranite, 7, 1.0));
  const curbLine = new THREE.Mesh(new THREE.BoxGeometry(66, 0.18, 0.35), mats.curbStone);
  curbLine.position.set(25, gateY + 0.09, 348.3);
  group.add(curbLine);
  // South Gate foreground apron uses the yellow diamond-hatched No-Parking grid (built in buildMainGate) per real photos.

  // --- 4c. Road Between Badminton (S02) & Basketball (S03) + Green Camouflaged Telecom Tower (photo-matched!) ---
  {
    const sampleEastSpineAtZ = (z: number) => {
      if (eastSpineSamples.length >= 2) {
        if (z <= eastSpineSamples[0].z) return eastSpineSamples[0];
        const last = eastSpineSamples[eastSpineSamples.length - 1];
        if (z >= last.z) return last;
        for (let i = 0; i < eastSpineSamples.length - 1; i++) {
          const a = eastSpineSamples[i];
          const b = eastSpineSamples[i + 1];
          if ((z >= a.z && z <= b.z) || (z <= a.z && z >= b.z)) {
            const dz = b.z - a.z;
            const t = Math.abs(dz) < 1e-5 ? 0 : (z - a.z) / dz;
            const nx = THREE.MathUtils.lerp(a.nx, b.nx, t);
            const nz = THREE.MathUtils.lerp(a.nz, b.nz, t);
            const nl = Math.hypot(nx, nz) || 1;
            return {
              x: THREE.MathUtils.lerp(a.x, b.x, t),
              z,
              y: THREE.MathUtils.lerp(a.y, b.y, t),
              nx: nx / nl,
              nz: nz / nl,
            };
          }
        }
      }
      const x = 76 + ((z - (-8)) / (55 - (-8))) * (70 - 76);
      return { x, z, y: hf.getHeight(x, z) + roadBaseOffset, nx: -0.995, nz: -0.095 };
    };
    const darkRailMat = new THREE.MeshStandardMaterial({ color: 0x3a2e28, roughness: 0.72, metalness: 0.12 });
    const stoneBalMat = new THREE.MeshStandardMaterial({ color: 0x8f8a82, roughness: 0.82 });
    const drainMat = new THREE.MeshStandardMaterial({ color: 0x262a2f, roughness: 0.65, metalness: 0.55 });
    const ringYellowMat = new THREE.MeshStandardMaterial({ color: 0xe3b424, roughness: 0.55 });

    // Granite-tiled sidewalk + retaining fascia + dark-brown ornate balustrade flush along curved west curb of R_east_spine (S02 side)
    const swSegs = 15;
    const zStart = -22, zEnd = 49;
    const stepZ = (zEnd - zStart) / swSegs;
    for (let i = 0; i < swSegs; i++) {
      const z0 = zStart + i * stepZ;
      const z1 = z0 + stepZ;
      const zm = (z0 + z1) * 0.5;
      const s0 = sampleEastSpineAtZ(z0);
      const s1 = sampleEastSpineAtZ(z1);
      const sm = sampleEastSpineAtZ(zm);
      const segAng = Math.atan2(s1.x - s0.x, s1.z - s0.z);
      const segPitch = -Math.atan2(s1.y - s0.y, Math.hypot(s1.x - s0.x, s1.z - s0.z));
      const len = Math.hypot(s1.x - s0.x, s1.z - s0.z) + 0.16;

      // nx, nz points WEST (toward S02) on southbound R_east_spine; road half-width = 3.6m
      const xm = sm.x + sm.nx * 4.55;
      const zmSide = sm.z + sm.nz * 4.55;
      const ym = sm.y + 0.04;

      const tileSlab = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.28, len), mats.plazaGranite);
      tileSlab.position.set(xm, ym - 0.10, zmSide);
      tileSlab.rotation.order = 'YXZ';
      tileSlab.rotation.y = segAng;
      tileSlab.rotation.x = segPitch;
      tileSlab.receiveShadow = true;
      group.add(tileSlab);

      // Solid concrete retaining wall underneath sidewalk hiding raw road skirt on sunken S02 side
      const fascia = new THREE.Mesh(new THREE.BoxGeometry(1.86, 4.4, len + 0.04), mats.retainingWall);
      fascia.position.set(xm, ym - 2.42, zmSide);
      fascia.rotation.order = 'YXZ';
      fascia.rotation.y = segAng;
      fascia.rotation.x = segPitch;
      fascia.receiveShadow = true;
      fascia.castShadow = true;
      group.add(fascia);

      // Alternating dark slate cross-strip band every 2 segments
      if (i % 2 === 0) {
        const band = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.03, 0.32), mats.curbStone);
        band.position.set(xm, ym + 0.045, zmSide);
        band.rotation.order = 'YXZ';
        band.rotation.y = segAng;
        band.rotation.x = segPitch;
        group.add(band);
      }

      // Dark-brown top handrail + stone carved post seamlessly pitched along exact road curb slope
      const px0 = s0.x + s0.nx * 5.38;
      const pz0 = s0.z + s0.nz * 5.38;
      const py0 = s0.y + 0.04;
      const px1 = s1.x + s1.nx * 5.38;
      const pz1 = s1.z + s1.nz * 5.38;
      const py1 = s1.y + 0.04;
      const rmx = (px0 + px1) * 0.5;
      const rmz = (pz0 + pz1) * 0.5;
      const rmy = (py0 + py1) * 0.5;
      const segLen = Math.hypot(px1 - px0, pz1 - pz0, py1 - py0);
      const railYaw = Math.atan2(px1 - px0, pz1 - pz0);
      const pitchX = -Math.atan2(py1 - py0, Math.hypot(px1 - px0, pz1 - pz0));

      const topRail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.10, segLen + 0.08), darkRailMat);
      topRail.position.set(rmx, rmy + 0.96, rmz);
      topRail.rotation.order = 'YXZ';
      topRail.rotation.y = railYaw;
      topRail.rotation.x = pitchX;
      const lowPanel = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.42, segLen - 0.18), stoneBalMat);
      lowPanel.position.set(rmx, rmy + 0.48, rmz);
      lowPanel.rotation.order = 'YXZ';
      lowPanel.rotation.y = railYaw;
      lowPanel.rotation.x = pitchX;
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.06, 0.24), darkRailMat);
      post.position.set(px0, py0 + 0.54, pz0);
      post.castShadow = true;
      group.add(topRail, lowPanel, post);
      if (i === swSegs - 1) {
        const endPost = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.06, 0.24), darkRailMat);
        endPost.position.set(px1, py1 + 0.54, pz1);
        endPost.castShadow = true;
        group.add(endPost);
      }

      // East edge (S03 basketball side): concrete low curb wall + trimmed burgundy boxwood hedge cubes
      const hx = sm.x - sm.nx * 4.85;
      const hz = sm.z - sm.nz * 4.85;
      const hym = Math.max(sm.y, hf.getHeight(hx, hz) + 0.24);
      const eCurb = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.58, len), mats.retainingWall);
      eCurb.position.set(hx + sm.nx * 0.45, hym + 0.18, hz + sm.nz * 0.45);
      eCurb.rotation.y = segAng;
      const hedge = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.82, len * 0.82), mats.hedgeBurgundy);
      hedge.position.set(hx - sm.nx * 0.22, hym + 0.68, hz - sm.nz * 0.22);
      hedge.rotation.y = segAng;
      hedge.castShadow = true;
      group.add(eCurb, hedge);
    }

    // Yellow-ringed round manhole covers + square iron storm drains flush on R_east_spine west lane
    for (const mz of [6, 28, 44]) {
      const ms = sampleEastSpineAtZ(mz);
      const mx = ms.x + ms.nx * 2.35;
      const mzp = ms.z + ms.nz * 2.35;
      const my = ms.y + 0.015;
      const yRing = new THREE.Mesh(new THREE.RingGeometry(0.40, 0.52, 18).rotateX(-Math.PI / 2), ringYellowMat);
      yRing.position.set(mx, my + 0.018, mzp);
      const cover = new THREE.Mesh(new THREE.CircleGeometry(0.40, 16).rotateX(-Math.PI / 2), drainMat);
      cover.position.set(mx, my + 0.012, mzp);
      const grate = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.03, 0.62), drainMat);
      grate.position.set(ms.x + ms.nx * 3.18, my + 0.008, ms.z + ms.nz * 3.18);
      group.add(yRing, cover, grate);
    }

    // Iconic tall green camouflaged telecom cell tower behind SE corner of S03 basketball court (photo exact!)
    const tx = 144, tz = 34;
    const ty = hf.getHeight(tx, tz);
    const greenTowerMat = new THREE.MeshStandardMaterial({ color: 0x3b6e44, roughness: 0.62, metalness: 0.25 });
    const shroudMat = new THREE.MeshStandardMaterial({ color: 0x5c8559, roughness: 0.58, metalness: 0.12 });
    const poleMast = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.58, 28, 10), greenTowerMat);
    poleMast.position.set(tx, ty + 14.0, tz);
    poleMast.castShadow = true;
    const shroudBot = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.72, 6.2, 10), shroudMat);
    shroudBot.position.set(tx, ty + 20.5, tz);
    const shroudTop = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.74, 4.8, 10), shroudMat);
    shroudTop.position.set(tx, ty + 26.2, tz);
    const finial = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.09, 3.8, 6), mats.steelRailing);
    finial.position.set(tx, ty + 30.2, tz);
    group.add(poleMast, shroudBot, shroudTop, finial);
  }

  // --- 5. Terrain-Conforming Continuous Campus Perimeter Wall (strictly outside roads/buildings, open at gates!) ---
  {
    const wallChains: [number, number][][] = [
      // South-west fence joining west security pavilion (-3, 343.5) out past 1教学楼
      [[-3, 343.5], [-80, 343.5], [-96, 314], [-110, 240], [-116, 200]],
      // South-east fence continuing seamlessly from South Gate last pink pier (71.8, 342.4) to P1 west of R_se_service
      [[71.8, 342.4], [116, 346], [148, 346]],
      // East-south wall running east of R_se_service up to south side of East Gate G03
      [[164, 346], [170, 275], [182, 200], [190, 134], [192, 97]],
      // East-north -> North -> West continuous wall enclosing East Gate north, dorms, stadium, training buildings & canteen
      [
        [194, 75], [212, 18], [230, -40], [248, -108], [262.5, -182], [263.0, -242], [248, -264],
        [192, -326], [98, -346], [-86, -338], [-92, -264], [-96, -175],
        [-96, -75], [-98, 12], [-102, 52], [-116, 125], [-124, 178],
      ],
    ];
    const pinkPierMat = new THREE.MeshStandardMaterial({ color: 0xcab0a8, roughness: 0.82, metalness: 0.02 });
    const wallBodyMat = new THREE.MeshStandardMaterial({ color: 0xd8c8c0, roughness: 0.84, metalness: 0.02 });
    const capMat = new THREE.MeshStandardMaterial({ color: 0xe6e0d8, roughness: 0.78, metalness: 0.02 });
    const pierTransforms: { x: number; y: number; z: number }[] = [];

    for (const chain of wallChains) {
      const pts: [number, number][] = [];
      for (let i = 0; i < chain.length - 1; i++) {
        const [x0, z0] = chain[i];
        const [x1, z1] = chain[i + 1];
        const len = Math.hypot(x1 - x0, z1 - z0);
        const steps = Math.max(1, Math.ceil(len / 6.0));
        for (let s = 0; s < steps; s++) {
          const t = s / steps;
          pts.push([x0 + (x1 - x0) * t, z0 + (z1 - z0) * t]);
        }
      }
      pts.push(chain[chain.length - 1]);

      const pos: number[] = [];
      const uvs: number[] = [];
      const idx: number[] = [];
      const cpos: number[] = [];
      const cidx: number[] = [];
      const hw = 0.24;
      let acc = 0;
      let lastPierDist = -999;

      for (let i = 0; i < pts.length; i++) {
        const [x, z] = pts[i];
        if (i > 0) acc += Math.hypot(x - pts[i - 1][0], z - pts[i - 1][1]);
        const prev = pts[Math.max(0, i - 1)];
        const next = pts[Math.min(pts.length - 1, i + 1)];
        const tx = next[0] - prev[0];
        const tz = next[1] - prev[1];
        const tl = Math.hypot(tx, tz) || 1;
        const nx = -tz / tl;
        const nz = tx / tl;
        const gy = hf.getHeight(x, z);
        const yBot = gy - 2.6;
        const yTop = gy + 2.05;

        // 4 verts per station: left-bot, left-top, right-bot, right-top
        pos.push(
          x - nx * hw, yBot, z - nz * hw,
          x - nx * hw, yTop, z - nz * hw,
          x + nx * hw, yBot, z + nz * hw,
          x + nx * hw, yTop, z + nz * hw
        );
        uvs.push(acc / 4, 0, acc / 4, 1, acc / 4, 0, acc / 4, 1);

        // Coping cap strip (wider flat rim on top)
        const cw = 0.34;
        cpos.push(
          x - nx * cw, yTop, z - nz * cw,
          x + nx * cw, yTop, z + nz * cw,
          x - nx * cw, yTop + 0.14, z - nz * cw,
          x + nx * cw, yTop + 0.14, z + nz * cw
        );

        if (i < pts.length - 1) {
          const b = i * 4;
          const n = (i + 1) * 4;
          // Outward left (+X when +Z fwd), outward right (-X), upward top (+Y)
          idx.push(b + 0, b + 1, n + 0, b + 1, n + 1, n + 0);
          idx.push(b + 2, n + 2, b + 3, b + 3, n + 2, n + 3);
          idx.push(b + 1, b + 3, n + 1, b + 3, n + 3, n + 1);
          // Coping cap upward top + outward left/right sides
          cidx.push(b + 2, b + 3, n + 2, b + 3, n + 3, n + 2);
          cidx.push(b + 0, b + 2, n + 0, b + 2, n + 2, n + 0);
          cidx.push(b + 1, n + 1, b + 3, b + 3, n + 1, n + 3);
        }

        if (i === 0 || i === pts.length - 1 || acc - lastPierDist >= 12.0) {
          pierTransforms.push({ x, y: gy + 0.15, z });
          lastPierDist = acc;
        }
      }

      const wGeo = new THREE.BufferGeometry();
      wGeo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      wGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
      wGeo.setIndex(idx);
      wGeo.computeVertexNormals();
      const wMesh = new THREE.Mesh(wGeo, wallBodyMat);
      wMesh.castShadow = true;
      wMesh.receiveShadow = true;
      group.add(wMesh);

      const cGeo = new THREE.BufferGeometry();
      cGeo.setAttribute('position', new THREE.Float32BufferAttribute(cpos, 3));
      cGeo.setIndex(cidx);
      cGeo.computeVertexNormals();
      const cMesh = new THREE.Mesh(cGeo, capMat);
      cMesh.receiveShadow = true;
      group.add(cMesh);
    }

    if (pierTransforms.length > 0) {
      const pInst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.68, 4.6, 0.68), pinkPierMat, pierTransforms.length);
      pInst.castShadow = true;
      pInst.receiveShadow = true;
      const dummy = new THREE.Object3D();
      pierTransforms.forEach((pt, idx) => {
        dummy.position.set(pt.x, pt.y - 0.10, pt.z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        pInst.setMatrixAt(idx, dummy.matrix);
      });
      dynamicGroup.add(pInst);
    }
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
  return {
    flags,
    trackY,
    getSurfaceY,
    setNightFactor: (n: number) => {
      for (const cb of stadiumNightCbs) cb(n);
    },
  };
}
