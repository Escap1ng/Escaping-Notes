<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/readme/title-dark.jpg">
    <img src="docs/assets/readme/title-light.jpg" alt="Escaping Notes · 逃逸笔记：冰蓝流体纸面上的点阵刊头与口号 Altiora petamus." width="100%">
  </picture>
</p>

<p align="center">
一个记录技术、设计与生活的个人博客。
<br>
<a href="https://escaping.top"><b>在线站点 → escaping.top</b></a> · <a href="README.en.md">English</a>
</p>

<p align="center">
<a href="https://github.com/Escap1ng/Escaping-Notes/releases"><img src="https://img.shields.io/github/v/release/Escap1ng/Escaping-Notes?style=flat-square&color=1d4ed8&label=release" alt="Release"></a>
<a href="https://github.com/Escap1ng/Escaping-Notes/actions/workflows/deploy.yml"><img src="https://img.shields.io/github/actions/workflow/status/Escap1ng/Escaping-Notes/deploy.yml?style=flat-square&label=CI" alt="CI"></a>
<a href="https://escaping.top"><img src="https://img.shields.io/badge/pages-escaping.top-1d4ed8?style=flat-square" alt="Pages"></a>
<a href="https://nodejs.org/"><img src="https://img.shields.io/badge/node-%E2%89%A522-1d4ed8?style=flat-square" alt="Node 22+"></a>
<a href="https://vite.dev/"><img src="https://img.shields.io/badge/platform-Vue%203%20%2B%20Vite%205-1d4ed8?style=flat-square" alt="Vue 3 + Vite 5"></a>
<a href="#许可"><img src="https://img.shields.io/badge/license-Apache--2.0%20%2B%20CC%20BY--NC--SA-1d4ed8?style=flat-square" alt="License"></a>
</p>

<sub>标题图取站点同源的流体静态帧（`public/fluid-light.webp` / `fluid-deep.webp`），纸层、点阵刊头与口号按首页排法绘制；页面上的底纹与点阵是浏览器里实时绘制的，标题图只是它的一帧。改排法后跑 `npm run title:build` 重出深浅两版。</sub>

---

## 首页：流体纸面与点阵刊头

首页是一张冰蓝流体纸面，上面坐着一块居中纸层：点阵刊头 `ESCAPING NOTES` 与一行斜体口号，右下角是「向下 ↓」。整站背景共用同一层底纹，次级页的内容纸层直接浮在它上面。

**流体底纹**（`src/components/FluidVeil.vue` + `src/lib/fluid.js`）是一块固定的 WebGL1 画布：片元着色器用 5 倍频 fbm 做两段域扭曲，再叠一层高频细节画布纹理上的细脉络，按 `u_base / u_vein / u_tide / u_bloom` 四色分层，越靠页面底部越浓、越往上越淡。两套主题各配四枚底色（`--fluid-base / --fluid-vein / --fluid-tide / --fluid-bloom`）：

- 画布同时受三重封顶：`DPR ≤ 1.25`、总像素预算 `FLUID_BUDGET = 1.05e6`、帧间隔至少 40ms（约 25fps）；页签隐藏时停帧，切回再续；WebGL 上下文丢失与恢复成对重挂
- 切换主题时四枚颜色按约 280ms 的惯性插值过渡；`prefers-reduced-motion` 下只画一帧
- 无 WebGL 或首帧之前退回 `public/fluid-light.webp` / `fluid-deep.webp`（约 37KB / 36KB），两张图由同一着色器在浏览器里跑一帧导出，不是另画的近似图

**点阵刊头**（`src/components/DotMasthead.vue` + `src/lib/masthead.js`）先在离屏画布上用系统 `Trebuchet MS` 700 排版（字距 0.055em，并按大写字形实际包围盒垂直居中），再按网格采样：每格覆盖率 ≥ 0.16 才出点，点径与透明度跟着覆盖率走。采样步长随纸层宽度取 `宽 / 250`（手机两行时 `宽 / 100`），所以窄屏不会糊成一团：

