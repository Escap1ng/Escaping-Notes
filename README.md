<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/readme/title-dark.jpg">
    <img src="docs/assets/readme/title-light.jpg" alt="Escaping Notes：冰蓝流体纸面上居中一块纸层，点阵刊头与中文口号「往更高处去。」" width="100%">
  </picture>
</p>

<h1 align="center">Escaping Notes · 逃逸笔记</h1>

<p align="center">
<i>往更高处去。</i><br>
一个记录技术、设计与生活的个人博客，没有后台：文章是仓库里的 Markdown，push 即上线。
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

<p align="center">
<a href="#概览">概览</a> ·
<a href="#界面">界面</a> ·
<a href="#关键实现">关键实现</a> ·
<a href="#快速开始">快速开始</a> ·
<a href="#往里加东西">内容</a> ·
<a href="#页面地图">页面</a> ·
<a href="#仓库结构">结构</a> ·
<a href="#质量门禁">门禁</a> ·
<a href="#部署">部署</a> ·
<a href="#参与贡献">贡献</a> ·
<a href="#许可">许可</a>
</p>

<sub>标题图取站点同源的流体静态帧（`public/fluid-light.webp` / `fluid-deep.webp`），纸层与点阵刊头按首页排法绘制；刊头下面那行是站点口号 `site.motto`「Altiora petamus.」的中文读法，图内不写拉丁语。页面上的底纹与点阵是浏览器里实时绘制的，标题图只是它的一帧。改排法后跑 `npm run title:build` 重出深浅两版。</sub>

---

## 概览

Vue 3 + vue-router + Vite 5 的纯静态站：10 个视图、25 个测试文件、四道发布门禁，运行时只依赖 Vue 与 vue-router 两个包。文章按卷存放在 `content/posts/<slug>/`，构建期烘成带 frontmatter 的数据、RSS、sitemap 与每条路由的静态壳；站点没有服务端，也没有管理后台。

| 读数 | 当前值 |
| --- | --- |
| 内容 | 8 篇文章 · 12 个标签 · 32,546 字 · 5 组合集 · 8 个项目（2026-12-28 实站读数） |
| 路由与产物 | 9 条真实路由 + 兜底 404 · 构建期 27 份静态壳 · `rss.xml` 带全文 |
| 防护网 | 162 项测试（`node --test`，零测试框架）· 4 道门禁 |
| 运行时依赖 | `vue` · `vue-router`；构建期另有 `vite` 与 `@vitejs/plugin-vue` |
| 版本 | `v1.5.0`（`package.json` 与最新 release 对齐） |

**核心能力**

- 流体底纹与点阵刊头两块实时绘制的画布，各自带静态降级与减弱动效出口
- 发文即校验：日期写歪、正文引用了本卷没有的图、两卷认领同一个旧名，任一条红就不出产物
- 深浅两套主题、方角无描边的纸层版式、中文排版（中西文自动间距、标点悬挂、标题折行均衡）
- 搜索命令面板、播放器控制台、文章页右栏粘顶目录、插图灯箱，全部可键盘操作

## 界面

### 首屏

首页是一张冰蓝流体纸面，上面坐着一块居中纸层：点阵刊头 `ESCAPING NOTES` 与一行斜体口号，右下角是「向下 ↓」。整站背景共用同一层底纹，次级页的内容纸层直接浮在它上面。

<table>
<tr>
<td width="50%"><img src="docs/assets/readme/ui-home-light.jpg" alt="首页浅色：冰蓝流体纸面、居中纸层上的点阵刊头与斜体口号，顶栏左侧衬线站名、右侧四枚图标钮" title="浅色"></td>
<td width="50%"><img src="docs/assets/readme/ui-home-dark.jpg" alt="首页深色：同一版式换成墨蓝夜色底纹与冰蓝文字" title="深色"></td>
</tr>
</table>

首页纸层以下按章节排：一条「此刻」本地时钟，接着是精选文章（前 3 篇）、最近动态（前 5 条，手写条目与发文自动条目同源）、最近合集（按最新文章倒序取前 3）、最近项目（前 3 个）。**一章节一张底卡，章节内条目走行式**，不逐条包卡。此前的地景照片、长曝光星轨与首屏预加载链路已整体退役，首帧不再有图片 LCP。

