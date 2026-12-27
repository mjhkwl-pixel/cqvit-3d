export type BuildingArchetype =
  | 'library'
  | 'seTower'
  | 'auditorium'
  | 'teaching'
  | 'dorm'
  | 'dormBlue'
  | 'dormEast'
  | 'blueGym'
  | 'blueShed'
  | 'northTraining'
  | 'academicPlain'
  | 'swCluster'
  | 'swTurret'
  | 'solarOffCampus'
  | 'grandstand'
  | 'utilityShed'
  | 'cityTower'
  | 'citySlab'
  | 'cityPodium';

export interface BuildingDef {
  id: string;
  label?: string;
  x: number;
  z: number;
  w: number;       // local East-West width (m)
  d: number;       // local North-South depth (m)
  rotDeg: number;  // degrees clockwise from North in XZ plan view
  height: number;  // roof height above pad ground (m)
  floors: number;
  archetype: BuildingArchetype;
  collide?: boolean;
  solar?: boolean;         // rooftop solar water heater arrays
  signText?: string;       // verified signage only
  marqueeRed?: boolean;    // red accent bands on facade
  extra?: {
    hasPergola?: boolean;
    hasCurvedDrum?: boolean;
    hasEastAnnex?: boolean;
    annexW?: number;
    annexD?: number;
    annexH?: number;
    bluePenthouses?: boolean;
    gableSign?: string;
    roofSign?: string;
    wallSign?: string;
    skybridgeTo?: [number, number];
  };
}

export interface CourtDef {
  id: string;
  x: number;
  z: number;
  w: number;
  d: number;
  rotDeg: number;
  kind: 'track' | 'basketballMint' | 'basketballDark' | 'tennis' | 'volleyball' | 'badminton' | 'droneField';
  cols?: number;
  rows?: number;
}

export interface PlazaDef {
  id: string;
  x: number;
  z: number;
  w: number;
  d: number;
  rotDeg: number;
  kind: 'granite' | 'diamond' | 'southAxis' | 'oval' | 'parking';
}

export interface RoadPath {
  id: string;
  width: number;
  points: [number, number][];
  kind: 'campusAsphalt' | 'campusWalk' | 'highway';
}

export interface SecondaryGateDef {
  id: string;
  label: string;
  x: number;
  z: number;
  rotDeg: number;
  width: number;
}

/**
 * Single source of truth measured from georeferenced Esri z=18 mosaic
 * AND verified building names/roles from user-provided 重庆旅游职业学院手绘地图.
 * (Origin 29.5096093°N, 108.8148471°E, 551.91m ASL; +X East, +Y Up, -Z North)
 */
