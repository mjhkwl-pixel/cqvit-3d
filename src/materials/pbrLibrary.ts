import * as THREE from 'three';

export interface PbrMaterialSet {
  maroonTile: THREE.MeshStandardMaterial;
  whiteCornice: THREE.MeshStandardMaterial;
  coolGreyWall: THREE.MeshStandardMaterial;
  teachingFacade: THREE.MeshStandardMaterial;
  dormFacade: THREE.MeshStandardMaterial;
  dormBlueFacade: THREE.MeshStandardMaterial;
  dormEastFacade: THREE.MeshStandardMaterial;
  academicRedFacade: THREE.MeshStandardMaterial;
  coralEndWall: THREE.MeshStandardMaterial;
  towerFacade: THREE.MeshStandardMaterial;
  cityFacade: THREE.MeshStandardMaterial;
  cityDarkFacade: THREE.MeshStandardMaterial;
  bronzeLouver: THREE.MeshStandardMaterial;
  libraryLouver: THREE.MeshStandardMaterial;
  glassCurtain: THREE.MeshStandardMaterial;
  glassAtrium: THREE.MeshStandardMaterial;
  concreteFlat: THREE.MeshStandardMaterial;
  concreteRoof: THREE.MeshStandardMaterial;
  retainingWall: THREE.MeshStandardMaterial;
  blueMetalRoof: THREE.MeshStandardMaterial;
  solarPanel: THREE.MeshStandardMaterial;
  darkRoofMetal: THREE.MeshStandardMaterial;
  graniteMonument: THREE.MeshStandardMaterial;
  stripedPier: THREE.MeshStandardMaterial;
  steelRailing: THREE.MeshStandardMaterial;
  plazaDiamond: THREE.MeshStandardMaterial;
  plazaGranite: THREE.MeshStandardMaterial;
  plazaTerracotta: THREE.MeshStandardMaterial;
  asphaltRoad: THREE.MeshStandardMaterial;
  asphaltLane: THREE.MeshStandardMaterial;
  curbStone: THREE.MeshStandardMaterial;
  blackIronFence: THREE.MeshStandardMaterial;
  whiteRetainingWall: THREE.MeshStandardMaterial;
  stoneEmbankment: THREE.MeshStandardMaterial;
  greenhouseGlass: THREE.MeshStandardMaterial;
  hedgeGreen: THREE.MeshStandardMaterial;
  hedgeBurgundy: THREE.MeshStandardMaterial;
  woodBench: THREE.MeshStandardMaterial;
  trussGrey: THREE.MeshStandardMaterial;
  pottedPlant: THREE.MeshStandardMaterial;
  epdmTrack: THREE.MeshStandardMaterial;
  turfStripes: THREE.MeshStandardMaterial;
  courtMint: THREE.MeshStandardMaterial;
  courtDark: THREE.MeshStandardMaterial;
  courtTennis: THREE.MeshStandardMaterial;
  courtVolley: THREE.MeshStandardMaterial;
  bark: THREE.MeshStandardMaterial;
  greenRoof: THREE.MeshStandardMaterial;
  chainLinkMesh: THREE.MeshStandardMaterial;
  barrierStripe: THREE.MeshStandardMaterial;
  hazardCurb: THREE.MeshStandardMaterial;
  windowGlowMats: THREE.MeshStandardMaterial[];
  setNightFactor: (night: number) => void;
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  return [c, ctx];
}

function seeded(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/** Generate subtle Sobel normal map from a grayscale height canvas. */
function makeNormalFromHeight(src: HTMLCanvasElement, strength = 1.6): THREE.CanvasTexture {
  const w = src.width;
  const h = src.height;
  const sctx = src.getContext('2d')!;
  const sdata = sctx.getImageData(0, 0, w, h).data;
  const [out, octx] = makeCanvas(w, h);
  const oimg = octx.createImageData(w, h);
  const od = oimg.data;
  const sample = (x: number, y: number) => {
    const xi = (x + w) % w;
    const yi = (y + h) % h;
    return sdata[(yi * w + xi) * 4] / 255;
  };
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const dx = (sample(x + 1, y) - sample(x - 1, y)) * strength;
      const dy = (sample(x, y + 1) - sample(x, y - 1)) * strength;
      const nz = 1.0;
      const inv = 1 / Math.hypot(-dx, -dy, nz);
      const i = (y * w + x) * 4;
      od[i] = Math.round((-dx * inv * 0.5 + 0.5) * 255);
      od[i + 1] = Math.round((dy * inv * 0.5 + 0.5) * 255);
      od[i + 2] = Math.round((nz * inv * 0.5 + 0.5) * 255);
      od[i + 3] = 255;
    }
  }
  octx.putImageData(oimg, 0, 0);
  const tex = new THREE.CanvasTexture(out);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function finishTex(c: HTMLCanvasElement, aniso: number, srgb = true, rx = 1, ry = 1): THREE.CanvasTexture {
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  t.anisotropy = aniso;
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  return t;
}

function createTiledTexture(
  baseRgb: [number, number, number],
  mortarRgb: [number, number, number],
  cols: number,
  rows: number,
  jitter: number,
  seed: number,
  aniso: number,
  strength = 1.5
) {
  const [c, ctx] = makeCanvas(256, 256);
  const [hc, hctx] = makeCanvas(256, 256);
  const rnd = seeded(seed);
  ctx.fillStyle = `rgb(${mortarRgb[0]},${mortarRgb[1]},${mortarRgb[2]})`;
  ctx.fillRect(0, 0, 256, 256);
  hctx.fillStyle = '#505050';
  hctx.fillRect(0, 0, 256, 256);

  const cw = 256 / cols;
  const ch = 256 / rows;
  const gap = Math.max(1, Math.min(2, Math.round(cw * 0.08)));
  for (let r = 0; r < rows; r++) {
    for (let col = 0; col < cols; col++) {
      const d = (rnd() - 0.5) * jitter;
      const cr = Math.max(0, Math.min(255, Math.round(baseRgb[0] + d)));
      const cg = Math.max(0, Math.min(255, Math.round(baseRgb[1] + d)));
      const cb = Math.max(0, Math.min(255, Math.round(baseRgb[2] + d)));
      ctx.fillStyle = `rgb(${cr},${cg},${cb})`;
      ctx.fillRect(col * cw + gap / 2, r * ch + gap / 2, cw - gap, ch - gap);
      const hv = Math.round(180 + (rnd() - 0.5) * 40);
      hctx.fillStyle = `rgb(${hv},${hv},${hv})`;
      hctx.fillRect(col * cw + gap / 2, r * ch + gap / 2, cw - gap, ch - gap);
    }
  }
  const map = finishTex(c, aniso, true);
  const normalMap = makeNormalFromHeight(hc, strength);
  normalMap.anisotropy = aniso;
  return { map, normalMap };
}

