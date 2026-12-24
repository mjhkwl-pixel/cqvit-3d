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
    const dist = Math.max(2.0, Math.min(72, alt * 0.0045 * units));
    const dir = new THREE.Vector3(0, 0, -1).applyEuler(new THREE.Euler(this.pitch, this.yaw, 0, 'YXZ'));

    if (this.mode === 'walk') {
      // Scrolling out smoothly elevates into free-flight drone mode so zoom is never blocked!
      if (direction < 0) {
        this.mode = 'drone';
        this.onModeChange?.('drone');
        if (document.pointerLockElement === this.canvas) {
          document.exitPointerLock?.();
        }
        const back = new THREE.Vector3(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
        this.pos.addScaledVector(back, -Math.max(6, dist));
        this.pos.y += Math.max(3.5, dist * 0.55);
        this.pitch = Math.max(-1.2, Math.min(0.4, this.pitch - 0.08));
      } else {
        const fwd = new THREE.Vector3(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
        const nx = this.pos.x + fwd.x * Math.min(8, dist);
        const nz = this.pos.z + fwd.z * Math.min(8, dist);
        const [rx, rz] = this.collision.resolve(nx, nz, 0.65);
        this.pos.x = rx;
        this.pos.z = rz;
        this.pos.y = Math.max(this.hf.getHeight(rx, rz) + 1.68, this.pos.y);
      }
    } else {
      if (direction < 0 && this.pitch > -0.18) {
        const back = new THREE.Vector3(Math.sin(this.yaw), 0.35, Math.cos(this.yaw)).normalize();
        this.pos.addScaledVector(back, dist);
        this.pitch = Math.max(-0.55, this.pitch - 0.03);
      } else {
        this.pos.addScaledVector(dir, direction * dist);
      }
    }

    this.pos.x = Math.max(-760, Math.min(760, this.pos.x));
    this.pos.z = Math.max(-760, Math.min(760, this.pos.z));
    const minY = this.hf.getHeight(this.pos.x, this.pos.z) + (this.mode === 'walk' ? 1.68 : 1.5);
    this.pos.y = Math.max(minY, Math.min(620, this.pos.y));
    this.applyCamera();
  }

  /** Pan camera horizontally relative to view yaw (supports walk & drone without jarring jumps). */
  private panByPixels(dx: number, dy: number, keepWalkMode = false) {
    this.glideActive = false;
    const right = new THREE.Vector3(Math.cos(this.yaw), 0, -Math.sin(this.yaw));
    const fwd = new THREE.Vector3(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));

    if (this.mode === 'walk' && keepWalkMode) {
      const scale = 0.068;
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
    const alt = Math.max(4, this.pos.y - this.hf.getHeight(this.pos.x, this.pos.z));
    const scale = Math.max(0.035, Math.min(0.65, alt * 0.0022));
    this.pos.addScaledVector(right, -dx * scale);
    this.pos.addScaledVector(fwd, dy * scale);
    this.pos.x = Math.max(-760, Math.min(760, this.pos.x));
    this.pos.z = Math.max(-760, Math.min(760, this.pos.z));
    const minY = this.hf.getHeight(this.pos.x, this.pos.z) + 1.5;
    this.pos.y = Math.max(minY, Math.min(620, this.pos.y));
    this.applyCamera();
  }

  private bindEvents() {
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
    window.addEventListener('blur', () => this.keys.clear());

    this.canvas.addEventListener('contextmenu', (e) => e.preventDefault());

    // Left drag rotates look; Right / Middle / Shift+Left drag pans freely across campus!
    this.canvas.addEventListener('mousedown', (e) => {
      this.canvas.focus({ preventScroll: true });
      this.dragMode = (e.button === 1 || e.button === 2 || e.shiftKey) ? 'pan' : 'look';
      this.lastX = e.clientX;
      this.lastY = e.clientY;
    });
    window.addEventListener('mouseup', () => {
      this.dragMode = 'none';
    });
    window.addEventListener('mousemove', (e) => {
      let dx = 0;
      let dy = 0;
      if (document.pointerLockElement === this.canvas) {
        dx = e.movementX;
        dy = e.movementY;
        this.glideActive = false;
        const sens = 0.0028;
        this.yaw -= dx * sens;
        this.pitch = Math.max(-1.42, Math.min(1.42, this.pitch - dy * sens));
        return;
      }
      if (this.dragMode === 'none') return;
      dx = e.clientX - this.lastX;
      dy = e.clientY - this.lastY;
      this.lastX = e.clientX;
      this.lastY = e.clientY;
      if (this.dragMode === 'pan') {
        this.panByPixels(dx, dy);
      } else {
        this.glideActive = false;
        const sens = 0.0032;
        this.yaw -= dx * sens;
        this.pitch = Math.max(-1.42, Math.min(1.42, this.pitch - dy * sens));
      }
    });

    // Touch: 1 finger follows touchDragMode ('look' default for effortless 360° rotation w/ flick inertia;
    // 'pan' moves across campus); 2 fingers on canvas pinch to zoom & pan!
    // Using e.targetTouches lets users hold the joystick with one thumb while rotating 360° with the other!
    let touchId: number | null = null;
    this.canvas.addEventListener('touchstart', (e) => {
      this.canvas.focus({ preventScroll: true });
      this.yawVel = 0;
      this.pitchVel = 0;
      this.lastTouchTs = performance.now();
      if (e.targetTouches.length === 1) {
        e.preventDefault();
        const t = e.targetTouches[0];
        touchId = t.identifier;
        this.lastX = t.clientX;
        this.lastY = t.clientY;
      } else if (e.targetTouches.length === 2) {
        e.preventDefault();
        touchId = null;
        const a = e.targetTouches[0];
        const b = e.targetTouches[1];
        this.lastPinchDist = Math.hypot(b.clientX - a.clientX, b.clientY - a.clientY);
        this.lastPinchMidX = (a.clientX + b.clientX) * 0.5;
        this.lastPinchMidY = (a.clientY + b.clientY) * 0.5;
      }
    }, { passive: false });
    this.canvas.addEventListener('touchmove', (e) => {
      e.preventDefault();
      if (e.targetTouches.length === 2) {
        const a = e.targetTouches[0];
        const b = e.targetTouches[1];
        const dist = Math.hypot(b.clientX - a.clientX, b.clientY - a.clientY);
        const midX = (a.clientX + b.clientX) * 0.5;
        const midY = (a.clientY + b.clientY) * 0.5;
        const dDist = dist - this.lastPinchDist;
        if (Math.abs(dDist) > 0.5) {
          this.zoomBy(dDist > 0 ? 1 : -1, Math.abs(dDist) * 2.2);
        }
        this.panByPixels(midX - this.lastPinchMidX, midY - this.lastPinchMidY, false);
        this.lastPinchDist = dist;
        this.lastPinchMidX = midX;
        this.lastPinchMidY = midY;
        return;
      }
      const now = performance.now();
      const dtSec = Math.max(0.012, (now - this.lastTouchTs) / 1000);
      this.lastTouchTs = now;
      const sensX = Math.min(0.0052, Math.max(0.0038, (Math.PI * 1.15) / Math.max(760, window.innerWidth * 1.9)));
      const sensY = sensX * 0.70;

      for (let i = 0; i < e.targetTouches.length; i++) {
        const t = e.targetTouches[i];
        if (t.identifier === touchId) {
          const dx = t.clientX - this.lastX;
          const dy = t.clientY - this.lastY;
          this.lastX = t.clientX;
          this.lastY = t.clientY;
          if (this.touchDragMode === 'pan') {
            this.panByPixels(dx, dy, true);
          } else {
            this.glideActive = false;
            const dYaw = -dx * sensX;
            const dPitch = -dy * sensY;
            this.yaw += dYaw; // unrestricted full 360° continuous rotation
            this.pitch = Math.max(-1.48, Math.min(1.48, this.pitch + dPitch));
            const instYawVel = Math.max(-3.2, Math.min(3.2, dYaw / dtSec));
            const instPitchVel = Math.max(-2.0, Math.min(2.0, dPitch / dtSec));
            this.yawVel = this.yawVel * 0.65 + instYawVel * 0.35;
            this.pitchVel = this.pitchVel * 0.65 + instPitchVel * 0.35;
            this.applyCamera();
          }
        }
      }
    }, { passive: false });
    const onTouchEnd = (e: TouchEvent) => {
      if (e.targetTouches.length === 1) {
        touchId = e.targetTouches[0].identifier;
        this.lastX = e.targetTouches[0].clientX;
        this.lastY = e.targetTouches[0].clientY;
      } else {
        touchId = null;
        // Stop stale momentum if finger lingered stationary before lift
        if (performance.now() - this.lastTouchTs > 90) {
          this.yawVel = 0;
          this.pitchVel = 0;
        }
      }
    };
    this.canvas.addEventListener('touchend', onTouchEnd);
    this.canvas.addEventListener('touchcancel', onTouchEnd);

    // Universal scroll wheel zoom (works in BOTH walk and drone modes!)
    this.canvas.addEventListener('wheel', (e) => {
      e.preventDefault();
      if (Math.abs(e.deltaY) < 0.01) return;
      const units = Math.min(280, Math.abs(e.deltaY) * (e.deltaMode === 1 ? 24 : 1));
      this.zoomBy(e.deltaY < 0 ? 1 : -1, units);
    }, { passive: false });

    // Double-click canvas enters PointerLock in walk mode
    this.canvas.addEventListener('dblclick', () => {
      if (this.mode === 'walk' && document.pointerLockElement !== this.canvas) {
        this.canvas.requestPointerLock?.();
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

    // Apply gentle flick inertia so camera settles smoothly after a swipe
    if (Math.abs(this.yawVel) > 0.015 || Math.abs(this.pitchVel) > 0.015) {
      this.yaw += this.yawVel * dt;
      this.pitch = Math.max(-1.48, Math.min(1.48, this.pitch + this.pitchVel * dt));
      const damp = Math.exp(-7.5 * dt);
      this.yawVel *= damp;
      this.pitchVel *= damp;
      if (Math.abs(this.yawVel) <= 0.015) this.yawVel = 0;
      if (Math.abs(this.pitchVel) <= 0.015) this.pitchVel = 0;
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

      const minY = this.hf.getHeight(this.pos.x, this.pos.z) + 1.5;
      this.pos.y = Math.max(minY, Math.min(620, this.pos.y));
      this.applyCamera();
    }

    return this.pos;
  }
}
