import * as THREE from 'three';
import { CampusHeightfield, SatBounds } from '../core/heightfield';
import { CAMPUS_BOUNDARY_POLY, signedDistToCampusPoly } from '../data/campusData';

function seeded(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function makeCanvas(s = 256): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = s;
  c.height = s;
  return [c, c.getContext('2d')!];
}

function finishRepeatTex(c: HTMLCanvasElement, aniso: number): THREE.CanvasTexture {
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = aniso;
  return t;
}

/** Synthesize 4 crisp, seamless 256x256 PBR terrain detail layers so ground never looks like a blurry satellite photo. */
function buildTerrainPbrLayers(aniso: number) {
  // 1. Subtropical lush Chongqing lawn turf (fresh manicured campus grass blades + clover & warm tips)
  const [gc, gctx] = makeCanvas(256);
  const grnd = seeded(901);
  gctx.fillStyle = '#4f7a37';
  gctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 420; i++) {
    const x = grnd() * 256;
    const y = grnd() * 256;
    const r = 8 + grnd() * 22;
    gctx.fillStyle = grnd() > 0.45 ? 'rgba(112,152,72,0.14)' : 'rgba(54,84,36,0.14)';
    for (const ox of [-256, 0, 256]) {
      for (const oy of [-256, 0, 256]) {
        if (x + ox + r < 0 || x + ox - r > 256 || y + oy + r < 0 || y + oy - r > 256) continue;
        gctx.beginPath();
        gctx.arc(x + ox, y + oy, r, 0, Math.PI * 2);
        gctx.fill();
      }
    }
  }
  const bladeCols = ['#3d652a', '#4f7c35', '#629040', '#729e4a', '#355824', '#80aa52'];
  for (let i = 0; i < 11000; i++) {
    const x = grnd() * 256;
    const y = grnd() * 256;
    const len = 3 + grnd() * 5;
    const dx = (grnd() - 0.5) * 3.2;
    gctx.strokeStyle = bladeCols[Math.floor(grnd() * bladeCols.length)];
    gctx.lineWidth = 0.8 + grnd() * 0.9;
    gctx.beginPath();
    gctx.moveTo(x, y);
    gctx.lineTo(x + dx, y - len);
    gctx.stroke();
  }

  // 2. Weathered campus concrete / stone walkway paving (subtle slab joints + aggregate grain)
  const [pc, pctx] = makeCanvas(256);
  const prnd = seeded(902);
  pctx.fillStyle = '#a6a49c';
  pctx.fillRect(0, 0, 256, 256);
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      const j = (prnd() - 0.5) * 14;
      pctx.fillStyle = `rgb(${164 + j},${161 + j},${153 + j})`;
      pctx.fillRect(c * 64 + 1, r * 64 + 1, 62, 62);
    }
  }
  for (let i = 0; i < 6000; i++) {
    const v = 135 + Math.round((prnd() - 0.5) * 58);
    pctx.fillStyle = `rgba(${v},${v - 2},${v - 5},0.35)`;
    pctx.fillRect(prnd() * 256, prnd() * 256, 2, 2);
  }
  pctx.strokeStyle = 'rgba(72,72,68,0.42)';
  pctx.lineWidth = 1.8;
  for (let k = 0; k <= 256; k += 64) {
    pctx.beginPath(); pctx.moveTo(k, 0); pctx.lineTo(k, 256); pctx.stroke();
    pctx.beginPath(); pctx.moveTo(0, k); pctx.lineTo(256, k); pctx.stroke();
  }

  // 3. Damp hillside loam / soil / pebbles / fallen camphor litter
  const [ec, ectx] = makeCanvas(256);
  const ernd = seeded(903);
  ectx.fillStyle = '#6b5e4c';
  ectx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 500; i++) {
    const x = ernd() * 256;
    const y = ernd() * 256;
    const r = 4 + ernd() * 16;
    ectx.fillStyle = ernd() > 0.5 ? 'rgba(130,115,92,0.16)' : 'rgba(66,54,40,0.20)';
    ectx.beginPath();
    ectx.arc(x, y, r, 0, Math.PI * 2);
    ectx.fill();
  }
  for (let i = 0; i < 4500; i++) {
    const v = ernd() > 0.35 ? 85 + ernd() * 55 : 140 + ernd() * 45;
    ectx.fillStyle = `rgba(${v},${v * 0.9},${v * 0.74},0.48)`;
    ectx.fillRect(ernd() * 256, ernd() * 256, 2 + ernd() * 2.5, 1.5 + ernd() * 2);
  }

  // 4. Qianjiang hillside limestone / retaining stone slope texture
  const [rc, rctx] = makeCanvas(256);
  const rrnd = seeded(904);
  rctx.fillStyle = '#5f5c54';
  rctx.fillRect(0, 0, 256, 256);
  for (let row = 0; row < 8; row++) {
    let x = (row % 2) * -22;
    const ry = row * 32;
    while (x < 256) {
      const w = 32 + rrnd() * 30;
      const d = (rrnd() - 0.5) * 30;
      rctx.fillStyle = `rgb(${112 + d},${108 + d},${98 + d})`;
      rctx.fillRect(x + 2, ry + 2, w - 4, 28);
      x += w;
    }
  }
  for (let i = 0; i < 3200; i++) {
    const v = 70 + rrnd() * 90;
    rctx.fillStyle = `rgba(${v},${v * 0.97},${v * 0.9},0.22)`;
    rctx.fillRect(rrnd() * 256, rrnd() * 256, 3, 2);
  }

  return {
    tGrass: finishRepeatTex(gc, aniso),
    tPave: finishRepeatTex(pc, aniso),
    tEarth: finishRepeatTex(ec, aniso),
    tRock: finishRepeatTex(rc, aniso),
  };
}