export const CAMPUS_BUILDINGS: BuildingDef[] = [
  // --- Hero Landmarks ---
  {
    id: 'B01',
    label: '图书馆',
    x: 24.5, z: 153,
    w: 63, d: 53,
    rotDeg: 0,
    height: 22, floors: 5,
    archetype: 'library',
    collide: true,
    signText: '图书馆',
  },
  {
    id: 'B02',
    label: '酒店实训大楼',
    x: 125, z: 292,
    w: 44, d: 25,
    rotDeg: 4,
    height: 44.75, floors: 13,
    archetype: 'seTower',
    collide: true,
  },
  {
    id: 'B03',
    label: '烹饪实训楼',
    x: 171, z: -78,
    w: 58, d: 29,
    rotDeg: 12,
    height: 21, floors: 5,
    archetype: 'auditorium',
    collide: true,
    extra: { hasCurvedDrum: true, hasPergola: true, hasEastAnnex: true, wallSign: '烹饪实训楼' },
  },

  // --- Central 3 Parallel Dormitory Wings: 据德苑1/2/3栋 ---
  {
    id: 'B04',
    label: '据德苑3栋',
    x: 68, z: -128,
    w: 56, d: 22,
    rotDeg: 15,
    height: 19, floors: 6,
    archetype: 'dormBlue',
    collide: true,
    solar: true,
  },
  {
    id: 'B05',
    label: '据德苑2栋',
    x: 60, z: -82,
    w: 56, d: 22,
    rotDeg: 15,
    height: 19, floors: 6,
    archetype: 'dormBlue',
    collide: true,
    solar: true,
  },
  {
    id: 'B06',
    label: '据德苑1栋',
    x: 51, z: -36,
    w: 56, d: 22,
    rotDeg: 15,
    height: 19, floors: 6,
    archetype: 'dormBlue',
    collide: true,
    solar: true,
  },

  // --- Canteen & Student Activity Center (学生活动中心 / 学生食堂) ---
  {
    id: 'B07',
    label: '学生活动中心·学生食堂',
    x: -50, z: 36,
    w: 66, d: 36,
    rotDeg: -6,
    height: 16, floors: 3,
    archetype: 'blueGym',
    collide: true,
    extra: { wallSign: '学生食堂' },
  },

  // --- East Academic Buildings (官方指引图确认：致远楼 / 行知楼) ---
  {
    id: 'B08a',
    label: '致远楼',
    x: 126, z: 111,
    w: 58, d: 22,
    rotDeg: 0,
    height: 20, floors: 5,
    archetype: 'academicPlain',
    collide: true,
    marqueeRed: true,
    extra: { wallSign: '致远楼' },
  },
  {
    id: 'B08b',
    label: '行知楼',
    x: 120, z: 217,
    w: 54, d: 22,
    rotDeg: 0,
    height: 19, floors: 5,
    archetype: 'academicPlain',
    collide: true,
    extra: { hasEastAnnex: true, annexW: 12, annexD: 30, annexH: 5, wallSign: '行知楼' },
  },

  // --- East Dorms: 依仁苑1/2栋 ---
  {
    id: 'B09',
    label: '依仁苑2栋',
    x: 169, z: 13,
    w: 56, d: 20,
    rotDeg: 13,
    height: 20, floors: 6,
    archetype: 'dormBlue',
    collide: true,
    solar: false,
  },
  {
    id: 'B10',
    label: '依仁苑1栋',
    x: 161, z: 58,
    w: 56, d: 20,
    rotDeg: 13,
    height: 20, floors: 6,
    archetype: 'dormBlue',
    collide: true,
    solar: true,
  },

  // --- West Parallel Dormitory Row (志道苑/游艺苑/修己苑) ---
  { id: 'B15', label: '志道苑', x: -58, z: -173, w: 62, d: 22, rotDeg: 0, height: 19, floors: 6, archetype: 'dorm', collide: true, solar: true },
  { id: 'B11', label: '游艺苑2栋', x: -56, z: -135, w: 60, d: 22, rotDeg: 0, height: 19, floors: 6, archetype: 'dorm', collide: true, solar: true },
  { id: 'B12', label: '游艺苑1栋', x: -56, z: -95, w: 60, d: 22, rotDeg: 0, height: 19, floors: 6, archetype: 'dorm', collide: true, solar: true },
  { id: 'B13', label: '修己苑2栋', x: -56, z: -52, w: 60, d: 22, rotDeg: 0, height: 19, floors: 6, archetype: 'dorm', collide: true, solar: true },
  { id: 'B14', label: '修己苑1栋', x: -56, z: -10, w: 60, d: 22, rotDeg: 0, height: 19, floors: 6, archetype: 'dorm', collide: true, solar: true },

  // --- North Training Complex (官方指引图修正：实训楼北/南 + 实训楼A西侧/实训楼B东侧) ---
  { id: 'B16', label: '实训楼（北）', x: 39, z: -319, w: 92, d: 24, rotDeg: 2, height: 10, floors: 2, archetype: 'blueShed', collide: true, extra: { wallSign: '实训楼' } },
  { id: 'B17', label: '实训楼（南）', x: 35, z: -291, w: 74, d: 24, rotDeg: 2, height: 17, floors: 4, archetype: 'northTraining', collide: true, extra: { wallSign: '实训楼' } },
  { id: 'B18a', label: '实训楼A', x: -70, z: -314, w: 18, d: 50, rotDeg: 0, height: 17, floors: 5, archetype: 'dorm', collide: true },
  { id: 'B18c', label: '实训楼A附楼', x: -36, z: -327, w: 34, d: 12, rotDeg: 0, height: 11, floors: 3, archetype: 'northTraining', collide: true },
  { id: 'B18b', label: '实训楼B', x: -56, z: -264, w: 58, d: 20, rotDeg: 0, height: 17, floors: 5, archetype: 'dorm', collide: true, solar: true },
  { id: 'B18d', label: '实训楼B附楼', x: -35, z: -288, w: 14, d: 34, rotDeg: 0, height: 17, floors: 5, archetype: 'dorm', collide: true },

  // --- Stadium Grandstand (主席台) ---
  { id: 'B19', label: '主席台', x: 241, z: -178, w: 13, d: 128, rotDeg: 12, height: 9.5, floors: 2, archetype: 'grandstand', collide: true },

  // --- SW Teaching Complex: 1/2/3教学楼 + 民族技艺传承中心 ---
  {
    id: 'B20a',
    label: '3教学楼',
    x: -82, z: 208,
    w: 56, d: 16,
    rotDeg: 0,
    height: 19, floors: 5,
    archetype: 'teaching',
    collide: true,
    solar: true,
    extra: { hasPergola: true, gableSign: '第三教学楼' },
  },
  {
    id: 'B20ah',
    label: '民族技艺传承中心',
    x: -16, z: 214,
    w: 20, d: 24,
    rotDeg: 28,
    height: 19, floors: 5,
    archetype: 'swTurret',
    collide: true,
  },
  {
    id: 'B20b',
    label: '2教学楼',
    x: -40, z: 248,
    w: 72, d: 18,
    rotDeg: 5,
    height: 19, floors: 5,
    archetype: 'teaching',
    collide: true,
    solar: true,
    extra: { hasPergola: true, gableSign: '第二教学楼' },
  },
  { id: 'B20bt', label: '民族技艺传承中心', x: -94, z: 248, w: 18, d: 18, rotDeg: 30, height: 20, floors: 5, archetype: 'swTurret', collide: true },
  {
    id: 'B20c',
    label: '1教学楼',
    x: -36, z: 292,
    w: 70, d: 18,
    rotDeg: 5,
    height: 18, floors: 4,
    archetype: 'teaching',
    collide: true,
    solar: true,
    extra: { hasPergola: true, gableSign: '第一教学楼' },
  },
  { id: 'B20ct', label: '民族技艺传承中心', x: -86, z: 286, w: 18, d: 18, rotDeg: 30, height: 19, floors: 4, archetype: 'swTurret', collide: true },
  { id: 'B20br', label: '连廊端翼', x: -14, z: 256, w: 14, d: 34, rotDeg: 0, height: 18, floors: 4, archetype: 'swCluster', collide: true },

  // --- Utility & Clinic Sheds (医务室 + 北侧附房) ---
  { id: 'U01a', x: 113, z: -333, w: 26, d: 9, rotDeg: 10, height: 4.5, floors: 1, archetype: 'utilityShed', collide: true },
  { id: 'U01b', x: 133, z: -319, w: 36, d: 12, rotDeg: 12, height: 5.0, floors: 1, archetype: 'utilityShed', collide: true },
  { id: 'U01c', label: '医务室', x: 199, z: -22, w: 10, d: 20, rotDeg: 12, height: 4.5, floors: 1, archetype: 'utilityShed', collide: true },
];