**顶栏**左侧只有衬线站名「Escaping Notes」，末尾一枚冷色句点是全站唯一的品牌记号；六项导航绝对居中，右侧是搜索、主题、播放器与设置四枚图标钮。≤1280px 导航收进汉堡抽屉；≤720px 抽屉收紧行距，390×844 的屏幕上全部菜单、快捷操作与页脚不用滚动就能放下。

### 阅读与检索

文章页坐在阅读纸层里，宽屏时目录立在正文右侧；搜索是一张命令面板，播放器是一张控制台。

<img src="docs/assets/readme/ui-post-light.jpg" alt="文章页浅色：阅读纸层里的合集眉标、大标题、字数与时长读数、标签与封面示意图，右侧竖排目录" width="880">

<table>
<tr>
<td width="50%"><img src="docs/assets/readme/ui-search-light.jpg" alt="搜索命令面板：输入 agent 后三篇命中，命中词高亮，底部是键位提示" title="搜索" width="420"></td>
<td width="50%"><img src="docs/assets/readme/ui-player-dark.jpg" alt="播放器控制台深色：环形唱盘、待播读数、波形、播放键与曲单" title="播放器" width="420"></td>
</tr>
</table>

<sub>界面图取自 2026-12-28 的 `npm run dev`：1440×900 视口、无头 Edge 按 1.5 倍采集，深浅两档由 `localStorage.en-theme` 决定（`out` 浅 / `well` 深）。不是设计稿，是仓库里这套代码渲染出来的画面。</sub>

### 视觉规矩

- 方角、无描边、无投影：纸层由半透明填充分层（浅色 55% 白、深色 50% 墨蓝；hover 各加一档），底纹从纸层下透出；设置卡「卡片颜色」可切到实底（浅色纯白、深色 `#152b44`），一次切换全站卡片、阅读底板、标签与输入框同步
- 两套主题：浅色为冰蓝纸面 `#edf4fd` 配深墨蓝字 `#19344f`，深色为墨蓝夜色 `#0e2035` 配冰蓝字 `#dceafb`；浅色默认，首帧不读系统 `prefers-color-scheme`
- 全站走系统字体栈：正文与标题用宋体/衬线栈，界面用无衬线栈，日期与读数用等宽栈；运行时不加载网络字体，首帧没有字体等待
- 全站令牌：间距 6 档、字号 11 档、行高 4 档、字重 3 档；圆角只有 `0` 与胶囊两档；蓝 `--cold` 管交互，红 `--hot` 只报状态
- 宽度只有一处定义：内容列 `--col = clamp(720px, 62vw, 1040px)`（≤1160px 视口停在 720，1677px 起封顶 1040），阅读底板宽 = 正文栏 `--prose-measure = --prose-size × 44` 加左右内边距，一行恒 44 汉字
- 指针反馈只有颜色与 5px 圆点的淡入，时长统一 0.24s；纸层不升降、不投影、不变边
- 中文正文启用中西文自动间距与标点悬挂；标题折行 `text-wrap: balance`、段落 `pretty`；不支持这些属性的浏览器保持原状

### 交互

- 搜索：顶部搜索钮或任意页面裸按 `/`、`Ctrl/⌘+K` 打开；命中词高亮、↑↓ 选择、Enter 打开，无选择时 Enter 把词交给 `/blog?q=`；空输入给最近搜索 chips
- 播放器：环形唱盘随播放转动、环形进度可拖可点可键盘（方向键 ±5s、Shift ±15s）、文件名派生的波形、真静音开关记状态；空格切播放但不抢原生控件，接系统媒体键，音频取不到直接写明「无法播放」
- 文章列表（`/blog` 与合集详情）是整页滚动的文章卡片：日期、标题、摘要、字数与箭头，不设框内滚动、滚动吸附或景深模糊；标签与关键词筛选写进 URL query，可分享、刷新不丢
- 文章页：宽屏目录在正文右侧，≤1400px 收到正文前竖排；右下角是 12 点进度与百分比，左下角有浮动「回到顶部」，两者在页脚进入视野时自动让位
- 正文代码块右上角可复制（失败有提示）；插图点开进灯箱，多图可 ←/→ 翻页；Esc 或点正文以外的空白返回列表
- 窄屏菜单是全屏抽屉：每条导航带一句说明，当前页有点与字重标记，下方一排快捷操作；换页即收（含前进后退）；所有模态把焦点锁在框内，关闭后回到触发元素

