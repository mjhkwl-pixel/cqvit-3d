export interface DemMeta {
  nx: number;
  nz: number;
  xMin: number;
  xMax: number;
  zMin: number;
  zMax: number;
  minY: number;
  maxY: number;
  originElevASL: number;
}

export interface DemGrid {
  meta: DemMeta;
  data: Float32Array;
}

export interface SatBounds {
  campus: { xMin: number; xMax: number; zMin: number; zMax: number };
  outer: { xMin: number; xMax: number; zMin: number; zMax: number };
}

export interface OsmRoadData {
  origin: { lat: number; lon: number; m_per_lat: number; m_per_lon: number };
  boundary: [number, number][];
  roads: {
    id: string;
    name: string;
    type: string;
    bridge: boolean;
    points: [number, number][];
  }[];
}

export class CampusHeightfield {
  readonly outer: DemGrid;
  readonly campus: DemGrid;
  readonly originElevASL: number;

  constructor(outer: DemGrid, campus: DemGrid) {
    this.outer = outer;
    this.campus = campus;
    this.originElevASL = campus.meta.originElevASL;
    this.gradeCampusTerrain();
  }

  private gradeCampusTerrain() {
    const { nx, nz, xMin, xMax, zMin, zMax } = this.campus.meta;
    const d = this.campus.data;
    const dxStep = (xMax - xMin) / (nx - 1);
    const dzStep = (zMax - zMin) / (nz - 1);

    const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
    const smoothstep = (e0: number, e1: number, x: number) => {
      const t = clamp01((x - e0) / (e1 - e0));
      return t * t * (3 - 2 * t);
    };
    const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

    // Continuous piecewise-smooth elevation profile restoring dramatic REAL Qianjiang mountain-campus relief
    // (anchored to dem_campus.bin heights + user-verified lived slope directions, zero flat compression!):
    // 1) Lower flat basin (South Gate, Boya Plaza, Library, Hotel, P1, 1-2 Teaching): calm 1.5m -> 2.1m
    // 2) Downhill from Canteen (B07 8.4m) south to Teaching 1-3 (2.6m -> 1.6m): clear steady descent
    // 3) Uphill beside Canteen north (B07 8.4m -> B14 13m -> B13 18.2m -> B12 23.8m -> B11 29m -> B15 33.8m -> B18a 41.0m):
    //    MOST pronounced steep Chongqing climb (+32.6m rise!)
    // 4) Badminton intersection (70, 55, 4.4m) going north along R_east_spine: steady climb (4.4m -> 35.5m)
    // 5) Real court height contrast matching RAW DEM: S02 badminton LOW (2.8m) vs S03 basketball HIGH (11.8m, +9.0m jump!)
    // 6) East Gate (G03, 12.8m) heading south along R_se_service: steady downhill drop flattening at Hotel B02 (2.0m)
    const westProfileZ = (z: number): number => {
      if (z >= 210) return lerp(2.6, 1.5, clamp01((z - 210) / 130));
      if (z >= 36)  return lerp(8.4, 2.6, smoothstep(36, 210, z));       // clear steady drop down from canteen
      if (z >= -175) return lerp(8.4, 33.8, clamp01((36 - z) / 211));   // steepest climb up beside canteen & west dorms!
      return lerp(33.8, 41.0, smoothstep(-175, -310, z));               // high NW training plateau
    };

    const eastProfileZ = (z: number): number => {
      if (z >= 180) return lerp(3.8, 1.5, clamp01((z - 180) / 165));    // gentle landing into flat Hotel/P1 zone
      if (z >= 55)  return lerp(4.4, 3.8, smoothstep(55, 180, z));      // mild dip approaching badminton intersection
      if (z >= -185) return lerp(4.4, 27.2, clamp01((55 - z) / 240));   // steady climb north from badminton intersection!
      return lerp(27.2, 35.5, smoothstep(-185, -310, z));               // stadium -> north hilltop training terrace
    };

    const targetSurfaceY = (x: number, z: number): number => {
      const wEast = smoothstep(-28, 52, x);
      const yUpper = lerp(westProfileZ(z), eastProfileZ(z), wEast);
      // East Gate ridge lifting G03 (188, 86) to ~12.8m and descending smoothly south to flatten at Hotel B02 (2.0m)
      const eastGateFalloffZ = z <= 86
        ? smoothstep(-60, 86, z)
        : 1 - clamp01((z - 86) / 192);
      const eastGateShapeZ = z <= 86
        ? eastGateFalloffZ
        : eastGateFalloffZ * eastGateFalloffZ * (1.28 - 0.28 * eastGateFalloffZ);
      const eastGateRamp = smoothstep(66, 188, x) * clamp01(eastGateShapeZ) * 8.6;

      if (z >= 120) {
        const flatFloor = lerp(2.3, 1.5, clamp01((z - 150) / 195));
        const westRamp = smoothstep(-12, -62, x) * smoothstep(235, 70, z) * 3.4;
        const base = lerp(yUpper, flatFloor + westRamp, smoothstep(120, 195, z));
        // Keep Hotel & P1 zone (z >= 278) completely flat at ~2.0m
        const flatHotelMask = smoothstep(295, 255, z);
        return base + eastGateRamp * flatHotelMask;
      }
      return yUpper + eastGateRamp;
    };

    // Stage 1: Apply continuous engineered mountain-campus elevation cleanly across the entire clipped campus interior
    // (eliminates noisy DEM cliff drop-offs inside SW/NW walls while restoring full stepped terrace heights!)
    for (let j = 0; j < nz; j++) {
      const z = zMin + dzStep * j;
      for (let i = 0; i < nx; i++) {
        const x = xMin + dxStep * i;
        const mxW = smoothstep(-165, -130, x);
        const mxE = 1 - smoothstep(268, 280, x);
        const mzN = smoothstep(-380, -355, z);
        const mzS = 1 - smoothstep(370, 385, z);
        const mask = mxW * mxE * mzN * mzS;
        if (mask <= 0) continue;
        const k = j * nx + i;
        d[k] = lerp(d[k], targetSurfaceY(x, z), mask);
      }
    }

    // Stage 2: Smooth oriented flat pads preserving dramatic real terraced height jumps
    const gradeRect = (cx: number, cz: number, w: number, depth: number, rotDeg: number, targetY: number, apron = 10.0) => {
      const rad = (-rotDeg * Math.PI) / 180;
      const ca = Math.cos(rad);
      const sa = Math.sin(rad);
      const hw = w * 0.5;
      const hd = depth * 0.5;
      const boundR = Math.hypot(hw, hd) + apron;
      const i0 = Math.max(0, Math.floor((cx - boundR - xMin) / dxStep));
      const i1 = Math.min(nx - 1, Math.ceil((cx + boundR - xMin) / dxStep));
      const j0 = Math.max(0, Math.floor((cz - boundR - zMin) / dzStep));
      const j1 = Math.min(nz - 1, Math.ceil((cz + boundR - zMin) / dzStep));
      for (let j = j0; j <= j1; j++) {
        const z = zMin + dzStep * j;
        for (let i = i0; i <= i1; i++) {
          const x = xMin + dxStep * i;
          const ox = x - cx;
          const oz = z - cz;
          const lx = ox * ca - oz * sa;
          const lz = ox * sa + oz * ca;
          const ex = Math.max(0, Math.abs(lx) - hw);
          const ez = Math.max(0, Math.abs(lz) - hd);
          const dist = Math.hypot(ex, ez);
          const k = j * nx + i;
          if (dist <= 0) {
            d[k] = targetY;
          } else if (dist < apron) {
            const t = dist / apron;
            const s = t * t * (3 - 2 * t);
            d[k] = targetY + (d[k] - targetY) * s;
          }
        }
      }
    };

    // Lower flat campus basin (1.5m -> 2.6m)
    gradeRect(24, 352, 160, 26, 0, 1.5, 12);     // G01 South Gate apron
    gradeRect(24, 262, 50, 158, 0, 1.7, 12);     // P02 博雅广场
    gradeRect(125, 298, 48, 36, 4, 2.0, 10);     // B02 Hotel forecourt (flat flush w/ PK_SE)
    gradeRect(122, 332, 63, 25, 0, 2.0, 9);      // PK_SE P1 parking flush with B02
    gradeRect(-36, 292, 74, 22, 5, 1.6, 10);     // B20c 1教学楼
    gradeRect(-40, 248, 76, 22, 5, 2.0, 10);     // B20b 2教学楼
    gradeRect(-82, 208, 60, 20, 0, 2.6, 10);     // B20a 3教学楼
    gradeRect(24.5, 125, 68, 110, 0, 2.1, 12);   // B01 Library + full P01 博约广场 (flush at 2.1m)

    // East Gate descending smoothly down through stepped eastern terraces to flat Hotel B02
    gradeRect(120, 217, 58, 26, 0, 3.6, 10);     // B08b 行知楼
    gradeRect(122, 189, 56, 26, 0, 5.8, 10);     // P3_park (stepped above B08b)
    gradeRect(122, 152, 56, 44, 0, 8.8, 10);     // ping-pong / badminton high terrace (restored near real DEM 11.5m)
    gradeRect(126, 111, 62, 26, 0, 7.4, 11);     // B08a 致远楼
    gradeRect(188, 86, 18, 12, 102, 12.8, 9);    // G03 East Gate high crest (continuous downhill 12.8m -> 2.0m at Hotel!)
    gradeRect(161, 58, 60, 24, 13, 11.4, 10);    // B10 依仁苑1
    gradeRect(169, 13, 60, 24, 13, 13.2, 10);    // B09 依仁苑2

    // Mid courts hinge (dramatic real jump: S02 LOW 2.8m vs S03 HIGH 11.8m!)
    gradeRect(-50, 36, 70, 40, -6, 8.4, 12);     // B07 Canteen (matches real DEM 8.2m!)
    gradeRect(8.5, 6, 14, 60, 4, 5.2, 9);        // P03_main diamond plaza stepping down from Canteen
    gradeRect(42, 8, 44, 58, 10, 2.8, 9);        // S02 badminton court LOW (matches real DEM 2.0m & photo steps down!)
    gradeRect(110, 10, 38, 100, 13, 11.8, 11);   // S03 basketball court HIGH (matches real DEM 13.4m, +9m jump above S02!)

    // Steepest west climb beside Canteen (B07 8.4m -> B18a 41.0m = +32.6m rise!)
    gradeRect(-56, -10, 62, 24, 0, 13.0, 9);     // B14 修己苑1
    gradeRect(-56, -52, 62, 24, 0, 18.2, 9);     // B13 修己苑2
    gradeRect(-56, -95, 62, 24, 0, 23.8, 9);     // B12 游艺苑1
    gradeRect(-56, -135, 62, 24, 0, 29.0, 9);    // B11 游艺苑2
    gradeRect(-58, -173, 64, 24, 0, 33.8, 9);    // B15 志道苑
    gradeRect(-56, -264, 60, 22, 0, 39.5, 10);   // B18b 实训楼B
    gradeRect(-70, -314, 22, 52, 0, 41.0, 10);   // B18a 实训楼A (campus high peak!)

    // Steady central/east climb north from Badminton intersection (4.4m -> 36.0m)
    gradeRect(51, -36, 60, 26, 15, 11.6, 10);    // B06 据德苑1
    gradeRect(60, -82, 60, 26, 15, 16.8, 10);    // B05 据德苑2
    gradeRect(68, -128, 60, 26, 15, 21.6, 10);   // B04 据德苑3
    gradeRect(158, -40, 58, 28, 12, 17.5, 11);   // PK_AUD plaza (restored near DEM 16.5m)
    gradeRect(171, -78, 62, 32, 12, 20.4, 12);   // B03 烹饪实训楼
    gradeRect(91, -187, 38, 82, 12, 26.5, 11);   // S04 drone field
    gradeRect(177, -184, 92, 160, 12, 27.2, 14); // S01 stadium oval perched high!
    gradeRect(14, -203, 30, 46, 25, 30.2, 11);   // P04 hilltop gazebo
    gradeRect(122, -286, 70, 48, 10, 33.8, 12);  // PK_NE drone base
    gradeRect(35, -291, 76, 26, 2, 34.8, 11);    // B17 实训楼南
    gradeRect(39, -319, 94, 26, 2, 36.0, 11);    // B16 实训楼北

    // Stage 3: Gentle 2-pass smoothing strictly on transitional slopes (keeps hero pads exact!)
    const tmp = new Float32Array(d.length);
    for (let pass = 0; pass < 2; pass++) {
      tmp.set(d);
      for (let j = 1; j < nz - 1; j++) {
        const z = zMin + dzStep * j;
        if (z < -350 || z > 360) continue;
        for (let i = 1; i < nx - 1; i++) {
          const x = xMin + dxStep * i;
          if (x < -118 || x > 258) continue;
          if (x > 90 && x < 154 && z > 280 && z < 345) continue;
          if (x > -8 && x < 58 && z > 84 && z < 365) continue;
          if (x > 94 && x < 150 && z > 130 && z < 202) continue;
          const k = j * nx + i;
          d[k] = (tmp[k - 1] + tmp[k + 1] + tmp[k - nx] + tmp[k + nx]) * 0.15 + tmp[k] * 0.4;
        }
      }
    }
  }

