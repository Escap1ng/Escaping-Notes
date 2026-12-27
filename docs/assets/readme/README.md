# README 配图

README 现在只用两张标题图（深浅各一）与它们的源文件 `title.html`。旧版星轨底片、底片剖面、
首屏加载次序、转场时序与星环返工示意图均已从 README 撤下，留在目录里作为 2026-12-27 蓝色重做前的存档。

| 文件 | 怎么来的 | 改动后要不要重跑 |
| --- | --- | --- |
| `title-light.jpg` · `title-dark.jpg` | `npm run title:build`：无头 Edge 按 2000×714 渲染 `title.html`，再转 JPEG（质量 90）；背景取站点同源的流体静态帧 `public/fluid-light.webp` / `fluid-deep.webp` | 改刊头、纸层、底色或口号时 |
| `title.html` | 标题图源文件：2000×714 画布，叠一张半透明纸层；点阵刊头在 canvas 上按站点同法采样（Trebuchet MS 700、0.055em 字距、步长 9px、覆盖率 ≥0.16 出点），口号取 `site.motto` | 改完重跑 `title:build` |

标题图在 README 里用 `<picture>` 配合 GitHub 的深浅主题切换（本地预览会把两版都画出来）。
它**不是页面截图**：背景是流体着色器的一帧静态导出，纸层、点阵与口号按首页排法重新绘制，
所以改了首页视觉要回来重跑，否则标题图会开始说谎。

脚本是 `scripts/build_readme_title.ps1`（只含 ASCII，Windows PowerShell 5.1 才读得对）；
`title.html` 里的中文注释按 UTF-8 读取。找不到 Edge 会直接报错，不会悄悄产出半张图。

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

## 换成真实页面截图时

README 的图目前是程序化绘制的标题图，不是页面截图。要换成真实截图：

1. `npm run dev`，用系统浏览器打开首页，等流体底纹与点阵刊头稳定；
2. 截 2000×714（或同比例）的画面，存成同名文件覆盖 `title-light.jpg` / `title-dark.jpg`；
3. 同步改掉本文件与两份 README 中「程序化绘制 / 同源静态帧」的说明，否则图注就不再成立。