/** Realistic modular Chinese campus facade generator (albedo + height + night emissive). */
function createFacadeSet(opts: {
  wallRgb: string;
  bandRgb?: string;
  spandrelRgb?: string;
  mullionRgb?: string;
  bays: number;
  floors: number;
  winW: number;
  winH: number;
  balcony?: boolean;
  verticalRib?: boolean;
  seed: number;
  aniso: number;
  litRatio?: number;
}) {
  const W = 512;
  const H = 512;
  const [c, ctx] = makeCanvas(W, H);
  const [hc, hctx] = makeCanvas(W, H);
  const [ec, ectx] = makeCanvas(W, H);
  const rnd = seeded(opts.seed);

  ctx.fillStyle = opts.wallRgb;
  ctx.fillRect(0, 0, W, H);
  hctx.fillStyle = '#c8c8c8';
  hctx.fillRect(0, 0, W, H);
  ectx.fillStyle = '#000000';
  ectx.fillRect(0, 0, W, H);

  // Subtle vertical rain/weather grime on concrete/tile
  for (let i = 0; i < 65; i++) {
    const gx = rnd() * W;
    const gw = 4 + rnd() * 20;
    const alpha = 0.015 + rnd() * 0.03;
    ctx.fillStyle = rnd() > 0.5 ? `rgba(255,255,255,${alpha})` : `rgba(20,24,30,${alpha})`;
    ctx.fillRect(gx, 0, gw, H);
  }

  const bw = W / opts.bays;
  const fh = H / opts.floors;

  for (let f = 0; f < opts.floors; f++) {
    const fy = f * fh;

    // Horizontal spandrel/floor stripe (maroon band in gaokao_static_thumb.jpg & nseac.jpg)
    if (opts.bandRgb) {
      ctx.fillStyle = opts.bandRgb;
      ctx.fillRect(0, fy + fh * 0.04, W, fh * 0.14);
      hctx.fillStyle = '#e0e0e0';
      hctx.fillRect(0, fy + fh * 0.04, W, fh * 0.14);
    }
    if (opts.spandrelRgb) {
      ctx.fillStyle = opts.spandrelRgb;
      ctx.fillRect(0, fy, W, fh * 0.06);
      hctx.fillStyle = '#f2f2f2';
      hctx.fillRect(0, fy, W, fh * 0.06);
    }

    for (let b = 0; b < opts.bays; b++) {
      const bx = b * bw;
      const ww = bw * opts.winW;
      const wh = fh * opts.winH;
      const wx = bx + (bw - ww) * 0.5;
      const wy = fy + fh * (opts.bandRgb ? 0.25 : 0.22);

      // Recessed dark window glass w/ subtle sky reflection gradient
      const grad = ctx.createLinearGradient(wx, wy, wx, wy + wh);
      const darkShift = (rnd() - 0.5) * 14;
      grad.addColorStop(0, `rgb(${44 + darkShift},${64 + darkShift},${84 + darkShift})`);
      grad.addColorStop(0.55, `rgb(${26 + darkShift},${38 + darkShift},${50 + darkShift})`);
      grad.addColorStop(1, `rgb(${36 + darkShift},${48 + darkShift},${60 + darkShift})`);
      ctx.fillStyle = grad;
      ctx.fillRect(wx, wy, ww, wh);

      // Slight interior curtain hint
      if (rnd() > 0.45) {
        ctx.fillStyle = `rgba(210, 214, 218, ${0.12 + rnd() * 0.16})`;
        ctx.fillRect(wx + 2, wy + 2, ww * (0.18 + rnd() * 0.25), wh - 4);
      }

      // White aluminum window frame & 3x2 mullions (matches gaokao_static_thumb.jpg)
      const mul = opts.mullionRgb || '#e4e7eb';
      ctx.strokeStyle = mul;
      ctx.lineWidth = Math.max(2, bw * 0.032);
      ctx.strokeRect(wx, wy, ww, wh);
      ctx.lineWidth = Math.max(1.5, bw * 0.02);
      ctx.beginPath();
      ctx.moveTo(wx + ww / 3, wy); ctx.lineTo(wx + ww / 3, wy + wh);
      ctx.moveTo(wx + (ww * 2) / 3, wy); ctx.lineTo(wx + (ww * 2) / 3, wy + wh);
      ctx.moveTo(wx, wy + wh * 0.52); ctx.lineTo(wx + ww, wy + wh * 0.52);
      ctx.stroke();

      // Depth recess for normal map
      hctx.fillStyle = '#383838';
      hctx.fillRect(wx, wy, ww, wh);
      hctx.strokeStyle = '#f5f5f5';
      hctx.lineWidth = 3;
      hctx.strokeRect(wx - 2, wy - 2, ww + 4, wh + 4);

      // Dorm balcony railing band
      if (opts.balcony) {
        const railY = wy + wh * 0.62;
        ctx.fillStyle = 'rgba(220, 224, 228, 0.72)';
        ctx.fillRect(bx + bw * 0.06, railY, bw * 0.88, fh * 0.26);
        ctx.strokeStyle = '#9aa1a8';
        ctx.lineWidth = 2;
        for (let rx = bx + bw * 0.1; rx < bx + bw * 0.92; rx += 7) {
          ctx.beginPath();
          ctx.moveTo(rx, railY); ctx.lineTo(rx, railY + fh * 0.26);
          ctx.stroke();
        }
        // Dark overhang loggia shadow at top of bay
        ctx.fillStyle = 'rgba(18, 22, 26, 0.35)';
        ctx.fillRect(bx + bw * 0.06, fy + fh * 0.1, bw * 0.88, fh * 0.12);
      }

      // Warm interior window lights at dawn/dusk
      if (rnd() < (opts.litRatio ?? 0.32)) {
        const warm = rnd() > 0.3 ? 'rgba(255, 220, 155, 0.92)' : 'rgba(235, 240, 255, 0.78)';
        ectx.fillStyle = warm;
        ectx.fillRect(wx + 3, wy + 3, ww - 6, wh - 6);
      }
    }
  }

  if (opts.verticalRib) {
    for (let x = 0; x < W; x += 8) {
      ctx.fillStyle = 'rgba(255,255,255,0.06)';
      ctx.fillRect(x, 0, 2, H);
      ctx.fillStyle = 'rgba(0,0,0,0.05)';
      ctx.fillRect(x + 2, 0, 2, H);
    }
  }

  const map = finishTex(c, opts.aniso, true);
  const normalMap = makeNormalFromHeight(hc, 2.0);
  normalMap.anisotropy = opts.aniso;
  const emissiveMap = finishTex(ec, opts.aniso, true);
  return { map, normalMap, emissiveMap };
}

