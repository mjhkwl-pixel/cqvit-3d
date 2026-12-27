import * as THREE from 'three';
import { CampusHeightfield } from '../core/heightfield';
import { INITIAL_SPAWN, LandmarkPreset } from '../data/landmarks';
import { CampusCollision } from './collision';

export type CameraMode = 'walk' | 'drone';
export type TouchDragMode = 'pan' | 'look';

export class PlayerController {
  readonly camera: THREE.PerspectiveCamera;
  readonly canvas: HTMLCanvasElement;
  readonly hf: CampusHeightfield;
  readonly collision: CampusCollision;
  private readonly getSurfaceY: (x: number, z: number) => number;

  mode: CameraMode = 'walk';
  // Default to 1-finger 360° look rotation; left-thumb virtual joystick handles movement
  touchDragMode: TouchDragMode = 'look';
  pos = new THREE.Vector3();
  yaw = 0;   // radians; unrestricted 360° rotation (0 faces North -Z)
  pitch = 0; // radians; +up, -down
  private velY = 0;
  private grounded = true;
  private bobTime = 0;
  private joyX = 0;
  private joyY = 0;
  private yawVel = 0;
  private pitchVel = 0;
  private lastTouchTs = 0;
  private vertInput: -1 | 0 | 1 = 0;
  private pinchOutAccum = 0;
  private pinchReleaseGuardUntil = 0;

  private readonly keys = new Set<string>();
  private dragMode: 'none' | 'look' | 'pan' = 'none';
  private lastX = 0;
  private lastY = 0;
  private lastPinchDist = 0;
  private lastPinchMidX = 0;
  private lastPinchMidY = 0;

  // Smooth landmark glide animation
  private glideActive = false;
  private glideT = 0;
  private glideDur = 1.15;
  private gStartPos = new THREE.Vector3();
  private gEndPos = new THREE.Vector3();
  private gStartYaw = 0;
  private gEndYaw = 0;
  private gStartPitch = 0;
  private gEndPitch = 0;

  onModeChange?: (mode: CameraMode) => void;
  onTouchModeChange?: (mode: TouchDragMode) => void;
  onLandmarkKey?: (idx: number) => void;

  constructor(
    camera: THREE.PerspectiveCamera,
    canvas: HTMLCanvasElement,
    hf: CampusHeightfield,
    collision: CampusCollision,
    getSurfaceY?: (x: number, z: number) => number
  ) {
    this.camera = camera;
    this.canvas = canvas;
    this.hf = hf;
    this.collision = collision;
    this.getSurfaceY = getSurfaceY ?? ((x, z) => hf.getHeight(x, z));

    this.canvas.setAttribute('tabindex', '0');
    this.jumpToLandmark(INITIAL_SPAWN, true);
    this.bindEvents();
  }

  setTouchDragMode(mode: TouchDragMode) {
    this.touchDragMode = mode;
    if (mode !== 'look') {
      this.yawVel = 0;
      this.pitchVel = 0;
    }
    this.onTouchModeChange?.(mode);
  }

  toggleTouchDragMode(): TouchDragMode {
    const next: TouchDragMode = this.touchDragMode === 'pan' ? 'look' : 'pan';
    this.setTouchDragMode(next);
    return next;
  }

  /** Virtual joystick input in [-1, 1] where x=+right and y=+forward (push up). */
  setJoystick(x: number, y: number) {
    this.joyX = Math.max(-1, Math.min(1, x));
    this.joyY = Math.max(-1, Math.min(1, y));
  }

  /** Touch/button vertical elevation input: +1 rise, -1 descend, 0 stop. */
  setVerticalInput(dir: -1 | 0 | 1) {
    this.vertInput = dir;
    if (dir !== 0) {
      this.glideActive = false;
    }
  }

  private computeLookAngles(from: THREE.Vector3, target: THREE.Vector3): [number, number] {
    const dx = target.x - from.x;
    const dy = target.y - from.y;
    const dz = target.z - from.z;
    const h = Math.hypot(dx, dz) || 1e-5;
    // Yaw 0 faces -Z; positive yaw turns left (-X)
    const yaw = Math.atan2(-dx, -dz);
    const pitch = Math.max(-1.42, Math.min(1.42, Math.atan2(dy, h)));
    return [yaw, pitch];
  }