### 降级与可读性

- `prefers-reduced-motion` 有完整静态出口：流体与点阵各只画一帧、路由转场关闭、转场与 hover 无位移动效；触控目标撑到 44px，最小字号 11.5px
- 全站不使用 `backdrop-filter`；浮层（顶栏吸附态、设置/搜索/播放器卡、抽屉）用 98% 的高不透明底，避免下层文字透上来；常驻纸层靠填充本身保证可读性
- `npm run check:contrast` 每次提交前重算两套主题的正文、次文字、交互色与代码块，并把四枚流体纹理色两端的极端底色一并代入，全部过 AA/AAA 判据

## 关键实现

### 流体底纹与静态降级

`App.vue` 把 `FluidVeil` 挂在页壳最底层（`position: fixed`，`z-index: 0`），`main` 与页脚在它上面。着色器的时间流速压得比直觉慢（`u_time * 0.14`）：第一对 fbm 域扭曲 `q` 喂给第二对 `r`，主场 `field` 取 `p + r × 2.8`，再用一层高频细节在 `field ≈ 0.5` 的等值线附近拉出细脉络。纵向再乘一道「下浓上淡」的深度系数，整页重心因此落在下半部；渲染器用 `FLUID_BUDGET`（105 万像素）封顶画布，多出来的倍频不会把 GPU 开销成倍抬高。`FluidVeil` 监听 `data-theme` 的属性变化读取四枚颜色令牌，无 WebGL 时根本不创建画布，静态底图由 CSS 垫在下面；上下文恢复后重新编译着色器并重建尺寸。

<p>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/readme/fig-fluid-zh-dark.svg">
    <img src="docs/assets/readme/fig-fluid-zh-light.svg" alt="流体底纹的四级链路：坐标 p 经 5 倍频 fbm 两次域扭曲得到 field，再叠四色分层；下方一道说明三重封顶与无 WebGL 时的静态退回" width="100%">
  </picture>
</p>

- 画布同时受三重封顶：`DPR ≤ 1.25`、总像素预算 `FLUID_BUDGET = 1.05e6`、帧间隔至少 40ms（约 25fps）；页签隐藏时停帧，切回再续；WebGL 上下文丢失与恢复成对重挂
- 切换主题时四枚颜色按约 280ms 的惯性插值过渡；`prefers-reduced-motion` 下只画一帧
- 无 WebGL 或首帧之前退回 `public/fluid-light.webp` / `fluid-deep.webp`（约 37KB / 36KB），两张图由同一着色器在浏览器里跑一帧导出，不是另画的近似图

### 点阵刊头

`DotMasthead` 每次容器尺寸或主题变化时重新采样：先把站名栅格化到一张与 canvas 等大的离屏遮罩上，再用 `sampleDots()` 按步长遍历每个网格，求该格 alpha 的平均覆盖率，达到阈值才保留为点。绘制时每帧按覆盖率决定半径 `step × (0.21 + coverage × 0.075)` 与透明度 `(0.55 + coverage × 0.45)`，再叠一层极慢的整体亮度呼吸。手机断行、容器宽度、主题换色都会触发重新采样；采样前有零尺寸守卫，隐藏标签页与减弱动效下不启动 rAF 循环。

- 先在离屏画布上用系统 `Trebuchet MS` 700 排版（字距 0.055em，并按大写字形实际包围盒垂直居中），再按网格采样：每格覆盖率 ≥ 0.16 才出点
- 采样步长随纸层宽度取 `宽 / 250`（手机两行时 `宽 / 100`），所以窄屏不会糊成一团
- 桌面一行、手机在空格处断成 `ESCAPING` / `NOTES` 两行；`404` 页复用同一组件渲染「404」
- 文本仍以 `sr-only` 保留在页面里，读屏与搜索读到的是完整站名

