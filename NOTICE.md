# 第三方内容声明

本仓库的代码和素材来自多个开源项目与第三方作品。下面逐条列出归属、许可和在本仓库中的对应文件。
README 里的表格是摘要，这里是完整版。

---

## 1. 体积云 GLSL — Inigo Quilez

- 来源：<https://www.shadertoy.com/view/XslGRr>
- 作者：Inigo Quilez（iq），2013
- 许可：**Creative Commons Attribution-NonCommercial-ShareAlike 3.0 Unported**
  <https://creativecommons.org/licenses/by-nc-sa/3.0/>
- 位置：`真纪露营_源码照抄版.html` 中的 `IQ_CLOUD_FRAG` 常量
- 改动：`iGlobalTime` → `uTime`；`iChannel0` → 程序生成的 256×256 噪声纹理；`ro` / `ta` 改由场景相机方向驱动；输出接到离屏 render target

该许可含「非商业性使用」条款，因此**包含此 shader 的整体作品不得用于商业用途**，且该部分及其衍生必须继续以 CC BY-NC-SA 3.0 共享。

## 2. 草 shader — Steve245270533/three-stylized

- 来源：<https://github.com/Steve245270533/three-stylized>
- 许可：MIT
- 对应原文：`src/grass/shaders.ts`（风场顶点变换、顶点/片元着色器）、`src/grass/defaults.ts`（`DEFAULT_GRASS_OPTIONS`）、`src/grass/GrassLayer.ts`（`makeBladeGeometry`）
- 位置：`真纪露营_源码照抄版.html` 的草几何生成、`GRASS_DEFAULTS`、草顶点/片元着色器
- 改动：补了 `receiveShadow`、阴影贴图采样、云影光斑、根部 AO、雾；把逐实例的偏航/宽/高改成着色器内哈希生成，以支持 1560 万株

## 3. 草叶分布 / 野花 / 噪声 — windyagain/3d-effects

- 来源：<https://github.com/windyagain/3d-effects>
- 许可：见该仓库自带的许可声明
- 对应原文：`films/windmill-valley/src/util.js`（`mulberry32`、`makeNoise2`、`clamp`、`lerp`、`smooth`、`canvasTex`、`GLSL_NOISE`）、`films/windmill-valley/src/grass.js`（`flowerTexture`、`getFlowerMat`、`flowerGeo`）
- 位置：随机数、噪声、花朵几何与贴图
- 改动：花冠抬高到草面以上、增加花茎、数量和尺寸调整

## 4. ez-tree — Dan Greenheck

- 来源：<https://github.com/dgreenheck/ez-tree>
- 许可：MIT，Copyright (c) Dan Greenheck
- 位置：`ez-tree.js`
- 说明：**这是移植改写，不是原文件**。原项目为 TypeScript + 独立 WebGL 渲染管线；本仓库改成 three.js 的 `BufferGeometry`，树皮与叶片贴图改为 canvas 程序化生成（原始贴图未随仓库分发）。树的生长算法、枝条递归、叶片卡分布与预设参数（`oak_large`、`oak_medium`、`ash_medium`、`aspen_medium`、`pine_medium`、`bush_1`）沿用原项目。

## 5. three.js

- 来源：<https://github.com/mrdoob/three.js>
- 许可：MIT，Copyright (c) 2010-2024 three.js authors
- 位置：`vendor3d/three.module.js`、`vendor3d/three.core.js`、`vendor3d/addons/`（OrbitControls、GLTFLoader、BufferGeometryUtils、SkeletonUtils）
- 改动：无，原样保留

## 6. 全景天空 — Poly Haven

- 作品：**Kloofendal 48d Partly Cloudy (Pure Sky)**
- 来源：<https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky>
- 许可：CC0（公有领域贡献）
- 位置：`sky/day-sky.jpg`，4096×2048，由 HDR 经 ACES tonemap 转成 JPEG

## 7. 备用树模型 — Quaternius

- 来源：<https://quaternius.com/>
- 许可：CC0
- 位置：`trees/*.glb`（13 个）
- 用途：控制栏「树 → Quaternius GLB」的备选方案，默认不启用

## 8. 角色模型 — Blue Archive

- 文件：`maki_camping.glb`（小涂真纪 / Maki，露营版）
- 原作：**Blue Archive（蔚蓝档案）**
- 权利归属：**NEXON Games Co., Ltd. / Yostar, Inc.**
- 许可：**无。这不是开源素材，也未获得授权。**
- 来源：由社区模型仓库导出的游戏模型

声明：

- 本仓库对该模型**不主张任何权利，也不授予任何权利**
- 仅用于个人学习渲染技术的技术演示
- 请勿用于商业用途、请勿再分发、请勿用于任何官方未授权的场合
- 如需公开或商用版本，请删除 `maki_camping.glb`；场景在没有该文件时仍可运行（只是没有角色）

如果你是该模型的权利人并希望它被移除，提一个 issue，会立刻删除。

---

## 汇总：能不能商用？

**不能。** 原因有两条，任一条都足够：

1. 体积云 shader 是 CC BY-NC-SA 3.0，明确禁止商业性使用
2. 角色模型是未授权的商业游戏资产

自己写的胶水代码本身没有限制（Unlicense，公有领域）。