function buildGridGeometry(
  nx: number,
  nz: number,
  xMin: number,
  xMax: number,
  zMin: number,
  zMax: number,
  heightFn: (x: number, z: number) => number,
  uvBounds: { xMin: number; xMax: number; zMin: number; zMax: number }
): THREE.BufferGeometry {
  const geo = new THREE.BufferGeometry();
  const count = nx * nz;
  const positions = new Float32Array(count * 3);
  const uvs = new Float32Array(count * 2);
  const indices = new Uint32Array((nx - 1) * (nz - 1) * 6);

  let vi = 0;
  let ui = 0;
  for (let j = 0; j < nz; j++) {
    const z = zMin + ((zMax - zMin) * j) / (nz - 1);
    const v = 1.0 - (z - uvBounds.zMin) / (uvBounds.zMax - uvBounds.zMin);
    for (let i = 0; i < nx; i++) {
      const x = xMin + ((xMax - xMin) * i) / (nx - 1);
      const u = (x - uvBounds.xMin) / (uvBounds.xMax - uvBounds.xMin);
      const y = heightFn(x, z);
      positions[vi++] = x;
      positions[vi++] = y;
      positions[vi++] = z;
      uvs[ui++] = u;
      uvs[ui++] = v;
    }
  }

  let ii = 0;
  for (let j = 0; j < nz - 1; j++) {
    for (let i = 0; i < nx - 1; i++) {
      const a = j * nx + i;
      const b = a + 1;
      const c = a + nx;
      const d = c + 1;
      indices[ii++] = a;
      indices[ii++] = c;
      indices[ii++] = b;
      indices[ii++] = b;
      indices[ii++] = c;
      indices[ii++] = d;
    }
  }

  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setIndex(new THREE.BufferAttribute(indices, 1));
  geo.computeVertexNormals();
  return geo;
}

function buildCampusMaskTexture(
  bounds: { xMin: number; xMax: number; zMin: number; zMax: number },
  poly: [number, number][]
): THREE.DataTexture {
  const W = 320;
  const H = 520;
  const data = new Uint8Array(W * H * 4);
  let pMinX = Infinity, pMaxX = -Infinity, pMinZ = Infinity, pMaxZ = -Infinity;
  for (const [px, pz] of poly) {
    if (px < pMinX) pMinX = px;
    if (px > pMaxX) pMaxX = px;
    if (pz < pMinZ) pMinZ = pz;
    if (pz > pMaxZ) pMaxZ = pz;
  }
  const pad = 10;
  const spanX = bounds.xMax - bounds.xMin;
  const spanZ = bounds.zMax - bounds.zMin;
  const range = 8.0;

  for (let iy = 0; iy < H; iy++) {
    const z = bounds.zMin + ((iy + 0.5) / H) * spanZ;
    const zFar = z < pMinZ - pad || z > pMaxZ + pad;
    for (let ix = 0; ix < W; ix++) {
      const idx = (iy * W + ix) * 4;
      let val = 0;
      if (!zFar) {
        const x = bounds.xMin + ((ix + 0.5) / W) * spanX;
        if (x >= pMinX - pad && x <= pMaxX + pad) {
          const sd = signedDistToCampusPoly(x, z, poly); // negative inside, positive outside
          val = Math.round(Math.max(0, Math.min(1, (range - sd) / (range * 2))) * 255);
        }
      }
      data[idx] = val;
      data[idx + 1] = val;
      data[idx + 2] = val;
      data[idx + 3] = 255;
    }
  }

  const tex = new THREE.DataTexture(data, W, H, THREE.RGBAFormat);
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.flipY = false;
  tex.needsUpdate = true;
  return tex;
}