### `fall` 转场

换页是并行的 `fall` 转场：进入方 `fall-in 0.56s ease-out`，从下方 12px、透明落到原位；离开方 `fall-out 0.38s ease-in`，只淡出、位移为零，并绝对定位垫在进入方下面。首页另有一档纯 opacity 的交叉淡化（进入 0.5s / 离开 0.45s）。转场全程不缩放、不模糊、不变色。路由的 `scrollBehavior` 会瞬时回顶，离开方还要淡出近半秒，所以 `before-leave` 先记下当前滚动量，把离开方整页上移同样的距离，保持用户离开那一刻的视野再淡出。减弱动效时所有转场直接关闭。

## 快速开始

要求 Node.js 22 以上（`npm test` 交给 node 自己展开测试目录里的用例，那是 21 之后才有的能力；CI 与作者本机跑 24）。

```bash
git clone https://github.com/Escap1ng/Escaping-Notes.git
cd Escaping-Notes && npm install

npm run dev      # 开发服务器，改文件即时热更
npm run build    # 发文校验 + dist/（RSS、sitemap、每条路由的静态壳）
npm run check    # 四道门禁连跑：内容 / 文档 / 命名 / 对比度
npm test         # tests/ 下的 .mjs 用例全收，零测试框架
```

**常用脚本**

| 命令 | 说明 |
| --- | --- |
| `npm run preview` | 本地按线上方式预览 `dist/` |
| `npm run seo:build` | 只重跑 RSS 与 sitemap |
| `npm run cover:build` | 逐卷把 `*-src.jpg` 烘成 `cover.jpg`（需 Windows + PowerShell） |
| `npm run og:build` | 重绘分享卡 `public/og.png` |
| `npm run title:build` | 重出 README 标题图深浅两版（需 Windows + Edge，产物已提交） |
| `npm run figs:build` | 重出 README 示意图：两条机制图 × 中英 × 深浅共 8 份 SVG |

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

## 仓库结构

| 路径 | 内容 |
| --- | --- |
| `content/posts/<slug>/` | 一周一卷：`index.md` 带 frontmatter，同目录放封面与插图；`*-src.jpg` 是烘封面的输入，不进仓库 |
| `src/views/` | 10 个页面视图（首页、归档、合集、动态、项目、关于、正文、404 等） |
| `src/components/` | 首屏 `HorizonHero`、`FluidVeil`、`DotMasthead`，以及顶栏、页脚、搜索、播放器、设置五张卡 |
| `src/lib/` | 纯函数层：取数、markdown、合集树、feed 合并、主题、焦点锁、流体与刊头的采样 |
| `src/data/` | 站点信息与文案：`site.js`、`narrative.js`、`collections.js`、`projects.js`、`updates.js`、`friends.js`、`music.js` |
| `src/styles/site.css` | 全站令牌与基元（§0 令牌 … §11 减弱动效），宽度模型只有 `--col` 与 `--prose-measure` 两枚 |
| `scripts/` | 构建期脚本：发文校验、SEO 与静态壳、封面与分享卡烘图、四道门禁 |
| `tests/` | 25 个测试文件，`node --test` 直跑，零测试框架 |
| `public/` | 对外服务的静态件：`fluid-*.webp` 降级底图、`og.png`、`audio/`、`favicon.svg` |
| `docs/` | `design.md` 界面设计依据、`manual.md` 使用手册、`assets/readme/` README 配图与源文件 |

## 质量门禁

构建自带发文校验，四道门禁都在发布路径上（`.github/workflows/deploy.yml` 里 `npm ci → test → check → build`，全绿才发）：

