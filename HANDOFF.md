# 重庆旅游职业学院 3D 校园项目交接文档（v14d）

- **项目路径**：`cqvit-3d/`（Vite 6 + TypeScript + Three.js `0.172.0`）
- **当前构建**：`dist/assets/index-rXxeqxlh.js`（零 TS / 控制台报错）
- **本地运行**：
  ```bash
  cd cqvit-3d
  npm install
  npm run dev         # 或 npm run build && npm run preview -- --port 4173 --strictPort
  ```
- **地理原点**：黔江校区（`29.5096093°N, 108.8148471°E`，海拔 `551.91m`）
- **数据与贴图（均已在 `public/` 内，离线完整可用）**：
  - `public/data/`：`dem_campus.{bin,json}`、`dem_outer.{bin,json}`、`roads_osm.json`、`sat_bounds.json`
  - `public/textures/`：`campus_sat.jpg`、`outer_sat.jpg`、`emblem.jpg`、`hotel_emblem_red.png`、`hotel_lobby_int.jpg`、`lib_door_banner.jpg`、`lib_plinth_strip.jpg`、`lib_sculpture_*.png`、`canteen_sign.png`
- **已完成关键版本**：
  - `v9–v11`：真实 DEM/OSM 地形 + 多层世界空间 PBR 草地/石材 + 官方车辆指引图校准 + 全建筑 3D 标注（`L` 键）。
  - `v12`：酒店实训大楼（B02）与图书馆（B01）1:1 建模 + 实拍抠图 6 层孔子周游列国铜雕。
  - `v13 / v13b`：IBL `envMapIntensity` 分级、午后/黄昏斜射阳光、`MeshPhysicalMaterial` 清漆玻璃、接触 AO 裙边、`EffectComposer` 轻量化 Bloom + 色彩分级。
  - `v14 / v14b`：食堂（B07 · 筷乐食间）按实拍图 1:1 重建（左翼弧形玻璃、三层露台、遮阳伞、`筷乐食间` 抠图招牌、右侧可上楼楼梯间门与 8 级可见踏步）。
  - `v14c / v14d`：手机端适配（竖屏无重叠、左下角虚拟摇杆移动、顶部一键切换 `单指旋转` / `单指平移`、默认单指 360° 连续旋转、`~0.0048 rad/px` 柔和灵敏度 + 阻尼惯性、支持摇杆移动与旋转同时进行）。
- **常用代码入口**：
  - `src/core/sceneSetup.ts` / `lightingSky.ts`：渲染管线、阴影、天空云层、后处理
  - `src/materials/pbrLibrary.ts`：PBR 材质与 `envMapIntensity` 分级
  - `src/world/buildingBuilder.ts`：图书馆 / 酒店实训大楼 / 食堂（`buildBlueGym`）等建筑
  - `src/world/terrainBuilder.ts` / `foliageProps.ts`：地形、植被、车辆、道具
  - `src/gameplay/playerController.ts` / `src/ui/hud.ts`：手机摇杆、单指 360° 旋转、HUD
  - `src/data/campusData.ts` / `landmarks.ts`：建筑坐标、尺寸、快捷地标
- **新账号恢复方法**：把项目文件夹（或 GitHub 仓库）导入新对话后，让 AI 读取本文件 `HANDOFF.md` 即可直接继续开发。