function createPlazaDiamondTex(aniso: number) {
  // Exact geometric paving motif from gaokao_static_thumb.jpg!
  const S = 512;
  const [c, ctx] = makeCanvas(S, S);
  const [hc, hctx] = makeCanvas(S, S);
  ctx.fillStyle = '#ddd0b3';
  ctx.fillRect(0, 0, S, S);
  hctx.fillStyle = '#c8c8c8';
  hctx.fillRect(0, 0, S, S);

  // Subtle beige sandstone tile grid
  const rnd = seeded(77);
  for (let y = 0; y < S; y += 32) {
    for (let x = 0; x < S; x += 32) {
      const d = (rnd() - 0.5) * 14;
      ctx.fillStyle = `rgb(${220 + d},${205 + d},${175 + d})`;
      ctx.fillRect(x + 1, y + 1, 30, 30);
    }
  }
  hctx.strokeStyle = '#606060';
  hctx.lineWidth = 2;
  for (let k = 0; k <= S; k += 32) {
    hctx.beginPath(); hctx.moveTo(k, 0); hctx.lineTo(k, S); hctx.stroke();
    hctx.beginPath(); hctx.moveTo(0, k); hctx.lineTo(S, k); hctx.stroke();
  }

  // Diagonal terracotta bands + crisp sky-blue diamond inlays
  ctx.strokeStyle = '#b4745c';
  ctx.lineWidth = 26;
  ctx.beginPath();
  ctx.moveTo(0, 0); ctx.lineTo(S, S);
  ctx.moveTo(S, 0); ctx.lineTo(0, S);
  ctx.moveTo(0, S / 2); ctx.lineTo(S, S / 2);
  ctx.moveTo(S / 2, 0); ctx.lineTo(S / 2, S);
  ctx.stroke();

  const drawDiamond = (cx: number, cy: number, r: number) => {
    ctx.fillStyle = '#6fa2c3';
    ctx.beginPath();
    ctx.moveTo(cx, cy - r); ctx.lineTo(cx + r, cy);
    ctx.lineTo(cx, cy + r); ctx.lineTo(cx - r, cy);
    ctx.closePath();
    ctx.fill();
  };
  drawDiamond(S * 0.25, S * 0.25, 22);
  drawDiamond(S * 0.75, S * 0.25, 22);
  drawDiamond(S * 0.25, S * 0.75, 22);
  drawDiamond(S * 0.75, S * 0.75, 22);
  drawDiamond(S * 0.5, S * 0.5, 28);

  return {
    map: finishTex(c, aniso, true),
    normalMap: makeNormalFromHeight(hc, 1.3),
  };
}

