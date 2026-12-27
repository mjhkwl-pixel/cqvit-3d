# 重庆旅游职业学院 3D 校园项目交接文档（v28）

- **项目路径**：`cqvit-3d/`（Vite 6 + TypeScript + Three.js `0.172.0`）
- **当前构建**：`dist/assets/index-DI56btyF.js`（零 TS / 控制台 / 404 报错）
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
  - `v15`：天空卷云/星点/弯月晕、地形微凹凸法线与黔江动态波纹水面、沥青粗糙度贴图与坡道减速带、P1/P3/P12 停车场围边挡车器与车辆对齐、悬臂路灯光斑 + 4 盏关键节点晨昏暖光、操场菲涅尔体积光锥、银杏/花树与接触阴影、电动车细节、行驶车辆车窗/车轮/车灯光束、28 名行走学生、2 架巡航无人机、扇翅飞鸟、东干道井盖贴合。
  - `v15b`：全校草坪去暗斑/泥色、道路纵向平滑 + `3.8m` 护坡裙边、乒乓球台面防穿模、消除 `S02` 与 `P03_main` 底座重叠、缩小草丛并过滤陡坡。
  - `v15c`：按实际步行坡感重做校内连续分段高程（`src/core/heightfield.ts`）：
    - 南门/博雅广场/图书馆/酒店/P1/1–3教学楼保持平缓（`1.5m–2.6m`）。
    - 从食堂（B07）往下走持续变低（`4.6m → 1.9m`）；从食堂旁马路往上走坡度最陡最明显（`4.6m → 25.2m`）。
    - 从羽毛球场旁十字路口（`70, 55`）往上持续抬高（`3.9m → 21.2m`）。
    - 从东门（G03，`7.6m`）往下走持续变低，到酒店实训大楼（B02，`2.0m`）附近平缓落地。
  - `v15d`：按用户上传的 6 组实拍图 1:1 精修 5 大地标与走廊（东门 `G03`、南门 `G01`、篮球场 `S03`、羽毛球场 `S02`、两球场间东干道 `R_east_spine`、操场与主席台 `S01 / B19`）。
  - `v16`：统一 `PointerEvent` 拖拽旋转、宿舍山墙楼梯间采光槽窗、黔江暖香槟高层天际线、东干道与各球场/东门/操场成排林荫绿化及红白竖版校训灯杆旗。
  - `v17`：全校马路路网与围墙重构（`src/data/campusData.ts` / `src/world/sportsPlazasRoads.ts`）：
    - 放弃切穿校内道路与南门广场的粗略 `osmRoads.boundary` 水平方块墙，改用**连续贴地 `BufferGeometry` 围墙**（每 `6m` 逐点采样高程、底边深埋 `-2.6m`、顶配压顶盖板与 `12m` 间距浅粉石柱），严格绕行在所有道路与建筑外侧，衔接南门浅粉铁艺围栏并在东门 `G03` 与 `R_se_service` 南口留出净空。
    - 校内路网节点精确对齐：`R_sw_connector` 起点收回到 `[-18, 72]` 与 `R_west_spine` 平齐合并；`R_east_spine` 南端收在围栏内 `[66, 336]` 经 `R_south_east` 直通 `P1` 入口 `[91, 332]`；`R_se_service` 顺接拓宽后的南门外主路（`x = -76..172`）；`R_south_west` 西端增加圆形掉头坪并内缩至围墙以内；`R_west_spine` 北端收于北区实训楼广场。
    - `buildRoadRibbon` 增加向心 `CatmullRomCurve3` 弯道平滑、降低路面偏置（`0.36 → 0.24`）与柔和放坡护坡裙边、交叉口高程锁定与无黄线沥青衔接圆垫，彻底消除路边灰白高墙、悬空断头与黄线交叉打架。
  - `v18`：对照 Google Drive 实拍开学指引视频（实际路线为**南门 `G01` → 博雅广场 `P02` → 图书馆 `B01` 南门前廊**）1:1 重建主轴景观与建筑细节：
    - 博雅广场 `P02`：替换为浅灰花岗岩前场 + 细红褐饰带、红色 **`校园分布图`** 导览牌、两片花岗岩镶边草坪、下沉深色景观水池 + 蓝白木栅栏 + 警示牌、**`修己明志精艺济用`** 白色石拱门（已消除拱腹 Z-fighting 并配礁石簇）、北草坪太湖假山白砾床 + 接地石座 **`108°48′E / 29°30′N`** 蓝牌 + 校训石、10 座方柱条纹格栅景观灯柱与 8 盏矮灯桩；3 根旗杆移至西侧前场让开中轴视野；长椅/垃圾桶/井盖/宣传栏/行走学生全部绕行至两侧步道。
    - 图书馆 `B01`：新增抬高花岗岩前廊地坪消除草地穿模、重型灰混凝土方柱 + 暖黄球形壁灯、吊顶格栅、半透明雨棚、白框玻璃幕墙与高清 `黔江图书馆 / QIANJIANG LIBRARY` 门楣、正门台阶与西侧外楼梯不锈钢斜扶手及斜梁精确对齐；孔子铜雕移至东侧独立草坪岛，完全敞开图书馆主入口。
    - 南门 `G01` & 酒店实训大楼 `B02`：移除遮挡校名牌匾的中央铁马（保留东侧车道铁马），西出口新增蓝底 **`出口`** 牌，并提亮 `B02` 侧墙薄荷绿至日间实拍色温。
  - `v19`：打通图书馆 `B01` 北面中央一楼门厅（正对 `• 邮政快递` 标注 `24.5, 125` 与用户红箭头位置），并拉平 `P01` 广场高程：
    - 将北门厅两侧白墙收至 `3.8m` 以上、改用灰混凝土角柱并补齐吊顶格栅与球形壁灯，从东侧廊道可直视直入；东侧开口处加挂绿色 **`← 邮快超市 · 中国电信`** 导向牌。
    - 门厅内居中布置 **`重庆旅游职业学院学生服务中心（中国电信 / 电信校园网）`**（东半幅）与 **`中国邮政 邮快超市 / EXPRESS STORE（重庆旅游职业学院店）`**（西半幅），配纸箱堆、红白编织袋、管状 U 形扶手蓝色平板推车；移除西侧廊道旧位置门面，`黔江图书馆` 门楣抬至门厅上方。
    - 将 `P01` 整平范围北扩至 `z = 70` 并锁定至 `2.1m`，北门厅台阶改为低平衔接踏步，同时清空门厅正前方 `x = 15..34` 石墩。
  - `v20`：对照视频 `02:18–02:46` 与 `03:54–04:16` 修正图书馆 `B01` 真实二层主入口建筑结构：
    - 南北两面 **`黔江图书馆 / QIANJIANG LIBRARY`** 主入口大门均抬至 **二楼（`y = 3.8m`）**，门外各新建一座 `14m` 宽、**一楼直通二楼平台**的室外混凝土大踏步楼梯（18 级踏步、斜板底面、护栏与 4 根不锈钢斜扶手，中跨配支撑柱并保持楼梯下通透可穿行）；移除原冗余西侧小楼梯与北侧深色衔接带。
    - 拓展图书馆前廊地坪无缝对接 `P01` 与 `P02`；**南面楼梯下**保留玻璃前厅与木色双开门，**北面二楼楼梯平台下**安置 **`重庆旅游职业学院学生服务中心（中国电信 / 电信校园网）`** 与 **`中国邮政 邮快超市 / EXPRESS STORE`**（含吊顶斜撑梁、东侧导向牌、纸箱/编织袋与 U 形扶手蓝推车）。
  - `v21`：修正图书馆南侧雕像位置、重建北侧楼梯下朝南真实走入式 3D 内部空间，并全面优化手机端触控与升降操作：
    - 孔子周游列国铜雕移回图书馆南侧二楼大踏步楼梯**正前方居中**（原尺寸 `[1, 1, 1]`，世界坐标 `24.5, 197.0`），移除东侧临时草坪岛。
    - 北侧二楼楼梯及平台下方（`z = -27.2 .. -32.6`，`5.4m` 纵深）重建为两间**大门朝南（`+Z`）**的真实走入式 3D 内部房间，前廊保持东西贯通；`斜顶` 贴合楼梯底板无黑缝，右侧东外墙开设真实采光窗。左侧 `学生服务中心 / 中国电信` 为透明玻璃隔断 + 半掩玻璃门 + 悬挂 `中国电信` 蓝牌 + 双办公桌显示器座椅 + `校园卡办理处` 横幅及双木门；右侧 `中国邮政 邮快超市` 为敞开式大门 + 卷帘门盒 + 3 排 3D 蓝色钢制货架及暖色纸箱 + 深绿收银台与自扫终端 + 办公桌蓝椅 + 站立广告牌与邮袋框；东侧加挂 `← 邮快超市 · 中国电信 / 二楼楼梯下（大门朝南）` 导向牌。
    - 触控交互（`src/gameplay/playerController.ts` / `src/ui/hud.ts`）：双指缩放改用连续等比例算法（去除每次移动 `2.0m` 最小跳变与微小抖动即切航拍），加入防误触死区与抬指防跳保护（`140ms`）；单指滑动降低抖动并加入横向主导俯仰抑制与柔和惯性阻尼；新增支持长按的 `▲` / `▼` 高度升降按钮（并加 `try/catch` 保护 `setPointerCapture`），漫步模式下按住 `▲` 自动平滑切入航拍升高。
  - `v22`：全局光影与阴影管线重调（`sceneSetup.ts` / `lightingSky.ts` / `pbrLibrary.ts` / `foliageProps.ts` / `main.ts`）：
    - 阴影管线：切换至真正支持 `shadow.radius = 1.65` 的 `PCFShadowMap`（桌面端 `4096×4096` / 触屏端 `2048×2048`），收紧 `bias = -0.00018` / `normalBias = 0.022` 消除阴影飘浮；`updateShadowFollow` 改为**按离地高度动态缩放阴影视锥**并沿水平视线向前偏移 `30%~44%`。
    - 色彩与曝光：移除 `GradeShader` 在 sRGB 空间对阴影叠加的蓝色偏置，改为按时段控制的柔和 `uLift`/`uGain` + S 曲线对比度；校准 `dawn` / `day` / `dusk` 天光、地面反光、PMREM 天空底色与雾色（消除阴面混凝土/花岗岩泛蓝发死及黄昏草坪黑死）。
    - 自发光与灯效：修复 `setNightFactor(0)` 在白天清零店铺灯箱/球灯自发光的缺陷，改用 `userData.dayEmissive` 平滑过渡；柔和放宽黄昏 `heroNightLights` 照射范围与强度。
  - `v23`：全面重做校内人物、汽车与电瓶车精细建模（新增 `src/world/actorsBuilder.ts`，接入 `src/world/foliageProps.ts`）：
    - **轿车 / SUV 双车型**：基于侧轮廓 `ExtrudeGeometry` 倒角曲面车身与独立座舱玻璃（斜切前后挡风、后视镜壳/镜臂、鲨鱼鳍天线、镀铬窗框与门把手、前格栅/下唇/车标、SUV 尾翼与行李架、双出排气），轮拱内衬 + 橡胶胎 + **5 辐银色合金轮毂**，LED 大灯/雾灯与**红色贯穿尾灯**（外推至 `0.06m` 倒角外避免遮挡），**重庆蓝牌 `渝H·8A216` / 新能源绿牌 `渝H·D5092`** 与车底接触 AO 阴影。
    - **多材质校园电瓶车 / 踏板车**：拆分烤漆前挡板/车壳/前挡泥板、哑光黑脚踏板/皮坐垫/轮胎/尾架/脚撑与银色镀铬前叉/车把/圆镜/大灯圈。
    - **关节化校园行走学生（34 人）**：`LatheGeometry` 柔和肩腰身形 + 颈部与椭圆头部（五官贴图 + 贴合弧形短发 / 长发马尾两种发型，无遮眼方块刘海）、双肩背包、随步伐反向摆动的分色袖筒与小臂手掌（内收肩关节贴合衣身）、分色长裤 + 运动鞋（修正膝/肘弯曲方向与道路高度偏移）、脚下软接触阴影，并新增图书馆北廊道行走路线。
  - `v24`：将 `src/world/actorsBuilder.ts` 全面升级为**多截面平滑放样（Lofted `BufferGeometry`）+ 离线程序化 PBR 纹理**：
    - **车辆（轿车 / SUV）**：改用 15 截面 20 点对称 `carSection` 放样车身（修复初版 `(ym+yt)*0.54` 车顶翘角笔误，去掉强制增厚膨胀，加入腰线棱角与轮眉包边），薄层弧形车顶 + 坐标精确对齐的 A/B/C/D 柱（无悬空缝隙）+ 收拢 SUV 尾翼；`depthWrite: false` 私密镀膜玻璃下可见仪表台、方向盘、中控扶手及圆润座椅头枕；`LatheGeometry` 倒角轮胎 + 刹车鼓 + **10 辐（分体 5 双辐）机加工铝合金轮毂**；4 点贴合曲面包角**双透镜 LED 大灯（含日行灯与黄琥珀转向角灯）**与**熏黑宝石红贯穿尾灯**；前进气格栅纹理、车标与双出排气；行驶车队同步挂载重庆蓝/绿牌（`渝H·8A216` / `渝H·3C947` / `渝H·D5092`）。
    - **电瓶车 / 踏板车**：放样曲面流线前挡板与衔接脚踏板的后车壳、前后 `TorusGeometry` 圆弧挡泥板与橡胶胎、**5 辐镀铬轮毂**、弧形鞍座、仪表小屏、刹车手把、圆镜、尾架与红色尾灯。
    - **行走学生（34 人）**：柔和化面部纹理（较大深色虹膜、眼神光、自然眉唇、淡腮红、`roughness: 0.74`）并保留立体鼻耳；哑光发丝纹理（`roughness: 0.80`）+ 贴合颅骨的偏分碎刘海与长发马尾；细化棉质交叉编织衣物纹理（消除粗竖条纹感），配柔和肩袖与卷边袖口/裤脚消除锯齿接缝。
    - **后续可选升级**：当前全离线程序化建模已达轻量级 Web 几何上限；如需主机游戏级写实车型与骨骼动画人物，可在 `public/models/` 放入本地 CC0/开源 `.glb` 资源并在 `manifest.json` 注册。
  - `v24.1`：已接入基于 `GLTFLoader` + `SkeletonUtils` 的无感 `.glb` 模型替换管线（`src/world/glbActorLoader.ts`、`public/models/manifest.json`、`public/models/README.md`），支持 `sedan` / `suv` / `scooter` / `student` 四个槽位自动等比缩放接地、保留 AO 阴影/车灯光束、按材质关键词随机车漆配色以及骨骼 `Walk` 动画混合播放；默认 `manifest.json` 为 `{}`，零 404 并无缝回退至 `v24` 程序化模型。
  - `v25`：已从 Grab3D（**CC0 1.0 Public Domain**）离线内置 5 套 PBR `.glb` 实模至 `public/models/`（共约 `7.3 MB`，零外链）：`sedan.glb`（`1.2M` / `19,368 tris`）、`suv.glb`（`1.4M` / `19,885 tris`）、`scooter.glb`（`1.3M` / `19,290 tris`）、经 `@gltf-transform/cli` 减面优化的男女双骨骼学生 `student.glb`（`hoodie-teen-rigged`，`1.7M` / `11,998 tris`）与 `student_girl.glb`（`teen-girl-rigged`，`1.9M` / `11,998 tris`，带 `walk`/`run` 动画）。同时升级 `glbActorLoader.ts` 与 `actorsBuilder.ts`：新增 `paintHueRange` HSV 贴图图集遮罩重着色（保留 AO/法线/粗糙度，不误伤玻璃、轮胎、坐垫与车灯）、`clearcoat` `MeshPhysicalMaterial` 清漆反光、`/paint/i` 无贴图辅助烤漆件自动同步（修正 SUV 备胎罩 `1990s-suv_paint_x` 与电瓶车前挡泥板/车头罩 `scooter_paint_mint_x` 配色），以及 `student` / `student2` 交替行走出场。已通过 `npx tsc --noEmit && npm run build` 及 Playwright 多视角核验（零 404 / 零控制台报错）；清空 `manifest.json` 为 `{}` 即可无缝回退 `v24` 程序化模型。
  - `v26`：按需求**彻底移除所有校外元素**，打造纯净校园沙盘模型：`campusData.ts` 新增统一边界多边形 `CAMPUS_BOUNDARY_POLY` 及 `isPointInCampusPoly` / `signedDistToCampusPoly`，移除 `B21a`/`B21b`（`沸城时代`）、清空 `CITY_BUILDINGS`（`贵丰公馆`/`峡谷美地`/东侧高层等 24 栋）、移除校外 `P12_park`，并将 `R_se_service` 南口收至 `[156, 345]`；`terrainBuilder.ts` 移除 `outerMesh` 与 `outer_sat.jpg`（山体/峡谷/河流/城区底图），改用 `320×520` SDF 遮罩精确裁切 `campusMesh` 并沿边界生成石材切面底座（`#aba295` → `#8f949a` → `#767c84`，底面 `y = -10`）；`sportsPlazasRoads.ts` 移除周边 OSM 主干道、将南门外前场路面裁至 `66m` 宽并微调 `B19` 主席台外侧东围墙避免穿出；`foliageProps.ts` 移除西侧峡谷林地（920 棵）、北侧山坡杂树（65 棵）、校外公路车流（保留 P1/P3 校内停放车辆）与峡谷盘旋飞鸟，并将全部树木/草丛/灌木过滤在边界内；`actorsBuilder.ts` 兼容空车流列表；`labels.ts` 移除 `峡谷美地` / `沸城时代` 标注；`landmarks.ts` 与 `index.html` 将 `6 观峡` 改为 `6 全景`（`[38, 285, 625] → [42, 6, -5]`）；`collision.ts` 收紧漫步范围至 `[-140, 275] × [-360, 375]`；`lightingSky.ts` 调亮下半球底色并减弱雾效。已通过 `npx tsc --noEmit && npm run build` 及多视角 Playwright 核验（`BAD_HTTP: none` / `ERRORS: none`）。
  - `v27`：修复校园行人“同质化浅色克隆 + 短路原地踏步”并清理篮球场 `S03` 穿模假人：从 Grab3D（CC0 1.0）新增 5 套带骨骼 PBR 角色并压缩贴图至 `768px`（`student_boy2.glb`、`student_sweater.glb`、`student_athlete.glb`、`student_man.glb`、`student_woman.glb`），同时将原 `student.glb` 与 `student_girl.glb` 贴图缩至 `768px`（合计 **7 套不同穿搭角色**，`public/models/` 总计约 `15 MB`）；`glbActorLoader.ts` 扩展 `student3..student7` 槽位；`actorsBuilder.ts` 改为**按路径轮换分配**避免相邻重复、加载期间隐藏旧程序化假人避免闪烁、并按**真实路径弧长 + 物理步速 `1.25–1.65 m/s`** 推进并同步 `AnimationMixer` 速率（`mps / 1.45`），彻底消除短路径原地踏步与脚滑；`sportsPlazasRoads.ts` 将 `S03` 基准改为 `maxH + 0.18` 消除北侧草地穿模，移除 12 个低模方块假人并将两颗篮球落回地面 `y = 0.13`。已通过 `npx tsc --noEmit && npm run build` 与 Playwright 前后 `3.5s` 位移对比核验（`BAD_HTTP: none` / `ERRORS: none`）。
  - `v28`：对照 `public/data/dem_campus.bin` 与实拍坡感，全面恢复黔江山地校园**真实高低差（`1.5m → 41.0m`，整体落差 `39.5m`）**并精修陡坡接缝：`src/core/heightfield.ts` 恢复南低盆地（南门 `1.5m`、博雅广场 `1.7m`、图书馆/博约广场 `2.1m`、酒店/P1 `2.0m`）、东门下坡阶梯（`G03 12.8m → B09 13.2m / B10 11.4m → 乒乓球平台 8.8m → B08a 7.4m → P3 5.8m → B08b 3.6m → B02 2.0m`）、**中段双球场实拍反差（羽毛球场 `S02 2.8m` vs 篮球场 `S03 11.8m`，`+9.0m` 高差）**、食堂旁西侧最陡上坡（`B07 8.4m → B14 13.0m → B13 18.2m → B12 23.8m → B11 29.0m → B15 33.8m → B18b 39.5m → B18a 41.0m`，`+32.6m`）及中东线上坡（`B06 11.6m → B05 16.8m → B04 21.6m → PK_AUD 17.5m / B03 20.4m → S04 26.5m / S01 27.2m → P04 30.2m → PK_NE 33.8m / B17 34.8m / B16 36.0m`）；`src/world/sportsPlazasRoads.ts` 加深路缘护坡（`5.2m`）、球场/操场/广场/停车场挡土基座，新增 `buildRoadRibbon` 可选 `outSamples` 输出并将 `R_east_spine` 西侧花岗岩人行道、混凝土挡土立面（`4.4m`）、深棕栏杆与井盖精确对齐平滑后的真实路面曲线与高程（延伸至 `z = 49` 衔接路口），同时统一 `junctionHeights` 横断面公式消除 `[70, 55]` 十字路口高差翘边；`src/world/foliageProps.ts` 移除 `S02` 西北侧陡草坡浮空电动车簇 `[32, -20]`。已通过 `npx tsc --noEmit && npm run build` 及多视角 Playwright 核验（`BAD_HTTP: none` / `ERRORS: none`）。
