import './style.css';
import { loadTerrainAndOsm } from './core/heightfield';
import { createSkySystem, TimeOfDay } from './core/lightingSky';
import { createSceneRig } from './core/sceneSetup';
import { LANDMARKS } from './data/landmarks';
import { AmbientAudio } from './gameplay/audio';
import { CampusCollision } from './gameplay/collision';
import { CameraMode, PlayerController } from './gameplay/playerController';
import { createPbrLibrary } from './materials/pbrLibrary';
import { MinimalHud } from './ui/hud';
import { CampusLabelsOverlay } from './ui/labels';
import { buildAllBuildings } from './world/buildingBuilder';
import { buildFoliageAndProps } from './world/foliageProps';
import { buildSportsPlazasRoads } from './world/sportsPlazasRoads';
import { buildTerrains } from './world/terrainBuilder';

declare global {
  interface Window {
    __cqvitDebug?: {
      setView: (pos: [number, number, number], target: [number, number, number], mode?: CameraMode) => void;
      setTod: (tod: TimeOfDay) => void;
      setLabels: (visible: boolean) => void;
      setTouchMode: (mode: 'pan' | 'look') => void;
      setJoystick: (x: number, y: number) => void;
      goLandmark: (idx: number, instant?: boolean) => void;
      getStats: () => {
        triangles: number;
        calls: number;
        fps: number;
        pos: [number, number, number];
        yaw: number;
        pitch: number;
        mode: CameraMode;
        touchMode: 'pan' | 'look';
      };
    };
  }
}