- 桌面一行、手机在空格处断成 `ESCAPING` / `NOTES` 两行；`404` 页复用同一组件渲染「404」
- 极慢的亮度呼吸（周期约 9 分钟、幅度 ±2%）与 80ms 的帧间隔；减弱动效、页签隐藏时停在单帧
- 文本仍以 `sr-only` 保留在页面里，读屏与搜索读到的是完整站名

首页纸层以下按章节排：一条「此刻」本地时钟，接着是精选文章（前 3 篇）、最近动态（前 5 条，手写条目与发文自动条目同源）、最近合集（按最新文章倒序取前 3）、最近项目（前 3 个）。**一章节一张底卡，章节内条目走行式**，不逐条包卡；主列宽 720px。此前的地景照片、长曝光星轨与首屏预加载链路已整体退役，首帧不再有图片 LCP。

**顶栏**左侧只有衬线站名「Escaping Notes」，末尾一枚冷色句点是全站唯一的品牌记号，像一句写完就停下的话；六项导航绝对居中，右侧是搜索、主题、播放器与设置四枚图标钮。≤1280px 导航收进汉堡抽屉；≤720px 抽屉收紧行距，390×844 的屏幕上全部菜单、快捷操作与页脚不用滚动就能放下。

## 界面

**视觉**

- 方角、无描边、无投影：纸层由半透明填充分层（浅色 55% 白、深色 50% 墨蓝；hover 各加一档），底纹从纸层下透出；设置卡「卡片颜色」可切到实底（浅色纯白、深色 `#152b44`），一次切换全站卡片、阅读底板、标签与输入框同步
- 两套主题：浅色为冰蓝纸面 `#edf4fd` 配深墨蓝字 `#19344f`，深色为墨蓝夜色 `#0e2035` 配冰蓝字 `#dceafb`；浅色默认，首帧不读系统 `prefers-color-scheme`
- 全站走系统字体栈：正文与标题用宋体/衬线栈，界面用无衬线栈，日期与读数用等宽栈；运行时不加载网络字体，首帧没有字体等待
- 全站令牌：间距 6 档、字号 11 档、行高 4 档、字重 3 档；圆角只有 `0` 与胶囊两档；蓝 `--cold` 管交互，红 `--hot` 只报状态
- 指针反馈只有颜色与 5px 圆点的淡入，时长统一 0.24s；纸层不升降、不投影、不变边
- 中文正文启用中西文自动间距与标点悬挂；标题折行 `text-wrap: balance`、段落 `pretty`；不支持这些属性的浏览器保持原状

**交互**

- 搜索是一张命令面板：顶部搜索钮或任意页面裸按 `/`、`Ctrl/⌘+K` 打开；命中词高亮、↑↓ 选择、Enter 打开，无选择时 Enter 把词交给 `/blog?q=`；空输入给最近搜索 chips
- 播放器是一张控制台：环形唱盘随播放转动、环形进度可拖可点可键盘（方向键 ±5s、Shift ±15s）、文件名派生的波形、真静音开关记状态；空格切播放但不抢原生控件，接系统媒体键，音频取不到直接写明「无法播放」
- 文章列表（`/blog` 与合集详情）是整页滚动的文章卡片：日期、标题、摘要、字数与箭头，不设框内滚动、滚动吸附或景深模糊；标签与关键词筛选写进 URL query，可分享、刷新不丢
- 文章页坐在阅读纸层里：宽屏目录在正文右侧，≤1400px 收到正文前竖排；右下角是 12 点进度与百分比，左下角有浮动「回到顶部」，两者在页脚进入视野时自动让位
- 正文代码块右上角可复制（失败有提示）；插图点开进灯箱，多图可 ←/→ 翻页；Esc 或点正文以外的空白返回列表
- 窄屏菜单是全屏抽屉：每条导航带一句说明，当前页有点与字重标记，下方一排快捷操作；换页即收（含前进后退）；所有模态把焦点锁在框内，关闭后回到触发元素

**降级与可读性**

- `prefers-reduced-motion` 有完整静态出口：流体与点阵各只画一帧、路由转场关闭、转场与 hover 无位移动效；触控目标撑到 44px，最小字号 11.5px
- 全站不使用 `backdrop-filter`；浮层（顶栏吸附态、设置/搜索/播放器卡、抽屉）用 98% 的高不透明底，避免下层文字透上来；常驻纸层靠填充本身保证可读性
- `npm run check:contrast` 每次提交前重算两套主题的正文、次文字、交互色与代码块，并把四枚流体纹理色两端的极端底色一并代入，全部过 AA/AAA 判据

