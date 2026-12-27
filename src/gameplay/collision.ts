import { CAMPUS_BUILDINGS, MAIN_GATE } from '../data/campusData';

interface ObbCollider {
  cx: number;
  cz: number;
  hw: number;
  hd: number;
  cos: number; // cos(-rot)
  sin: number; // sin(-rot)
}

export class CampusCollision {
  private readonly boxes: ObbCollider[] = [];

  constructor() {
    for (const b of CAMPUS_BUILDINGS) {
      if (!b.collide) continue;
      const rad = (-b.rotDeg * Math.PI) / 180;
      this.boxes.push({
        cx: b.x,
        cz: b.z,
        hw: b.w * 0.5,
        hd: b.d * 0.5,
        cos: Math.cos(rad),
        sin: Math.sin(rad),
      });
    }
    // Main gate central granite monument wall
    this.boxes.push({
      cx: MAIN_GATE.x,
      cz: MAIN_GATE.z,
      hw: MAIN_GATE.wallW * 0.5 + 0.8,
      hd: MAIN_GATE.wallD * 0.5 + 0.4,
      cos: 1,
      sin: 0,
    });
  }

  /** Resolve horizontal player circle (x, z, radius) against all OBB colliders with smooth wall sliding. */
  resolve(x: number, z: number, radius = 0.65): [number, number] {
    let px = Math.max(-140, Math.min(275, x));
    let pz = Math.max(-360, Math.min(375, z));

    for (const b of this.boxes) {
      const dx = px - b.cx;
      const dz = pz - b.cz;
      // World -> box local
      const lx = dx * b.cos - dz * b.sin;
      const lz = dx * b.sin + dz * b.cos;
      const ox = b.hw + radius - Math.abs(lx);
      const oz = b.hd + radius - Math.abs(lz);
      if (ox > 0 && oz > 0) {
        let nlx = lx;
        let nlz = lz;
        if (ox < oz) {
          nlx += lx >= 0 ? ox : -ox;
        } else {
          nlz += lz >= 0 ? oz : -oz;
        }
        // Box local -> world
        px = b.cx + nlx * b.cos + nlz * b.sin;
        pz = b.cz - nlx * b.sin + nlz * b.cos;
      }
    }
    return [px, pz];
  }
}
