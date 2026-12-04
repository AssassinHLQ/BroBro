# BroBro

**（中文名：兄弟兄弟）**

**一个 three.js 风格化草地场景。核心 shader 和贴图基本都是照抄别人的开源项目，我只是把它们拼在一起。**

![预览](docs/preview.jpg)

真纪（Blue Archive 露营版）在草地上一直往前走，腿脚经过的地方草会向两边拨开，风一吹整片草地翻浪，太阳压低到地平线上方，树和角色的影子拖得很长。

---

## 直接看效果

有两种打开方式。

**1. 单文件版（最省事）**

下载 `真纪露营_单文件版.html`，双击即可。10 MB，three.js、贴图、模型全部内联在这个 HTML 里，不联网也能跑。

**2. 源码版（要起一个本地服务）**

```
真纪露营_源码照抄版.html     ← 主场景，模块化，方便改
启动本地预览.bat             ← Windows 双击，自动起服务并打开浏览器
```

或者手动：

```bash
# 在本目录下
python -m http.server 8765
# 然后浏览器打开 http://127.0.0.1:8765/真纪露营_源码照抄版.html
```

> 源码版**不能**直接双击用 `file://` 打开。浏览器在 `file://` 下会以同源策略拦掉 ES module、importmap 和模型/贴图请求，脚本一行都不会执行，页面只会停在「正在加载」。Chrome、Edge、Firefox 都一样。这是浏览器的规定，不是代码的 bug。

## 操作

| 操作 | 说明 |
| --- | --- |
| 左键拖动 | 旋转视角 |
| 滚轮 | 缩放 |
| **Shift + 滚轮** | 调相机速度（0.25×–6×），屏幕上方会弹提示 |
| 右键拖动 | 平移 |
| **W A S D** | 平移镜头 |
| **Q / E** | 下降 / 上升（虚幻引擎视口习惯） |
| **H** | 隐藏 / 显示全部界面，隐藏后画面里一根线都不剩 |

底部控制栏：走路速度、草密度（400× / 100× / 40× / 10× / 1×）、镜头模式、行走朝向、风、云类型（实拍天空 / 穹顶云 / 体积云 iq / 关闭）、云动画、云画质、树的来源、光效档位（柔和 / 强烈 / 关闭）。

![控制栏](docs/ui.jpg)

地址栏也支持参数，调试时有用：

```
?grass=1000000   草的株数，默认 15600000，低配机器先降到百万级
?ui=0            干净模式，打开即为隐藏界面状态
?fx=strong       后处理强档（?fx=off 关闭）
```

## 场景里有什么

| 部分 | 做法 |
| --- | --- |
| 草 | 1560 万株（400×）。用 `InstancedBufferGeometry`，每株只存一个 `aBase` 位置，偏航角/宽度/高度都在顶点着色器里用哈希算，不占额外显存。整片草地约 187 MB 显存 |
| 拨草 | 用草根坐标做刚性平移，不是顶点位移（顶点位移会把草拽成巨型叶片）。脚边窄椭圆范围内沿左右方向分开，只影响腿脚附近 |
| 风 | 以随机为主，只稍微遵循一个主导风向，避免整片草同步摆动像水面 |
| 花 | 12000 朵雏菊/蓝紫花，62% 顶出草面，38% 留在草里做层次。带细交叉平面做的花茎，和花冠共用同一套风场 |
| 树 | 114 棵 ez-tree 程序化树（橡树/白蜡/白杨/松/灌木），靠近步道密、远处成林，高度 1.6–11.5 m |
| 光 | 太阳方向由一个 `SUN_DIR` 统一驱动平行光、草 shader、天空高光和太阳光晕，避免「草被左边照亮、树被右边照亮」 |
| 阴影 | 4096 阴影贴图，阴影相机跟随角色移动，并按 texel 对齐，否则走路时影子会持续抖动 |
| 后处理 | 离屏 RT → 高光提取 → 1/4 分辨率高斯 → 径向光束 → 合成（Bloom + 对比调色 + 冷暖分离 + 暗角），不依赖 three.js addons |
| 云 | iq 的体积云 raymarch，渲染到低分辨率离屏 RT；也有穹顶 FBM 和实拍全景两种模式 |
| 地形 | 1 m 网格高度场缓存 + 双线性采样，避免对每株草都跑一次 fbm |

## 参考与照抄来源（诚实清单）

这个项目能跑起来，绝大部分功劳属于下面这些人。**哪些是照抄、抄了哪几个文件、改了什么，全部列在这里。**