## 三个关键实现

### 流体底纹与静态降级

`App.vue` 把 `FluidVeil` 挂在页壳最底层（`position: fixed`，`z-index: 0`），`main` 与页脚在它上面。着色器的时间流速压得比直觉慢（`u_time * 0.14`）：第一对 fbm 域扭曲 `q` 喂给第二对 `r`，主场 `field` 取 `p + r × 2.8`，再用一层高频细节在 `field ≈ 0.5` 的等值线附近拉出细脉络。纵向再乘一道「下浓上淡」的深度系数，整页重心因此落在下半部；渲染器用 `FLUID_BUDGET`（105 万像素）封顶画布，多出来的倍频不会把 GPU 开销成倍抬高。`FluidVeil` 监听 `data-theme` 的属性变化读取四枚颜色令牌，无 WebGL 时根本不创建画布，静态底图由 CSS 垫在下面；上下文恢复后重新编译着色器并重建尺寸。

### 点阵刊头

`DotMasthead` 每次容器尺寸或主题变化时重新采样：先把站名栅格化到一张与 canvas 等大的离屏遮罩上，再用 `sampleDots()` 按步长遍历每个网格，求该格 alpha 的平均覆盖率，达到阈值才保留为点。绘制时每帧按覆盖率决定半径 `step × (0.21 + coverage × 0.075)` 与透明度 `(0.55 + coverage × 0.45)`，再叠一层极慢的整体亮度呼吸。手机断行、容器宽度、主题换色都会触发重新采样；采样前有零尺寸守卫，隐藏标签页与减弱动效下不启动 rAF 循环。

### `fall` 转场

换页是并行的 `fall` 转场：进入方 `fall-in 0.56s ease-out`，从下方 12px、透明落到原位；离开方 `fall-out 0.38s ease-in`，只淡出、位移为零，并绝对定位垫在进入方下面。首页另有一档纯 opacity 的交叉淡化（进入 0.5s / 离开 0.45s）。转场全程不缩放、不模糊、不变色。路由的 `scrollBehavior` 会瞬时回顶，离开方还要淡出近半秒，所以 `before-leave` 先记下当前滚动量，把离开方整页上移同样的距离，保持用户离开那一刻的视野再淡出。减弱动效时所有转场直接关闭。

## 跑起来

要求 Node.js 22 以上（`npm test` 交给 node 自己展开测试目录里的用例，那是 21 之后才有的能力；CI 与作者本机跑 24）。

```bash
git clone https://github.com/Escap1ng/Escaping-Notes.git
cd Escaping-Notes && npm install

npm run dev      # 开发服务器，改文件即时热更
npm run build    # 发文校验 + dist/（RSS、sitemap、每条路由的静态壳）
npm run check    # 四道门禁连跑：内容 / 文档 / 命名 / 对比度
npm test         # tests/ 下的 .mjs 用例全收，零测试框架
```

构建自带发文校验：日期写歪、frontmatter 键拼错、正文引用了本卷没有的图、两卷认领同一个旧名，任一条红就不出产物。跑绿后产出 RSS、sitemap 与每条真实路由的静态壳。多数判据带负向对照：把同一份检查指向刻意改坏的样本，必须报红——只会报成功的检查不算证据。

**常用脚本**

| 命令 | 说明 |
| --- | --- |
| `npm run preview` | 本地按线上方式预览 `dist/` |
| `npm run title:build` | 重出 README 标题图深浅两版（需 Windows + Edge，产物已提交） |
| `npm run cover:build` | 逐卷把 `*-src.jpg` 烘成 `cover.jpg` |
| `npm run og:build` | 重绘分享卡 `public/og.png` |
| `npm run seo:build` | 只重跑 RSS 与 sitemap |

`bg:build`、`art:build`、`font:build` 与 `font:build:didone` 仍可执行，但对应的地景底图、星轨配图与自托管字体子集已从运行时退役，日常不需要跑。

## 往里加东西

没有后台：改仓库里的文件，push 即上线。

