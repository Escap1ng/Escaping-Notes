# README 配图

README 的图分三类：一张标题图（深浅两版）、五张真实页面截图、两张机制示意图（中英 × 深浅共 8 份 SVG）。

| 文件 | 怎么来的 | 改动后要不要重跑 |
| --- | --- | --- |
| `title-light.jpg` · `title-dark.jpg` | `npm run title:build`：无头 Edge 按 2000×714 渲染 `title.html`，再转 JPEG（质量 90）；背景取站点同源的流体静态帧 `public/fluid-light.webp` / `fluid-deep.webp` | 改刊头、纸层、底色或口号文字时 |
| `title.html` | 标题图源文件：2000×714 画布，叠一张半透明纸层；点阵刊头在 canvas 上按站点同法采样（Trebuchet MS 700、0.055em 字距、步长 9px、覆盖率 ≥0.16 出点） | 改完重跑 `title:build` |
| `ui-home-light.jpg` · `ui-home-dark.jpg` | 真实首屏截图，取图口径见下 | 首页版式或配色改动后重拍 |
| `ui-post-light.jpg` | 文章页 `/blog/build-agent-2-tools-evals` 顶部裁切：阅读纸层 + 右侧目录栏 | 同上 |
| `ui-search-light.jpg` · `ui-player-dark.jpg` | 搜索命令面板（输入 `agent`，3 篇命中）与播放器控制台的面板裁切 | 同上 |
| `fig-pipeline-{zh,en}-{light,dark}.svg` | `npm run figs:build`（`scripts/build_readme_figs.mjs`）：从仓库到线上的发布链路 | 门禁数、测试数、静态壳份数变了就重跑 |
| `fig-fluid-{zh,en}-{light,dark}.svg` | 同上：流体底纹的四级链路与三重封顶 | 着色器参数变了就重跑 |

标题图**不是页面截图**：背景是流体着色器的一帧静态导出，纸层与点阵按首页排法重新绘制。刊头下面那行是 `site.motto`「Altiora petamus.」的中文读法「往更高处去。」——图内不写拉丁语（2026-12-28 定），原句留在 README 正文与关于页。改首页视觉要回来重跑，否则标题图会开始说谎。

README 用 `<picture>` 配合 GitHub 的深浅主题切换（本地预览会把两版都画出来）；示意图同理，中英各一套，图内标签随文档语言。

标题图脚本是 `scripts/build_readme_title.ps1`（只含 ASCII，Windows PowerShell 5.1 才读得对）；`title.html` 里的中文注释按 UTF-8 读取。找不到 Edge 会直接报错，不会悄悄产出半张图。

## 界面截图的取图口径

五张 `ui-*.jpg` 都来自仓库自己的代码，不是设计稿：

1. `npm run dev`（本轮用 `npx vite --port 5201`）；
2. 无头 Edge + CDP：`--headless=new --disable-gpu --hide-scrollbars`，`Emulation.setDeviceMetricsOverride` 设 1440×900、`deviceScaleFactor: 1.5`（1.5 倍采集，按 README 显示宽度裁切后小字仍读得清）；
3. 主题在导航前用 `Page.addScriptToEvaluateOnNewDocument` 写 `localStorage.en-theme`（`out` 浅 / `well` 深）；
4. 面板图按 CSS 像素裁切再缩到目标宽：首屏全幅 1440×900、文章页取 `(240,200)–(1310,850)`、搜索面板取 `(905,105)–(1375,690)`、播放器面板取 `(1022,100)–(1375,560)`；
5. 存 JPEG 质量 90、`subsampling=1`（色度不抽样，小字不糊）。

**profile 与中间产物一律放在仓库外**（本轮用 `%LOCALAPPDATA%\Temp\blogprobe`）：写进工作区会让 vite 的 chokidar 撞上 `EBUSY` 直接崩掉 dev。

## 已撤下的旧配图

以下文件仍在仓库里，但当前 README 不再引用；它们描述的星轨、地景底片、底片模糊滑杆、
首屏照片预载与 Didone 刊头已随蓝色重做退役，保留仅为历史证据：

- `plate-deep-space.png` · `plate-paper.png`：旧星轨稳态底片（`npm run art:build` 复算）
- `plate-layer.svg` · `plate-layer-light.svg`：旧风景底片剖面
- `hero-load-order.svg` · `hero-load-order-light.svg`：旧首屏加载次序
- `fall-timing.svg` · `fall-timing-light.svg`：旧 `fall` 转场时序（现转场已无模糊与缩放）
- `ring-rework.svg` · `ring-rework-light.svg`：旧星环返工示意
- `hero-deep-space.png` · `hero-paper.png`：更早的星轨横幅，早已不被 README 引用

`npm run art:build` 与 `npm run bg:build` 仍可运行，但产物已无页面消费方，日常不用重跑。