| # | 内容 | 来源 | 作者 | 许可 | 在本仓库的位置 / 改动 |
| --- | --- | --- | --- | --- | --- |
| 1 | 体积云 GLSL（`noise` / `map5`…`map2` / `integrate` / `raymarch` / `mainImage` 等） | [Shadertoy · Clouds](https://www.shadertoy.com/view/XslGRr) | Inigo Quilez (iq), 2013 | **CC BY-NC-SA 3.0** | `真纪露营_源码照抄版.html` 内 `IQ_CLOUD_FRAG`。原文复制，只把 `iGlobalTime` 换成 `uTime`、`iChannel0` 换成程序生成的噪声纹理、`ro/ta` 由场景相机驱动 |
| 2 | 草 shader（`grassWindVertexTransform`、顶点/片元着色器、`DEFAULT_GRASS_OPTIONS`、`makeBladeGeometry`） | [Steve245270533/three-stylized](https://github.com/Steve245270533/three-stylized) | Steve245270533 | MIT | 草的部分整体照抄，只补了阴影接收、云影光斑、根部 AO、雾。原文件：`src/grass/shaders.ts`、`src/grass/defaults.ts`、`src/grass/GrassLayer.ts` |
| 3 | 草叶分布、野花几何与贴图、噪声工具（`mulberry32` / `makeNoise2` / `GLSL_NOISE` / `flowerTexture` / `flowerGeo`） | [windyagain/3d-effects](https://github.com/windyagain/3d-effects) | windyagain | 见上游仓库自带许可声明 | `films/windmill-valley/src/util.js`、`src/grass.js`。花的部分加了花茎，改了数量和高度分布 |
| 4 | 程序化树 | [dgreenheck/ez-tree](https://github.com/dgreenheck/ez-tree) | Dan Greenheck | MIT | `ez-tree.js`。原项目是 TypeScript + 独立 WebGL 渲染，这里**移植改写**成 three.js 的 `BufferGeometry`，并改用 canvas 程序化生成树皮/叶片贴图。生长算法、枝条递归、预设参数（`oak_large`、`pine_medium`、`bush_1` 等）沿用原文 |
| 5 | three.js r169 + OrbitControls + GLTFLoader + BufferGeometryUtils + SkeletonUtils | [mrdoob/three.js](https://github.com/mrdoob/three.js) | three.js authors | MIT | `vendor3d/`，未改动 |
| 6 | 实拍全景天空 | [Poly Haven · Kloofendal 48d Partly Cloudy (Pure Sky)](https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky) | Greg Zaal / Poly Haven | CC0 | `sky/day-sky.jpg`，4096×2048，经 ACES tonemap 转换 |
| 7 | 备用树模型（控制栏「树 → Quaternius GLB」） | [Quaternius](https://quaternius.com/) | Quaternius | CC0 | `trees/*.glb`，13 个 |
| 8 | 角色模型 `maki_camping.glb` | Blue Archive（蔚蓝档案）小涂真纪·露营版，从社区模型仓库导出 | 版权归 **NEXON Games / Yostar** | **不是开源素材** | 见下方版权说明 |

另外这些项目看了、也借鉴了思路，但没有直接拷代码：

- [takram-design-engineering/three-geospatial](https://github.com/takram-design-engineering/three-geospatial) — 体积云/大气散射的组织方式（MIT），本仓库没有引入它的代码
- MelodyRenderPipeline、Elemental-Serenity 等风格化渲染练手项目 — 只看了调色和光照的思路，代码是自己写的（所以这两条没法给准确链接，见谅）

如果上面哪一条漏了、或者作者/许可写错了，提个 issue，我马上改。**这些代码是别人的，功劳也是别人的。**

## 关于角色模型（重要）

`maki_camping.glb` 是《蔚蓝档案》的角色模型，版权属于 **NEXON Games / Yostar**，不是我的，也不在下面这条「放弃权利」的范围内。

放在这里只是为了做技术演示。**不要商用，不要再分发，不要拿去做任何官方没授权的用途。** 如果你只是想要这套渲染，把 `maki_camping.glb` 删掉，场景照样能跑（只是没有角色）。

## 许可

我自己写的那部分胶水代码（场景组织、相机、地形采样、拨草交互、后处理接线、打包脚本），**不声明任何权利**，直接扔进公有领域，随便用，不用署名。见 [LICENSE](LICENSE)（Unlicense）。

但从别人那里抄来的部分仍然是别人的，各自遵循原许可：

- **体积云 shader 是 CC BY-NC-SA 3.0**，带「非商业性使用」和「相同方式共享」条款。所以包含它的这个仓库**整体不能商用**，云 shader 部分也必须继续以同协议共享
- **角色模型不可再分发**
- 其余的 MIT / CC0 部分比较宽松，保留原声明即可

简单说：**代码随便拿去玩，别拿去卖，角色模型别传播。**

完整的第三方清单、原文对应文件和修改说明见 [NOTICE.md](NOTICE.md)。

## 目录

```
├── 真纪露营_单文件版.html     10 MB，双击可用（three.js/贴图/模型全内联）
├── 真纪露营_源码照抄版.html   源码版，需要 http 访问
├── ez-tree.js                 ez-tree 的 three.js 移植版
├── vendor3d/                  three.js r169 与 addons
├── sky/day-sky.jpg            Poly Haven CC0 全景天
├── trees/                     Quaternius CC0 树模型
├── maki_camping.glb           角色模型（版权见上）
├── 启动本地预览.bat            Windows 一键起服务
├── pack_single.py             把源码版重新打包成单文件版
└── docs/                      README 用的截图
```

## 重新打包单文件版

改了源码之后：

```bash
python pack_single.py
```

脚本会抽出 module 脚本，把资源和模型转成 base64 `data:` URL，用 esbuild 打成 iife（不用 importmap，这样 `file://` 下也能跑），最后写出 `真纪露营_单文件版.html`。

注意内联时 `</script>` 必须转义成 `<\/script>`，否则 base64 里出现这串字符会让浏览器提前闭合标签，整页白屏。

## 已知限制

- **400× 全密度（1560 万株）需要独立显卡**，显存占用约 187 MB。核显或软件渲染（SwiftShader）建议先用 `?grass=1000000` 看效果
- 单文件版 10 MB，其中 5.18 MB 是角色模型。想再压只能上 Draco/meshopt，但那样就得额外带解码器，不算「单文件」了
- 阴影只覆盖角色周围 ±46 m，走远了树影会消失
- 只在 Chrome / Edge / Firefox 最新版上测过，Safari 没测
