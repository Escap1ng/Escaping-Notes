<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/readme/title-dark.jpg">
    <img src="docs/assets/readme/title-light.jpg" alt="Escaping Notes · 逃逸笔记：晨昏雪山，左下角为站名刊头" width="100%">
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

<sub>标题图用站点首屏同一张地景（`public/plates/plate-hero.jpg` / `-deep.jpg`），刊头照站内排法；星轨是浏览器里实时绘制的，没有烘进图里。改排法后跑 `npm run title:build` 重出深浅两版。</sub>

---

## 首页星轨

首页是一段随滚动加速的星轨长曝光。星轨只在首屏绘制；图层像素与全站时钟是 `src/lib/sky.js` 里的单例，换页不重铺，回到首页时弧接着上一次继续长。三个参数：

- **滚动**：首屏内越往下，曝光窗口越长、天空转得越快（1 → 3.2 倍），滚过 1.1 倍视口高到底
- **指针**：光标 180px 半径内的星轨局部加速卷曲，越靠中心越快（最高 2.8 倍）；进出影响区有约一秒的惯性过渡
- **流星**：每 6–9 秒随机一颗，单颗 900ms，同屏最多九颗；播放器放歌时间隔压到四成，停下自然回弹

星轨沿山脊遮挡（`destination-in`），脊线附近保留六成亮度、26px 羽化。流速曲线、遮罩与流星参数见 [docs/design.md](docs/design.md) §3。

## 星环的绘制

这一节记三次返工，依据都是实测数。

<img src="docs/assets/readme/ring-rework-light.svg#gh-light-mode-only" alt="星环返工示意：返工前亮星挤在一个 45° 扇区、半径随角度盘成螺线；返工后亮星铺满圆周、同心环" width="920">
<img src="docs/assets/readme/ring-rework.svg#gh-dark-mode-only" alt="星环返工示意：返工前亮星挤在一个 45° 扇区、半径随角度盘成螺线；返工后亮星铺满圆周、同心环" width="920">

**星等与角度取自同一组数列。** 档位原先写成 `(i·0.381966…) mod 1`，而 `0.381966… = 1 − 0.618034…` 恰好是角度序列的补数，两者相加恒为 1，星等完全由角度决定。实测 220 根时 12 根亮星的圆统计集中度 R=0.996，全部挤在同一个 45° 扇区，画面一侧全是粗亮弧、另一侧只剩细淡弧。现在每档根数按星数精确配额（亮 24% / 中 60% / 暗 16%），亮星与中星的起始角等分圆周。

**半径与角度同步递增。** 等分圆周还不够：槽位序号同时决定半径，实测相关系数 0.998，亮星从 `(r=0.075, θ=10°)` 一路盘到 `(r=0.955, θ=345°)`，那是阿基米德螺线。角度槽位现在先过一道与档内根数互质的步长排列，相关系数降到 0.205，槽位集合不变，角向均匀性保持不变。

**每根弧长短不一。** 真实长曝光里所有恒星在同一时段走过相同角度；长短不一的短弧会被眼睛连成螺旋臂。现在全部共享一个曝光窗口（`EXPOSURE_DEG = 64`），只留 ±5% 的弧长抖动；层次改由星等承担：线宽、亮度、星点。

还有两条兜底：任何笔画不细于 `LW_MIN = 1.25` CSS px——亚像素笔画在 1× 屏上会被采样成断续灰点，暗档改为靠颜色退到背景；星点画在当帧层、不累积（累积后又变成一道弧），每道弧前沿因此有一颗点状星。

当前星数：浅色 76 / 深色 53（窄屏 40 / 28）。图层按视口分配，`MAXPX = 6e6` 封顶、`MIN_DPR = 1.25` 兜底——每帧一次全屏 `destination-out` 加一次 `drawImage`，像素数就是固定开销。

## 界面

**视觉**

- 首屏只有英文刊头：桌面单行 8.8vw（约 81% 视口），手机两行 15vw；首屏以下按章分卡
- 两套主题各有一张首屏图和一张星轨图层，共用一条山脊折线；切主题时旧图淡出、新图分片淡入，不整屏清空
- 默认浅色，首帧不读系统 `prefers-color-scheme`：首屏是亮底照片，跟系统翻深色会变成亮图压黑底
- 全部界面由同一套令牌搭成：间距 6 档、字号 11 档、行高 4 档、字重 3 档、圆角 3 档；组件内不写裸字号与裸时长，改刻度即全站同步
- 两套自托管字体：正文衬线 Noto Serif SC 按 `unicode-range` 分片、按需下载；刊头 Didone 取 Playfair Display，单文件只含大写与空格
- 中文正文启用中西文自动间距与标点悬挂；标题折行 `text-wrap: balance`、段落 `pretty`；旧浏览器忽略这些属性，保持原状

