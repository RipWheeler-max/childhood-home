# 童年的家 · 河南老院 | Childhood Home

**一座可以走进去的中原农村小院，时间停在 2010 年的夏天。**  
*An interactive 3D rural courtyard in China's Central Plains — frozen in the summer of 2010.*

[![Live Preview](https://img.shields.io/badge/Live%20Preview-GitHub%20Pages-2ea44f?logo=githubpages&logoColor=white)](https://ripwheeler-max.github.io/childhood-home/)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Three.js](https://img.shields.io/badge/Three.js-0.175.0-black?logo=three.js&logoColor=white)](dist/lib/three.txt)
[![WebGL 2](https://img.shields.io/badge/WebGL-2.0%20%2B%20CPU%20Fallback-orange)](#技术亮点与加载机制)
[![No Build Required](https://img.shields.io/badge/Run-Zero%20Install-brightgreen)](#本地运行)

**[▶ 立即在线漫游 / Live Interactive Preview](https://ripwheeler-max.github.io/childhood-home/)**

**[中文](#中文)** · **[English](#english)**

![站在红砖院里，面朝三间灰瓦正房 | Red-brick courtyard facing the three-bay tiled main house](dist/v/cover.webp)

---

## 中文

小时候从村路回家，先走一段缓坡，推开红铁门。穿过水泥门道，迎面是一幅迎客松瓷砖画。往西一拐，脚下从水泥地变成红砖，楼梯边的压水井和那只绿盆就到了眼前。

这个项目试着把这条路留住。原型来自 2010 年前后河南农村的口述记忆；这类红砖院、灰瓦正房、平顶偏房、红铁门、压水井与大灶台的格局，在中原及周边（河南、山东、河北、山西、皖北、苏北、陕西关中等黄淮/华北农村老院）也很常见。具体尺寸、色彩和画中景物包含推测成分，欢迎把它当作一份可以自由走动、也可以拆开修改的三维场景。

> [在线预览](#在线预览与直达视角) · [实景截图](#实景截图) · [漫游指南](#漫游指南) · [本地运行](#本地运行) · [项目结构](#项目结构) · [改建指南](#改建自己的院子) · [从源码重建](#从源码重建) · [许可](#许可)

### 在线预览与直达视角

打开 **[https://ripwheeler-max.github.io/childhood-home/](https://ripwheeler-max.github.io/childhood-home/)** 即可在浏览器中直接体验完整三维老院（无需安装任何插件或依赖）。

在网址末尾加上 `?view=<id>`（或 `#<id>`）即可直达指定地点或近景，例如：

- [大门 (`?view=gate`)](https://ripwheeler-max.github.io/childhood-home/?view=gate) — 门外缓坡、红铁门、门垛与长坐凳
- [迎门画 (`?view=print`)](https://ripwheeler-max.github.io/childhood-home/?view=print) — 水泥门道尽头的山水画与东方红小四轮
- [堂屋 (`?view=hall`)](https://ripwheeler-max.github.io/childhood-home/?view=hall) — 红漆木沙发、虎皮纹垫、玻璃茶几、奖状与吊扇
- [北墙长柜 (`?view=hallCabinet`)](https://ripwheeler-max.github.io/childhood-home/?view=hallCabinet) — 堂屋通墙老式电视柜与云景壁画
- [压水井 (`?view=well`)](https://ripwheeler-max.github.io/childhood-home/?view=well) — 楼梯北侧压水井与绿色大塑料盆
- [房顶 (`?view=terrace`)](https://ripwheeler-max.github.io/childhood-home/?view=terrace) — 上人平屋面、柿子树与大榆树
- [俯瞰 (`?view=overview`)](https://ripwheeler-max.github.io/childhood-home/?view=overview) — 全院鸟瞰，支持一键掀开 / 盖上屋顶

<details>
<summary>展开全部 15 个主要地点与部分近景 ID</summary>

| 地点 | 参数 | 说明 |
| --- | --- | --- |
| 大门 | `?view=gate` | 门外缓坡、红瓷砖门垛、菱形小门、挂锁与小窗 |
| 门厅 | `?view=passage` | 水泥门道与停在东北角的东方红小四轮 |
| 迎门画 | `?view=print` | 门道正对的迎客松山水画 |
| 院子 | `?view=yard` | 红砖院心，正对三间灰瓦正房与三级台阶 |
| 堂屋 | `?view=hall` | 沙发、茶几、奖状、吊扇、通长电视柜与壁画 |
| 西屋 | `?view=west` | 老木床、脚踏缝纫机与浅绿色写字柜 |
| 东屋 | `?view=main` | 厚床垫木床、陪嫁大柜、电视、VCD 与音箱 |
| 楼梯 | `?view=stairs` | 西墙水泥楼梯、楼梯下狗洞与压水井 |
| 转角 | `?view=landing` | 十四级台阶后的拐角平台，平齐旱厕顶 |
| 房顶 | `?view=terrace` | 连通门厅、库房与厨房的上人水泥平顶 |
| 车棚 | `?view=cart` | 东屋与厨房之间的窄棚、挂斗与木鸽棚 |
| 厨房 | `?view=cook` | 双锅连膛砖灶、玉米秆/芯、老灶爷、碗柜与压面机 |
| 库房 | `?view=store` | 水泥地仓储间、西南角木床与北窗麦圈 |
| 旱厕 | `?view=toilet` | 红砖墙、水泥地与北墙纸架 |
| 俯瞰 | `?view=overview` | 上帝视角，可切换屋顶显隐 |

常见近景 ID：`threshold`、`tractor`、`plate`、`well`、`lock`、`awards`、`hallCabinet`、`cloudView`、`tea`、`cabinet`、`bedWest`、`bedEast`、`desk`、`machineView`、`coop`、`fire`、`flue`、`zaoye`、`press`、`highWindow`、`storeWindow`、`scoopView`、`grainView`、`nookView`、`eaves`、`canopy`、`roofline`、`spout`、`drain`、`flueView`、`tree`、`elm`。完整列表见 [dist/places.js](dist/places.js)。

</details>

### 实景截图

| 红铁门与门垛坐凳 | 迎门画与东方红小四轮 |
| :---: | :---: |
| ![门外缓坡与红铁门](dist/stills/gate.webp) | ![迎门山水画与东方红小四轮](dist/stills/print.webp) |
| **压水井与绿色大盆** | **堂屋与奖状墙** |
| ![压水井和绿色大塑料盆](dist/stills/well.webp) | ![堂屋沙发、玻璃茶几、北墙长柜与壁画](dist/stills/hall.webp) |
| **北墙通长老电视柜** | **二十张无框奖状与 2010 年 7 月挂历** |
| ![堂屋北墙老式电视柜与云景画](dist/stills/hallCabinet.webp) | ![堂屋西墙红纸奖状与老挂历](dist/stills/awards.webp) |
| **双锅灶台与老灶爷** | **站在平房顶看北屋灰瓦** |
| ![双锅砖灶、小心灯火与玉米芯](dist/stills/cook.webp) | ![从上人平顶看三间灰瓦正房与排水口](dist/stills/roofline.webp) |

### 漫游指南

| 想做什么 | 怎么操作 |
| --- | --- |
| 从村路回家 | 选「大门」，点击铁门外扇开关大门，再点门内水泥地走进门厅。中间菱形小门与锁旁小窗也可单独开合。 |
| 自由走动 | 拖动画面环顾，滚轮 / 双指缩放，点地面自动寻路行走；也可使用 `W A S D` / 方向键（按住 `Shift` 加速）或屏幕摇杆。若门扇前方站着人，先退开一步再开关。 |
| 互动家具与电器 | 直接点击屋门、厨房碗柜门、车棚鸽棚网门均可开合；在堂屋可通过按钮打开或关闭吊扇。 |
| 回到小时候的高度 | 点击「孩子视角」，视线会降低约 39 厘米。 |
| 俯瞰与揭顶 | 点右上角「俯瞰」切换鸟瞰视角，并可通过「掀开屋顶 / 盖上屋顶」查看室内格局；点击任意房间直接进入。 |
| 院落图与记忆手札 | 点「院落图」从平面图跳转；点书本图标查看地点说明、操作提示，并可下载含院外场景的 `GLB` 三维模型。 |
| 看自动运镜 | 三维加载完成后，在院子、大门、门厅或迎门画选「回家试镜」。这段 34 秒镜头从村路走到灶屋水缸边，支持 `Space` 暂停/继续、`←`/`→` 调整进度、`Esc` 退出。 |
| 纯净画面与全屏 | 界面右下角支持指南针归北、隐藏界面与全屏显示。 |

### 技术亮点与加载机制

- **零构建纯静态运行**：Three.js 0.175.0、子集字体、烘焙光照贴图、全景图与压缩模型全部随项目提供，无需 npm、打包器或后端。
- **渐进式秒开体验**：首页先立即展示轻量的定点画面，同时后台下载约 **9.4 MB** 的 gzip 压缩模型（[dist/home.web.glb.gz](dist/home.web.glb.gz)），并在浏览器端自动解压（不支持 `DecompressionStream` 时自动回退至原始 [dist/home.glb](dist/home.glb)）。若预渲染图片期间点击了画面，三维就绪后会按同一视角自动响应。
- **渲染分级与回退**：优先使用 WebGL 2 并按设备动态调节分辨率；无硬件 WebGL 2 时可自动回退到软件渲染（[dist/cpu.js](dist/cpu.js)）与全景图浏览（[dist/pano.js](dist/pano.js)）。
- **实时空间裁剪与真实碰撞**：按当前所在区域动态隐藏被实墙遮挡的室内物件，保留门扇互锁（大铁门、小门、小窗互斥）、室内顶棚、182 条行走路线校验与上下楼梯地面高度过渡。

### 本地运行

下载并解压源码，或克隆仓库后，在项目根目录使用 Python 3 启动本地静态服务器：

```sh
git clone https://github.com/RipWheeler-max/childhood-home.git
cd childhood-home
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
```

Windows 可将 `python3` 替换为 `py -3`。浏览器打开 **[http://127.0.0.1:8000/](http://127.0.0.1:8000/)**，结束时按 `Ctrl+C`。浏览器需要通过 HTTP 加载 ES 模块和三维模型，直接双击 `dist/index.html` 无法正常运行。

自行部署时，将整个 `dist/` 目录作为静态站点根目录发布即可，请保留文件名与子目录结构。本仓库的在线预览页即直接由 `gh-pages` 分支托管 `dist/` 内容（含 `.nojekyll`）。

### 项目结构

```text
childhood-home/
├── dist/                      # 可直接部署的纯静态三维网页（178 个文件）
│   ├── index.html             # 页面入口、院落图 SVG 与记忆手札弹窗
│   ├── style.css              # 响应式界面样式
│   ├── app.js                 # 主控逻辑、交互、手札、试镜播放器
│   ├── engine.js              # WebGL 2 渲染、分区裁剪、着色器与模型加载
│   ├── cpu.js / pano.js       # 软件渲染回退与全景浏览
│   ├── layout.js / places.js  # 关键尺寸基准、15 个主要机位与近景配置
│   ├── doors.js / pick.js     # 门轴动画、互锁状态与点击判定
│   ├── walk.js / optics.js    # 碰撞边界、寻路算法与横竖屏视场角换算
│   ├── take.js                # 34 秒「回家试镜」相机轨迹
│   ├── home.web.glb.gz        # 网页运行时压缩模型（约 9.4 MB）
│   ├── home.glb               # 原始烘焙场景 GLB（含院外环境，约 25.5 MB）
│   ├── light.jpg              # 烘焙光照贴图
│   ├── stills/                # 横竖屏预渲染定点图（WebP）
│   ├── v/                     # 全景图、天空球与水面反射环境图（WebP）
│   └── lib/                   # 内置 Three.js 0.175.0、GLTFLoader、字体与许可
├── tools/                     # 程序化建模、材质、光照烘焙与校验工具
│   ├── model.mjs              # 建筑、家具、道具与周边场景几何生成
│   ├── texture.cpp / art.cjs / tex.cjs   # 砖瓦、木纹、年画与挂历贴图生成
│   ├── light.cpp / bake.sh    # 基于 Embree 4 的光照烘焙脚本
│   ├── export.cjs / pack-web.cjs         # 导出 GLB 与生成压缩运行时模型
│   ├── views.mjs / stills.mjs # 全景图与定点图重渲染
│   ├── take.mjs / film.py / verify_film.py # Blender 4.3.2 试镜工程生成与校验
│   └── check.mjs / check-clicks.mjs / validate.py # 全量几何、路径与点击回归测试
├── package.json / package-lock.json
├── LICENSE                    # MIT 许可证
└── README.md
```

### 改建自己的院子

场景采用**米制单位**，**Y 轴向上**，**北为 −Z**，**东为 +X**。堂屋门口在院地上的中心点是 `(1.36, 0, 0)`。

最容易上手的改动是调整视角：打开 [dist/places.js](dist/places.js)，找到 `id` 为 `yard` 的条目，修改 `yaw` 后刷新页面，等待三维场景加载完成即可看到新朝向。若打算保留新机位，记得同步重生成定点图与全景图。

常用修改入口：

| 文件 | 用途 |
| --- | --- |
| [dist/layout.js](dist/layout.js)、[tools/model.mjs](tools/model.mjs) | 建筑尺度、家具、分组与几何生成 |
| [dist/doors.js](dist/doors.js)、[dist/pick.js](dist/pick.js)、[dist/walk.js](dist/walk.js) | 门轴与互锁、点击判定、碰撞与寻路 |
| [dist/app.js](dist/app.js)、[dist/index.html](dist/index.html) | 界面、交互、手札文案与院落平面图 |
| [dist/engine.js](dist/engine.js)、[dist/cpu.js](dist/cpu.js)、[dist/pano.js](dist/pano.js) | WebGL 2、软件渲染与全景显示 |
| [tools/texture.cpp](tools/texture.cpp)、[tools/art.cjs](tools/art.cjs)、[tools/tex.cjs](tools/tex.cjs) | 砖瓦、木纹、年画、挂历与旧墙材质 |
| [tools/light.cpp](tools/light.cpp)、[tools/export.cjs](tools/export.cjs) | 光照烘焙与 glTF 2.0 二进制导出 |
| [dist/take.js](dist/take.js)、[tools/film.py](tools/film.py) | 网页与 Blender 共用的 34 秒试镜轨迹 |

移动门洞时请同步核对门扇转轴、碰撞边界与院落图；修改屋顶或楼梯标高时，请同时检查上房后的落脚高度、栏板边界与相机路径。

### 从源码重建

仅在修改模型、贴图、光照或重新渲染静态图时需要执行以下步骤。

**已验证环境**：Linux x86-64、Node.js 24、`sharp@0.35.6`、`g++`（支持 OpenMP 与 C++17）、Embree 4（`libembree4.so.4`）、ImageMagick（`convert` 命令）以及 Noto Serif/Sans CJK SC 字体。项目内置 Three.js 0.175.0。

在项目根目录运行（**注意：重建会覆盖 `dist/` 下同名生成文件，请先备份手工改动**）：

```sh
npm install --no-save --package-lock=false sharp@0.35.6
mkdir -p tmp dist/v
g++ -O3 -fopenmp -std=c++17 tools/texture.cpp -o tmp/texture
tmp/texture
node tools/tex.cjs
node tools/art.cjs
node tools/model.mjs
node tools/export.cjs
bash tools/bake.sh 44
node tools/views.mjs
node tools/stills.mjs
node tools/pack-web.cjs
node tools/check.mjs
```

已有完整网页时，也可以单独运行 `node tools/check.mjs` 进行回归检查（覆盖模型结构、门扇、182 条行走路线、48 次楼层切换、横竖屏各 50 个视点及实际几何点击判定）。仅修改单个视点时，完成烘焙后可用 `node tools/views.mjs hall` 和 `node tools/stills.mjs hall` 单独更新堂屋。

#### 在 Blender 里打开

直接导入 [dist/home.glb](dist/home.glb) 可查看含院外环境的完整场景；执行重建后，单院独立版本会输出到 `tmp/童年的家-2010年河南老院.glb`。网页额外使用光照贴图与自定义着色器，导入 Blender 后的明暗可能略有差异。

使用 **Blender 4.3.2** 可生成带相机、灯光与关键帧动画的试镜工程，并自动抽查四帧、校验 1,020 帧时间轴与打包纹理：

```sh
node tools/take.mjs
blender -b --factory-startup --python-exit-code 1 --python tools/film.py -- save test
blender -b "tmp/童年的家-回家试镜.blend" --python-exit-code 1 --python tools/verify_film.py
```

### 参考与致谢

- 建筑细节参考了[郏县前谢湾村](https://hn.ifeng.com/c/8Rrg8xI5LQ5)的院落实景。
- 灶神画参考了[河南博物院介绍的朱仙镇木版年画](https://www.chnmus.net/ch/collection/appraise/details.html?id=512153402845896505)。
- 光影与镜头设计受到 [江南老家](https://github.com/garycaogan/gary-hometown-3d) 和 [Backyard POV](https://github.com/RezAIT00/agent-demos/tree/main/prompts/backyard-pov) 的启发。

### 许可

本项目的原创代码、模型、贴图与渲染图采用 [MIT 许可证](LICENSE)。再发布时请保留版权与许可声明。第三方组件沿用各自许可，详见 [Three.js](dist/lib/three.txt) 与 [Noto CJK](dist/lib/noto.txt)。

---

## English

*An interactive 3D recreation of a rural courtyard home in China's Central Plains — set in the summer of 2010.*

Walking home from the village road, you climb a short slope and push open the rusted red iron gate. Past the concrete passage sits a tiled landscape mural of greeting pines. Turn west, the floor changes from concrete to red brick, and right beside the staircase stand the hand-pump well and a large green plastic basin filled with water.

This project preserves that walk. Modeled from spoken family memories of a c. 2010 courtyard in Henan, this style of red-brick yard, gray-tiled main house, walkable flat-roof side wing, red iron gate, hand-pump well, and brick twin-wok stove is also widely familiar across the Central Plains and neighboring northern China (Shandong, Hebei, Shanxi, northern Anhui, northern Jiangsu, and Shaanxi). Exact dimensions, colors, and painted scenery include educated estimates. Feel free to explore it in your browser or treat it as a modifiable 3D scene.

> [Live Preview](#live-preview--direct-views) · [Gallery](#gallery) · [Controls](#controls--interaction) · [Run Locally](#run-locally) · [Project Structure](#project-structure) · [Customize](#customize-the-courtyard) · [Rebuild from Source](#rebuild-from-source) · [License](#license)

### Live Preview & Direct Views

Open **[https://ripwheeler-max.github.io/childhood-home/](https://ripwheeler-max.github.io/childhood-home/)** to walk directly into the courtyard in your browser — no plugins or installation required.

Append `?view=<id>` (or `#<id>`) to jump straight to a room or close-up:

- [Front Gate (`?view=gate`)](https://ripwheeler-max.github.io/childhood-home/?view=gate) — village slope, red iron gate, tiled pillars, and benches
- [Passage Mural (`?view=print`)](https://ripwheeler-max.github.io/childhood-home/?view=print) — greeting-pine wall mural and the red Dongfanghong tractor
- [Main Hall (`?view=hall`)](https://ripwheeler-max.github.io/childhood-home/?view=hall) — lacquered wood sofas, glass coffee table, certificates, and ceiling fan
- [North-Wall TV Cabinet (`?view=hallCabinet`)](https://ripwheeler-max.github.io/childhood-home/?view=hallCabinet) — wall-to-wall vintage cabinet below the cloud mural
- [Hand-Pump Well (`?view=well`)](https://ripwheeler-max.github.io/childhood-home/?view=well) — well spout and oversized green basin by the stairs
- [Flat Roof (`?view=terrace`)](https://ripwheeler-max.github.io/childhood-home/?view=terrace) — walkable concrete roof beside the persimmon and elm trees
- [Bird's-Eye Overview (`?view=overview`)](https://ripwheeler-max.github.io/childhood-home/?view=overview) — top-down courtyard view with toggleable roofs

<details>
<summary>Show all 15 main spots and close-up IDs</summary>

| Spot | Query | Description |
| --- | --- | --- |
| Gate | `?view=gate` | Entrance slope, red glazed-tile pillars, diamond wickets, padlock, hatch |
| Passage | `?view=passage` | Concrete entry hall and red Dongfanghong mini tractor |
| Mural | `?view=print` | Landscape mural facing the front gate |
| Yard | `?view=yard` | Red-brick courtyard facing the three-bay tiled main house |
| Hall | `?view=hall` | Sofas, coffee table, certificates, ceiling fan, TV cabinet, mural |
| West Room | `?view=west` | Old wooden bed, treadle sewing machine, pale-green writing desk |
| East Room | `?view=main` | Cushioned bed, large dowry wardrobe, TV, VCD player, speakers |
| Stairs | `?view=stairs` | West-wall concrete staircase, dog-hole nook, hand-pump well |
| Landing | `?view=landing` | High turning landing level with the outhouse roof |
| Roof | `?view=terrace` | Connected walkable flat concrete roof over the south wing |
| Shed | `?view=cart` | Covered alley with tractor trailer and overhead pigeon loft |
| Kitchen | `?view=cook` | Twin-wok brick stove, corn stalks/cobs, Kitchen God print, noodle press |
| Storage | `?view=store` | Concrete-floor storage room, bare wooden bed, wheat bin |
| Outhouse | `?view=toilet` | Red-brick walls, concrete floor, north-wall paper holder |
| Overview | `?view=overview` | Aerial view with roof hide/show toggle |

Notable close-up IDs: `threshold`, `tractor`, `plate`, `well`, `lock`, `awards`, `hallCabinet`, `cloudView`, `tea`, `cabinet`, `bedWest`, `bedEast`, `desk`, `machineView`, `coop`, `fire`, `flue`, `zaoye`, `press`, `highWindow`, `storeWindow`, `scoopView`, `grainView`, `nookView`, `eaves`, `canopy`, `roofline`, `spout`, `drain`, `flueView`, `tree`, `elm`. See [dist/places.js](dist/places.js) for the full list.

</details>

### Gallery

| Red Iron Gate & Tiled Benches | Greeting-Pine Mural & Tractor |
| :---: | :---: |
| ![Entrance slope and red iron gate](dist/stills/gate.webp) | ![Landscape mural and Dongfanghong tractor](dist/stills/print.webp) |
| **Hand-Pump Well & Green Basin** | **Main Hall & Certificate Wall** |
| ![Hand-pump well and green plastic basin](dist/stills/well.webp) | ![Main hall sofas, coffee table, cabinet, and mural](dist/stills/hall.webp) |
| **North-Wall Vintage TV Cabinet** | **20 Paper Certificates & July 2010 Calendar** |
| ![Full-width TV cabinet and cloud mural](dist/stills/hallCabinet.webp) | ![Paper certificates and July 2010 calendar](dist/stills/awards.webp) |
| **Twin-Wok Brick Stove & Kitchen God** | **View of the Tiled Main House from the Roof** |
| ![Twin-wok stove, warning sign, and corn cobs](dist/stills/cook.webp) | ![Tiled roof of the main house seen from the flat roof](dist/stills/roofline.webp) |

### Controls & Interaction

| Action | How |
| --- | --- |
| Walk in from the road | Select **大门 (Gate)**, click an outer leaf to open the iron gate, then click the concrete floor inside. The twin diamond wickets and small hatch next to the padlock also open independently. |
| Move freely | Drag to look around, scroll / pinch to zoom, click/tap any floor to pathfind. Also supports `W A S D` / arrow keys (`Shift` to move faster) or the on-screen joystick. If a door is blocked, step back slightly first. |
| Interact with doors & fan | Click room doors, kitchen cupboard doors, or the pigeon-loft mesh door directly to toggle them. Use the hall action button to switch the ceiling fan on or off. |
| Child's eye level | Toggle **孩子视角 (Child View)** to lower the camera by 39 cm. |
| Aerial view & roof toggle | Click **俯瞰 (Overview)** to rise above the courtyard and toggle the roofs on/off. Click any exposed room to drop inside. |
| Floor plan & memo | Open **院落图 (Floor Plan)** to jump between rooms, or the book icon for notes, controls, and a direct download link for the `GLB` model (with surroundings). |
| Auto camera walk | Once 3D finishes loading, choose **回家试镜 (Homecoming Take)** from the yard, gate, passage, or mural. This 34-second walk travels from the village road to the kitchen water crock; use `Space` to pause/resume, `←`/`→` to scrub, and `Esc` to exit. |
| Clean mode & fullscreen | Bottom-right buttons reset the compass north, hide the HUD, or toggle fullscreen. |

### Highlights & Loading Pipeline

- **Zero-build static bundle**: Three.js 0.175.0, subset webfont, baked lightmap, panoramas, and compressed scene geometry are all committed inside `dist/`. No bundler, backend, or npm install is needed to view it.
- **Fast progressive startup**: A lightweight pre-rendered still appears immediately while the **~9.4 MB** gzip-compressed scene ([dist/home.web.glb.gz](dist/home.web.glb.gz)) streams in and decompresses client-side (falling back to uncompressed [dist/home.glb](dist/home.glb) when `DecompressionStream` is unavailable). Taps made during load are queued and resolved once the 3D scene is ready.
- **Adaptive quality & graceful fallback**: Prefers WebGL 2 with dynamic resolution scaling; falls back to the built-in software renderer ([dist/cpu.js](dist/cpu.js)) and panorama viewer ([dist/pano.js](dist/pano.js)) if hardware WebGL 2 is unavailable.
- **Zone culling, interlocks & pathfinding**: Hides occluded interior groups behind solid walls while keeping door interlocks (outer gate / wickets / hatch), full interior ceilings, 182 validated walking routes, and multi-level stair transitions intact.

### Run Locally

Clone the repository (or download and extract the ZIP) and serve `dist/` over HTTP with Python 3:

```sh
git clone https://github.com/RipWheeler-max/childhood-home.git
cd childhood-home
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
```

On Windows, replace `python3` with `py -3`. Open **[http://127.0.0.1:8000/](http://127.0.0.1:8000/)** and press `Ctrl+C` to stop. ES modules and 3D assets must be served over HTTP; opening `dist/index.html` directly via `file://` may fail.

To self-host, publish the entire `dist/` directory as your static web root while keeping all file names and subdirectories. The live GitHub Pages preview deploys `dist/` directly from the `gh-pages` branch (with `.nojekyll`).

### Project Structure

```text
childhood-home/
├── dist/                      # Self-contained static web app (178 files)
│   ├── index.html             # Entry page, SVG floor plan, and memo dialog
│   ├── style.css              # Responsive HUD & dialog styling
│   ├── app.js                 # UI controller, interactions, and demo player
│   ├── engine.js              # WebGL 2 renderer, zone culling, shaders, loader
│   ├── cpu.js / pano.js       # Software renderer fallback & panorama viewer
│   ├── layout.js / places.js  # Key dimensions, 15 main spots & close-up views
│   ├── doors.js / pick.js     # Door pivots, interlocks, and raycast hit-testing
│   ├── walk.js / optics.js    # Collision bounds, pathfinding & aspect FOV logic
│   ├── take.js                # 34-second homecoming camera spline
│   ├── home.web.glb.gz        # Compressed runtime scene (~9.4 MB)
│   ├── home.glb               # Full baked GLB scene w/ surroundings (~25.5 MB)
│   ├── light.jpg              # Baked lightmap
│   ├── stills/                # Landscape & portrait pre-rendered stills (WebP)
│   ├── v/                     # Panoramas, sky dome & water reflections (WebP)
│   └── lib/                   # Bundled Three.js 0.175.0, GLTFLoader, font, notices
├── tools/                     # Procedural modeling, textures, baking & QA tools
│   ├── model.mjs              # Architecture, furniture, props & surroundings
│   ├── texture.cpp / art.cjs / tex.cjs   # Bricks, wood, prints, calendar & walls
│   ├── light.cpp / bake.sh    # Embree 4 lightmap baking pipeline
│   ├── export.cjs / pack-web.cjs         # GLB export & web compression packer
│   ├── views.mjs / stills.mjs # Panorama & still re-rendering scripts
│   ├── take.mjs / film.py / verify_film.py # Blender 4.3.2 camera project & check
│   └── check.mjs / check-clicks.mjs / validate.py # Geometry, route & click QA
├── package.json / package-lock.json
├── LICENSE                    # MIT License
└── README.md
```

### Customize the Courtyard

Coordinates are in **meters**, **Y-up**, **north = −Z**, **east = +X**. The center of the main-hall doorway at courtyard level is `(1.36, 0, 0)`.

The easiest first edit is changing a camera angle: edit `yaw` on the `yard` entry in [dist/places.js](dist/places.js), refresh the page, and wait for 3D to finish loading. If you keep the new angle, regenerate the matching still and panorama as well.

| File | Purpose |
| --- | --- |
| [dist/layout.js](dist/layout.js), [tools/model.mjs](tools/model.mjs) | Building dimensions, furniture, grouping, and geometry generation |
| [dist/doors.js](dist/doors.js), [dist/pick.js](dist/pick.js), [dist/walk.js](dist/walk.js) | Door pivots and interlocks, click hit-testing, collisions, and pathfinding |
| [dist/app.js](dist/app.js), [dist/index.html](dist/index.html) | HUD, interactions, notes copy, and SVG floor plan |
| [dist/engine.js](dist/engine.js), [dist/cpu.js](dist/cpu.js), [dist/pano.js](dist/pano.js) | WebGL 2, software rendering, and panorama display |
| [tools/texture.cpp](tools/texture.cpp), [tools/art.cjs](tools/art.cjs), [tools/tex.cjs](tools/tex.cjs) | Brick, tile, wood, mural, calendar, and weathered wall textures |
| [tools/light.cpp](tools/light.cpp), [tools/export.cjs](tools/export.cjs) | Lightmap baking and binary glTF 2.0 export |
| [dist/take.js](dist/take.js), [tools/film.py](tools/film.py) | Shared 34-second camera path for web playback and Blender |

When moving a door, keep its opening, hinge pivot, collision bounds, and floor plan in sync. When adjusting roof or stair elevations, verify landing heights, parapet collisions, and camera trajectories.

### Rebuild from Source

Only needed if you modify geometry, textures, lighting, or pre-rendered stills.

**Verified toolchain**: Linux x86-64, Node.js 24, `sharp@0.35.6`, `g++` (OpenMP + C++17), Embree 4 (`libembree4.so.4`), ImageMagick (`convert`), and Noto Serif/Sans CJK SC fonts. Three.js 0.175.0 is already vendored.

Run from the repository root (**note: rebuilding overwrites generated files under `dist/`; back up manual edits first**):

```sh
npm install --no-save --package-lock=false sharp@0.35.6
mkdir -p tmp dist/v
g++ -O3 -fopenmp -std=c++17 tools/texture.cpp -o tmp/texture
tmp/texture
node tools/tex.cjs
node tools/art.cjs
node tools/model.mjs
node tools/export.cjs
bash tools/bake.sh 44
node tools/views.mjs
node tools/stills.mjs
node tools/pack-web.cjs
node tools/check.mjs
```

When `dist/` is already built, you can run `node tools/check.mjs` standalone to validate mesh structure, doors, 182 walking routes, 48 floor transitions, 50 landscape + 50 portrait viewpoints, and geometry-level click tests. To refresh only one view after baking, run e.g. `node tools/views.mjs hall` and `node tools/stills.mjs hall`.

#### Open in Blender

Import [dist/home.glb](dist/home.glb) directly for the full scene with surroundings; a standalone courtyard-only GLB is written to `tmp/童年的家-2010年河南老院.glb` after rebuilding. Because the web viewer adds a baked lightmap and custom shaders, lighting in Blender will look slightly different.

With **Blender 4.3.2**, you can also build an animated camera project, render four spot-check frames, and verify the 1,020-frame timeline and packed textures:

```sh
node tools/take.mjs
blender -b --factory-startup --python-exit-code 1 --python tools/film.py -- save test
blender -b "tmp/童年的家-回家试镜.blend" --python-exit-code 1 --python tools/verify_film.py
```

### References & Credits

- Architectural details draw reference from courtyard photography of [Qianxiewan Village, Jia County](https://hn.ifeng.com/c/8Rrg8xI5LQ5).
- The Kitchen God woodblock print references the [Zhuxianzhen New Year print collection at the Henan Museum](https://www.chnmus.net/ch/collection/appraise/details.html?id=512153402845896505).
- Lighting and camera inspiration come from [gary-hometown-3d](https://github.com/garycaogan/gary-hometown-3d) and [Backyard POV](https://github.com/RezAIT00/agent-demos/tree/main/prompts/backyard-pov).

### License

Original code, models, textures, and renders in this repository are released under the [MIT License](LICENSE). Please preserve the copyright and license notice when redistributing. Third-party assets retain their own licenses — see [Three.js](dist/lib/three.txt) and [Noto CJK](dist/lib/noto.txt).