- **常用代码入口**：
  - `src/core/sceneSetup.ts` / `lightingSky.ts` / `heightfield.ts`：渲染管线、阴影、天空云层、后处理、DEM 运行时平整
  - `src/materials/pbrLibrary.ts`：PBR 材质、沥青粗糙度贴图与 `envMapIntensity` 分级
  - `src/world/buildingBuilder.ts`：图书馆 / 酒店实训大楼 / 食堂（`buildBlueGym`）等建筑
  - `src/world/sportsPlazasRoads.ts` / `terrainBuilder.ts` / `foliageProps.ts`：道路停车场、操场体积光、地形水面、植被、路灯、车辆、学生与无人机
  - `src/gameplay/playerController.ts` / `src/ui/hud.ts`：手机摇杆、单指 360° 旋转、HUD
  - `src/data/campusData.ts` / `landmarks.ts`：建筑坐标、尺寸、快捷地标
- **已知细节与待优化项（供下一个 AI 接手修改）**：
  1. **篮球场 `S03` 西侧挡土墙**：`S02` 羽毛球场（`2.8m`）与 `S03` 篮球场（`11.8m`）之间按实测存在 `+9.0m` 台地高差，目前 `S03` 西侧（`src/world/sportsPlazasRoads.ts`）为一面裸露灰混凝土高挡土墙；后续可按用户反馈改为绿植护坡、分阶挡土墙或室外连梯。
  2. **原始 DEM 噪声提示**：`public/data/dem_campus.bin` 局部有异常尖峰（如 `(64,260)`、`(-100,340)`、`(156,336)` 处），不要直接用原始 DEM 取代 `src/core/heightfield.ts` 中的 `gradeCampusTerrain()` 参数化阶梯曲面，调整坡度时请优先改 `westProfileZ` / `gradeRect` 目标高程。
  3. **道路与路侧构件联动**：陡横坡路段（如 `R_east_spine` 经 `S02`/`S03` 之间）的路面高程采用 `hc * 0.42 + hMax * 0.58 + yOffset` 并做纵向平滑；新增人行道、栏杆或井盖时请复用 `buildRoadRibbon` 的 `outSamples` 输出，不要直接用 `hf.getHeight()` 采样低侧斜坡，否则构件会下沉或穿模。
  4. **人物贴图超近景接缝**：`public/models/student_woman.glb` 与 `student_man.glb` 经减面及 `768px` 贴图压缩后，在 `< 1.5m` 超近景下额头/胸口可见轻微 UV 接缝颗粒；常规步行及鸟瞰视角正常。若需替换，放入新 CC0 `.glb` 到 `public/models/` 并更新 `public/models/manifest.json` 即可。
  5. **校外贴图说明**：`public/textures/outer_sat.jpg` 与 `public/data/dem_outer.*`、`roads_osm.json` 仍保留在目录中供参考，但自 `v26` 起运行时已不再渲染校外地形、河流、城区建筑与外围道路。
  6. **本地资源与提交提醒**：本仓库目前连同 `dist/` 与 `public/models/`（共约 `15 MB`，单文件最大 `2.6 MB`）一起提交；改动源码后务必重新执行 `npx tsc --noEmit && npm run build` 刷新 `dist/`。
- **验证建议**：
  - 构建：`npx tsc --noEmit && npm run build`
  - 预览：`npm run preview -- --port 4173 --strictPort`
  - 浏览器调试接口：`window.__cqvitDebug`（`setLabels`、`setTod('dawn'|'day'|'dusk')`、`setView(pos, target, 'drone'|'walk')`、`goLandmark(0..5, true)`）。
- **新账号恢复方法**：把项目文件夹（或 GitHub 仓库）导入新对话后，让 AI 读取本文件 `HANDOFF.md` 即可直接继续开发。