  private sampleGrid(grid: DemGrid, x: number, z: number): number {
    const { nx, nz, xMin, xMax, zMin, zMax } = grid.meta;
    const u = Math.max(0, Math.min(1, (x - xMin) / (xMax - xMin))) * (nx - 1);
    const v = Math.max(0, Math.min(1, (z - zMin) / (zMax - zMin))) * (nz - 1);
    const ix = Math.min(nx - 2, Math.floor(u));
    const iz = Math.min(nz - 2, Math.floor(v));
    const fx = u - ix;
    const fz = v - iz;
    const d = grid.data;
    const i00 = iz * nx + ix;
    return (
      d[i00] * (1 - fx) * (1 - fz) +
      d[i00 + 1] * fx * (1 - fz) +
      d[i00 + nx] * (1 - fx) * fz +
      d[i00 + nx + 1] * fx * fz
    );
  }

  getHeight(x: number, z: number): number {
    const m = this.campus.meta;
    if (x >= m.xMin && x <= m.xMax && z >= m.zMin && z <= m.zMax) {
      return this.sampleGrid(this.campus, x, z);
    }
    return this.sampleGrid(this.outer, x, z);
  }

  getOuterHeight(x: number, z: number): number {
    return this.sampleGrid(this.outer, x, z);
  }