/** Off-campus surrounding buildings cleared per user request (keeping campus-only scene). */
export const CITY_BUILDINGS: BuildingDef[] = [];

export const SECONDARY_GATES: SecondaryGateDef[] = [
  { id: 'G02', label: '西门', x: -78, z: 184, rotDeg: 40, width: 12 },
  { id: 'G03', label: '东门人行通道', x: 188, z: 86, rotDeg: 102, width: 10 },
];

export const MAIN_GATE = {
  id: 'G01',
  x: 24,
  z: 342,
  wallW: 17.5,
  wallH: 3.7,
  wallD: 1.0,
  pierW: 1.6,
  pierH: 3.3,
  openingW: 11.5, // width of each retractable gate carriageway on left/right
};

export const SPORTS_VENUES: CourtDef[] = [
  { id: 'S01', x: 177, z: -184, w: 90, d: 158, rotDeg: 12, kind: 'track' },
  { id: 'S02', x: 42, z: 8, w: 42, d: 56, rotDeg: 10, kind: 'badminton', cols: 2, rows: 2 },
  { id: 'S03', x: 110, z: 10, w: 34, d: 96, rotDeg: 13, kind: 'basketballDark', cols: 1, rows: 3 },
  { id: 'S04', x: 91, z: -187, w: 36, d: 80, rotDeg: 12, kind: 'droneField' },
  { id: 'S05', x: -56, z: 11, w: 38, d: 16, rotDeg: 0, kind: 'badminton', cols: 2, rows: 1 },
];