  private shortestAngleDelta(a: number, b: number): number {
    let d = (b - a) % (Math.PI * 2);
    if (d > Math.PI) d -= Math.PI * 2;
    if (d < -Math.PI) d += Math.PI * 2;
    return d;
  }

  jumpToLandmark(lm: LandmarkPreset, instant = false) {
    this.mode = lm.mode;
    this.yawVel = 0;
    this.pitchVel = 0;
    this.onModeChange?.(this.mode);
    const fromY = (lm.mode === 'walk' ? this.getSurfaceY(lm.pos[0], lm.pos[2]) : this.hf.getHeight(lm.pos[0], lm.pos[2])) + lm.pos[1];
    const tgtY = this.hf.getHeight(lm.target[0], lm.target[2]) + lm.target[1];
    const endPos = new THREE.Vector3(lm.pos[0], fromY, lm.pos[2]);
    const tgt = new THREE.Vector3(lm.target[0], tgtY, lm.target[2]);
    const [endYaw, endPitch] = this.computeLookAngles(endPos, tgt);

    if (instant) {
      this.pos.copy(endPos);
      this.yaw = endYaw;
      this.pitch = endPitch;
      this.glideActive = false;
      this.velY = 0;
      this.grounded = true;
      this.applyCamera();
      return;
    }

    this.gStartPos.copy(this.pos);
    this.gEndPos.copy(endPos);
    this.gStartYaw = this.yaw;
    this.gEndYaw = this.yaw + this.shortestAngleDelta(this.yaw, endYaw);
    this.gStartPitch = this.pitch;
    this.gEndPitch = endPitch;
    this.glideT = 0;
    this.glideActive = true;
  }

  /** Fly smoothly to any world XZ coordinate clicked on the minimap. */
  jumpToPoint(wx: number, wz: number) {
    const cx = Math.max(-540, Math.min(540, wx));
    const cz = Math.max(-540, Math.min(540, wz));
    const curGround = this.hf.getHeight(this.pos.x, this.pos.z);
    const curAlt = this.pos.y - curGround;
    const targetAlt = this.mode === 'drone' ? Math.max(22, Math.min(120, curAlt)) : 32;
    this.mode = 'drone';
    this.yawVel = 0;
    this.pitchVel = 0;
    this.onModeChange?.('drone');
    if (document.pointerLockElement === this.canvas) {
      document.exitPointerLock?.();
    }
    const groundY = this.getSurfaceY(cx, cz);
    const endPos = new THREE.Vector3(cx - Math.sin(this.yaw) * -28, groundY + targetAlt, cz - Math.cos(this.yaw) * -28);
    const tgt = new THREE.Vector3(cx, groundY + 4, cz);
    const [endYaw, endPitch] = this.computeLookAngles(endPos, tgt);
    this.gStartPos.copy(this.pos);
    this.gEndPos.copy(endPos);
    this.gStartYaw = this.yaw;
    this.gEndYaw = this.yaw + this.shortestAngleDelta(this.yaw, endYaw);
    this.gStartPitch = this.pitch;
    this.gEndPitch = endPitch;
    this.glideT = 0;
    this.glideActive = true;
  }

  setRawView(pos: [number, number, number], target: [number, number, number], mode?: CameraMode) {
    if (mode) {
      this.mode = mode;
      this.onModeChange?.(this.mode);
    }
    this.glideActive = false;
    this.yawVel = 0;
    this.pitchVel = 0;
    this.pos.set(pos[0], pos[1], pos[2]);
    const [y, p] = this.computeLookAngles(this.pos, new THREE.Vector3(target[0], target[1], target[2]));
    this.yaw = y;
    this.pitch = p;
    this.applyCamera();
  }

  toggleMode() {
    this.glideActive = false;
    if (this.mode === 'walk') {
      this.mode = 'drone';
      this.pos.y = Math.max(this.pos.y + 38, this.getSurfaceY(this.pos.x, this.pos.z) + 42);
      this.pitch = Math.min(this.pitch, -0.45);
      if (document.pointerLockElement === this.canvas) {
        document.exitPointerLock?.();
      }
    } else {
      this.mode = 'walk';
      const [rx, rz] = this.collision.resolve(this.pos.x, this.pos.z);
      this.pos.x = rx;
      this.pos.z = rz;
      this.pos.y = this.getSurfaceY(rx, rz) + 1.68;
      this.pitch = Math.max(-0.4, Math.min(0.4, this.pitch));
      this.velY = 0;
      this.grounded = true;
    }
    this.onModeChange?.(this.mode);
  }

