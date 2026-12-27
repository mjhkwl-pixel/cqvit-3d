# 外部 `.glb` 模型说明（已内置 CC0 1.0 实模）

项目已内置基于 `GLTFLoader` + `SkeletonUtils` 的无感替换管线（`src/world/glbActorLoader.ts`），当前 `v27` 已从 [Grab3D](https://grab3d.com/free-gltf-models/) 下载并离线内置 **10 套 CC0 1.0 Public Domain** PBR `.glb` 模型（3 套车辆 + 7 套风格各异的带骨骼人物，总计约 `15 MB`，无外部运行时请求、无需登录/归属）：

| 槽位 | 文件 | 大小 | 来源（Grab3D CC0 1.0） | 说明 |
| --- | --- | --- | --- | --- |
| `sedan` | `sedan.glb` | `1.2M` | `1990s-sedan` | 19,368 tris，带内饰与 PBR 贴图，`paintHueRange: [155, 208, 0.16]`、`clearcoat: 0.72` |
| `suv` | `suv.glb` | `1.4M` | `1990s-suv` | 19,885 tris，备胎罩自动同步车漆，`paintHueRange: [70, 130, 0.12]`、`clearcoat: 0.68` |
| `scooter` | `scooter.glb` | `1.3M` | `scooter` | 19,290 tris，前挡泥板与车头罩自动同步车漆，`paintHueRange: [130, 185, 0.16]`、`clearcoat: 0.55` |
| `student` | `student.glb` | `979K` | `hoodie-teen-rigged` | 减面 + `768px` 贴图（`11,998 tris`），深绿卫衣男生，`walk`/`run` 动画 |
| `student2` | `student_girl.glb` | `981K` | `teen-girl-rigged` | 减面 + `768px` 贴图（`11,998 tris`），浅绿卫衣女生，`walk`/`run` 动画 |
| `student3` | `student_boy2.glb` | `1004K` | `teen-character-rigged` | 减面 + `768px` 贴图（`10,496 tris`），蓝 T 恤短裤男生，`walk`/`run` 动画 |
| `student4` | `student_sweater.glb` | `1.7M` | `woman-in-sweater-rigged` | 减面 + `768px` 贴图（`18,382 tris`），亮黄毛衣女生，`walk`/`run` 动画 |
| `student5` | `student_athlete.glb` | `902K` | `female-athlete-rigged` | 减面 + `768px` 贴图（`10,500 tris`），珊瑚红运动装女生，`walk`/`run` 动画 |
| `student6` | `student_man.glb` | `2.4M` | `man-rigged` | 减面 + `768px` 贴图（`26,189 tris`），军绿飞行夹克男生，`walk`/`run` 动画 |
| `student7` | `student_woman.glb` | `2.6M` | `woman-rigged` | 减面 + `768px` 贴图（`28,686 tris`），橘红西装女生，`walk`/`run` 动画 |

## `manifest.json` 配置字段

- `targetLength`：车辆/电瓶车自动等比缩放后的最长水平边（米）。
- `targetHeight`：人物自动等比缩放后的身高（米）。
- `rotY`：若模型正面不是朝向 `+Z`，可填入绕 Y 轴修正弧度。
- `yOffset`：微调贴地高度偏移（米），默认按包围盒 `min.y = 0` 自动接地。
- `walkClip`：骨骼动画名关键词（不填时优先匹配包含 `walk` 的动画）。
- `paintKeywords` / `paintHueRange` / `clearcoat`：车辆 HSV 贴图图集遮罩重着色、辅助 `/paint/i` 烤漆件同步与 `MeshPhysicalMaterial` 清漆反光。
- `student` .. `student7`：最多 7 套角色按每条步行路线轮换分配，确保同一广场/廊道上不会出现并排重复克隆。

## 切换与回退

- **替换自定义模型**：将新 `.glb` 放入本目录（`cqvit-3d/public/models/`），更新 `manifest.json` 并重新执行 `npm run build`（开发模式刷新即可）。
- **回退到 `v24` 程序化放样模型**：将 `manifest.json` 清空为 `{}`，场景会零 404 自动回退至内置程序化模型。

## 免费 CC0 / 开源 `.glb` 模型来源参考
- **Grab3D**: https://grab3d.com/free-gltf-models/
- **Kenney / Eclair Car Kit GLB**: https://eclair-assets.itch.io/car-kit-glb-pack-50-free-cc0-3d-models
- **Quaternius**: https://quaternius.com/
- **Poly Pizza**: https://poly.pizza/
- **Mixamo**: https://www.mixamo.com/