- **一篇文章 = 一个目录**：`content/posts/<slug>/index.md`，目录名就是网址。同目录放 `cover.jpg` 就是封面，列表格、正文顶图、分享卡共用它；插图只写文件名，写错会在构建时被拦
- **frontmatter**：`collection` 必填；`draft: true` 只在 `npm run dev` 可见；`movedFrom: [旧slug]` 让改名后的旧链接继续有效；不认识的键会被门禁报出来，而不是静默忽略
- **合集**：清单在 `src/data/collections.js`，`parent` 指向另一合集即加一级；文章只挂叶子级，父页聚合全部后代
- **动态**：每篇发布按 `date` 自动进 `/updates` 与首页时间线；`src/data/updates.js` 只记文章以外的事，不要手写「某文已发」
- **项目**：`src/data/projects.js` 一处写全卡片与介绍三段，数组顺序即页面顺序（GitHub star 降序、最近推送作并列判据、不收录 fork），URL 由名字现算
- **文案与外观**：界面文案全在 `src/data/narrative.js`，组件里不写字面量；外观令牌在 `src/styles/site.css`

细节见 [docs/manual.md](docs/manual.md)。

## 页面地图

9 条真实路由全部懒加载，另有兜底 404；顶栏放 6 条，详情页与兜底不在栏上。

| 路由 | 页面 |
| --- | --- |
| `/` | 首页 · 流体纸面、点阵刊头与最近更新 |
| `/blog` | 文章归档 · 全站读数、标签筛选与整页文章列表 |
| `/blog/:slug` | 正文 · 阅读纸层、目录与图片放大 |
| `/collections` | 合集总览 |
| `/collections/:slug` | 合集目录 · 上级汇总后代与整页文章列表 |
| `/updates` | 动态 · 手写条目与发文自动条目 |
| `/projects` | 项目卡片 |
| `/projects/:slug` | 项目介绍 |
| `/about` | 关于 |

未匹配的地址落到 404，浏览器标题与页内大字是同一句。

## 部署

GitHub Pages 绑裸域名 `escaping.top`，push 后 CI 按 `npm ci → test → check → build` 跑，全绿才发布。因为绑在根域，`base` 保持 `/`，产物不带仓库前缀，路由只有 history 一种模式。

- Pages 不回退未知路径，所以构建期为每条真实路由写一份静态壳（`dist/blog/<slug>/index.html` 等）加一份 `dist/404.html`：真路由深链返回 200、分享卡是那一篇自己的封面，写错或已删的地址仍落 404
- Vercel 是同一份产物的只读镜像，`vercel.json` 把未知路径 rewrite 到 `index.html`，刷新任何子页不 404
- 旧的 `/#/blog/<slug>` 链接在挂载前由 `src/main.js` 改道成路径形状，不会静默落在首页

完整步骤（DNS、验证、证书）见 [docs/manual.md §4](docs/manual.md#4-上传方法部署上线)。

## 文档

[docs/design.md](docs/design.md) 是界面设计的唯一依据：概念、令牌、组件契约，以及被否掉的方案和量出来的数。
[docs/manual.md](docs/manual.md) 是使用手册：编辑、适配、部署、FAQ。
[docs/assets/readme/README.md](docs/assets/readme/README.md) 说明配图从哪来、怎么重跑、怎么换真截图。

## 许可

**博客内容**（文章、原创图片与文案）依 [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/)：署名、非商业、同协议分享。

**源代码与设计**（`src/`、`scripts/`、`docs/`、视觉与交互设计）依 [Apache-2.0](LICENSE)：可自由使用、修改、分发与商用，须保留版权与许可声明，修改过的文件要标明改动。商标不随许可授予，「Escaping Notes」之名不得用于暗示作者背书。

仓库内保留的字体子集文件取自 Noto Serif SC 与 Playfair Display，均 SIL OFL 1.1，条款见 [LICENSE-OFL.txt](src/assets/fonts/LICENSE-OFL.txt)；当前运行时改用系统字体栈，不加载这些文件。

本项目按「现状」提供，不附任何担保。授权联系 chunqi-yu@outlook.com。

<div align="center">
<sub>© 2026 Escap1ng</sub>
</div>