**交互**

- 底片模糊与卡面颜色是运行时参数：设置卡里一条 0–12px 滑杆与两档单选（不透底 / 半透明），偏好记在 `localStorage`
- 焦点陷阱在顶栏抽屉、搜索卡、播放器卡、设置卡与图片放大框，关闭后焦点回到触发元素；`Esc` 或点阅读底板以外的空白退回列表；任意页面裸按 `/` 或 `Ctrl/⌘+K` 开搜索
- 键盘焦点与指针同享一套反馈：卡片边缘高光、星芒与按钮扫光各有与 hover 并列的 `:focus-visible` 规则，复用同一条过渡
- 播放器是一张控制台：环形唱盘随播放转动、环形进度可拖可点可键盘（方向键 ±5s、Shift ±15s）、文件名派生的波形、真静音开关记状态；空格切播放但不抢原生控件，接系统媒体键，音频取不到直接写明「无法播放」
- 窄屏菜单是全屏抽屉：三根线形变成叉、每条导航带一句说明、当前页除冷色高亮外另有左缘竖线与圆点，下方一排带文字的快捷操作；换页即收（含前进后退），快捷操作错开两层浮层的滚动锁
- 列表有骨架屏，「本来没有内容」与「筛选无结果」是两句文案；标签与关键词筛选写进 URL query，可分享、刷新不丢

**降级与可读性**

- `prefers-reduced-motion` 有完整静态出口：星轨停在稳态图、转场不模糊、晕影关停；触控目标撑到 44px，最小字号 11.5px
- 风景照片上直接放文字达不到 WCAG AA（实测最坏点 1.0–1.8:1，与渐变形状无关），所以正文一律落在卡面与阅读底板上；`npm run check:contrast` 每次提交前重算主题令牌对纯色底
- 常驻顶栏不用 `backdrop-filter`；玻璃只给阅读底板（半透明档）与导航抽屉

## 三个关键实现

### 底片层挂在 `App.vue` 上

<img src="docs/assets/readme/plate-layer-light.svg#gh-light-mode-only" alt="首屏以下风景图的剖面：照片只在上沿全亮、52% 到 100% 回落为页面底色，以及裸字与卡面上前景对比度的实测值" width="920">
<img src="docs/assets/readme/plate-layer.svg#gh-dark-mode-only" alt="首屏以下风景图的剖面：照片只在上沿全亮、52% 到 100% 回落为页面底色，以及裸字与卡面上前景对比度的实测值" width="920">

首屏以下那张风景是 `App.vue` 里一层 `position: fixed` 的 `.sub-plate`，首页章节区与全部次级页共用。它必须挂在那里：`fall` 转场给页根加了 `filter`，而 `filter` 会成为 `position: fixed` 后代的包含块——同一层挂在 `HomeView` 里时实测被解析成 `.home` 的盒子（587×1629、跟着滚动），不是不动的底图。实测过程记在 `src/App.vue` 与 `src/lib/plate.js` 的注释里。

### `fall` 转场

<img src="docs/assets/readme/fall-timing-light.svg#gh-light-mode-only" alt="fall 转场的时序：进入方 0.56 秒与离开方 0.38 秒并行，进出场重叠 380 毫秒" width="920">
<img src="docs/assets/readme/fall-timing.svg#gh-dark-mode-only" alt="fall 转场的时序：进入方 0.56 秒与离开方 0.38 秒并行，进出场重叠 380 毫秒" width="920">

跨路由常驻之后，换页只剩 `fall` 一处转场：进入方与离开方并行跑，不用 `out-in`，重叠的 380ms 里两页同时在场、都带模糊，于是出现重影。这段时间里星轨图层必须是同一张持续更新的像素：星轨只在首页绘制，离开首页后仍在每帧更新，图层不会停在半帧上。首页另有一档纯 opacity 的交叉淡化（0.5s / 0.45s、重叠 450ms），不带 scale 与模糊——首页是全站最高的页，整页 blur 的每帧重栅格化是本站最贵的一处绘制。

还有一处不显眼但看得见的修正：路由的 `scrollBehavior` 瞬时回顶，而离开方还要淡出近半秒，从首屏以下点导航时首屏照片与刊头会「闪回」一次。现在 `before-leave` 记下当前滚动量，把离开方整页上移同样的距离；位移走 `translate` 而不是 `transform`，因为 `fall-out` 的关键帧自己在动 `transform: scale()`，写进去会被整条盖掉。

