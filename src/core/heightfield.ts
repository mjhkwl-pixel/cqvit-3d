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
