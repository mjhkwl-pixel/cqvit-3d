import { TimeOfDay } from '../core/lightingSky';
import { CAMPUS_BUILDINGS, MAIN_GATE, SECONDARY_GATES, SPORTS_VENUES } from '../data/campusData';
import { CameraMode, TouchDragMode } from '../gameplay/playerController';

export interface HudCallbacks {
  onTod: (tod: TimeOfDay) => void;
  onToggleMode: () => void;
  onToggleTouchMode: () => TouchDragMode;
  onJoystick: (x: number, y: number) => void;
  onToggleLabels: () => boolean;
  onToggleAudio: () => boolean;
  onLandmark: (idx: number) => void;
  onZoom: (dir: 1 | -1) => void;
  onVertical: (dir: -1 | 0 | 1) => void;
  onJumpPoint: (wx: number, wz: number) => void;
}

export class MinimalHud {
  private readonly minimap: HTMLCanvasElement;
  private readonly mctx: CanvasRenderingContext2D;
  private readonly tipEl: HTMLElement;
  private readonly coordsEl: HTMLElement;
  private readonly modeLabelEl: HTMLElement;
  private readonly touchModeBtnEl: HTMLButtonElement;
  private readonly touchModeLabelEl: HTMLElement;
  private readonly labelsBtnEl: HTMLButtonElement;
  private readonly reticleEl: HTMLElement;
  private readonly lmButtons: NodeListOf<HTMLButtonElement>;
  private readonly todButtons: NodeListOf<HTMLButtonElement>;
  private readonly audioIcon: HTMLElement;
  private readonly originElevASL: number;

  // Minimap coordinate bounds covering campus neatly
  private readonly minX = -170;
  private readonly maxX = 270;
  private readonly minZ = -360;
  private readonly maxZ = 370;