  /** Zoom smoothly in (+1) or out (-1) along view ray in BOTH walk and drone modes. */
  zoomBy(direction: number, units = 120) {
    this.glideActive = false;
    const alt = Math.max(1.5, this.pos.y - this.hf.getHeight(this.pos.x, this.pos.z));
    const dist = Math.max(0.6, Math.min(48, alt * 0.0036 * units));
    const dir = new THREE.Vector3(0, 0, -1).applyEuler(new THREE.Euler(this.pitch, this.yaw, 0, 'YXZ'));

    if (this.mode === 'walk') {
      // Scrolling out smoothly elevates into free-flight drone mode so zoom is never blocked
      if (direction < 0) {
        this.mode = 'drone';
        this.onModeChange?.('drone');
        if (document.pointerLockElement === this.canvas) {
          document.exitPointerLock?.();
        }
        const back = new THREE.Vector3(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
        this.pos.addScaledVector(back, -Math.max(3.2, dist));
        this.pos.y += Math.max(1.8, dist * 0.36);
        this.pitch = Math.max(-1.2, Math.min(0.4, this.pitch - 0.05));
      } else {
        const fwd = new THREE.Vector3(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
        const nx = this.pos.x + fwd.x * Math.min(5.5, dist);
        const nz = this.pos.z + fwd.z * Math.min(5.5, dist);
        const [rx, rz] = this.collision.resolve(nx, nz, 0.65);
        this.pos.x = rx;
        this.pos.z = rz;
        this.pos.y = Math.max(this.hf.getHeight(rx, rz) + 1.68, this.pos.y);
      }
    } else {
      // Calm zoom straight along view ray without jarring forced pitch tilt
      this.pos.addScaledVector(dir, direction * dist);
    }

    this.pos.x = Math.max(-760, Math.min(760, this.pos.x));
    this.pos.z = Math.max(-760, Math.min(760, this.pos.z));
    const minY = this.hf.getHeight(this.pos.x, this.pos.z) + (this.mode === 'walk' ? 1.68 : 1.5);
    this.pos.y = Math.max(minY, Math.min(620, this.pos.y));
    this.applyCamera();
  }

  /** Continuous, strictly proportional 2-finger pinch zoom (calm even for tiny finger movements). */
  private zoomByPinch(dDist: number) {
    if (Math.abs(dDist) < 1.6) return;
    this.glideActive = false;
    const alt = Math.max(1.5, this.pos.y - this.hf.getHeight(this.pos.x, this.pos.z));

    if (this.mode === 'walk') {
      if (dDist > 0) {
        // Spreading fingers walks gently forward
        this.pinchOutAccum = 0;
        const step = Math.min(1.6, dDist * 0.032);
        const fwd = new THREE.Vector3(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
        const [rx, rz] = this.collision.resolve(this.pos.x + fwd.x * step, this.pos.z + fwd.z * step, 0.65);
        this.pos.x = rx;
        this.pos.z = rz;
        this.pos.y = this.getSurfaceY(rx, rz) + 1.68;
      } else {
        // Pinching inward steps calmly back; only enters drone after a deliberate sustained pinch (>38px)
        this.pinchOutAccum += -dDist;
        if (this.pinchOutAccum > 38) {
          this.pinchOutAccum = 0;
          this.mode = 'drone';
          this.onModeChange?.('drone');
          const back = new THREE.Vector3(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
          this.pos.addScaledVector(back, -1.8);
          this.pos.y += 1.1;
        } else {
          const step = Math.min(1.2, -dDist * 0.028);
          const fwd = new THREE.Vector3(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
          const [rx, rz] = this.collision.resolve(this.pos.x - fwd.x * step, this.pos.z - fwd.z * step, 0.65);
          this.pos.x = rx;
          this.pos.z = rz;
          this.pos.y = this.getSurfaceY(rx, rz) + 1.68;
        }
      }
    } else {
      // Drone mode: strictly proportional zoom with NO minimum jump floor!
      const factor = Math.max(0.026, Math.min(0.28, alt * 0.0040));
      const delta = Math.max(-7.5, Math.min(7.5, dDist * factor));
      const dir = new THREE.Vector3(0, 0, -1).applyEuler(new THREE.Euler(this.pitch, this.yaw, 0, 'YXZ'));
      this.pos.addScaledVector(dir, delta);
    }

    this.pos.x = Math.max(-760, Math.min(760, this.pos.x));
    this.pos.z = Math.max(-760, Math.min(760, this.pos.z));
    const minY = this.hf.getHeight(this.pos.x, this.pos.z) + (this.mode === 'walk' ? 1.68 : 1.5);
    this.pos.y = Math.max(minY, Math.min(620, this.pos.y));
    this.applyCamera();
  }

  /** Pan camera horizontally relative to view yaw (supports walk & drone without jarring jumps). */
  private panByPixels(dx: number, dy: number, keepWalkMode = false, scaleMul = 1.0) {
    this.glideActive = false;
    const right = new THREE.Vector3(Math.cos(this.yaw), 0, -Math.sin(this.yaw));
    const fwd = new THREE.Vector3(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));

    if (this.mode === 'walk' && keepWalkMode) {
      const scale = 0.044 * scaleMul;
      const nx = Math.max(-760, Math.min(760, this.pos.x - right.x * dx * scale + fwd.x * dy * scale));
      const nz = Math.max(-760, Math.min(760, this.pos.z - right.z * dx * scale + fwd.z * dy * scale));
      const [rx, rz] = this.collision.resolve(nx, nz, 0.65);
      this.pos.x = rx;
      this.pos.z = rz;
      this.pos.y = this.getSurfaceY(rx, rz) + 1.68;
      this.velY = 0;
      this.grounded = true;
      this.applyCamera();
      return;
    }

    if (this.mode === 'walk') {
      this.mode = 'drone';
      this.onModeChange?.('drone');
    }
    const alt = Math.max(3, this.pos.y - this.hf.getHeight(this.pos.x, this.pos.z));
    const scale = Math.max(0.018, Math.min(0.45, alt * 0.0018)) * scaleMul;
    this.pos.addScaledVector(right, -dx * scale);
    this.pos.addScaledVector(fwd, dy * scale);
    this.pos.x = Math.max(-760, Math.min(760, this.pos.x));
    this.pos.z = Math.max(-760, Math.min(760, this.pos.z));
    const minY = this.hf.getHeight(this.pos.x, this.pos.z) + 1.5;
    this.pos.y = Math.max(minY, Math.min(620, this.pos.y));
    this.applyCamera();
  }

  private bindEvents() {
    type ActivePtr = { x: number; y: number; type: string; button: number };
    const activePointers = new Map<number, ActivePtr>();
    let touchId: number | null = null;

    const resetPointers = () => {
      activePointers.clear();
      touchId = null;
      this.dragMode = 'none';
      this.yawVel = 0;
      this.pitchVel = 0;
    };

    window.addEventListener('keydown', (e) => {
      const code = e.code;
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(code)) {
        e.preventDefault();
      }
      this.keys.add(code);
      if (code === 'KeyV') {
        this.toggleMode();
      } else if (code === 'Equal' || code === 'NumpadAdd') {
        this.zoomBy(1, 140);
      } else if (code === 'Minus' || code === 'NumpadSubtract') {
        this.zoomBy(-1, 140);
      } else if (code >= 'Digit1' && code <= 'Digit6') {
        const idx = parseInt(code.slice(5), 10) - 1;
        this.onLandmarkKey?.(idx);
      } else if (code === 'Space' && this.mode === 'walk' && this.grounded) {
        this.velY = 5.6;
        this.grounded = false;
      }
    });
    window.addEventListener('keyup', (e) => this.keys.delete(e.code));
    window.addEventListener('blur', () => {
      this.keys.clear();
      resetPointers();
    });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        this.keys.clear();
        resetPointers();
      }
    });

    this.canvas.addEventListener('contextmenu', (e) => e.preventDefault());

    // Block native scroll/bounce/pull-to-refresh on touch browsers
    const blockTouchScroll = (e: TouchEvent) => {
      if (e.cancelable) e.preventDefault();
    };
    this.canvas.addEventListener('touchstart', blockTouchScroll, { passive: false });
    this.canvas.addEventListener('touchmove', blockTouchScroll, { passive: false });

    const getTouchList = () => {
      const list: { id: number; p: ActivePtr }[] = [];
      activePointers.forEach((p, id) => {
        if (p.type === 'touch') list.push({ id, p });
      });
      return list;
    };

    // Unified PointerEvent drag handling: works reliably across desktop mouse, trackpad,
    // stylus, mobile touch (simultaneous with virtual joystick), 2-finger pinch-zoom, and iframe previews.
    this.canvas.addEventListener('pointerdown', (e) => {
      this.canvas.focus({ preventScroll: true });
      try {
        this.canvas.setPointerCapture?.(e.pointerId);
      } catch {
        // Ignore capture errors in restricted preview hosts
      }
      activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY, type: e.pointerType, button: e.button });

      if (e.pointerType === 'touch') {
        e.preventDefault();
        this.yawVel = 0;
        this.pitchVel = 0;
        this.lastTouchTs = performance.now();
        const touches = getTouchList();
        if (touches.length === 1) {
          touchId = e.pointerId;
          this.lastX = e.clientX;
          this.lastY = e.clientY;
        } else if (touches.length === 2) {
          touchId = null;
          this.pinchOutAccum = 0;
          const a = touches[0].p;
          const b = touches[1].p;
          this.lastPinchDist = Math.hypot(b.x - a.x, b.y - a.y);
          this.lastPinchMidX = (a.x + b.x) * 0.5;
          this.lastPinchMidY = (a.y + b.y) * 0.5;
        }
      } else {
        e.preventDefault();
        this.dragMode = (e.button === 1 || e.button === 2 || e.shiftKey) ? 'pan' : 'look';
        this.lastX = e.clientX;
        this.lastY = e.clientY;
      }
    });

    const onPointerMove = (e: PointerEvent) => {
      if (document.pointerLockElement === this.canvas && e.pointerType === 'mouse') {
        this.glideActive = false;
        const sens = 0.0028;
        this.yaw -= e.movementX * sens;
        this.pitch = Math.max(-1.42, Math.min(1.42, this.pitch - e.movementY * sens));
        this.applyCamera();
        return;
      }

      const ptr = activePointers.get(e.pointerId);
      if (!ptr) return;

      const rawDx = e.clientX - ptr.x;
      const rawDy = e.clientY - ptr.y;
      ptr.x = e.clientX;
      ptr.y = e.clientY;
      const dx = Math.max(-85, Math.min(85, rawDx));
      const dy = Math.max(-85, Math.min(85, rawDy));

      if (ptr.type === 'touch') {
        e.preventDefault();
        const touches = getTouchList();
        if (touches.length === 2) {
          const a = touches[0].p;
          const b = touches[1].p;
          const dist = Math.hypot(b.x - a.x, b.y - a.y);
          const midX = (a.x + b.x) * 0.5;
          const midY = (a.y + b.y) * 0.5;
          if (this.lastPinchDist > 0) {
            const dDist = dist - this.lastPinchDist;
            this.zoomByPinch(dDist);
            const mdx = midX - this.lastPinchMidX;
            const mdy = midY - this.lastPinchMidY;
            if (Math.hypot(mdx, mdy) > 1.8) {
              this.panByPixels(mdx, mdy, this.mode === 'walk', 0.65);
            }
          }
          this.lastPinchDist = dist;
          this.lastPinchMidX = midX;
          this.lastPinchMidY = midY;
          return;
        }
        if (touches.length === 1 && e.pointerId === touchId) {
          const now = performance.now();
          if (now < this.pinchReleaseGuardUntil) {
            this.lastTouchTs = now;
            return;
          }
          const dtSec = Math.max(0.016, Math.min(0.08, (now - this.lastTouchTs) / 1000));
          this.lastTouchTs = now;
          const sensX = Math.min(0.0038, Math.max(0.0028, (Math.PI * 0.92) / Math.max(680, window.innerWidth * 2.1)));
          const sensY = sensX * 0.58;

          if (this.touchDragMode === 'pan') {
            this.panByPixels(dx, dy, true, 1.0);
          } else {
            this.glideActive = false;
            const dYaw = -dx * sensX;
            // Dampen accidental pitch drift while swiping horizontally
            const horizDominant = Math.abs(dx) > Math.abs(dy) * 2.4;
            const dPitch = -dy * sensY * (horizDominant ? 0.35 : 1.0);
            this.yaw += dYaw; // unrestricted full 360° continuous rotation
            this.pitch = Math.max(-1.44, Math.min(1.44, this.pitch + dPitch));
            const instYawVel = Math.max(-2.1, Math.min(2.1, dYaw / dtSec));
            const instPitchVel = Math.max(-1.15, Math.min(1.15, dPitch / dtSec));
            this.yawVel = this.yawVel * 0.72 + instYawVel * 0.28;
            this.pitchVel = this.pitchVel * 0.72 + instPitchVel * 0.28;
            this.applyCamera();
          }
        }
      } else {
        if (this.dragMode === 'none') return;
        this.lastX = e.clientX;
        this.lastY = e.clientY;
        if (this.dragMode === 'pan') {
          this.panByPixels(dx, dy);
        } else {
          this.glideActive = false;
          const sens = 0.0032;
          this.yaw -= dx * sens;
          this.pitch = Math.max(-1.42, Math.min(1.42, this.pitch - dy * sens));
          this.applyCamera();
        }
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      const removed = activePointers.get(e.pointerId);
      activePointers.delete(e.pointerId);
      try {
        if (this.canvas.hasPointerCapture?.(e.pointerId)) {
          this.canvas.releasePointerCapture(e.pointerId);
        }
      } catch {
        // Ignore release errors
      }
      if (!removed) return;
      if (removed.type === 'touch') {
        const touches = getTouchList();
        if (touches.length === 1) {
          // Guard against snap-rotation when lifting one finger at the end of a pinch
          touchId = touches[0].id;
          this.lastX = touches[0].p.x;
          this.lastY = touches[0].p.y;
          this.lastPinchDist = 0;
          this.pinchOutAccum = 0;
          this.yawVel = 0;
          this.pitchVel = 0;
          this.pinchReleaseGuardUntil = performance.now() + 140;
        } else if (touches.length === 0) {
          touchId = null;
          this.lastPinchDist = 0;
          this.pinchOutAccum = 0;
          if (performance.now() - this.lastTouchTs > 130) {
            this.yawVel = 0;
            this.pitchVel = 0;
          }
        }
      } else {
        let hasMouse = false;
        activePointers.forEach((p) => { if (p.type !== 'touch') hasMouse = true; });
        if (!hasMouse) this.dragMode = 'none';
      }
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);

    // Universal scroll wheel zoom (works in BOTH walk and drone modes!)
    this.canvas.addEventListener('wheel', (e) => {
      e.preventDefault();
      if (Math.abs(e.deltaY) < 0.01) return;
      const units = Math.min(280, Math.abs(e.deltaY) * (e.deltaMode === 1 ? 24 : 1));
      this.zoomBy(e.deltaY < 0 ? 1 : -1, units);
    }, { passive: false });

    // Double-click canvas enters PointerLock in walk mode (guarded for sandboxed preview iframes)
    this.canvas.addEventListener('dblclick', () => {
      if (this.mode === 'walk' && document.pointerLockElement !== this.canvas) {
        try {
          const maybePromise = this.canvas.requestPointerLock?.() as unknown as Promise<void> | undefined;
          maybePromise?.catch?.(() => {});
        } catch {
          // PointerLock unsupported/denied inside embedded preview
        }
      }
    });
  }

  private applyCamera(bobOffset = 0) {
    this.camera.position.set(this.pos.x, this.pos.y + bobOffset, this.pos.z);
    this.camera.rotation.order = 'YXZ';
    this.camera.rotation.y = this.yaw;
    this.camera.rotation.x = this.pitch;
    this.camera.rotation.z = 0;
  }

  update(dt: number): THREE.Vector3 {
    if (this.glideActive) {
      this.yawVel = 0;
      this.pitchVel = 0;
      this.glideT = Math.min(1, this.glideT + dt / this.glideDur);
      const ease = 1 - Math.pow(1 - this.glideT, 3);
      this.pos.lerpVectors(this.gStartPos, this.gEndPos, ease);
      this.yaw = this.gStartYaw + (this.gEndYaw - this.gStartYaw) * ease;
      this.pitch = this.gStartPitch + (this.gEndPitch - this.gStartPitch) * ease;
      if (this.glideT >= 1) this.glideActive = false;
      this.applyCamera();
      return this.pos;
    }

    // Smooth flick inertia so swipes coast and settle naturally
    if (Math.abs(this.yawVel) > 0.012 || Math.abs(this.pitchVel) > 0.012) {
      this.yaw += this.yawVel * dt;
      this.pitch = Math.max(-1.44, Math.min(1.44, this.pitch + this.pitchVel * dt));
      const damp = Math.exp(-5.5 * dt);
      this.yawVel *= damp;
      this.pitchVel *= damp;
      if (Math.abs(this.yawVel) <= 0.012) this.yawVel = 0;
      if (Math.abs(this.pitchVel) <= 0.012) this.pitchVel = 0;
    }

    const fwd = new THREE.Vector3(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
    const right = new THREE.Vector3(Math.cos(this.yaw), 0, -Math.sin(this.yaw));
    const move = new THREE.Vector3();

    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) move.add(fwd);
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) move.sub(fwd);
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) move.add(right);
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) move.sub(right);

    const joyMag = Math.hypot(this.joyX, this.joyY);
    if (joyMag > 0.08) {
      const scaled = Math.min(1, joyMag);
      move.addScaledVector(right, (this.joyX / joyMag) * scaled);
      move.addScaledVector(fwd, (this.joyY / joyMag) * scaled);
    }

    const sprint = this.keys.has('ShiftLeft') || this.keys.has('ShiftRight');
    const moveLen = move.length();
    if (moveLen > 0 && (this.keys.has('KeyW') || this.keys.has('KeyS') || this.keys.has('KeyA') || this.keys.has('KeyD') || joyMag > 0.08)) {
      this.glideActive = false;
    }

    // Pressing ▲ from walk mode smoothly lifts into drone mode so users can always adjust altitude freely
    if (this.mode === 'walk' && this.vertInput > 0) {
      this.mode = 'drone';
      this.pos.y += 0.35;
      this.onModeChange?.('drone');
    }

    if (this.mode === 'walk') {
      const speed = sprint ? 11.5 : 6.2;
      if (moveLen > 0.001) {
        const clamped = Math.min(1, moveLen);
        move.divideScalar(moveLen).multiplyScalar(clamped);
        const nx = this.pos.x + move.x * speed * dt;
        const nz = this.pos.z + move.z * speed * dt;
        const [rx, rz] = this.collision.resolve(nx, nz, 0.65);
        this.pos.x = rx;
        this.pos.z = rz;
        this.bobTime += dt * (sprint ? 12.5 : 8.5) * clamped;
      }

      const groundY = this.getSurfaceY(this.pos.x, this.pos.z) + 1.68;
      if (!this.grounded || this.pos.y > groundY + 0.05) {
        this.velY -= 15.5 * dt;
        this.pos.y += this.velY * dt;
        if (this.pos.y <= groundY) {
          this.pos.y = groundY;
          this.velY = 0;
          this.grounded = true;
        }
      } else {
        // Smooth terrace/ramp following
        this.pos.y += (groundY - this.pos.y) * Math.min(1, dt * 14);
        this.grounded = true;
      }

      const bob = this.grounded && moveLen > 0.05 ? Math.sin(this.bobTime) * 0.04 : 0;
      this.applyCamera(bob);
    } else {
      const speed = sprint ? 92 : 44;
      if (moveLen > 0.001) {
        const clamped = Math.min(1, moveLen);
        move.divideScalar(moveLen).multiplyScalar(clamped);
        this.pos.x = Math.max(-760, Math.min(760, this.pos.x + move.x * speed * dt));
        this.pos.z = Math.max(-760, Math.min(760, this.pos.z + move.z * speed * dt));
      }
      if (this.keys.has('KeyE') || this.keys.has('Space')) this.pos.y += speed * 0.65 * dt;
      if (this.keys.has('KeyQ')) this.pos.y -= speed * 0.65 * dt;
      if (this.vertInput !== 0) {
        // Altitude-adaptive vertical speed: slow & precise near ground, brisk overhead
        const alt = Math.max(1.5, this.pos.y - this.hf.getHeight(this.pos.x, this.pos.z));
        const vSpeed = Math.max(6.5, Math.min(34, 4.5 + alt * 0.42));
        this.pos.y += this.vertInput * vSpeed * dt;
      }

      const minY = this.hf.getHeight(this.pos.x, this.pos.z) + 1.5;
      this.pos.y = Math.max(minY, Math.min(620, this.pos.y));
      this.applyCamera();
    }

    return this.pos;
  }
}