function createTrackTex(aniso: number) {
  const W = 1024;
  const H = 1024;
  const [c, ctx] = makeCanvas(W, H);
  // Base terracotta-red EPDM rubberized surface
  ctx.fillStyle = '#8b3e33';
  ctx.fillRect(0, 0, W, H);
  const rnd = seeded(204);
  for (let i = 0; i < 6500; i++) {
    const a = 0.05 + rnd() * 0.08;
    ctx.fillStyle = rnd() > 0.5 ? `rgba(255,190,170,${a})` : `rgba(60,20,15,${a})`;
    ctx.fillRect(rnd() * W, rnd() * H, 2, 2);
  }
  // White lane lines mapped cleanly onto stadium oval
  ctx.strokeStyle = 'rgba(246,248,250,0.9)';
  ctx.lineWidth = 4;
  for (let lane = 0; lane <= 8; lane++) {
    const pad = 28 + lane * 26;
    const rx = W / 2 - pad;
    const straight = H * 0.34;
    const ry = straight / 2;
    ctx.beginPath();
    ctx.arc(W / 2, H / 2 - ry, rx, Math.PI, 0, false);
    ctx.lineTo(W / 2 + rx, H / 2 + ry);
    ctx.arc(W / 2, H / 2 + ry, rx, 0, Math.PI, false);
    ctx.closePath();
    ctx.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = aniso;
  return t;
}

function createTurfTex(aniso: number) {
  const W = 512;
  const H = 1024;
  const [c, ctx] = makeCanvas(W, H);
  const stripes = 14;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#4d7c3f' : '#588948';
    ctx.fillRect(0, (i * H) / stripes, W, H / stripes + 1);
  }
  const rnd = seeded(99);
  for (let i = 0; i < 4500; i++) {
    ctx.fillStyle = rnd() > 0.5 ? 'rgba(255,255,255,0.035)' : 'rgba(20,38,16,0.05)';
    ctx.fillRect(rnd() * W, rnd() * H, 3, 2);
  }
  // Regulation soccer markings
  ctx.strokeStyle = 'rgba(250,252,250,0.92)';
  ctx.lineWidth = 5;
  ctx.strokeRect(20, 22, W - 40, H - 44);
  ctx.beginPath();
  ctx.moveTo(20, H / 2); ctx.lineTo(W - 20, H / 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(W / 2, H / 2, 74, 0, Math.PI * 2);
  ctx.stroke();
  // Penalty boxes
  ctx.strokeRect(W / 2 - 140, 22, 280, 130);
  ctx.strokeRect(W / 2 - 64, 22, 128, 48);
  ctx.strokeRect(W / 2 - 140, H - 152, 280, 130);
  ctx.strokeRect(W / 2 - 64, H - 70, 128, 48);

  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = aniso;
  return t;
}

function createCourtTex(
  bg: string,
  paint: string,
  cols: number,
  rows: number,
  kind: 'basketball' | 'tennis' | 'volleyball',
  aniso: number
) {
  const W = 512;
  const H = 512;
  const [c, ctx] = makeCanvas(W, H);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);
  const rnd = seeded(303 + cols * 7);
  for (let i = 0; i < 2000; i++) {
    ctx.fillStyle = rnd() > 0.5 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.04)';
    ctx.fillRect(rnd() * W, rnd() * H, 2, 2);
  }
  const cw = W / cols;
  const ch = H / rows;
  const m = 18;
  for (let r = 0; r < rows; r++) {
    for (let col = 0; col < cols; col++) {
      const x = col * cw + m;
      const y = r * ch + m;
      const w = cw - m * 2;
      const h = ch - m * 2;
      ctx.strokeStyle = 'rgba(248,250,252,0.92)';
      ctx.lineWidth = 4;
      if (kind === 'basketball') {
        // Vertical court inside cell
        ctx.fillStyle = paint;
        ctx.fillRect(x, y, w, h);
        ctx.fillStyle = bg;
        ctx.fillRect(x + 6, y + 6, w - 12, h - 12);
        // Keys & center circle
        ctx.fillStyle = paint;
        ctx.beginPath(); ctx.arc(x + w / 2, y + h / 2, Math.min(w, h) * 0.13, 0, Math.PI * 2); ctx.fill();
        ctx.fillRect(x + w * 0.34, y + 6, w * 0.32, h * 0.18);
        ctx.fillRect(x + w * 0.34, y + h - 6 - h * 0.18, w * 0.32, h * 0.18);
        ctx.strokeRect(x + 6, y + 6, w - 12, h - 12);
        ctx.beginPath(); ctx.moveTo(x + 6, y + h / 2); ctx.lineTo(x + w - 6, y + h / 2); ctx.stroke();
        ctx.beginPath(); ctx.arc(x + w / 2, y + h / 2, Math.min(w, h) * 0.13, 0, Math.PI * 2); ctx.stroke();
        // 3-pt arcs
        ctx.beginPath(); ctx.arc(x + w / 2, y + 18, w * 0.38, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
        ctx.beginPath(); ctx.arc(x + w / 2, y + h - 18, w * 0.38, 1.15 * Math.PI, 1.85 * Math.PI); ctx.stroke();
      } else if (kind === 'tennis') {
        ctx.fillStyle = paint;
        ctx.fillRect(x, y, w, h);
        ctx.strokeRect(x + 6, y + 6, w - 12, h - 12);
        ctx.beginPath(); ctx.moveTo(x + 6, y + h / 2); ctx.lineTo(x + w - 6, y + h / 2); ctx.stroke();
        ctx.strokeRect(x + w * 0.18, y + h * 0.25, w * 0.64, h * 0.5);
        ctx.beginPath(); ctx.moveTo(x + w / 2, y + h * 0.25); ctx.lineTo(x + w / 2, y + h * 0.75); ctx.stroke();
      } else {
        ctx.fillStyle = paint;
        ctx.fillRect(x, y, w, h);
        ctx.strokeRect(x + 12, y + 14, w - 24, h - 28);
        ctx.beginPath(); ctx.moveTo(x + 12, y + h / 2); ctx.lineTo(x + w - 12, y + h / 2); ctx.stroke();
      }
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = aniso;
  return t;
}

function createAsphaltTex(aniso: number) {
  const S = 256;
  const [c, ctx] = makeCanvas(S, S);
  const [hc, hctx] = makeCanvas(S, S);
  const [rc, rctx] = makeCanvas(S, S);
  ctx.fillStyle = '#40454b';
  ctx.fillRect(0, 0, S, S);
  hctx.fillStyle = '#808080';
  hctx.fillRect(0, 0, S, S);
  rctx.fillStyle = '#cfcfcf';
  rctx.fillRect(0, 0, S, S);
  const rnd = seeded(555);
  for (let i = 0; i < 6500; i++) {
    const v = 56 + Math.round((rnd() - 0.5) * 18);
    ctx.fillStyle = `rgb(${v},${v + 2},${v + 4})`;
    ctx.fillRect(rnd() * S, rnd() * S, 2, 2);
    const hv = 104 + Math.round(rnd() * 48);
    hctx.fillStyle = `rgb(${hv},${hv},${hv})`;
    hctx.fillRect(rnd() * S, rnd() * S, 2, 2);
    const rv = 188 + Math.round((rnd() - 0.5) * 44);
    rctx.fillStyle = `rgb(${rv},${rv},${rv})`;
    rctx.fillRect(rnd() * S, rnd() * S, 2, 2);
  }
  return {
    map: finishTex(c, aniso, true),
    normalMap: makeNormalFromHeight(hc, 0.72),
    roughnessMap: finishTex(rc, aniso, false),
  };
}

function createAsphaltLaneTex(aniso: number) {
  const S = 256;
  const [c, ctx] = makeCanvas(S, S);
  const [hc, hctx] = makeCanvas(S, S);
  const [rc, rctx] = makeCanvas(S, S);
  ctx.fillStyle = '#3d4248';
  ctx.fillRect(0, 0, S, S);
  hctx.fillStyle = '#808080';
  hctx.fillRect(0, 0, S, S);
  rctx.fillStyle = '#d4d4d4';
  rctx.fillRect(0, 0, S, S);
  const rnd = seeded(557);
  for (let i = 0; i < 6500; i++) {
    const v = 55 + Math.round((rnd() - 0.5) * 16);
    ctx.fillStyle = `rgb(${v},${v + 2},${v + 4})`;
    ctx.fillRect(rnd() * S, rnd() * S, 2, 2);
    const hv = 106 + Math.round(rnd() * 44);
    hctx.fillStyle = `rgb(${hv},${hv},${hv})`;
    hctx.fillRect(rnd() * S, rnd() * S, 2, 2);
    const rv = 198 + Math.round((rnd() - 0.5) * 38);
    rctx.fillStyle = `rgb(${rv},${rv},${rv})`;
    rctx.fillRect(rnd() * S, rnd() * S, 2, 2);
  }
  // Subtle dark wheel-wear tracks (slightly lower roughness = polished tire ruts catching dusk sky & lamps)
  ctx.fillStyle = 'rgba(24,26,30,0.24)';
  ctx.fillRect(S * 0.23, 0, 26, S);
  ctx.fillRect(S * 0.67, 0, 26, S);
  rctx.fillStyle = 'rgba(130,130,130,0.58)';
  rctx.fillRect(S * 0.23, 0, 26, S);
  rctx.fillRect(S * 0.67, 0, 26, S);
  // Subtle hairline weathered tar crack
  ctx.strokeStyle = 'rgba(22,24,28,0.32)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(42, 0); ctx.lineTo(54, 78); ctx.lineTo(48, 160); ctx.lineTo(60, 256);
  ctx.stroke();
  // Crisp edge shoulder lines & center dashed yellow line
  ctx.fillStyle = 'rgba(238,238,232,0.80)';
  ctx.fillRect(6, 0, 6, S);
  ctx.fillRect(S - 12, 0, 6, S);
  ctx.fillStyle = 'rgba(242,216,138,0.84)';
  ctx.fillRect(S / 2 - 3.5, 18, 7, 90);
  ctx.fillRect(S / 2 - 3.5, 146, 7, 90);
  // Slightly matte painted stripes
  rctx.fillStyle = 'rgba(180,180,180,0.85)';
  rctx.fillRect(6, 0, 6, S);
  rctx.fillRect(S - 12, 0, 6, S);
  rctx.fillRect(S / 2 - 3.5, 18, 7, 90);
  rctx.fillRect(S / 2 - 3.5, 146, 7, 90);
  return {
    map: finishTex(c, aniso, true),
    normalMap: makeNormalFromHeight(hc, 0.78),
    roughnessMap: finishTex(rc, aniso, false),
  };
}

function createStoneMasonryTex(aniso: number) {
  const S = 256;
  const [c, ctx] = makeCanvas(S, S);
  const [hc, hctx] = makeCanvas(S, S);
  ctx.fillStyle = '#6f6c64';
  ctx.fillRect(0, 0, S, S);
  hctx.fillStyle = '#404040';
  hctx.fillRect(0, 0, S, S);
  const rnd = seeded(611);
  const rows = 8;
  const rh = S / rows;
  for (let r = 0; r < rows; r++) {
    let x = (r % 2) * -18;
    while (x < S) {
      const bw = 28 + Math.round(rnd() * 24);
      const tone = 128 + Math.round((rnd() - 0.5) * 42);
      ctx.fillStyle = `rgb(${tone + 4},${tone + 2},${tone - 6})`;
      ctx.fillRect(x + 2, r * rh + 2, bw - 3, rh - 3);
      const hv = 140 + Math.round(rnd() * 80);
      hctx.fillStyle = `rgb(${hv},${hv},${hv})`;
      hctx.fillRect(x + 2, r * rh + 2, bw - 3, rh - 3);
      x += bw;
    }
  }
  return { map: finishTex(c, aniso, true), normalMap: makeNormalFromHeight(hc, 1.8) };
}

function createBronzeLouverTex(aniso: number) {
  const S = 256;
  const [c, ctx] = makeCanvas(S, S);
  const [hc, hctx] = makeCanvas(S, S);
  ctx.fillStyle = '#5c3f34';
  ctx.fillRect(0, 0, S, S);
  hctx.fillStyle = '#555555';
  hctx.fillRect(0, 0, S, S);
  // Perforated horizontal slat rows + crisp vertical frame rails (gaokao_1551083269_full.jpg)
  for (let y = 0; y < S; y += 8) {
    ctx.fillStyle = 'rgba(20,12,10,0.48)';
    ctx.fillRect(0, y, S, 3);
    ctx.fillStyle = 'rgba(195,152,122,0.22)';
    ctx.fillRect(0, y + 3, S, 2);
    hctx.fillStyle = '#d8d8d8';
    hctx.fillRect(0, y + 3, S, 4);
  }
  for (let x = 0; x <= S; x += 64) {
    ctx.fillStyle = '#472e26';
    ctx.fillRect(x - 3, 0, 6, S);
    ctx.fillStyle = 'rgba(220,175,140,0.18)';
    ctx.fillRect(x + 3, 0, 2, S);
  }
  for (let y = 0; y <= S; y += 64) {
    ctx.fillStyle = '#442b23';
    ctx.fillRect(0, y - 3, S, 6);
  }
  return { map: finishTex(c, aniso, true), normalMap: makeNormalFromHeight(hc, 1.4) };
}

function createHedgeTex(palette: string[], seed: number, aniso: number) {
  const S = 256;
  const [c, ctx] = makeCanvas(S, S);
  const [hc, hctx] = makeCanvas(S, S);
  const rnd = seeded(seed);
  ctx.fillStyle = palette[0];
  ctx.fillRect(0, 0, S, S);
  hctx.fillStyle = '#606060';
  hctx.fillRect(0, 0, S, S);
  for (let i = 0; i < 1800; i++) {
    const x = rnd() * S;
    const y = rnd() * S;
    const r = 3 + rnd() * 6;
    ctx.fillStyle = palette[Math.floor(rnd() * palette.length)];
    ctx.beginPath();
    ctx.ellipse(x, y, r, r * 0.72, rnd() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
    const hv = 80 + Math.round(rnd() * 140);
    hctx.fillStyle = `rgb(${hv},${hv},${hv})`;
    hctx.fillRect(x - 2, y - 2, 4, 4);
  }
  return { map: finishTex(c, aniso, true), normalMap: makeNormalFromHeight(hc, 1.6) };
}

function createConcreteTex(rgb: [number, number, number], aniso: number, streaks = true) {
  const S = 256;
  const [c, ctx] = makeCanvas(S, S);
  const [hc, hctx] = makeCanvas(S, S);
  ctx.fillStyle = `rgb(${rgb[0]},${rgb[1]},${rgb[2]})`;
  ctx.fillRect(0, 0, S, S);
  hctx.fillStyle = '#888888';
  hctx.fillRect(0, 0, S, S);
  const rnd = seeded(808 + rgb[0]);
  for (let i = 0; i < 3200; i++) {
    const d = (rnd() - 0.5) * 26;
    ctx.fillStyle = `rgb(${Math.min(255, Math.max(0, rgb[0] + d))},${Math.min(255, Math.max(0, rgb[1] + d))},${Math.min(255, Math.max(0, rgb[2] + d))})`;
    ctx.fillRect(rnd() * S, rnd() * S, 3, 3);
    const hv = Math.round(110 + (rnd() - 0.5) * 60);
    hctx.fillStyle = `rgb(${hv},${hv},${hv})`;
    hctx.fillRect(rnd() * S, rnd() * S, 3, 3);
  }
  if (streaks) {
    // Board-formed seams
    ctx.strokeStyle = 'rgba(0,0,0,0.08)';
    ctx.lineWidth = 2;
    for (let y = 0; y < S; y += 64) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(S, y); ctx.stroke();
    }
    const g = ctx.createLinearGradient(0, 0, 0, S);
    g.addColorStop(0, 'rgba(0,0,0,0.04)');
    g.addColorStop(0.75, 'rgba(0,0,0,0)');
    g.addColorStop(1, 'rgba(22,30,22,0.18)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, S, S);
  }
  return { map: finishTex(c, aniso, true), normalMap: makeNormalFromHeight(hc, 1.1) };
}

function createRibbedTex(bg: string, ribA: string, ribB: string, step: number, aniso: number) {
  const S = 256;
  const [c, ctx] = makeCanvas(S, S);
  const [hc, hctx] = makeCanvas(S, S);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, S, S);
  hctx.fillStyle = '#808080';
  hctx.fillRect(0, 0, S, S);
  for (let x = 0; x < S; x += step) {
    ctx.fillStyle = ribA;
    ctx.fillRect(x, 0, Math.max(1, step * 0.3), S);
    ctx.fillStyle = ribB;
    ctx.fillRect(x + step * 0.3, 0, Math.max(1, step * 0.2), S);
    hctx.fillStyle = '#e0e0e0';
    hctx.fillRect(x, 0, Math.max(1, step * 0.35), S);
    hctx.fillStyle = '#404040';
    hctx.fillRect(x + step * 0.5, 0, Math.max(1, step * 0.35), S);
  }
  return { map: finishTex(c, aniso, true), normalMap: makeNormalFromHeight(hc, 1.8) };
}

function createSolarTex(aniso: number) {
  const S = 256;
  const [c, ctx] = makeCanvas(S, S);
  ctx.fillStyle = '#0e1928';
  ctx.fillRect(0, 0, S, S);
  const cols = 8;
  const rows = 4;
  ctx.strokeStyle = '#6c859e';
  ctx.lineWidth = 2;
  for (let x = 0; x <= S; x += S / cols) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, S); ctx.stroke();
  }
  for (let y = 0; y <= S; y += S / rows) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(S, y); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(180,205,230,0.22)';
  ctx.lineWidth = 1;
  for (let x = 8; x < S; x += 16) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, S); ctx.stroke();
  }
  return finishTex(c, aniso, true);
}

