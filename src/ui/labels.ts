import * as THREE from 'three';
import { CampusHeightfield } from '../core/heightfield';
import { CAMPUS_BUILDINGS, MAIN_GATE, SECONDARY_GATES } from '../data/campusData';

export type LabelCategory = 'hero' | 'academic' | 'dorm' | 'sports' | 'service';

interface LabelItem {
  text: string;
  category: LabelCategory;
  priority: number;
  anchor: THREE.Vector3;
  el: HTMLDivElement;
  halfW: number;
  halfH: number;
}

export class CampusLabelsOverlay {
  private readonly container: HTMLElement;
  private readonly items: LabelItem[] = [];
  private readonly proj = new THREE.Vector3();
  private visible = true;

  constructor(hf: CampusHeightfield) {
    this.container = document.getElementById('building-labels')!;
    this.container.innerHTML = '';

    const add = (
      text: string,
      x: number,
      z: number,
      yOffset: number,
      category: LabelCategory,
      priority: number
    ) => {
      const y = hf.getHeight(x, z) + yOffset;
      const el = document.createElement('div');
      el.className = `b-label b-label-${category}`;
      el.innerHTML = `<span class="b-dot"></span><span>${text}</span>`;
      this.container.appendChild(el);
      // Estimate half-width conservatively so overlap checks require zero layout reflow
      const estW = Math.max(36, text.length * 10.6 + 22);
      this.items.push({
        text,
        category,
        priority,
        anchor: new THREE.Vector3(x, y, z),
        el,
        halfW: estW * 0.5,
        halfH: 11,
      });
    };

    const byId = new Map(CAMPUS_BUILDINGS.map((b) => [b.id, b]));
    const addB = (id: string, text: string, cat: LabelCategory, prio: number, extraY = 3.2) => {
      const b = byId.get(id);
      if (!b) return;
      add(text, b.x, b.z, b.height + extraY, cat, prio);
    };

    // --- Hero Landmarks ---
    addB('B01', '图书馆', 'hero', 100, 4.0);
    addB('B02', '酒店实训大楼', 'hero', 98, 7.6);
    addB('B07', '学生活动中心 · 学生食堂', 'hero', 96, 3.6);
    add('南门（正门）', MAIN_GATE.x, MAIN_GATE.z, 7.5, 'hero', 95);

    // --- Academic & Training Buildings ---
    addB('B20c', '1教学楼', 'academic', 90, 3.5);
    addB('B20b', '2教学楼', 'academic', 90, 3.5);
    addB('B20a', '3教学楼', 'academic', 90, 3.5);
    addB('B20ah', '民族技艺传承中心', 'academic', 76, 3.5);
    addB('B08a', '致远楼', 'academic', 88, 3.5);
    addB('B08b', '行知楼', 'academic', 88, 3.5);
    addB('B03', '烹饪实训楼', 'academic', 92, 8.2);
    addB('B16', '实训楼（北）', 'academic', 82, 4.2);
    addB('B17', '实训楼（南）', 'academic', 84, 3.8);
    addB('B18a', '实训楼A', 'academic', 83, 3.8);
    add('实训楼B', -46, -276, 21.0, 'academic', 83);

    // --- Dormitories ---
    addB('B15', '志道苑', 'dorm', 70, 3.5);
    addB('B11', '游艺苑2栋', 'dorm', 69, 3.5);
    addB('B12', '游艺苑1栋', 'dorm', 68, 3.5);
    addB('B13', '修己苑2栋', 'dorm', 69, 3.5);
    addB('B14', '修己苑1栋', 'dorm', 68, 3.5);
    addB('B04', '据德苑3栋', 'dorm', 72, 3.5);
    addB('B05', '据德苑2栋', 'dorm', 71, 3.5);
    addB('B06', '据德苑1栋', 'dorm', 70, 3.5);
    addB('B09', '依仁苑2栋', 'dorm', 71, 3.5);
    addB('B10', '依仁苑1栋', 'dorm', 70, 3.5);

    // --- Sports & Drone Training Bases ---
    add('运动场', 177, -184, 15.0, 'sports', 91);
    addB('B19', '主席台', 'sports', 62, 4.5);
    add('篮球场', 110, 10, 8.5, 'sports', 74);
    add('羽毛球场', 49, 8, 8.5, 'sports', 68);
    add('乒乓球场 · 羽毛球场', 122, 152, 8.0, 'sports', 73);
    add('陀螺无人机训练基地', 122, -286, 9.0, 'sports', 85);
    add('无人机训练场', 91, -187, 8.0, 'sports', 73);

    // --- Services, Parking & Gates ---
    add('P3 停车区', 122, 189, 5.5, 'service', 60);
    add('P1 停车区', 122, 332, 5.5, 'service', 52);
    add('峡谷美地（5–11栋）', 38, 452, 34.0, 'service', 56);
    addB('U01c', '医务室', 'service', 72, 4.5);
    for (const g of SECONDARY_GATES) {
      add(g.label, g.x, g.z, 6.5, 'service', g.id === 'G03' ? 78 : 74);
    }
    add('邮政快递', 24.5, 125, 5.5, 'service', 58);
    add('顺丰快递', -76, 308, 6.0, 'service', 58);
    add('沸城时代', -114, 103, 24.0, 'service', 50);

    // Pre-sort descending by priority for overlap culling
    this.items.sort((a, b) => b.priority - a.priority);
  }

  setVisible(v: boolean) {
    this.visible = v;
    this.container.classList.toggle('hidden', !v);
  }

  isVisible(): boolean {
    return this.visible;
  }

  toggle(): boolean {
    this.setVisible(!this.visible);
    return this.visible;
  }

  update(camera: THREE.Camera, width: number, height: number, isWalk = false) {
    if (!this.visible) return;
    const placed: { l: number; r: number; t: number; b: number }[] = [];
    const camPos = camera.position;
    const maxDist = isWalk ? 90 : 1450;

    for (const item of this.items) {
      const dist = camPos.distanceTo(item.anchor);
      if (dist < 4 || dist > maxDist) {
        item.el.style.display = 'none';
        continue;
      }

      this.proj.copy(item.anchor).project(camera);
      // Behind camera or outside clip volume
      if (this.proj.z < -1 || this.proj.z > 1) {
        item.el.style.display = 'none';
        continue;
      }
      const sx = (this.proj.x * 0.5 + 0.5) * width;
      const sy = (-this.proj.y * 0.5 + 0.5) * height;
      // Keep clear of screen edges & HUD corners
      if (sx < 40 || sx > width - 40 || sy < 56 || sy > height - 62) {
        item.el.style.display = 'none';
        continue;
      }

      // Skip lower-priority labels if overlapping an already-placed higher-priority pill
      const box = {
        l: sx - item.halfW - 2,
        r: sx + item.halfW + 2,
        t: sy - item.halfH - 8,
        b: sy + item.halfH,
      };
      let hit = false;
      for (const p of placed) {
        if (box.l < p.r && box.r > p.l && box.t < p.b && box.b > p.t) {
          hit = true;
          break;
        }
      }
      if (hit) {
        item.el.style.display = 'none';
        continue;
      }
      placed.push(box);

      const fade = isWalk
        ? (dist > 65 ? Math.max(0.35, 1 - (dist - 65) / 25) : 1)
        : (dist > 950 ? Math.max(0.35, 1 - (dist - 950) / 500) : 1);
      item.el.style.display = 'inline-flex';
      item.el.style.opacity = fade.toFixed(2);
      item.el.style.transform = `translate3d(${Math.round(sx)}px, ${Math.round(sy)}px, 0) translate(-50%, -100%)`;
    }
  }
}