| 门禁 | 管什么 |
| --- | --- |
| `check:content` | 日期是否写歪、frontmatter 键是否认识、正文引用的图在不在本卷、`cover.jpg` 有没有 alt、两卷是否认领同一个 `movedFrom` 旧名 |
| `check:docs` | 文档里指向脚本与文件的指针是否还活着（死指针报红） |
| `check:naming` | 组件、样式类与令牌命名是否与约定一致，站内是否出现第二套同义命名 |
| `check:contrast` | 两套主题的正文、次文字、交互色、代码块与流体纹理两端底色，逐条对 AA/AAA 判据 |

多数判据带负向对照：把同一份检查指向刻意改坏的样本，必须报红——只会报成功的检查不算证据。几何类钉子（阅读板宽、目录栏断点、窄屏布局）解析实现而不是重抄数字，改了实现忘了改尺子会当场变红。

## 部署

GitHub Pages 绑裸域名 `escaping.top`，push 后 CI 按 `npm ci → test → check → build` 跑，全绿才发布。因为绑在根域，`base` 保持 `/`，产物不带仓库前缀，路由只有 history 一种模式。

<p>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/readme/fig-pipeline-zh-dark.svg">
    <img src="docs/assets/readme/fig-pipeline-zh-light.svg" alt="从仓库到线上：push 到 main 触发 Actions 跑 npm ci、test、check、build，产出 27 份静态壳与 RSS、sitemap，发布到 Pages，Vercel 作为同一份产物的只读镜像" width="100%">
  </picture>
</p>

- Pages 不回退未知路径，所以构建期为每条真实路由写一份静态壳（`dist/blog/<slug>/index.html` 等）加一份 `dist/404.html`：真路由深链返回 200、分享卡是那一篇自己的封面，写错或已删的地址仍落 404
- Vercel 是同一份产物的只读镜像，`vercel.json` 把未知路径 rewrite 到 `index.html`，刷新任何子页不 404
- 旧的 `/#/blog/<slug>` 链接在挂载前由 `src/main.js` 改道成路径形状，不会静默落在首页

完整步骤（DNS、验证、证书）见 [docs/manual.md §4](docs/manual.md#4-上传方法部署上线)。

## 文档

| 文件 | 内容 |
| --- | --- |
| [docs/design.md](docs/design.md) | 界面设计的唯一依据：概念、令牌、组件契约，以及被否掉的方案和量出来的数 |
| [docs/manual.md](docs/manual.md) | 使用手册：编辑、适配、部署、FAQ 与未发布改动的流水 |
| [docs/assets/readme/README.md](docs/assets/readme/README.md) | 本 README 配图的来源、重跑方式与已撤下的旧图 |

## 参与贡献

欢迎 Issue 与 PR。这是个人站点，改动以设计文档为准，提 PR 前先开 Issue 对齐方向。

- **报问题**请带上：版本号、浏览器与系统、复现步骤、控制台报错。视觉问题请附截图与视口宽度——本站大量判据是几何量出来的，缺宽度就没法复算
- **改代码**请先跑 `npm run test`、`npm run check` 与 `npm run build`，三条全绿再提；PR 描述里写明验证方式与受影响的面（页面、构建期、文档）
- 新增判据要带负向对照，只写一条会成功的断言不算证据
- 提交 PR 即同意你的贡献按本仓库的 Apache-2.0（代码与设计）随仓库分发

## 许可

**博客内容**（文章、原创图片与文案）依 [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/)：署名、非商业、同协议分享。

**源代码与设计**（`src/`、`scripts/`、`docs/`、视觉与交互设计）依 [Apache-2.0](LICENSE)：可自由使用、修改、分发与商用，须保留版权与许可声明，修改过的文件要标明改动。商标不随许可授予，「Escaping Notes」之名不得用于暗示作者背书。

仓库内保留的字体子集文件取自 Noto Serif SC 与 Playfair Display，均 SIL OFL 1.1，条款见 [LICENSE-OFL.txt](src/assets/fonts/LICENSE-OFL.txt)；当前运行时改用系统字体栈，不加载这些文件。

本项目按「现状」提供，不附任何担保。授权联系 chunqi-yu@outlook.com。

<div align="center">
<sub>© 2026 Escap1ng</sub>
</div>