  constructor(originElevASL: number, cbs: HudCallbacks) {
    this.originElevASL = originElevASL;
    this.minimap = document.getElementById('minimap') as HTMLCanvasElement;
    this.mctx = this.minimap.getContext('2d')!;
    this.tipEl = document.getElementById('minimap-tip')!;
    this.coordsEl = document.getElementById('hud-coords')!;
    this.modeLabelEl = document.getElementById('mode-label')!;
    this.touchModeBtnEl = document.getElementById('btn-touch-mode') as HTMLButtonElement;
    this.touchModeLabelEl = document.getElementById('touch-mode-label')!;
    this.labelsBtnEl = document.getElementById('btn-labels') as HTMLButtonElement;
    this.reticleEl = document.getElementById('reticle')!;
    this.lmButtons = document.querySelectorAll('#landmark-bar .lm-btn');
    this.todButtons = document.querySelectorAll('[data-tod]');
    this.audioIcon = document.getElementById('audio-icon')!;

    this.todButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const tod = btn.dataset.tod as TimeOfDay;
        this.setActiveTod(tod);
        cbs.onTod(tod);
      });
    });

    this.labelsBtnEl?.addEventListener('click', () => {
      const on = cbs.onToggleLabels();
      this.setLabelsVisible(on);
    });

    this.touchModeBtnEl?.addEventListener('click', () => {
      this.setTouchDragMode(cbs.onToggleTouchMode());
    });

    document.getElementById('btn-mode')?.addEventListener('click', cbs.onToggleMode);

    document.getElementById('btn-zoom-in')?.addEventListener('click', () => cbs.onZoom(1));
    document.getElementById('btn-zoom-out')?.addEventListener('click', () => cbs.onZoom(-1));

    // Press-and-hold altitude controls (works seamlessly on mobile touch & desktop mouse)
    const bindElevBtn = (id: string, dir: -1 | 1) => {
      const btn = document.getElementById(id);
      if (!btn) return;
      let activePtr: number | null = null;
      const stop = () => {
        if (activePtr === null) return;
        activePtr = null;
        btn.classList.remove('active');
        cbs.onVertical(0);
      };
      btn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        e.stopPropagation();
        activePtr = e.pointerId;
        btn.classList.add('active');
        try {
          btn.setPointerCapture?.(e.pointerId);
        } catch {
          // Ignore capture errors in restricted hosts or synthetic pointer events
        }
        cbs.onVertical(dir);
      });
      btn.addEventListener('pointerup', (e) => {
        if (e.pointerId === activePtr) stop();
      });
      btn.addEventListener('pointercancel', stop);
      btn.addEventListener('lostpointercapture', stop);
    };
    bindElevBtn('btn-elev-up', 1);
    bindElevBtn('btn-elev-down', -1);

    // Bind translucent left-thumb virtual joystick for seamless 1-finger phone movement
    const joyEl = document.getElementById('touch-joystick');
    const knobEl = document.getElementById('joystick-knob');
    if (joyEl && knobEl) {
      let activeId: number | null = null;
      const maxR = 30;
      const updateStick = (clientX: number, clientY: number) => {
        const rect = joyEl.getBoundingClientRect();
        const cx = rect.left + rect.width * 0.5;
        const cy = rect.top + rect.height * 0.5;
        let dx = clientX - cx;
        let dy = clientY - cy;
        const dist = Math.hypot(dx, dy);
        if (dist > maxR) {
          dx = (dx / dist) * maxR;
          dy = (dy / dist) * maxR;
        }
        knobEl.style.transform = `translate(${dx}px, ${dy}px)`;
        // Push UP (-dy) = forward (+y)
        cbs.onJoystick(dx / maxR, -dy / maxR);
      };
      const resetStick = () => {
        activeId = null;
        joyEl.classList.remove('dragging');
        knobEl.style.transform = 'translate(0px, 0px)';
        cbs.onJoystick(0, 0);
      };
      joyEl.addEventListener('touchstart', (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (activeId !== null) return;
        const t = e.changedTouches[0];
        activeId = t.identifier;
        joyEl.classList.add('dragging');
        updateStick(t.clientX, t.clientY);
      }, { passive: false });
      joyEl.addEventListener('touchmove', (e) => {
        e.preventDefault();
        e.stopPropagation();
        for (let i = 0; i < e.touches.length; i++) {
          if (e.touches[i].identifier === activeId) {
            updateStick(e.touches[i].clientX, e.touches[i].clientY);
          }
        }
      }, { passive: false });
      joyEl.addEventListener('touchend', (e) => {
        for (let i = 0; i < e.changedTouches.length; i++) {
          if (e.changedTouches[i].identifier === activeId) resetStick();
        }
      });
      joyEl.addEventListener('touchcancel', resetStick);
      // Mouse fallback for testing on desktop narrow window
      let mouseActive = false;
      joyEl.addEventListener('mousedown', (e) => {
        e.preventDefault();
        e.stopPropagation();
        mouseActive = true;
        joyEl.classList.add('dragging');
        updateStick(e.clientX, e.clientY);
      });
      window.addEventListener('mousemove', (e) => {
        if (!mouseActive) return;
        updateStick(e.clientX, e.clientY);
      });
      window.addEventListener('mouseup', () => {
        if (!mouseActive) return;
        mouseActive = false;
        resetStick();
      });
    }

    document.getElementById('btn-audio')?.addEventListener('click', () => {
      const on = cbs.onToggleAudio();
      this.audioIcon.innerHTML = on
        ? '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>'
        : '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/>';
    });

    const helpPanel = document.getElementById('help-panel')!;
    document.getElementById('btn-help')?.addEventListener('click', () => {
      helpPanel.classList.toggle('hidden');
    });

    this.lmButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.dataset.lm || '0', 10);
        this.setActiveLandmark(idx);
        cbs.onLandmark(idx);
      });
    });

    // Hover minimap to inspect real building/dorm/gate/sports name
    this.minimap.addEventListener('mousemove', (e) => {
      const rect = this.minimap.getBoundingClientRect();
      const wx = this.minX + ((e.clientX - rect.left) / rect.width) * (this.maxX - this.minX);
      const wz = this.minZ + ((e.clientY - rect.top) / rect.height) * (this.maxZ - this.minZ);
      let label = '';
      if (Math.hypot(MAIN_GATE.x - wx, MAIN_GATE.z - wz) < 22) label = '南门（正门）';
      for (const g of SECONDARY_GATES) {
        if (Math.hypot(g.x - wx, g.z - wz) < 20) label = g.label;
      }
      if (!label && Math.abs(wx - 122) < 34 && Math.abs(wz + 286) < 23) label = '陀螺无人机训练基地';
      if (!label && Math.abs(wx - 122) < 27 && Math.abs(wz - 152) < 21) label = '乒乓球场 · 羽毛球场';
      if (!label && Math.abs(wx - 122) < 27 && Math.abs(wz - 189) < 12) label = 'P3 停车区';
      if (!label) {
        for (const v of SPORTS_VENUES) {
          const rad = (-v.rotDeg * Math.PI) / 180;
          const dx = wx - v.x;
          const dz = wz - v.z;
          const lx = dx * Math.cos(rad) - dz * Math.sin(rad);
          const lz = dx * Math.sin(rad) + dz * Math.cos(rad);
          if (Math.abs(lx) < v.w * 0.5 && Math.abs(lz) < v.d * 0.5) {
            label =
              v.kind === 'track' ? '运动场' :
              v.kind === 'droneField' ? '无人机训练场' :
              v.kind === 'badminton' ? '羽毛球场' : '篮球场';
            break;
          }
        }
      }
      if (!label) {
        for (const b of CAMPUS_BUILDINGS) {
          if (!b.label) continue;
          const rad = (-b.rotDeg * Math.PI) / 180;
          const dx = wx - b.x;
          const dz = wz - b.z;
          const lx = dx * Math.cos(rad) - dz * Math.sin(rad);
          const lz = dx * Math.sin(rad) + dz * Math.cos(rad);
          if (Math.abs(lx) < b.w * 0.55 + 4 && Math.abs(lz) < b.d * 0.55 + 4) {
            label = b.label;
            break;
          }
        }
      }
      if (label) {
        this.tipEl.textContent = label;
        this.tipEl.classList.remove('hidden');
      } else {
        this.tipEl.classList.add('hidden');
      }
    });
    this.minimap.addEventListener('mouseleave', () => this.tipEl.classList.add('hidden'));

    // Click minimap to fly directly to that exact spot on campus
    this.minimap.addEventListener('click', (e) => {
      const rect = this.minimap.getBoundingClientRect();
      const mx = (e.clientX - rect.left) / rect.width;
      const my = (e.clientY - rect.top) / rect.height;
      const wx = this.minX + mx * (this.maxX - this.minX);
      const wz = this.minZ + my * (this.maxZ - this.minZ);
      this.lmButtons.forEach((b) => b.classList.remove('active'));
      cbs.onJumpPoint(wx, wz);
    });
  }

  setActiveTod(tod: TimeOfDay) {
    this.todButtons.forEach((b) => b.classList.toggle('active', b.dataset.tod === tod));
  }

  setLabelsVisible(visible: boolean) {
    this.labelsBtnEl?.classList.toggle('active', visible);
  }

  setTouchDragMode(mode: TouchDragMode) {
    if (!this.touchModeLabelEl || !this.touchModeBtnEl) return;
    this.touchModeLabelEl.textContent = mode === 'look' ? '单指旋转' : '单指平移';
    this.touchModeBtnEl.classList.toggle('pan-active', mode === 'look');
  }

  setMode(mode: CameraMode) {
    this.modeLabelEl.textContent = mode === 'walk' ? '漫步' : '航拍';
    this.reticleEl.style.opacity = mode === 'walk' ? '0.65' : '0';
  }

  setActiveLandmark(idx: number) {
    this.lmButtons.forEach((b, i) => b.classList.toggle('active', i === idx));
  }

  show() {
    document.getElementById('loading-overlay')?.classList.add('done');
    document.getElementById('hud')?.classList.remove('hud-hidden');
  }

  private toMap(wx: number, wz: number): [number, number] {
    const s = this.minimap.width;
    const x = ((wx - this.minX) / (this.maxX - this.minX)) * s;
    const y = ((wz - this.minZ) / (this.maxZ - this.minZ)) * s;
    return [x, y];
  }

  update(px: number, py: number, pz: number, yaw: number) {
    const elev = Math.round(this.originElevASL + py);
    this.coordsEl.textContent = `黔江 · ${elev}m`;

    const ctx = this.mctx;
    const S = this.minimap.width;
    ctx.clearRect(0, 0, S, S);
    ctx.fillStyle = 'rgba(20, 29, 36, 0.72)';
    ctx.fillRect(0, 0, S, S);

    // Draw drone training pad (PK_NE)
    {
      const [dx, dy] = this.toMap(122, -286);
      const dw = (68 / (this.maxX - this.minX)) * S;
      const dh = (46 / (this.maxZ - this.minZ)) * S;
      ctx.save();
      ctx.translate(dx, dy);
      ctx.rotate((10 * Math.PI) / 180);
      ctx.fillStyle = '#4a88b5';
      ctx.fillRect(-dw / 2, -dh / 2, dw, dh);
      ctx.restore();
    }

    // Draw sports venues
    for (const v of SPORTS_VENUES) {
      const [cx, cy] = this.toMap(v.x, v.z);
      const sx = (v.w / (this.maxX - this.minX)) * S;
      const sy = (v.d / (this.maxZ - this.minZ)) * S;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate((v.rotDeg * Math.PI) / 180);
      ctx.fillStyle = v.kind === 'track' ? '#8c3f34' : '#4a856e';
      ctx.fillRect(-sx / 2, -sy / 2, sx, sy);
      ctx.restore();
    }

    // Draw real building footprints color-coded by function
    for (const b of CAMPUS_BUILDINGS) {
      const [cx, cy] = this.toMap(b.x, b.z);
      const sx = Math.max(2, (b.w / (this.maxX - this.minX)) * S);
      const sy = Math.max(2, (b.d / (this.maxZ - this.minZ)) * S);
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate((b.rotDeg * Math.PI) / 180);
      if (b.id === 'B01') ctx.fillStyle = '#e8b954';                  // 图书馆
      else if (b.id === 'B02') ctx.fillStyle = '#7bb4db';             // 酒店实训楼
      else if (b.id === 'B07' || b.id === 'B16' || b.id === 'B17') ctx.fillStyle = '#4f86c6'; // 学生活动中心/食堂/实训楼
      else if (b.archetype === 'teaching' || b.archetype === 'swTurret' || b.id === 'B08a' || b.id === 'B08b' || b.id === 'B03') ctx.fillStyle = '#5aa9e6';
      else if (b.archetype === 'dormBlue' || b.archetype === 'dorm') ctx.fillStyle = '#df8d74'; // 宿舍苑
      else ctx.fillStyle = 'rgba(224, 218, 206, 0.80)';
      ctx.fillRect(-sx / 2, -sy / 2, sx, sy);
      ctx.restore();
    }

    // Gate dots (南门/西门/东门人行通道)
    const gates = [MAIN_GATE, ...SECONDARY_GATES];
    for (const g of gates) {
      const [gx, gy] = this.toMap(g.x, g.z);
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.arc(gx, gy, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Player cone (yaw=0 faces North -> map -Y)
    const [mx, my] = this.toMap(px, pz);
    ctx.save();
    ctx.translate(mx, my);
    ctx.rotate(-yaw);
    ctx.fillStyle = 'rgba(84, 198, 255, 0.34)';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, 14, -Math.PI * 0.72, -Math.PI * 0.28);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#54c6ff';
    ctx.beginPath();
    ctx.arc(0, 0, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}