/** Clean vertical architectural maquette skirt wrapping CAMPUS_BOUNDARY_POLY down to a flat datum base. */
function buildCampusCutawaySkirt(
  hf: CampusHeightfield,
  poly: [number, number][],
  baseY = -10.0
): THREE.Group {
  const g = new THREE.Group();
  const dense: [number, number][] = [];
  for (let i = 0; i < poly.length; i++) {
    const [x0, z0] = poly[i];
    const [x1, z1] = poly[(i + 1) % poly.length];
    const len = Math.hypot(x1 - x0, z1 - z0);
    const steps = Math.max(1, Math.ceil(len / 2.0));
    for (let s = 0; s < steps; s++) {
      const t = s / steps;
      dense.push([x0 + (x1 - x0) * t, z0 + (z1 - z0) * t]);
    }
  }

  const n = dense.length;
  const positions: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];
  const soilCol = new THREE.Color(0xaba295);
  const midCol = new THREE.Color(0x8f949a);
  const botCol = new THREE.Color(0x767c84);
  const tmpCol = new THREE.Color();

  // 3 vertical bands per station: top ground lip -> subsoil cut (2.2m down) -> flat plinth base
  for (let i = 0; i <= n; i++) {
    const [x, z] = dense[i % n];
    const yTop = hf.getCampusHeight(x, z) + 0.04;
    const yMid = Math.max(baseY + 0.5, yTop - 2.4);
    positions.push(
      x, yTop, z,
      x, yMid, z,
      x, baseY, z
    );
    colors.push(
      soilCol.r, soilCol.g, soilCol.b,
      midCol.r, midCol.g, midCol.b,
      botCol.r, botCol.g, botCol.b
    );
    if (i < n) {
      const a0 = i * 3;
      const a1 = a0 + 1;
      const a2 = a0 + 2;
      const b0 = (i + 1) * 3;
      const b1 = b0 + 1;
      const b2 = b0 + 2;
      // Winding verified outward for CW/CCW signed-area < 0 polygon in XZ
      indices.push(a0, a1, b0, a1, b1, b0);
      indices.push(a1, a2, b1, a2, b2, b1);
    }
  }

  const skirtGeo = new THREE.BufferGeometry();
  skirtGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  skirtGeo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  skirtGeo.setIndex(indices);
  skirtGeo.computeVertexNormals();
  const skirtMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.92,
    metalness: 0.0,
    envMapIntensity: 0.25,
    side: THREE.DoubleSide,
  });
  const skirtMesh = new THREE.Mesh(skirtGeo, skirtMat);
  skirtMesh.receiveShadow = true;
  skirtMesh.castShadow = false;
  g.add(skirtMesh);

  // Subtle recessed dark-slate bottom cap so peeking underneath never reveals a hollow shell
  const capShape = new THREE.Shape();
  poly.forEach(([x, z], idx) => {
    if (idx === 0) capShape.moveTo(x, z);
    else capShape.lineTo(x, z);
  });
  capShape.closePath();
  const capGeo = new THREE.ShapeGeometry(capShape);
  capGeo.rotateX(Math.PI / 2);
  tmpCol.setHex(0x3a3f46);
  const capMat = new THREE.MeshStandardMaterial({
    color: tmpCol,
    roughness: 0.95,
    metalness: 0.0,
    side: THREE.DoubleSide,
  });
  const capMesh = new THREE.Mesh(capGeo, capMat);
  capMesh.position.y = baseY;
  g.add(capMesh);

  return g;
}