export function createPbrLibrary(aniso: number): PbrMaterialSet {
  // 1. Maroon glazed ceramic tile (gaokao_static_thumb.jpg fine mosaic scale!)
  const maroon = createTiledTexture([84, 34, 40], [54, 22, 26], 16, 24, 18, 11, aniso, 1.1);
  maroon.map.repeat.set(3.5, 3.0);
  maroon.normalMap.repeat.set(3.5, 3.0);
  const maroonTile = new THREE.MeshStandardMaterial({
    map: maroon.map,
    normalMap: maroon.normalMap,
    normalScale: new THREE.Vector2(0.32, 0.32),
    roughness: 0.38,
    metalness: 0.08,
  });

  // 2. White square cornice tile (calibrated albedo so sunlit highlights never clip flat white)
  const whiteGrid = createTiledTexture([212, 213, 216], [164, 167, 172], 16, 16, 10, 22, aniso, 1.0);
  whiteGrid.map.repeat.set(2.5, 2.5);
  whiteGrid.normalMap.repeat.set(2.5, 2.5);
  const whiteCornice = new THREE.MeshStandardMaterial({
    map: whiteGrid.map,
    normalMap: whiteGrid.normalMap,
    normalScale: new THREE.Vector2(0.32, 0.32),
    roughness: 0.56,
    metalness: 0.03,
    envMapIntensity: 0.36,
  });

  // 3. Smooth cool grey cladding panels (gaokao_1551083269_full.jpg!)
  const greyPanel = createTiledTexture([178, 183, 190], [140, 146, 154], 8, 12, 8, 29, aniso, 0.55);
  greyPanel.map.repeat.set(2.5, 2.5);
  greyPanel.normalMap.repeat.set(2.5, 2.5);
  const coolGreyWall = new THREE.MeshStandardMaterial({
    map: greyPanel.map,
    normalMap: greyPanel.normalMap,
    normalScale: new THREE.Vector2(0.24, 0.24),
    roughness: 0.58,
    metalness: 0.08,
  });

  // 4. Modular facades with crisp night emissive masks
  const windowGlowMats: THREE.MeshStandardMaterial[] = [];
  const mkFacadeMat = (f: ReturnType<typeof createFacadeSet>, rough = 0.56, metal = 0.14) => {
    const m = new THREE.MeshStandardMaterial({
      map: f.map,
      normalMap: f.normalMap,
      normalScale: new THREE.Vector2(0.55, 0.55),
      roughness: rough,
      metalness: metal,
      emissive: new THREE.Color(0xffe1b0),
      emissiveMap: f.emissiveMap,
      emissiveIntensity: 0,
    });
    windowGlowMats.push(m);
    return m;
  };

  const teachingFacade = mkFacadeMat(
    createFacadeSet({
      wallRgb: '#b4bac0', bandRgb: '#5a232a', spandrelRgb: '#e8eaed',
      bays: 6, floors: 5, winW: 0.62, winH: 0.52, verticalRib: false, seed: 101, aniso, litRatio: 0.42,
    }),
    0.48, 0.16
  );

  const dormFacade = mkFacadeMat(
    createFacadeSet({
      wallRgb: '#cfc9bf', spandrelRgb: '#eae6de',
      bays: 6, floors: 6, winW: 0.72, winH: 0.60, balcony: true, seed: 202, aniso, litRatio: 0.36,
    }),
    0.66, 0.06
  );

  const dormBlueFacade = mkFacadeMat(
    createFacadeSet({
      wallRgb: '#bdc8d2', bandRgb: '#6f859c', spandrelRgb: '#eef0f2',
      bays: 6, floors: 6, winW: 0.76, winH: 0.62, balcony: true, seed: 209, aniso, litRatio: 0.36,
    }),
    0.64, 0.08
  );

  const dormEastFacade = mkFacadeMat(
    createFacadeSet({
      wallRgb: '#cbc5bc', bandRgb: '#72383c', spandrelRgb: '#ece8e0',
      bays: 6, floors: 6, winW: 0.76, winH: 0.64, balcony: true, seed: 215, aniso, litRatio: 0.38,
    }),
    0.62, 0.06
  );

  const coralEnd = createTiledTexture([188, 92, 82], [142, 68, 60], 12, 18, 16, 33, aniso, 1.0);
  coralEnd.map.repeat.set(3.0, 2.5);
  coralEnd.normalMap.repeat.set(3.0, 2.5);
  const coralEndWall = new THREE.MeshStandardMaterial({
    map: coralEnd.map,
    normalMap: coralEnd.normalMap,
    normalScale: new THREE.Vector2(0.32, 0.32),
    roughness: 0.52,
    metalness: 0.04,
  });

  const academicRedFacade = mkFacadeMat(
    createFacadeSet({
      wallRgb: '#b8b1a9', bandRgb: '#7c3f38', spandrelRgb: '#e6e2dc',
      bays: 6, floors: 5, winW: 0.60, winH: 0.52, seed: 225, aniso, litRatio: 0.32,
    }),
    0.60, 0.08
  );

  const towerFacade = mkFacadeMat(
    createFacadeSet({
      wallRgb: '#cfd5dc', spandrelRgb: '#f1f3f5', mullionRgb: '#dce2e8',
      bays: 8, floors: 14, winW: 0.78, winH: 0.56, seed: 303, aniso, litRatio: 0.44,
    }),
    0.34, 0.32
  );

  const cityFacade = mkFacadeMat(
    createFacadeSet({
      wallRgb: '#dfd2b4', spandrelRgb: '#f0e7d4',
      bays: 5, floors: 10, winW: 0.62, winH: 0.54, balcony: true, seed: 401, aniso, litRatio: 0.3,
    }),
    0.68, 0.06
  );

  // Warm champagne-beige / greige Qianjiang residential high-rises (matching real stadium & basketball photos!)
  const cityDarkFacade = mkFacadeMat(
    createFacadeSet({
      wallRgb: '#c8b9a3', bandRgb: '#6f5c4e', spandrelRgb: '#eae1d2',
      bays: 5, floors: 12, winW: 0.70, winH: 0.58, balcony: true, seed: 402, aniso, litRatio: 0.34,
    }),
    0.64, 0.08
  );

  // 5. Perforated bronze louver (gaokao_1551083269_full.jpg!)
  const bronze = createBronzeLouverTex(aniso);
  bronze.map.repeat.set(1.5, 2.5);
  bronze.normalMap.repeat.set(1.5, 2.5);
  const bronzeLouver = new THREE.MeshStandardMaterial({
    map: bronze.map,
    normalMap: bronze.normalMap,
    normalScale: new THREE.Vector2(0.85, 0.85),
    roughness: 0.44,
    metalness: 0.48,
  });

  // 6. Library vertical aluminum fin curtain (nseac.jpg!)
  const libFin = createRibbedTex('#b4bcc4', 'rgba(255,255,255,0.34)', 'rgba(35,48,64,0.42)', 10, aniso);
  const libraryLouver = new THREE.MeshStandardMaterial({
    map: libFin.map,
    normalMap: libFin.normalMap,
    normalScale: new THREE.Vector2(1.0, 1.0),
    roughness: 0.38,
    metalness: 0.48,
  });

  const glassCurtain = new THREE.MeshPhysicalMaterial({
    color: 0x264861,
    roughness: 0.08,
    metalness: 0.78,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
    envMapIntensity: 2.25,
    transparent: true,
    opacity: 0.90,
  });

  const glassAtrium = new THREE.MeshPhysicalMaterial({
    color: 0x162939,
    roughness: 0.12,
    metalness: 0.72,
    clearcoat: 0.9,
    clearcoatRoughness: 0.06,
    envMapIntensity: 2.0,
  });

  const concWall = createConcreteTex([206, 206, 202], aniso, false);
  const concreteFlat = new THREE.MeshStandardMaterial({
    map: concWall.map, normalMap: concWall.normalMap, roughness: 0.86, metalness: 0.02,
  });

  const roofTex = createConcreteTex([160, 158, 150], aniso, false);
  const concreteRoof = new THREE.MeshStandardMaterial({
    map: roofTex.map, normalMap: roofTex.normalMap, roughness: 0.90, metalness: 0.02,
  });

  const retTex = createConcreteTex([168, 165, 156], aniso, true);
  const retainingWall = new THREE.MeshStandardMaterial({
    map: retTex.map, normalMap: retTex.normalMap, roughness: 0.88, metalness: 0.03,
  });

  const blueRib = createRibbedTex('#5f87b8', 'rgba(255,255,255,0.2)', 'rgba(20,40,72,0.25)', 12, aniso);
  const blueMetalRoof = new THREE.MeshStandardMaterial({
    map: blueRib.map, normalMap: blueRib.normalMap, roughness: 0.38, metalness: 0.48,
  });

  const solarPanel = new THREE.MeshStandardMaterial({
    map: createSolarTex(aniso), roughness: 0.18, metalness: 0.45,
  });

  const darkRoofMetal = new THREE.MeshStandardMaterial({
    color: 0x3b4048, roughness: 0.56, metalness: 0.36,
  });

  const granTex = createConcreteTex([74, 78, 84], aniso, false);
  const graniteMonument = new THREE.MeshStandardMaterial({
    map: granTex.map, normalMap: granTex.normalMap, roughness: 0.32, metalness: 0.12,
  });

  // Realistic stacked tan/buff/grey-brown masonry gate piers matching nseac.jpg
  const [pc, pctx] = makeCanvas(256, 256);
  const [phc, phctx] = makeCanvas(256, 256);
  const prnd = seeded(712);
  pctx.fillStyle = '#4c4640';
  pctx.fillRect(0, 0, 256, 256);
  phctx.fillStyle = '#383838';
  phctx.fillRect(0, 0, 256, 256);
  for (let row = 0; row < 14; row++) {
    const ry = row * (256 / 14);
    const rh = 256 / 14 - 2.5;
    const isLight = row % 2 === 0;
    let rx = (row % 2) * -22;
    while (rx < 256) {
      const rw = 44 + Math.round(prnd() * 34);
      const j = Math.round((prnd() - 0.5) * 18);
      if (isLight) {
        pctx.fillStyle = `rgb(${178 + j},${158 + j},${128 + j})`;
      } else {
        pctx.fillStyle = `rgb(${98 + j},${88 + j},${78 + j})`;
      }
      pctx.fillRect(rx + 1, ry + 1, rw - 2, rh);
      const hv = isLight ? 185 + (j % 20) : 135 + (j % 20);
      phctx.fillStyle = `rgb(${hv},${hv},${hv})`;
      phctx.fillRect(rx + 1, ry + 1, rw - 2, rh);
      rx += rw;
    }
  }
  const stripedPier = new THREE.MeshStandardMaterial({
    map: finishTex(pc, aniso, true),
    normalMap: makeNormalFromHeight(phc, 1.5),
    normalScale: new THREE.Vector2(0.7, 0.7),
    roughness: 0.74,
    metalness: 0.03,
  });

  const steelRailing = new THREE.MeshStandardMaterial({
    color: 0xd0d6dc, roughness: 0.28, metalness: 0.78,
  });

  const pd = createPlazaDiamondTex(aniso);
  const plazaDiamond = new THREE.MeshStandardMaterial({
    map: pd.map, normalMap: pd.normalMap, roughness: 0.78, metalness: 0.02,
    polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2,
  });

  const pg = createTiledTexture([194, 189, 179], [160, 155, 145], 8, 8, 16, 66, aniso, 1.0);
  pg.map.repeat.set(6, 6);
  pg.normalMap.repeat.set(6, 6);
  const plazaGranite = new THREE.MeshStandardMaterial({
    map: pg.map, normalMap: pg.normalMap, roughness: 0.84, metalness: 0.02, envMapIntensity: 0.30,
    polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2,
  });

  const pt = createTiledTexture([166, 122, 92], [122, 86, 62], 6, 6, 14, 72, aniso, 1.0);
  pt.map.repeat.set(4, 2);
  pt.normalMap.repeat.set(4, 2);
  const plazaTerracotta = new THREE.MeshStandardMaterial({
    map: pt.map, normalMap: pt.normalMap, roughness: 0.84, metalness: 0.02, envMapIntensity: 0.28,
    polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -3,
  });

  const asp = createAsphaltTex(aniso);
  const asphaltRoad = new THREE.MeshStandardMaterial({
    map: asp.map, normalMap: asp.normalMap, roughnessMap: asp.roughnessMap, roughness: 1.0, metalness: 0.05, envMapIntensity: 0.52,
    polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2,
  });

  const aspLane = createAsphaltLaneTex(aniso);
  const asphaltLane = new THREE.MeshStandardMaterial({
    map: aspLane.map, normalMap: aspLane.normalMap, roughnessMap: aspLane.roughnessMap, roughness: 1.0, metalness: 0.05, envMapIntensity: 0.55,
    polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -3,
  });

  const curbTex = createConcreteTex([192, 190, 184], aniso, false);
  const curbStone = new THREE.MeshStandardMaterial({
    map: curbTex.map, normalMap: curbTex.normalMap, roughness: 0.82, metalness: 0.02,
  });

  const blackIronFence = new THREE.MeshStandardMaterial({
    color: 0x22262c, roughness: 0.42, metalness: 0.65,
  });

  const whiteRetTex = createConcreteTex([230, 232, 230], aniso, false);
  const whiteRetainingWall = new THREE.MeshStandardMaterial({
    map: whiteRetTex.map, normalMap: whiteRetTex.normalMap, normalScale: new THREE.Vector2(0.4, 0.4),
    roughness: 0.84, metalness: 0.02,
  });

  const stoneEmbTex = createStoneMasonryTex(aniso);
  stoneEmbTex.map.repeat.set(8, 2);
  stoneEmbTex.normalMap.repeat.set(8, 2);
  const stoneEmbankment = new THREE.MeshStandardMaterial({
    map: stoneEmbTex.map, normalMap: stoneEmbTex.normalMap, normalScale: new THREE.Vector2(0.9, 0.9),
    roughness: 0.92, metalness: 0.02,
  });

  const ghRib = createRibbedTex('rgba(205,226,232,0.58)', 'rgba(255,255,255,0.45)', 'rgba(130,170,185,0.35)', 16, aniso);
  const greenhouseGlass = new THREE.MeshStandardMaterial({
    map: ghRib.map, color: 0xcbe2e8, roughness: 0.18, metalness: 0.15,
    transparent: true, opacity: 0.72, side: THREE.DoubleSide,
  });

  const hGreen = createHedgeTex(['#2f5228', '#3c6632', '#4c793e', '#24401e'], 811, aniso);
  hGreen.map.repeat.set(3, 1);
  hGreen.normalMap.repeat.set(3, 1);
  const hedgeGreen = new THREE.MeshStandardMaterial({
    map: hGreen.map, normalMap: hGreen.normalMap, normalScale: new THREE.Vector2(0.9, 0.9),
    roughness: 0.94, metalness: 0.0,
  });

  const hBurg = createHedgeTex(['#52242d', '#692d38', '#7d3844', '#3f1c24'], 822, aniso);
  hBurg.map.repeat.set(3, 1);
  hBurg.normalMap.repeat.set(3, 1);
  const hedgeBurgundy = new THREE.MeshStandardMaterial({
    map: hBurg.map, normalMap: hBurg.normalMap, normalScale: new THREE.Vector2(0.9, 0.9),
    roughness: 0.92, metalness: 0.0,
  });

  const benchTex = createRibbedTex('#8c5f3b', 'rgba(205,155,105,0.2)', 'rgba(55,32,16,0.45)', 32, aniso);
  const woodBench = new THREE.MeshStandardMaterial({
    map: benchTex.map, normalMap: benchTex.normalMap, roughness: 0.72, metalness: 0.04,
  });

  const trussGrey = new THREE.MeshStandardMaterial({
    color: 0xc6cdd4, roughness: 0.36, metalness: 0.58,
  });

  const pottedPlant = new THREE.MeshStandardMaterial({
    color: 0x3b6e32, roughness: 0.88, metalness: 0.0,
  });

  const epdmTrack = new THREE.MeshStandardMaterial({
    map: createTrackTex(aniso), roughness: 0.86, metalness: 0.02,
    polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2,
  });

  const turfStripes = new THREE.MeshStandardMaterial({
    map: createTurfTex(aniso), roughness: 0.94, metalness: 0.0,
    polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -3,
  });

  const courtMint = new THREE.MeshStandardMaterial({
    map: createCourtTex('#6ca691', '#b66956', 3, 1, 'basketball', aniso),
    roughness: 0.78, metalness: 0.02,
    polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2,
  });
  const courtDark = new THREE.MeshStandardMaterial({
    map: createCourtTex('#3f6c58', '#52826c', 1, 3, 'basketball', aniso),
    roughness: 0.78, metalness: 0.02,
    polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2,
  });
  const courtTennis = new THREE.MeshStandardMaterial({
    map: createCourtTex('#5f8f74', '#a46453', 2, 2, 'tennis', aniso),
    roughness: 0.80, metalness: 0.02,
    polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2,
  });
  const courtVolley = new THREE.MeshStandardMaterial({
    map: createCourtTex('#a46453', '#5f8f74', 2, 1, 'volleyball', aniso),
    roughness: 0.80, metalness: 0.02,
    polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2,
  });

  const barkTex = createConcreteTex([88, 72, 56], aniso, true);
  const bark = new THREE.MeshStandardMaterial({
    map: barkTex.map, normalMap: barkTex.normalMap, roughness: 0.95, metalness: 0.0,
  });

  const greenRoof = new THREE.MeshStandardMaterial({
    color: 0x5c7549, roughness: 0.94, metalness: 0.0,
  });

  // Alpha-tested diamond chain-link fence mesh for basketball, tennis & volleyball courts
  const [clc, clctx] = makeCanvas(64, 64);
  clctx.clearRect(0, 0, 64, 64);
  clctx.strokeStyle = 'rgba(205,216,214,0.88)';
  clctx.lineWidth = 3;
  clctx.beginPath();
  clctx.moveTo(0, 0); clctx.lineTo(64, 64);
  clctx.moveTo(64, 0); clctx.lineTo(0, 64);
  clctx.moveTo(-32, 32); clctx.lineTo(32, 96);
  clctx.moveTo(32, -32); clctx.lineTo(96, 32);
  clctx.moveTo(32, -32); clctx.lineTo(-32, 32);
  clctx.moveTo(96, 32); clctx.lineTo(32, 96);
  clctx.stroke();
  const clTex = finishTex(clc, aniso, true, 12, 5);
  const chainLinkMesh = new THREE.MeshStandardMaterial({
    map: clTex, alphaTest: 0.35, side: THREE.DoubleSide, roughness: 0.45, metalness: 0.65,
  });

  // Red/white diagonal safety stripes for Main Gate barrier boom arms
  const [bsc, bsctx] = makeCanvas(256, 32);
  bsctx.fillStyle = '#f2f3f5';
  bsctx.fillRect(0, 0, 256, 32);
  bsctx.fillStyle = '#d1342f';
  for (let x = -32; x < 288; x += 44) {
    bsctx.beginPath();
    bsctx.moveTo(x, 32); bsctx.lineTo(x + 22, 32); bsctx.lineTo(x + 38, 0); bsctx.lineTo(x + 16, 0);
    bsctx.closePath();
    bsctx.fill();
  }
  const barrierStripe = new THREE.MeshStandardMaterial({
    map: finishTex(bsc, aniso, true, 2, 1), roughness: 0.35, metalness: 0.08,
  });

  // Yellow/black diagonal hazard stripe curb for 叉车实训基地
  const [hzc, hzctx] = makeCanvas(256, 32);
  hzctx.fillStyle = '#e5b935';
  hzctx.fillRect(0, 0, 256, 32);
  hzctx.fillStyle = '#202428';
  for (let x = -32; x < 288; x += 44) {
    hzctx.beginPath();
    hzctx.moveTo(x, 32); hzctx.lineTo(x + 22, 32); hzctx.lineTo(x + 38, 0); hzctx.lineTo(x + 16, 0);
    hzctx.closePath();
    hzctx.fill();
  }
  const hazardCurb = new THREE.MeshStandardMaterial({
    map: finishTex(hzc, aniso, true, 4, 1), roughness: 0.72, metalness: 0.04,
  });

  const setNightFactor = (night: number) => {
    for (const m of windowGlowMats) {
      if (m.userData.dayEmissive === undefined) {
        m.userData.dayEmissive = m.emissiveIntensity;
        // Facades with baked window emissive maps glow brighter at night; white fascia signs stay restrained
        m.userData.nightBoost = m.emissiveMap && m.emissiveMap !== m.map ? 1.15 : 0.42;
      }
      const dayEi = m.userData.dayEmissive as number;
      const boost = m.userData.nightBoost as number;
      m.emissiveIntensity = dayEi + night * boost;
    }
  };

  // Calibrated per-material IBL hierarchy: matte stays rich & earthy while glass/metals glint
  maroonTile.envMapIntensity = 0.55;
  coolGreyWall.envMapIntensity = 0.36;
  coralEndWall.envMapIntensity = 0.34;
  bronzeLouver.envMapIntensity = 1.25;
  libraryLouver.envMapIntensity = 1.15;
  concreteFlat.envMapIntensity = 0.28;
  concreteRoof.envMapIntensity = 0.26;
  retainingWall.envMapIntensity = 0.24;
  blueMetalRoof.envMapIntensity = 1.25;
  solarPanel.envMapIntensity = 1.75;
  darkRoofMetal.envMapIntensity = 1.10;
  graniteMonument.envMapIntensity = 0.75;
  stripedPier.envMapIntensity = 0.28;
  steelRailing.envMapIntensity = 1.65;
  plazaDiamond.envMapIntensity = 0.32;
  curbStone.envMapIntensity = 0.28;
  blackIronFence.envMapIntensity = 1.25;
  whiteRetainingWall.envMapIntensity = 0.30;
  stoneEmbankment.envMapIntensity = 0.22;
  greenhouseGlass.envMapIntensity = 1.65;
  hedgeGreen.envMapIntensity = 0.20;
  hedgeBurgundy.envMapIntensity = 0.20;
  woodBench.envMapIntensity = 0.28;
  trussGrey.envMapIntensity = 1.15;
  pottedPlant.envMapIntensity = 0.22;
  epdmTrack.envMapIntensity = 0.28;
  turfStripes.envMapIntensity = 0.22;
  courtMint.envMapIntensity = 0.28;
  courtDark.envMapIntensity = 0.28;
  courtTennis.envMapIntensity = 0.28;
  courtVolley.envMapIntensity = 0.28;
  bark.envMapIntensity = 0.18;
  greenRoof.envMapIntensity = 0.22;
  chainLinkMesh.envMapIntensity = 1.15;
  barrierStripe.envMapIntensity = 0.45;
  hazardCurb.envMapIntensity = 0.28;
  for (const m of windowGlowMats) {
    m.envMapIntensity = m === towerFacade ? 1.05 : 0.52;
  }

  return {
    maroonTile,
    whiteCornice,
    coolGreyWall,
    teachingFacade,
    dormFacade,
    dormBlueFacade,
    dormEastFacade,
    academicRedFacade,
    coralEndWall,
    towerFacade,
    cityFacade,
    cityDarkFacade,
    bronzeLouver,
    libraryLouver,
    glassCurtain,
    glassAtrium,
    concreteFlat,
    concreteRoof,
    retainingWall,
    blueMetalRoof,
    solarPanel,
    darkRoofMetal,
    graniteMonument,
    stripedPier,
    steelRailing,
    plazaDiamond,
    plazaGranite,
    plazaTerracotta,
    asphaltRoad,
    asphaltLane,
    curbStone,
    blackIronFence,
    whiteRetainingWall,
    stoneEmbankment,
    greenhouseGlass,
    hedgeGreen,
    hedgeBurgundy,
    woodBench,
    trussGrey,
    pottedPlant,
    epdmTrack,
    turfStripes,
    courtMint,
    courtDark,
    courtTennis,
    courtVolley,
    bark,
    greenRoof,
    chainLinkMesh,
    barrierStripe,
    hazardCurb,
    windowGlowMats,
    setNightFactor,
  };
}