### 首屏的加载次序

<img src="docs/assets/readme/hero-load-order-light.svg#gh-light-mode-only" alt="首屏加载次序：照片由首帧脚本预载、加载完成后放行；星轨、章节数据与字体分片排在照片之后，下方底图也等照片" width="920">
<img src="docs/assets/readme/hero-load-order.svg#gh-dark-mode-only" alt="首屏加载次序：照片由首帧脚本预载、加载完成后放行；星轨、章节数据与字体分片排在照片之后，下方底图也等照片" width="920">

首屏那张地景是首页的 LCP。`index.html` 的首帧内联脚本按当前主题 `preload` 它，与样式表并行起跑；≤720px 取 1800px 重采样版（亮 1.45MB → 0.09MB，深 0.62MB → 0.05MB）。照片默认透明，底下先垫一张 36px 宽、约 0.5KB 的模糊替身，加载完成后再 240ms 淡入真图。完成信号是 `src/lib/hero.js` 的 `whenHeroReady()`：从 `--hero-img` 令牌取同一个 URL 再等一次 `load`，图卡住或出错都放行，不把整页扣死。站名不在这道信号后面：它是纯文字、是这一页的身份，挂载首帧就开始入场（`font-display: swap`，不会被字体扣住）。此前它和照片共用同一道信号，被扣在 1.45MB 地景之后，而首屏以下的合集与项目是同步数据、第一帧就画出来——顶部空着等图、下方卡片早已就位，读感就是「底部先于顶部加载」。

其余排在地景之后：星轨块在照片下载期间预取、挂载仍等这道信号；首屏以下的章节数据、手机展示衬线的 CJK 分片、以及首屏以下那张风景底图也都等它——桌面在照片 load 后取，手机等第一次滚动（此前桌面底图首帧就下，约 1.5MB，与首屏照片抢同一条下行）。实测记在 [docs/design.md](docs/design.md) §3 与 `src/App.vue`、`src/components/HorizonHero.vue` 的注释里。

## 两套主题的底片

<table>
  <tr>
    <td width="50%"><img src="docs/assets/readme/plate-deep-space.png" alt="深色底片：同心星轨弧绕天极累积，冷蓝与暖白之间点着几枚琥珀，大片夜空留白" title="深色"></td>
    <td width="50%"><img src="docs/assets/readme/plate-paper.png" alt="浅色底片：石板与石墨蓝的轨迹压在纸色上，朱砂点在最亮的那几根" title="浅色"></td>
  </tr>
</table>

<sub>左深右浅，同一套参数的两张稳态图。深色用加色合成（`lighter`），浅色把墨色叠在纸色上（`source-over`）。深色此前页底近纯黑，三层叠起来整页 94% 的像素低于 40 级；现在页底抬到深蓝夜色（`#0b0e16`），首屏照片压暗系数 0.32 → 0.5（平均亮度 37 → 60、近黑像素 58% → 26%），首屏以下 0.62 → 0.42（近黑 97% → 40%）；显示增益深色 ×2.6、浅色 ×1.18（浅色是墨太重，不是光不够）。底片本身的浓度没动，改的是显示端与底色。深色在合成末段按整像素等比压高光：三通道乘同一系数，色相锁住，冷蓝与朱砂不会被逐通道截顶漂成奶白。</sub>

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
| `npm run art:build` | 重算两张星轨底片图（常数从源码读，改星轨参数后重跑） |
| `npm run bg:build` | 重烘站点底图（需本机 PowerShell，产物需提交） |
| `npm run cover:build` | 逐卷把 `*-src.jpg` 烘成 `cover.jpg` |
| `npm run og:build` | 重绘分享卡 `public/og.png` |
| `npm run seo:build` | 只重跑 RSS 与 sitemap |
| `npm run font:build` · `font:build:didone` | 重切字体子集（产物已提交，日常不用跑） |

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
| `/` | 首页 · 长曝光星轨 |
| `/blog` | 文章归档 · 全站读数与带计数的标签筛选 |
| `/blog/:slug` | 正文 · 自动置顶封面与图片放大 |
| `/collections` | 合集总览 |
| `/collections/:slug` | 合集目录 · 上级汇总后代 |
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

字体取自 Noto Serif SC 与 Playfair Display，均 SIL OFL 1.1，条款见 [LICENSE-OFL.txt](src/assets/fonts/LICENSE-OFL.txt)。

本项目按「现状」提供，不附任何担保。授权联系 chunqi-yu@outlook.com。

<div align="center">
<sub>© 2026 Escap1ng</sub>
</div>
