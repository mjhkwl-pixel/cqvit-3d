import * as THREE from 'three';
import { CampusHeightfield, SatBounds } from '../core/heightfield';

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
  // 1. Subtropical lush Chongqing lawn turf (olive/camphor green blades + clover & warm tips)
  const [gc, gctx] = makeCanvas(256);
  const grnd = seeded(901);
  gctx.fillStyle = '#486638';
  gctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 420; i++) {
    const x = grnd() * 256;
    const y = grnd() * 256;
    const r = 8 + grnd() * 22;
    gctx.fillStyle = grnd() > 0.45 ? 'rgba(92,124,62,0.12)' : 'rgba(38,58,28,0.16)';
    for (const ox of [-256, 0, 256]) {
      for (const oy of [-256, 0, 256]) {
        if (x + ox + r < 0 || x + ox - r > 256 || y + oy + r < 0 || y + oy - r > 256) continue;
        gctx.beginPath();
        gctx.arc(x + ox, y + oy, r, 0, Math.PI * 2);
        gctx.fill();
      }
    }
  }
  const bladeCols = ['#365229', '#496b36', '#5c7f41', '#6a8b48', '#2d4422', '#758d4d'];
  for (let i = 0; i < 9500; i++) {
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

export async function buildTerrains(
  scene: THREE.Scene,
  hf: CampusHeightfield,
  satBounds: SatBounds,
  aniso: number
): Promise<{ outerMesh: THREE.Mesh; campusMesh: THREE.Mesh }> {
  const loader = new THREE.TextureLoader();
  const [campusSat, outerSat] = await Promise.all([
    loader.loadAsync('./textures/campus_sat.jpg'),
    loader.loadAsync('./textures/outer_sat.jpg'),
  ]);
  campusSat.colorSpace = THREE.SRGBColorSpace;
  campusSat.anisotropy = aniso;
  campusSat.wrapS = campusSat.wrapT = THREE.ClampToEdgeWrapping;

  outerSat.colorSpace = THREE.SRGBColorSpace;
  outerSat.anisotropy = aniso;
  outerSat.wrapS = outerSat.wrapT = THREE.ClampToEdgeWrapping;

  const { tGrass, tPave, tEarth, tRock } = buildTerrainPbrLayers(aniso);

  // --- 1. Outer 2.7km x 2.7km Qianjiang Urban Canyon & Wuling Mountains ---
  const om = hf.outer.meta;
  const cm = hf.campus.meta;
  const outerGeo = buildGridGeometry(
    om.nx,
    om.nz,
    om.xMin,
    om.xMax,
    om.zMin,
    om.zMax,
    (x, z) => {
      const oh = hf.getOuterHeight(x, z);
      // Keep outerMesh guaranteed strictly BELOW campusMesh everywhere inside campus bounds
      const edgeDist = Math.min(x - cm.xMin, cm.xMax - x, z - cm.zMin, cm.zMax - z);
      if (edgeDist > 0) {
        const ch = hf.getCampusHeight(x, z);
        const t = Math.min(1, edgeDist / 16);
        const below = Math.min(oh - 1.8, ch - 4.5);
        return (oh - 0.08) + (below - (oh - 0.08)) * t;
      }
      return oh - 0.08;
    },
    satBounds.outer
  );

  // Multi-layer PBR outer terrain: satellite used ONLY as semantic vegetation/urban weight guide!
  const outerMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.95,
    metalness: 0.0,
    envMapIntensity: 0.20,
  });
  outerMat.onBeforeCompile = (shader) => {
    shader.uniforms.uOuterSat = { value: outerSat };
    shader.uniforms.uGrass = { value: tGrass };
    shader.uniforms.uPave = { value: tPave };
    shader.uniforms.uEarth = { value: tEarth };
    shader.uniforms.uRock = { value: tRock };
    shader.uniforms.uSatBounds = {
      value: new THREE.Vector4(
        satBounds.outer.xMin,
        satBounds.outer.zMin,
        satBounds.outer.xMax,
        satBounds.outer.zMax
      ),
    };
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
         varying vec3 vTerrainWorldPos;
         varying vec3 vTerrainWorldNormal;`
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
         vec4 twp = modelMatrix * vec4(transformed, 1.0);
         vTerrainWorldPos = twp.xyz;
         vTerrainWorldNormal = normalize(mat3(modelMatrix) * objectNormal);`
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
         uniform sampler2D uOuterSat;
         uniform sampler2D uGrass;
         uniform sampler2D uPave;
         uniform sampler2D uEarth;
         uniform sampler2D uRock;
         uniform vec4 uSatBounds;
         varying vec3 vTerrainWorldPos;
         varying vec3 vTerrainWorldNormal;
         float thash(vec2 p) {
           return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
         }
         float tnoise(vec2 p) {
           vec2 i = floor(p); vec2 f = fract(p);
           f = f * f * (3.0 - 2.0 * f);
           return mix(mix(thash(i), thash(i + vec2(1,0)), f.x),
                      mix(thash(i + vec2(0,1)), thash(i + vec2(1,1)), f.x), f.y);
         }`
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
         vec2 wpXZ = vTerrainWorldPos.xz;
         float n1 = tnoise(wpXZ * 0.015);
         float n2 = tnoise(wpXZ * 0.065);
         float n3 = tnoise(wpXZ * 0.24);
         float macro = n1 * 0.48 + n2 * 0.34 + n3 * 0.18;

         float elev = vTerrainWorldPos.y;
         float slope = clamp(1.0 - vTerrainWorldNormal.y, 0.0, 1.0);
         float canopy = tnoise(wpXZ * 0.16 + vec2(n2 * 1.8, n1 * 1.5));

         vec3 gTex = texture2D(uGrass, wpXZ * 0.085).rgb;
         vec3 pTex = texture2D(uPave, wpXZ * 0.06).rgb;
         vec3 eTex = texture2D(uEarth, wpXZ * 0.08).rgb;
         vec3 rTex = texture2D(uRock, wpXZ * 0.07).rgb;

         // Richer subtropical Wuling Mountain forest depth (darker canopy troughs vs sunlit ridges)
         vec3 vegCol = mix(gTex * vec3(0.30, 0.36, 0.24), gTex * vec3(0.76, 0.80, 0.62), macro * 0.62 + canopy * 0.38);
         vegCol *= mix(0.84, 1.12, smoothstep(0.3, 0.8, canopy));
         vegCol = mix(vegCol, vegCol * vec3(1.10, 1.02, 0.86), smoothstep(85.0, 290.0, elev) * 0.42);

         // Warped organic karst limestone cliff rock with deeper crevice contrast
         float warp = (n1 - 0.5) * 42.0 + (n2 - 0.5) * 16.0;
         float verticalCrack = tnoise(vec2(wpXZ.x * 0.05 + wpXZ.y * 0.05, elev * 0.018));
         float rockVar = clamp(0.5 + 0.5 * sin((elev + warp) * 0.105 + n2 * 3.1) * 0.42 + verticalCrack * 0.48, 0.0, 1.0);
         vec3 rockCol = rTex * mix(0.52, 1.12, rockVar);
         float cliffVeg = smoothstep(0.45, 0.76, n2 * 0.6 + canopy * 0.4) * (1.0 - smoothstep(0.30, 0.58, slope));
         rockCol = mix(rockCol, vegCol * 0.82, cliffVeg * 0.58);
         float rockMask = smoothstep(0.14, 0.33, slope);
         vec3 procCol = mix(vegCol, rockCol, rockMask);

         // East urban district uses tiled weathered concrete/earth instead of raw blurry satellite pixels!
         float eastUrban = smoothstep(230.0, 340.0, wpXZ.x) * (1.0 - smoothstep(0.10, 0.25, slope));
         vec3 urbanCol = mix(pTex * 0.58, mix(eTex * 0.78, vegCol * 1.12, 0.38), smoothstep(0.40, 0.78, n2));
         procCol = mix(procCol, urbanCol, eastUrban * 0.64);

         // Use outerSat ONLY as a single soft semantic vegetation/luminance guide (never raw satellite roofs!)
         vec2 suv = vec2(
           (wpXZ.x - uSatBounds.x) / (uSatBounds.z - uSatBounds.x),
           1.0 - (wpXZ.y - uSatBounds.y) / (uSatBounds.w - uSatBounds.y)
         );
         float ex = min(suv.x, 1.0 - suv.x);
         float ey = min(suv.y, 1.0 - suv.y);
         float satFade = smoothstep(0.0, 0.14, min(ex, ey));
         if (satFade > 0.001) {
           vec3 satAvg = texture2D(uOuterSat, clamp(suv, 0.01, 0.99)).rgb;
           float satGreen = clamp((satAvg.g - 0.5 * (satAvg.r + satAvg.b)) * 4.5 + 0.38, 0.0, 1.0);
           float satLum = dot(satAvg, vec3(0.299, 0.587, 0.114));
           vec3 guided = mix(mix(eTex * 0.74, pTex * 0.66, smoothstep(0.22, 0.45, satLum)), vegCol * 1.14, satGreen);
           guided = mix(guided, rockCol, rockMask);
           procCol = mix(procCol, guided, satFade * 0.68);
         }

         // Canyon floor river hint (Qianjiang River far SW/W trench y < -82m)
         float riverMask = (1.0 - smoothstep(-94.0, -76.0, elev)) * (1.0 - smoothstep(0.08, 0.22, slope));
         procCol = mix(procCol, vec3(0.05, 0.14, 0.16), riverMask * 0.78);
         diffuseColor.rgb = procCol;`
      );
  };

  const outerMesh = new THREE.Mesh(outerGeo, outerMat);
  outerMesh.receiveShadow = true;
  outerMesh.castShadow = false;
  scene.add(outerMesh);

  // --- 2. High-Resolution 3D Campus Ground (Pure Multi-Layer PBR Splatting — ZERO raw satellite smear!) ---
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
           texture2D(uGrass, vCampusXZ * 0.16).rgb,
           texture2D(uGrass, gRot * vCampusXZ * 0.068 + vec2(0.37, 0.19)).rgb,
           smoothstep(0.28, 0.72, nMacro) * 0.48
         );
         vec3 paveCol  = texture2D(uPave,  vCampusXZ * 0.125).rgb * 0.88;
         vec3 earthCol = texture2D(uEarth, vCampusXZ * 0.17).rgb * 0.84;
         vec3 rockCol  = texture2D(uRock,  vCampusXZ * 0.14).rgb * 0.82;

         // Deeper natural botanical hue variation across campus lawns
         grassCol *= mix(vec3(0.68, 0.76, 0.62), vec3(1.04, 0.98, 0.82), nMacro * 0.65 + nMid * 0.35);

         // Semantic blend weights from soft satellite mean (zero raw satellite pixels shown!)
         float satGreen = (sMean.g - 0.5 * (sMean.r + sMean.b)) * 5.2;
         float satLum   = dot(sMean, vec3(0.299, 0.587, 0.114));
         float satWarm  = (sMean.r - sMean.b) * 3.0;

         float vegW   = smoothstep(-0.02, 0.14, satGreen + (nMid - 0.5) * 0.08);
         float soilW  = smoothstep(0.18, 0.42, satWarm) * (1.0 - vegW * 0.7) * smoothstep(0.08, 0.30, 1.0 - satLum);
         float paveW  = clamp((1.0 - vegW) * (1.0 - soilW * 0.65) * smoothstep(0.14, 0.36, satLum), 0.0, 1.0);
         float slopeW = 1.0 - smoothstep(0.76, 0.94, vSlopeY);

         // Keep wooded west hillside & lawn edges naturally grassy even in dark shadows
         vegW = max(vegW, smoothstep(0.02, 0.14, nMacro) * smoothstep(0.0, -70.0, vCampusXZ.x) * 0.65);

         // Combine crisp 3D materials smoothly
         vec3 flatCol = mix(earthCol, paveCol, paveW);
         flatCol = mix(flatCol, grassCol, clamp(vegW, 0.0, 1.0));
         // Grounding earth transition strip at bottom of steep retaining cut slopes
         float bankEdge = smoothstep(0.05, 0.32, slopeW) * (1.0 - smoothstep(0.55, 0.9, slopeW));
         vec3 col = mix(flatCol, earthCol * 0.78, bankEdge * 0.48);
         col = mix(col, rockCol, smoothstep(0.24, 0.66, slopeW));

         // Stronger micro-AO & natural weathering variation
         float ao = 0.79 + 0.27 * nFine;
         diffuseColor.rgb = col * ao;`
      )
      .replace(
        '#include <roughnessmap_fragment>',
        `#include <roughnessmap_fragment>
         float slopeR = 1.0 - smoothstep(0.76, 0.94, vSlopeY);
         roughnessFactor = mix(0.95, 0.78, slopeR * 0.55);`
      );
  };

  const campusMesh = new THREE.Mesh(campusGeo, campusMat);
  campusMesh.receiveShadow = true;
  campusMesh.castShadow = false;
  scene.add(campusMesh);

  return { outerMesh, campusMesh };
}