export async function buildTerrains(
  scene: THREE.Scene,
  hf: CampusHeightfield,
  satBounds: SatBounds,
  aniso: number
): Promise<{ campusMesh: THREE.Mesh; update: (timeSec: number) => void }> {
  const loader = new THREE.TextureLoader();
  const campusSat = await loader.loadAsync('./textures/campus_sat.jpg');
  campusSat.colorSpace = THREE.SRGBColorSpace;
  campusSat.anisotropy = aniso;
  campusSat.wrapS = campusSat.wrapT = THREE.ClampToEdgeWrapping;

  const { tGrass, tPave, tEarth, tRock } = buildTerrainPbrLayers(aniso);
  const cm = hf.campus.meta;
  const campusMaskTex = buildCampusMaskTexture(cm, CAMPUS_BOUNDARY_POLY);

  // --- High-Resolution 3D Campus Ground (Clipped cleanly to perimeter wall + architectural base skirt) ---
  const campusGeo = buildGridGeometry(
    cm.nx,
    cm.nz,
    cm.xMin,
    cm.xMax,
    cm.zMin,
    cm.zMax,
    (x, z) => hf.getCampusHeight(x, z),
    satBounds.campus
  );

  const campusMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.94,
    metalness: 0.0,
    envMapIntensity: 0.22,
  });

  campusMat.onBeforeCompile = (shader) => {
    shader.uniforms.uCampusSat = { value: campusSat };
    shader.uniforms.uCampusMask = { value: campusMaskTex };
    shader.uniforms.uMaskBounds = { value: new THREE.Vector4(cm.xMin, cm.zMin, cm.xMax, cm.zMax) };
    shader.uniforms.uGrass = { value: tGrass };
    shader.uniforms.uPave = { value: tPave };
    shader.uniforms.uEarth = { value: tEarth };
    shader.uniforms.uRock = { value: tRock };

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        '#include <common>\nvarying vec2 vCampusXZ;\nvarying vec2 vSatUv;\nvarying float vSlopeY;'
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
         vCampusXZ = (modelMatrix * vec4(transformed, 1.0)).xz;
         vSatUv = uv;
         vSlopeY = normalize(mat3(modelMatrix) * objectNormal).y;`
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
         uniform sampler2D uCampusSat;
         uniform sampler2D uCampusMask;
         uniform vec4 uMaskBounds;
         uniform sampler2D uGrass;
         uniform sampler2D uPave;
         uniform sampler2D uEarth;
         uniform sampler2D uRock;
         varying vec2 vCampusXZ;
         varying vec2 vSatUv;
         varying float vSlopeY;
         float chash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
         float cnoise(vec2 p){vec2 i=floor(p);vec2 f=fract(p);f=f*f*(3.0-2.0*f);
           return mix(mix(chash(i),chash(i+vec2(1,0)),f.x),mix(chash(i+vec2(0,1)),chash(i+vec2(1,1)),f.x),f.y);}`
      )
      .replace(
        '#include <map_fragment>',
        `#include <map_fragment>
         vec2 mUv = (vCampusXZ - uMaskBounds.xy) / (uMaskBounds.zw - uMaskBounds.xy);
         if (mUv.x < 0.0 || mUv.x > 1.0 || mUv.y < 0.0 || mUv.y > 1.0) discard;
         if (texture2D(uCampusMask, mUv).r < 0.492) discard;

         // Soft 5-tap blur of satellite ONLY for semantic zone weights (grass vs paved courtyard vs bare soil)
         vec2 o1 = vec2(0.012, 0.0);
         vec2 o2 = vec2(0.0, 0.008);
         vec3 sMean = (
           texture2D(uCampusSat, vSatUv).rgb * 2.0 +
           texture2D(uCampusSat, clamp(vSatUv + o1, 0.0, 1.0)).rgb +
           texture2D(uCampusSat, clamp(vSatUv - o1, 0.0, 1.0)).rgb +
           texture2D(uCampusSat, clamp(vSatUv + o2, 0.0, 1.0)).rgb +
           texture2D(uCampusSat, clamp(vSatUv - o2, 0.0, 1.0)).rgb
         ) * 0.1666667;

         float nMacro = cnoise(vCampusXZ * 0.032);
         float nMid   = cnoise(vCampusXZ * 0.13);
         float nFine  = cnoise(vCampusXZ * 0.58);

         // Crisp world-space PBR surface layers (rotated anti-tile blend on grass)
         mat2 gRot = mat2(0.8, -0.6, 0.6, 0.8);
         vec3 grassCol = mix(
           texture2D(uGrass, vCampusXZ * 0.18).rgb,
           texture2D(uGrass, gRot * vCampusXZ * 0.072 + vec2(0.37, 0.19)).rgb,
           smoothstep(0.28, 0.72, nMacro) * 0.46
         );
         vec3 paveCol  = texture2D(uPave,  vCampusXZ * 0.125).rgb * 0.92;
         vec3 earthCol = texture2D(uEarth, vCampusXZ * 0.17).rgb * 0.86;
         vec3 rockCol  = texture2D(uRock,  vCampusXZ * 0.14).rgb * 0.88;

         // Lush natural university lawn variation (brighter sunlit clover vs cooler shaded turf)
         grassCol *= mix(vec3(0.82, 0.90, 0.74), vec3(1.10, 1.08, 0.88), nMacro * 0.62 + nMid * 0.38);
         // Subtle organic mowing-like macro patches across open flat campus lawns
         float mow = 0.96 + 0.08 * sin(vCampusXZ.x * 0.22 + vCampusXZ.y * 0.08 + nMacro * 2.0);
         grassCol *= mow;

         // Keep campus lawns predominantly lush green; let satellite only softly hint bright concrete aprons
         float satLum   = dot(sMean, vec3(0.299, 0.587, 0.114));
         float satGreen = (sMean.g - 0.5 * (sMean.r + sMean.b)) * 5.2;
         float brightPaveHint = smoothstep(0.46, 0.68, satLum) * (1.0 - smoothstep(0.02, 0.16, satGreen));
         // Keep wooded west hillside & all gentle slopes green instead of muddy dirt
         float vegBase = mix(0.88, 1.0, smoothstep(-0.08, 0.12, satGreen + (nMid - 0.5) * 0.10));
         float paveW   = clamp(brightPaveHint * 0.62, 0.0, 0.62);
         float earthPatch = smoothstep(0.76, 0.94, nMacro) * smoothstep(0.70, 0.92, nMid) * 0.16;

         vec3 flatCol = mix(grassCol * vegBase, earthCol, earthPatch * (1.0 - paveW));
         flatCol = mix(flatCol, paveCol, paveW);

         // Keep gentle embankments (up to ~38-42 deg) lush green grass; show stone cliff ONLY on steep cuts!
         float slopeW = 1.0 - smoothstep(0.62, 0.82, vSlopeY);
         vec3 col = mix(flatCol, earthCol * 0.86, smoothstep(0.25, 0.60, slopeW) * 0.24);
         col = mix(col, rockCol, smoothstep(0.55, 0.88, slopeW));

         // Clean, soft micro-AO (no dark dirty mottling)
         float ao = 0.90 + 0.12 * nFine;
         float cBumpH = mix(dot(grassCol, vec3(0.299, 0.587, 0.114)) * 0.4 + nFine * 0.08,
                            dot(rockCol, vec3(0.299, 0.587, 0.114)) * 1.4,
                            smoothstep(0.45, 0.85, slopeW));
         diffuseColor.rgb = col * ao;`
      )
      .replace(
        '#include <roughnessmap_fragment>',
        `#include <roughnessmap_fragment>
         float slopeR = 1.0 - smoothstep(0.62, 0.82, vSlopeY);
         roughnessFactor = mix(0.95, 0.78, slopeR * 0.45);`
      )
      .replace(
        '#include <normal_fragment_maps>',
        `#include <normal_fragment_maps>
         {
           vec3 cSurf = -vViewPosition;
           vec3 cDx = dFdx(cSurf);
           vec3 cDy = dFdy(cSurf);
           vec3 cR1 = cross(cDy, normal);
           vec3 cR2 = cross(normal, cDx);
           float cDet = dot(cDx, cR1);
           if (abs(cDet) > 1e-6) {
             float cScale = 0.13 + slopeW * 0.42;
             vec3 cGrad = sign(cDet) * (dFdx(cBumpH) * cR1 + dFdy(cBumpH) * cR2) * cScale;
             normal = normalize(abs(cDet) * normal - cGrad);
           }
         }`
      );
  };

  const campusMesh = new THREE.Mesh(campusGeo, campusMat);
  campusMesh.receiveShadow = true;
  campusMesh.castShadow = false;
  scene.add(campusMesh);

  const skirtGroup = buildCampusCutawaySkirt(hf, CAMPUS_BOUNDARY_POLY, -10.0);
  scene.add(skirtGroup);

  return {
    campusMesh,
    update: () => {
      // No outer river ripples to animate in campus-only mode
    },
  };
}
