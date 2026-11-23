# README 配图

标题图两张、星轨底片两张、四组手写示意图各一深一浅。标题图与示意图在 README 里用
`<picture>` / GitHub 的 `#gh-light-mode-only` / `#gh-dark-mode-only` 片段按阅读者的界面主题切换
（本地预览会把两版都画出来）。**没有一张是页面截图**：标题图是站点自己的实拍地景加排版，
底片从源码常数复算，示意图从 CSS 与组件里抄——改了代码必须回来重跑，否则图就开始说谎。

| 文件 | 怎么来的 | 改动后要不要重跑 |
| --- | --- | --- |
| `title-light.jpg` · `title-dark.jpg` | `npm run title:build`：无头 Edge 按 2000×714 渲染 `title.html`，再转 JPEG（质量 90）；底图取站点首屏同一张地景 `public/plates/plate-hero.jpg` / `plate-hero-deep.jpg` | 改刊头、取景或压暗时 |
| `title.html` | 标题图源文件：2000×714 画布、刊头字号与字距、两套压暗都在这里 | 改完重跑 `title:build` |
| `plate-deep-space.png` | `npm run art:build` 按 `StarTrails.vue` 的常数离线复算稳态底片 | 要 |
| `plate-paper.png` | 同上，浅色主题（墨色叠纸色，`source-over`） | 要 |
| `plate-layer.svg` · `plate-layer-light.svg` | 手写深 / 浅两版；数字取自 `src/App.vue`（`.sub-plate` 的 52% → 100% 压暗渐变、单张常驻、四周外撑 3 倍模糊半径）与 `site.css` 的 `--plate-*` / `--ink-0`，对比度两档实测取自 `App.vue` 注释与 `check_contrast` 输出 | 改底片层几何/节奏/实测值时手改，两版一起 |
| `fall-timing.svg` · `fall-timing-light.svg` | 手写深 / 浅两版；时长与缓动取自 `site.css` §8 | 改转场时手改，两版一起 |
| `hero-load-order.svg` · `hero-load-order-light.svg` | 手写深 / 浅两版；刊头首帧显影取自 `HorizonHero.vue`（`heroIn` 初值 true，不等照片），其余次序与数值取自 `src/lib/hero.js`（`whenHeroReady` 的 load/error/20s 兜底）、`HorizonHero.vue`（0.24s 淡入、36px 替身、0.9s 星轨淡入）、`site.css`（≤720px 1800px 重采样）、`StarTrails.vue`（`RETURN_HOLD=240`）与 `App.vue`（底片一律等首屏照片：桌面 load 完即取、手机再等首滚）；泳道长度表次序、不表毫秒 | 改首屏排程时手改，两版一起 |
| `ring-rework.svg` · `ring-rework-light.svg` | 手写深 / 浅两版；返工前后亮星位置的示意，数值取自 `docs/design.md` §3.1（R=0.996 / 相关 0.998→0.205 / `EXPOSURE_DEG=64`）；点位是示意排布，非逐根复算 | 改星等分层或曝光口径时手改，两版一起 |

示意图统一 920 宽：无衬线标签、1px 内框、扁平色块，深浅两版只换颜色。色值跟 `site.css` §2（深色）/ §3（浅色）走——地 `#0b0e16` / `#f7f5f0`，字 `#f2efe7` / `#14202f`，冷 `#8ec9ff` / `#1d4ed8`，热 `#ff7a5c` / `#9a3412`；改主题令牌时两版一起改。

> 旧的星轨首图 `hero-deep-space.png` / `hero-paper.png` 已不再被 README 引用，2026-11-23 起由实景标题图取代。
> `ART_HERO=1 npm run art:build` 仍能重出那两张横幅，是否保留这条分支待定；别再把它们当标题图用。

> 前身 `dark-band.svg`（暗带契约剖面）已于 2026-10-10 随该机制退休一并撤下——星轨现在只由首页那台相机绘制，次级页文字底下是照片底片，`--sky-band` / `--sky-feather` / `--sky-k` 目前无消费方。要找回那张图：`git log --diff-filter=A -- docs/assets/readme/dark-band.svg`。

## 标题图两张（JPEG）

源文件是 `title.html`：2000×714 的排版页，底图直接引用站点自己的
`public/plates/plate-hero.jpg`（浅色）与 `plate-hero-deep.jpg`（深色），刊头用站内同一支
Playfair Display 700 子集，字距与站内刊头一致。两套压暗写在 CSS 变量里，换主题只换变量。

```bash
npm run title:build    # 无头 Edge 截两版，再转 JPEG 质量 90；产物已提交
```

脚本是 `scripts/build_readme_title.ps1`（只含 ASCII，Windows PowerShell 才读得对）。
它找不到 Edge 会直接报错，不会悄悄产出半张图。星轨**没有**烘进标题图：
画布上的星轨是浏览器里实时绘制的，标题图只承担"站点第一眼的地景与刊头"。

## 底片两张（PNG）

`scripts/build_readme_art.mjs` 不画"像星空的图"：常数是从源码里正则读出来的，读不到就直接抛错，
所以图与代码不会悄悄分叉。它复算的是 `buildPlate()`（`PLATE_OM` / `PLATE_FADE` / `PLATE_STEPS`）
那张稳态底片，也就是 `prefers-reduced-motion` 用户实际看到的同一张。

```bash
npm run art:build                       # 底片双图，默认 1280×760、2× 超采样
ART_W=1600 ART_H=950 npm run art:build  # 换尺寸
ART_DEV_DEEP=1 ART_DEV_PAPER=1 npm run art:build  # 关掉冲印增益，看底片本来的浓度
```

**必须知道的一处加工**：底片按星等幂分布压向暗端，原样出图在 README 的缩略尺寸下几乎看不见，
所以出图时乘了一档显示增益（当前 深色 ×2.6 / 浅色 ×1.18，见脚本末尾的 `冲印增益=` 日志）。
这对增益**与组件共用同一来源**（`StarTrails.vue` 的 `DEV_DEEP` / `DEV_PAPER`，脚本以 `1 + num(...)` 读入），
所以图上的浓淡就是页面上的浓淡，README 图注也这么写。要换浓度只改组件并重跑；
`ART_DEV_DEEP` / `ART_DEV_PAPER` 仍可临时覆盖出图，覆盖后记得同步图注。

**深色那张还有一道锁色相的高光压缩**：加色合成的色相由三通道比例决定，线性增益的亮部逐通道截顶
会把冷蓝 / 朱砂一起漂成奶白；所以合成末段按整像素等比收进上限（三通道乘同一系数），色相锁住、
亮度观感不变。浅色那张走 source-over 的线性插值，不需要这一步。

## 换成真实页面截图时

README 的图要么是实拍素材加排版，要么是复算与手写示意，没有一张是页面截图。要换成真实截图，步骤是：

1. `npm run dev`，用**系统浏览器**（不是编辑器内嵌的网页视图——那边 rAF 不动，星轨长不出来）打开首页；
2. 等约 30 秒让星轨累积到稳态，再截 1280×760 的视口，存成同名文件覆盖；
3. 覆盖后 README 图注里"复算 / 示意"那半句要一起改掉，否则图注就不成立了。