export const CAMPUS_PLAZAS: PlazaDef[] = [
  { id: 'P01', x: 24, z: 97, w: 58, d: 52, rotDeg: 0, kind: 'granite' },
  { id: 'P02', x: 24, z: 262, w: 46, d: 154, rotDeg: 0, kind: 'southAxis' },
  { id: 'P03_main', x: 8.5, z: 6, w: 12.5, d: 58, rotDeg: 4, kind: 'diamond' },
  { id: 'P03_c1', x: 64, z: -105, w: 58, d: 25, rotDeg: 15, kind: 'diamond' },
  { id: 'P03_c2', x: 56, z: -59, w: 58, d: 25, rotDeg: 15, kind: 'diamond' },
  { id: 'P04', x: 14, z: -203, w: 28, d: 44, rotDeg: 25, kind: 'oval' },
  { id: 'PK_SE', x: 122, z: 332, w: 62, d: 24, rotDeg: 0, kind: 'parking' },
  { id: 'P3_park', x: 122, z: 189, w: 54, d: 24, rotDeg: 0, kind: 'parking' },
  { id: 'PK_AUD', x: 158, z: -40, w: 56, d: 26, rotDeg: 12, kind: 'granite' },
  { id: 'PK_NE', x: 122, z: -286, w: 68, d: 46, rotDeg: 10, kind: 'granite' },
];

/**
 * Internal campus roads measured directly from q_north/mid/south.png.
 */
export const CAMPUS_ROADS: RoadPath[] = [
  // West main spine running N-S from NW training courtyard down to Library west road & SW bend
  {
    id: 'R_west_spine',
    width: 7.2,
    kind: 'campusAsphalt',
    points: [
      [-18, -264], [-20, -225], [-20, -175], [-19, -110], [-18, -45], [-10, 15], [-9, 48], [-18, 72], [-30, 108], [-44, 152], [-72, 185], [-104, 198],
    ],
  },
  // Hilltop north loop routed cleanly SOUTH of 叉车实训基地 (36, -270), connecting R_west_spine <-> R_east_spine
  {
    id: 'R_north_loop',
    width: 6.4,
    kind: 'campusAsphalt',
    points: [
      [-20, -225], [-10, -246], [16, -254], [56, -254], [96, -252], [140, -252],
    ],
  },
  // East main spine stopping cleanly INSIDE South Gate fence at [66, 336] (T-junction with R_south_east)
  {
    id: 'R_east_spine',
    width: 7.2,
    kind: 'campusAsphalt',
    points: [
      [152, -304], [140, -252], [122, -195], [104, -135], [88, -68], [76, -8], [70, 55], [62, 100], [63, 175], [64, 260], [66, 336],
    ],
  },
  // Cross road south of basketball courts linking West Spine -> Main North Plaza -> East Spine -> East Gate rear
  {
    id: 'R_mid_cross',
    width: 6.6,
    kind: 'campusAsphalt',
    points: [
      [-9, 48], [10, 50], [42, 54], [70, 55], [116, 68], [156, 80], [178, 86],
    ],
  },
  // East service road from East Gate rear down to campus SE gate opening (kept strictly inside campus perimeter)
  {
    id: 'R_se_service',
    width: 5.8,
    kind: 'campusAsphalt',
    points: [
      [178, 86], [176, 108], [182, 134], [174, 200], [162, 275], [156, 336], [156, 345],
    ],
  },
  // Inner south west road (terminated with a paved turnaround cul-de-sac at [-70, 336])
  {
    id: 'R_south_west',
    width: 6.8,
    kind: 'campusAsphalt',
    points: [
      [-70, 336], [-2, 336],
    ],
  },
  // Inner south east driveway linking R_east_spine directly into P1 (PK_SE) west opening
  {
    id: 'R_south_east',
    width: 6.8,
    kind: 'campusAsphalt',
    points: [
      [66, 336], [91, 332],
    ],
  },
  // SW hillside spur road branching cleanly from R_west_spine [-18, 72]
  {
    id: 'R_sw_connector',
    width: 6.2,
    kind: 'campusAsphalt',
    points: [
      [-18, 72], [-48, 98], [-82, 145], [-104, 198],
    ],
  },
  // Pedestrian walkway linking Auditorium plaza to Teaching wings
  {
    id: 'W_audit_teach',
    width: 4.5,
    kind: 'campusWalk',
    points: [
      [88, -56], [128, -56], [162, -52],
    ],
  },
];