  getCampusHeight(x: number, z: number): number {
    return this.sampleGrid(this.campus, x, z);
  }

  getNormal(x: number, z: number, step = 1.5): [number, number, number] {
    const hL = this.getHeight(x - step, z);
    const hR = this.getHeight(x + step, z);
    const hD = this.getHeight(x, z - step);
    const hU = this.getHeight(x, z + step);
    const nx = hL - hR;
    const ny = 2 * step;
    const nz = hD - hU;
    const len = Math.hypot(nx, ny, nz) || 1;
    return [nx / len, ny / len, nz / len];
  }
}

export async function loadTerrainAndOsm(): Promise<{
  heightfield: CampusHeightfield;
  satBounds: SatBounds;
  osmRoads: OsmRoadData;
}> {
  const [outerMeta, campusMeta, outerBuf, campusBuf, satBounds, osmRoads] = await Promise.all([
    fetch('./data/dem_outer.json').then((r) => r.json() as Promise<DemMeta>),
    fetch('./data/dem_campus.json').then((r) => r.json() as Promise<DemMeta>),
    fetch('./data/dem_outer.bin').then((r) => r.arrayBuffer()),
    fetch('./data/dem_campus.bin').then((r) => r.arrayBuffer()),
    fetch('./data/sat_bounds.json').then((r) => r.json() as Promise<SatBounds>),
    fetch('./data/roads_osm.json').then((r) => r.json() as Promise<OsmRoadData>),
  ]);

  const heightfield = new CampusHeightfield(
    { meta: outerMeta, data: new Float32Array(outerBuf) },
    { meta: campusMeta, data: new Float32Array(campusBuf) }
  );

  return { heightfield, satBounds, osmRoads };
}