async function bootstrap() {
  const bar = document.getElementById('loading-bar')!;
  const label = document.getElementById('loading-label')!;
  const setProgress = (pct: number, text: string) => {
    bar.style.width = `${pct}%`;
    label.textContent = text;
  };

  const canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
  const rig = createSceneRig(canvas);

  setProgress(25, '正在读取真实高程地形…');
  const { heightfield, satBounds, osmRoads } = await loadTerrainAndOsm();

  setProgress(45, '正在生成材质与大气天空…');
  const mats = createPbrLibrary(rig.maxAniso);
  let liveWorld: ReturnType<typeof buildFoliageAndProps> | null = null;
  let sportsSetNight: ((n: number) => void) | null = null;

  const sky = createSkySystem(rig, (night) => {
    mats.setNightFactor(night);
    sportsSetNight?.(night);
    liveWorld?.setNightFactor(night);
  });

  setProgress(62, '正在构建校园地形与边界底座…');
  const terrain = await buildTerrains(rig.scene, heightfield, satBounds, rig.maxAniso);

  setProgress(76, '正在建造校园建筑与运动场…');
  const { flags, getSurfaceY, setNightFactor: setSportsNight } = buildSportsPlazasRoads(rig.scene, heightfield, osmRoads, mats, rig.maxAniso);
  sportsSetNight = setSportsNight;
  sportsSetNight(sky.getNightFactor());
  const { solarAnchors, acAnchors } = buildAllBuildings(rig.scene, heightfield, mats, rig.maxAniso);

  setProgress(90, '正在种植植被与初始化交互…');
  liveWorld = buildFoliageAndProps(rig.scene, heightfield, mats, solarAnchors, acAnchors, rig.maxAniso, getSurfaceY);
  liveWorld.setNightFactor(sky.getNightFactor());

  const labels = new CampusLabelsOverlay(heightfield);
  const collision = new CampusCollision();
  const controller = new PlayerController(rig.camera, canvas, heightfield, collision, getSurfaceY);
  const audio = new AmbientAudio();

  const hud = new MinimalHud(heightfield.originElevASL, {
    onTod: (tod) => sky.setTimeOfDay(tod),
    onToggleMode: () => controller.toggleMode(),
    onToggleTouchMode: () => controller.toggleTouchDragMode(),
    onJoystick: (x, y) => controller.setJoystick(x, y),
    onToggleLabels: () => labels.toggle(),
    onToggleAudio: () => audio.toggle(),
    onLandmark: (idx) => {
      const lm = LANDMARKS[idx];
      if (lm) controller.jumpToLandmark(lm, false);
    },
    onZoom: (dir) => controller.zoomBy(dir, 140),
    onVertical: (dir) => controller.setVerticalInput(dir),
    onJumpPoint: (wx, wz) => controller.jumpToPoint(wx, wz),
  });
  hud.setLabelsVisible(labels.isVisible());
  hud.setTouchDragMode(controller.touchDragMode);
  window.addEventListener('keydown', (e) => {
    if (e.key === 'l' || e.key === 'L') {
      hud.setLabelsVisible(labels.toggle());
    }
  });
  controller.onModeChange = (m) => hud.setMode(m);
  controller.onTouchModeChange = (m) => hud.setTouchDragMode(m);
  controller.onLandmarkKey = (idx) => {
    const lm = LANDMARKS[idx];
    if (lm) {
      hud.setActiveLandmark(idx);
      controller.jumpToLandmark(lm, false);
    }
  };
  hud.setMode(controller.mode);

  // QA / inspection handle
  let lastFps = 60;
  window.__cqvitDebug = {
    setView: (pos, target, mode) => controller.setRawView(pos, target, mode),
    setTod: (tod) => {
      hud.setActiveTod(tod);
      sky.setTimeOfDay(tod);
    },
    setLabels: (visible) => {
      labels.setVisible(visible);
      hud.setLabelsVisible(visible);
    },
    setTouchMode: (mode) => controller.setTouchDragMode(mode),
    setJoystick: (x, y) => controller.setJoystick(x, y),
    goLandmark: (idx, instant = true) => {
      const lm = LANDMARKS[idx];
      if (lm) {
        hud.setActiveLandmark(idx);
        controller.jumpToLandmark(lm, instant);
      }
    },
    getStats: () => ({
      triangles: rig.renderer.info.render.triangles,
      calls: rig.renderer.info.render.calls,
      fps: Math.round(lastFps),
      pos: [
        Math.round(controller.pos.x * 10) / 10,
        Math.round(controller.pos.y * 10) / 10,
        Math.round(controller.pos.z * 10) / 10,
      ],
      yaw: Math.round(controller.yaw * 1000) / 1000,
      pitch: Math.round(controller.pitch * 1000) / 1000,
      mode: controller.mode,
      touchMode: controller.touchDragMode,
    }),
  };

  setProgress(100, '准备就绪');
  setTimeout(() => hud.show(), 180);

  // Animation loop
  let prev = performance.now();
  let fpsAcc = 0;
  let fpsFrames = 0;
  let frameCount = 0;

  const animate = (now: number) => {
    requestAnimationFrame(animate);
    const frameMs = Math.max(1, now - prev);
    const dt = Math.min(0.05, frameMs / 1000);
    prev = now;

    rig.recordFrameMs(frameMs);
    fpsAcc += frameMs;
    fpsFrames++;
    if (fpsFrames === 1 || fpsAcc >= 400) {
      lastFps = (fpsFrames * 1000) / fpsAcc;
      fpsAcc = 0;
      fpsFrames = 0;
    }

    const t = now * 0.001;
    const playerPos = controller.update(dt);
    sky.update(t, playerPos);
    terrain.update(t);
    const altAboveGround = Math.max(0, playerPos.y - heightfield.getHeight(playerPos.x, playerPos.z));
    rig.updateShadowFollow(playerPos, controller.mode, altAboveGround);
    liveWorld?.update(t, dt);

    // Subtle rippling flags at South Ceremonial Plaza
    for (const f of flags) {
      const posAttr = f.geo.attributes.position;
      for (let i = 0; i < posAttr.count; i++) {
        const x = posAttr.getX(i);
        const y = posAttr.getY(i);
        const w = x / 3.2;
        const wave = Math.sin(t * 3.8 - x * 1.9 + f.phase) * 0.22 * w + Math.cos(t * 2.1 + y) * 0.06 * w;
        posAttr.setZ(i, f.baseZ[i] + wave);
      }
      posAttr.needsUpdate = true;
    }

    if (frameCount++ % 3 === 0) {
      hud.update(playerPos.x, playerPos.y, playerPos.z, controller.yaw);
    }
    rig.render();
    labels.update(rig.camera, window.innerWidth, window.innerHeight, controller.mode === 'walk');
  };
  requestAnimationFrame(animate);
}

bootstrap().catch((err) => {
  console.error('Failed to bootstrap cqvit-3d:', err);
  const label = document.getElementById('loading-label');
  if (label) label.textContent = `加载出错：${err instanceof Error ? err.message : String(err)}`;
});