/**
 * Skybridge pair from gaokao_static_thumb.jpg connecting B05 <-> B06 on the west courtyard side.
 */
export const SKYBRIDGES = [
  { x1: 31, z1: -76, x2: 24, z2: -42, width: 4.4, floors: 3, height: 13.5 },
  { x1: 38, z1: -122, x2: 31, z2: -88, width: 4.4, floors: 3, height: 13.5 },
];

/**
 * Single source of truth for the campus cutaway boundary polygon (CCW-signed in XZ world meters),
 * hugging ~2.4m outside the perimeter wall with clean aprons at South Gate (G01) and East Gate (G03).
 */
export const CAMPUS_BOUNDARY_POLY: [number, number][] = [
  [-8.0, 365.5],
  [58.0, 365.5],
  [58.0, 346.5],
  [73.0, 345.2],
  [116.0, 348.5],
  [166.5, 348.5],
  [172.5, 275.0],
  [184.5, 200.0],
  [192.5, 134.0],
  [194.5, 99.0],
  [199.5, 96.0],
  [201.5, 76.0],
  [196.5, 73.0],
  [214.5, 18.0],
  [232.5, -40.0],
  [250.5, -108.0],
  [265.0, -182.0],
  [265.5, -242.0],
  [250.5, -266.0],
  [194.5, -328.5],
  [98.0, -349.0],
  [-88.5, -341.0],
  [-94.5, -264.0],
  [-98.5, -175.0],
  [-98.5, -75.0],
  [-100.5, 12.0],
  [-104.5, 52.0],
  [-118.5, 125.0],
  [-126.5, 178.0],
  [-118.5, 201.0],
  [-112.5, 240.0],
  [-98.5, 315.0],
  [-82.5, 346.0],
  [-8.0, 346.0],
];

export function isPointInCampusPoly(x: number, z: number, poly: [number, number][] = CAMPUS_BOUNDARY_POLY): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, zi] = poly[i];
    const [xj, zj] = poly[j];
    if ((zi > z) !== (zj > z) && x < ((xj - xi) * (z - zi)) / (zj - zi + 1e-12) + xi) {
      inside = !inside;
    }
  }
  return inside;
}

/** Signed Euclidean distance to campus polygon (negative inside, positive outside). */
export function signedDistToCampusPoly(x: number, z: number, poly: [number, number][] = CAMPUS_BOUNDARY_POLY): number {
  let minDistSq = Infinity;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [ax, az] = poly[j];
    const [bx, bz] = poly[i];
    const vx = bx - ax;
    const vz = bz - az;
    const l2 = vx * vx + vz * vz || 1e-8;
    const t = Math.max(0, Math.min(1, ((x - ax) * vx + (z - az) * vz) / l2));
    const dx = x - (ax + vx * t);
    const dz = z - (az + vz * t);
    const dSq = dx * dx + dz * dz;
    if (dSq < minDistSq) minDistSq = dSq;
  }
  const dist = Math.sqrt(minDistSq);
  return isPointInCampusPoly(x, z, poly) ? -dist : dist;
}
