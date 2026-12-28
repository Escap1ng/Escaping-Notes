# Escaping Notes · 使用手册

> 面向第一次接手这个仓库的人：怎么跑起来、怎么改内容、怎么换外观、怎么上线。
> 本文只写**现在照做就成立**的步骤；某年某月改过什么交给 `git log`，§6 只留写 Release 要用的里程碑条目。
> 约定：「项目根目录」指含 `package.json` 的那一层（本机是 `D:\000GH more\BLOG`）。
> 章节顺序：0 结构 → 1 本地跑 → 2 改内容 → 3 改外观 → 4 上线 → 5 常见问题 → 6 里程碑。
> 界面设计的依据与实测数值在 **[docs/design.md](design.md)**，本文不重复。

---

## 0. 目录结构速览

```text
BLOG/
├── index.html          ← 壳层：首帧内联脚本（主题 + 卡面档位，都不闪一下）、SEO/OG 元信息
├── content/posts/      ← 文章：**一篇一个目录**（`<slug>/index.md` + 它的封面与插图），全站文章的唯一来源，构建期整体打包
├── public/
│   ├── fluid-light.webp / fluid-deep.webp  ← 流体底纹的静态降级图（**必须入库**，由同一着色器跑一帧导出）
│   ├── audio/          ← 播放器音频（**必须入库**）
│   └── plates/         ← 星轨时代遗留，运行时已不读，待作者确认后清理
├── scripts/            ← 构建期脚本，按动词分族：build_* / check_*
│   ├── build_readme_title.ps1  ←   README 标题图（深浅两版）；源文件 docs/assets/readme/title.html
│   ├── build_seo.mjs           ←   dist/rss.xml、dist/sitemap.xml、public/og.png
│   ├── build_post_covers.ps1   ←   文章封面烘培（Windows PowerShell）
│   ├── build_font.mjs / build_font_didone.mjs / build_readme_art.mjs / build_plate_bg.ps1  ← 已退役链路（自托管子集 / 星轨配图 / 地景底图），仍可跑但运行时无人消费
│   ├── check_content.mjs       ←   发文门禁与回执（构建会先跑它，红则不出产物）
│   ├── check_doc_refs.py / check_naming.py / check_contrast.mjs  ← 另三道门禁
│   ├── data/  lib/             ←   脚本输入数据（GB2312 一级字表）／共用模块（PNG 编码器、读卷清单、静态壳的 head 改写）
├── docs/               ← design.md 设计依据 · manual.md 本文
│   └── assets/readme/  ← README 配图（现役只有标题图两张 + title.html 源文件）
├── tests/              ← 零依赖防护网：node --test 的 .mjs 用例，跑 npm test
└── src/
    ├── assets/fonts/   ← 自托管子集 woff2 与 OFL 许可（自托管字体已退出运行时，文件留作历史）
    ├── components/     ← SiteHeader 顶栏+抽屉 · SiteFooter · FluidVeil 流体底纹 · DotMasthead 点阵刊头 · HorizonHero 首屏 · MusicCard · SettingsCard · SearchCard
    ├── data/           ← 站点自有内容全在这一目录：index.js 是唯一那道门 · narrative.js 文案层 · site.js 站点信息 · 5 份数据（合集/动态/项目/音乐/友链）
    ├── lib/            ← posts collections feed schema markdown theme storage music surface fluid masthead debounce focus exit legacy projects（取数不经这里，走 data/index.js；hero/plate/wave/sky/ridge/lens/shift 已随星轨退役，待清理）
    ├── router/         ← 10 条路由，全部懒加载
    ├── styles/site.css ← **唯一的样式表**：基线令牌 + 两套主题 + 全站基元（内部按 §0–§11 分节，见 design.md 卷首）
    └── views/          ← 10 个页面各一个文件，平铺
```

三条会反复用到的事实：

- **`src/styles/site.css` 是唯一的样式表**，改外观不碰别的文件。
- **`src/data/*.js` 是站点内容（动态 / 项目 / 装备 / 友链）的唯一来源**，改内容改这里；它们进界面只经过 `src/data/index.js` 那一道门，所以**加一类内容 = 放一份文件 + 在门上挂一行**，视图那边不用新开一条路。
- **派生素材要提交**（`public/fluid-light.webp` / `fluid-deep.webp`、`content/posts/*/cover.jpg`、`public/audio/`），构建机不会重跑烘培脚本；`public/plates/` 已不参与构建，无需再重烘。

---

## 1. 快速开始（本地运行）

1. 装 Node.js **22 或更高**（推荐当前 LTS；`package.json` 的 engines 与 `npm test` 的下界都是 22）：nodejs.org 下载一路下一步。装完在 PowerShell 里 `node -v` 能看到版本号即成功。
2. 进入项目根目录：

   ```powershell
   cd "D:\000GH more\BLOG"
   ```

3. 首次使用装依赖（以后不用重复）：

   ```powershell
   npm install
   ```

4. 启动前端：

   ```powershell
   npm run dev
   ```

   浏览器打开终端里显示的地址（通常是 `http://localhost:5173`）。改任何文件保存后浏览器自动刷新——这就是你的实时画板。

5. 停止开发服务器：在对应终端按 `Ctrl + C`。

---

## 2. 编辑方法

> **站内没有后台，编辑都在仓库里改文件**：文章改 `content/posts/<slug>/index.md`（一卷是一个目录），站点内容（动态 / 项目 / 装备 / 音乐 / 友链）改 `src/data/*.js`；改完 `git push`，等 CI 重新构建即上线。
> 本章按内容类型分节：站点信息、文章、动态、内容种子、播放器、SEO、账号（已下线）。
> 低语（井外随机浮现）与 `/fragments` 碎片已随旧版下线，服务端那三个端点也已于 2026-10-16 删除（§2.4）。

### 2.1 改站点信息（名字 / 简介 / 邮箱 / 社交链接）

打开 `src/data/site.js`，改引号里的文字即可。每个字段用在哪：

| 字段 | 用在哪 |
| --- | --- |
| `name` | 站名：顶栏品牌、`document.title` 后缀、OG |
| `author` | 作者名（页脚版权行 `© 年份 名字`、关于页头像 alt） |
| `motto` | 标语：关于页自述下面一行 + 首页刊头下的斜体铭牌（2026-11-16 起），空串两处都不显示 |
| `email` | 关于页「社交」卡 |
| `url` | **站点公开地址**：RSS / OG / canonical 都取它。换域名必改（另两处见 §2.6） |
| `license` | **内容许可**：页脚版权行那枚协议链接，`{name, url}`。两项必须一起改——名字写 `BY-SA` 而网址指到 `by-nc-sa/` 是挂着这条协议的名、链到别条的正文 |
| `socials` | 关于页「社交」卡，每项 `{label, url}` |
| `gear` | 关于页技术栈，每项 `{name, note}`（`note` 写它在这一站里干什么） |

注意：每项结尾的逗号、引号、花括号不能删改，否则页面报错（终端会给出行号）。

### 2.2 写一篇新文章

1. 在 `content/posts/` 里新建一个**目录**：名字用英文小写短横线，如 `my-first-post/`，它就是网址 `/blog/my-first-post`。目录里固定有一枚 `index.md`（稿子，文件名不变），其余文件都是这一篇自己的图。
2. `index.md` 开头是 frontmatter（两条 `---` 之间），一行一条 `key: value`：

   ```markdown
   ---
   title: 文章标题
   date: 2026-09-01
   tags: [技术, 随笔]
   summary: 一句话摘要，显示在列表里。
   alt: 封面上能看到什么——一句真的描述
   imagePos: 60% 40%
   collection: site-guide
   order: 3
   ---

   正文从这里开始，标准 Markdown 语法。
   ```

   `collection` **必填**：它写这篇挂进哪个合集，取值必须是 `src/data/collections.js` 里某个合集的 `slug`（合集可以靠 `parent` 再分级，文章只挂在最末那一层）。合集页会自动把文章排成目录，上级合集页还会汇总所有后代的文章。`order` 选填，是从 1 起的整数，决定这篇在合集里排第几；不写就按发布日期升序排在有编号的文章之后。缺 `collection`、写了一个不存在的名字或 `order` 不是正整数，构建都会当场红。字数与阅读时长只统计三个反引号围起来的代码块之外的正文；代码块不计入，行内代码仍按正文字符计。

   **封面不写在这里**：这一卷的目录里有 `cover.jpg`，它就是封面——列表页那格、正文顶部那张满栏图，两处共用同一个文件，一处也不用提第二遍。没有 `cover.jpg` 是合法状态，列表那一格留一张等高的斜纹空版。`imagePos` 可选，是封面在 3:2 卡格里的裁切焦点（CSS `background-position` 那套写法），缺省居中。`alt` 在有封面时必须写：读屏软件与图挂了的时候只有它。

   **没写完的稿子：`draft: true`**。草稿只在 `npm run dev` 里露面，构建产物里不留任何痕迹——列表、首页那三格精选、动态时间线、关于页那三枚读数、RSS、sitemap、静态壳，连它自己那张 `cover.jpg` 都不拷进 `dist/`。判据只有一处（`src/lib/schema.js` 的 `isLive`），所以不会出现"页面上没有、RSS 里却有"这种半发布。写了一半直接 push 也不会被读者先看见；回执那一行会标着【草稿：只在 dev 可见，不进产物】，不会让你以为它发出去了。

   **改过目录名：`movedFrom: [旧slug]`**。一卷的目录名就是它的网址，改名等于换网址；把用过的旧名登记在这里，读者从旧链接进来会由文章页改道到现名，不会看见「这里没有这一篇」。两条限制：Pages 上那条旧网址本身没有对应文件（构建只给现名写壳），所以它是"经 `404.html` 装载应用、再跳到正确一篇"——看得到内容，首个请求的状态码仍是 404；旧名若撞上另一卷的现名、或被两卷同时认领，门禁当场拦下，不会让那条链接随机跳到某一篇。

   `cover.jpg` 是烘出来的，不是原图：把原图丢进同一目录、名字以 `-src.jpg` 收尾（`.png`/`.webp`/`.tif` 都认），跑 `npm run cover:build`——就地烘出 `cover.jpg`（长边 1600px、JPEG 质量 72），`*-src.*` 在 `.gitignore` 里、不进仓库也不上线。烘哪些由目录决定，脚本里没有映射表要改。

3. 常用语法速查：

   | 写法 | 效果 |
   | --- | --- |
   | `## 二级标题` | 标题（`#` 数 1–5 可用：`#` 留给文章标题，所以实际渲染为 h2–h6） |
   | `**加粗**` | **加粗** |
   | `` `代码` `` | 行内代码（内容按字面显示：里面的 `**`、链接写法不会再被解析） |
   | `[文字](https://url)` | 链接 |
   | `![描述](dune.jpg)` | 插图（图就放在这一卷的目录里，正文只写文件名；构建期换成 `/blog/<slug>/dune.jpg`） |
   | 三个反引号包裹 | 代码块（紧跟语言名上色：`python` / `json` / `js` / `powershell`；其他语言只转义不上色） |
   | `- 条目` | 列表 |
   | `> 引用` | 引用块 |
   | `---` | 分隔线 |
   | `\| 名 \| 值 \|` + `\|:--\|--:\|` + 数据行 | 表格（首行表头，第二行的分隔行**必须**写，否则整段按普通文字渲染） |

   表格列对齐由分隔行的冒号决定：`:---` 左、`---:` 右、`:---:` 居中。

   **链接与图片的地址只接受**：站内相对路径（`/…`、`./…`）、锚点（`#…`）、`http(s):`、`mailto:`、`tel:`。写成 `javascript:` 之类协议的不会变成链接，只保留可见文字。原因不是排版而是权限：正文会经 `v-html` 渲染给**每一个读者**，一条能点就能执行的地址足以在访客浏览器里执行任意脚本。

4. 提交推送即可上线：`git add . ; git commit -m "说明" ; git push`。`content/posts/` 是文章的唯一来源，构建期整体打包进站点；`scripts/build_seo.mjs` 依同一份解析生成 `dist/sitemap.xml` 与 `dist/rss.xml`（RSS 带全文与标签）。发之前先跑 `npm run build` 或 `npm run check:content`：它会打一份**发文回执**并逐卷校验——日期写歪、键名拼错、正文引用的图不在这卷目录里，都会在这里红掉而不会等到线上才看见（§4.0）。

   发文**不用再手补动态**：已发布文章会按 frontmatter 的 `date` 自动进动态时间线（见 §2.3）。

### 2.3 发一条动态

动态时间线由两部分合成，顺序、去重与条目形状只有一处口径（`src/lib/feed.js` 的 `mergeFeed`）：

- **发文自动进动态**：`content/posts/` 里每一卷已发布文章按 frontmatter 的 `date` 生成一条，链向正文。首页「最近动态」显示「新文上线：《标题》」；`/updates` 的文章行挂「文章」小标、直接排《标题》。日期就是发文日期，不用另补；草稿不进（与全站同一条 `isLive` 判据）。
- **手写动态**：只记文章之外的事（改版、下线、节日）。打开 `src/data/updates.js`，在数组**最前面**加一行（新的在上）：

  ```js
  { date: '2026-09-01', text: '今天做了什么……' },
  ```

两条来源按日期倒序合并；同一天的文章排在手写条目前（文章是内容，手写条目是注脚）。首页「最近动态」取前 5 条，`/updates` 列全部——按月分组（左侧月份标尺），页顶筛选签可切 全部 / 文章 / 手记。**不要**再手写「某篇上线」——那会和自动条目同一篇出现两条。

### 2.4 合集 / 项目 / 友链 / 碎片

- **合集 `/collections`（02 导航位）**：合集清单在 `src/data/collections.js`，每项 `{ slug, title, summary, order?, parent? }`。`parent` 指向另一个合集的 `slug` 就多一层；`order` 决定同级里的先后。文章用 frontmatter 的 `collection` 挂在最末那一层，`order` 决定它在合集里的阅读顺序。`/collections` 是顶层总览，每个合集另有 `/collections/<slug>`；上级合集页会按子集合分组、汇总所有后代的文章。合集 slug 重复、父链不存在或成环、文章挂到不存在的合集，都会在 `npm run check:content` 与构建时被拦下。改合集不必动视图。
- **项目 `/projects`（04 导航位）**：卡面（`name|desc|year|url`）与详情页的介绍（`detail` 段落 / `points` 要点 / `stack` 技术栈）都写在 `src/data/projects.js` 一处。详情页 URL 由 `name` 现算（`src/lib/projects.js` 的 `projectSlug()`，空格换成连字符、大小写原样），**不另设 slug 字段**——改名等于换 URL，旧链接会落到「这里没有这个项目的介绍」那一态。
- **关于页的头像**：取 `site.avatar`（外链；换图只改 `src/data/site.js` 那一行）。
- **流体底纹（原抽屉底片）**：全站背景是一层 WebGL 流体蓝纹理（机制见 design.md §1），无 WebGL 时退回 `public/fluid-light.webp / fluid-deep.webp`。这两张**不是手烘的**：由浏览器对 `src/lib/fluid.js` 的同一着色器跑一帧导出（做法记在 design.md §3.1 退役段的现行说明里），改调色后必须重导一次并核对 `check_contrast.mjs` 的纹理极值判据。`public/plates/` 与 `plates-src/` 是星轨时代遗留，运行时已无人读，待作者确认后清理。
- **图片**：文章封面躺在自己那一卷的目录里——原图以 `-src.jpg` 收尾丢进 `content/posts/<slug>/`，`npm run cover:build` 就地烘出同目录的 `cover.jpg`（提交进仓库）；正文插图也放同一目录，正文里只写文件名。`public/images/` 这个目录**不存在**，也不需要什么目录：插图跟着卷走。
- **友情链接**：在 `src/data/friends.js` 的数组里追加 `{ label, url }`（关于页的友链卡，宽屏与 SOCIAL 卡同排、窄屏单列时在其下方）。
- **碎片（已下线并删除）**：站内**没有** `/fragments` 这条路由、也没有对应视图（现役 10 条路由里不含它）；服务端原有的 `GET/POST /api/fragments` 与 `DELETE /api/fragments/{ts}` 三个端点在 2026-10-16 摘掉（连同 `fragments.json` 的读写），前端零消费方是它们被删的原因。同批删掉的还有 `/api/health`。

### 2.5 播放器

全站只有一台播放器：`<audio>` 与全部状态收在 `src/lib/music.js`，界面上只有顶栏「音乐」按钮点开的那张卡。

- **顶栏「音乐」按钮 → 播放器卡片**（`src/components/MusicCard.vue`，锚在顶栏下沿、右对齐）：卡头 + 关闭键；上一首 / 播放暂停 / 下一首 / 进度 / 音量 / 曲目队列。**关闭键、点卡外或按 Esc 都能收起，焦点回按钮**；没有曲目时按钮置灰。走带三枚按钮的热区是 44×44（中间播放键 56×56），图标与顶栏同一套描边 SVG；播放键是墨色实心圆钮（`--text-0` 底 / `--ink-0` 形），红色只留作"当前曲/播放中"的小记号（唱盘芯、当前曲名与三根小柱）。左上那枚绕极旋转的弧是旧星轨符号占位（本地曲目无封面数据），播放时才转。
- **续播与系统媒体键**：当前曲与位置存在 `localStorage`（`en-track` / `en-track-progress`），刷新后第一次按播放从上次那一首、那个位置续上；主动换曲一律从头。支持的浏览器里，系统媒体面板的播放 / 暂停 / 上一首 / 下一首 / 进度都接回同一台引擎（Media Session）。音频取不到时卡片显示「无法播放 · 检查音频文件」，不会一直停在「载入中」。

曲目清单在 `src/data/music.js`：每项 `{ title, artist, file }`，音频是仓库内的 `public/audio/*.mp3`（构建后落在 `dist/audio/`）。曲目只进顶栏播放器的队列，站内没有独立的音乐页。

### 2.6 改网页标题 / 搜索描述 / 分享卡片

打开根目录 `index.html`：

- `<title>`、`<meta name="description">`：浏览器标签与搜索结果里的标题摘要——**这两行只是站点级的兜底**。构建期会为每一卷文章、每一个合集、每一个项目与每条导航各写一份这份 HTML 的副本，把 `title` / `description` / `canonical` / `og:*` / `twitter:*` 换成那一页自己的值：文章的标题取自 frontmatter 的 `title`，摘要取自 `summary`，**分享卡的图就是这一卷目录里那张 `cover.jpg`**（没有封面才回落到 `og.png`）；合集页的标题与摘要取合集自己的 `title` / `summary`。所以"分享出去显示什么"这件事在 `content/posts/<slug>/` 或 `src/data/collections.js` 里改，不在这里改。
- `<link rel="canonical">`、`og:url`、`og:image`、`twitter:*`：搜索引擎与社交平台分享用的信息。**换域名时两处一起改**：`index.html` 里的四处地址与 `src/data/site.js` 的 `url`——这两处的对拍写在 `tests/content-rolls.test.mjs`，漏改一处就红，不再靠人记。
- 分享卡片图 `public/og.png`（1200×630，站点级那张）由 `npm run og:build` 生成（纯 Node 绘制，不需要额外软件）；想换配色改 `scripts/build_seo.mjs` 里的 `TRAIL` 色板。
- `public/robots.txt` 与 `dist/sitemap.xml`：抓取范围与页面清单，一般不用改。sitemap 里列的路由就是构建期写了壳的那些（导航取自 `src/data/narrative.js` 的 `N.nav`，文章取自 `content/posts/`）。

### 2.7 账号（已于 2026-10-16 下线）

本节原讲后端账号系统：访问 `/login` 初始化站长、`Authorization: Bearer` 会话、`users.json` 的 fail-closed 读写、以及限流与两档权限。这套东西连同承载它的后端已于 2026-10-16 整体撤除——站内现在没有登录、没有账号、没有后台，也没有只登录后才可见的按钮。

---

## 3. 适配方法（外观与设备）

### 3.1 改外观（颜色 / 字体 / 字号 / 间距 / 栏宽 / 圆角）

只有一个文件 `src/styles/site.css`（由 `src/main.js` 一处导入）：基线令牌在前、组件规则在后，两套主题块靠 `html:root` 的 (0,1,1) 特异性覆盖基线 `:root`。（旧版那层 `html[data-skin='neo']` 皮肤网关已于 2026-10-11 退役，别再往里加。）

- **基线 `:root`**：`--font-mono/serif/sans` 三套系统字体栈、`--measure` 阅读栏宽、`--col` 内容列（`clamp(720px, 62vw, 1040px)`，`.en-shell` 与首页抽屉主列共用）、`--prose-measure` 正文栏（`--prose-size × 44`，阅读底板 `.en-glass` 与文章/项目页根都从它反推），以及**四组刻度**——
  - `--space-0…5` 间距（4 / 8 / 16 / 32 / 64 / 96px）
  - `--fs-3xs…4xl` 字号（11.5 → 34px，共 11 档）
  - `--lh-tight/snug/normal/relaxed` 行高（1.35 / 1.6 / 1.75 / 1.9）
  - `--fw-normal/medium/bold` 字重（400 / 600 / 700）
  - **动态时长一枚**：`--dur-fast` 与 `--dur` 同为 0.24s，管颜色、透明度与 hover 圆点淡入，不再有位移令牌——见 design.md §4.6。入场动画与开合转场不归它管。
- **根层与主题块**：根层 `html:root` 放方角（`--r-sm/md` 为 0，`--r-pill` 留圆点与唱盘）、`--font-display`（取系统衬线）、`--page-top`、`--card-*` 映射与 `--shift`。两套主题块定义真正生效的配色——`--cold`（交互与强调 / 蓝移）、`--hot`（错误与播放状态 / 红移）、`--fluid-base/--fluid-vein/--fluid-tide/--fluid-bloom/--fluid-fallback`（流体底纹四色与静态底图）、`--text-0/--text-1/--ink-0/--ink-1/--ink-2/--line`。`--shadow` 已钉死 `transparent`（全站无投影）；**纸面令牌** `--paper-bg/--paper-hover`（浅色 55%/68% 白、深色 50%/62% 墨蓝）是 `--card-bg` 的默认来源，即**默认半透明**；设置卡「卡片颜色」选实底时 `html:root[data-card-surface='solid']` 把填充扳回 `--card-solid`（深色 `#152b44` / 浅色 `#ffffff`），档位经 `src/lib/surface.js` 拨。`--card-bg` 的消费方不止卡片：`.en-chip`、`.en-field` 与阅读底板 `.en-glass` 都取它，那一档开关一次翻满全站表面。浮层底 `--panel-bg` 为 98% 高不透明。

改完保存即生效。四条约定：

1. **一个强调色，红色只报状态**：`--cold` 用于 hover / 链接 / 焦点 / 选中态 / 主按钮 / 进度，`--hot` 只用于当前播放 / 错误 / 破坏性动作；日期等元数据用 `--text-1`。不要给不同按钮各配一种颜色。
2. **改刻度，不要逐处替换**。觉得全站字太小，改 `--fs-sm` 一处；觉得太挤，改 `--space-*`。卡片质感改 `--card-*` 一组，文章卡 / 图片格同时跟随。
3. **不要写裸 `px`**。新样式里的字号、间距、行高、字重都从刻度取；只有控件高度、封面边长、图标盒这类"结构性尺寸"才写字面量。
4. **新增颜色令牌必须两套主题各定义一份**——漏一份会让使用处那条 `var(...)` 声明整条静默失效（不报错、不红，只是没颜色）。历史上 `--scrim` 漏定义过一次，浅色首页的文字底衬当场消失。

改完跑 `npm run check:contrast`：它从两套主题块重算 WCAG 对比度，文本令牌与四枚流体纹理色的两端极值都不达标就退出码非 0。

### 3.1.1 组件库：新页面该用哪些类

全站只有一套组件，都在 `src/styles/site.css`：**按钮**（`en-btn` + `en-btn-sm` 尺寸 × `primary`/`ghost`/`danger`/`quiet` 语义；`quiet` 那一档的字面是等宽仪器字面，不是 sans，见 design.md §4.3）、**筛选与页签**（`en-chip`，前导 5px 圆点即选中态）、**标签**（`en-tag`）、**输入**（`en-field`，多行用 `textarea.en-field`；底与边取 `--card-bg` / `--line`，即与卡片同一块色面，设置卡「卡片颜色」两档一起翻）、**状态提示**（`en-note-ok` / `en-note-err` / `en-note-info`）、**卡片**（`en-card` 一张纸面 + `en-cards` 单列栅格；/blog 与合集详情的文章列表共用 `.articles > li > .en-card.article` 整页卡片）、**阅读底板**（`en-glass`——文章页与项目详情页共用；填充取 `--card-bg`，两档一起翻）、**图标**（`en-ico` 单字符符号：`▶ ❚ « » → ↗ ↑`；**例外**只有描边 SVG `.en-svg`——顶栏右上角那四枚（搜索 / 主题 / 音乐 / 设置，主题那枚两副字形按当前档取一副）与播放器卡片里那枚星轨符号）。

- **不要**为某个页面另造按钮、输入框、卡片或提示类。早期 `/login` `/admin` 各自写过一套，现已全部并入上面这些类。
- 首页章节区是另一套组合：`.dateline` / `.pane` 是章节底卡，`.pick` 是章节面里的带框瓦片（只加边、底透出章节面），两者都不走 `.en-card`，但边 / 角取同一组 `--card-*` 令牌；章节里的动态 / 合集 / 项目条目是行，不是卡。
- 另外一处**故意不用** `.en-card`：首页章节区（`.dateline` / `.pane` / `.pick`），理由与令牌口径同上。
- 基元的特异度规则、以及"为什么有些类刻意不带 `html:root` 前缀"见 design.md §6.4——**加错前缀会让页面里的覆盖静默失效**。

### 3.2 设备适配（响应式）

断点都是 `max-width`，实际约定如下（改版式前先对照，别新造一套）：

| 断点 | 变化 |
| --- | --- |
| `1400px` | 文章页目录从正文右侧竖栏收回正文前的竖排清单 |
| `1280px` | 顶栏收起整条居中导航，改由汉堡抽屉承载；页头左右内边距收一档。`SiteHeader.vue` 的 CSS 与 `onResize` 共用这一档 |
| `720px` | 手机版：页边距收窄、点阵刊头断成两行、顶栏站名收到 20px、文章列表与首页章节收单列、动态行日期独占一行、抽屉行距收紧（390×844 不滚动放得下全部菜单） |
| `480px` | 顶栏隐藏音乐与设置两枚图标钮（收进抽屉快捷操作） |
| `360px` | 站名降到 17px，站名与句点始终保留 |

另外 `@media (pointer: coarse)` 在搜索卡与播放器卡里把触控热区补到 44px；`@media (prefers-reduced-motion: reduce)` 见 §3.3。

给新组件加手机适配：

```css
@media (max-width: 720px) {
  .你的类名 { /* 手机下的样式 */ }
}
```

自测：浏览器 `F12` → 设备工具栏（`Ctrl+Shift+M`）→ 选 iPhone / Pixel 等机型预览。

### 3.3 双主题（深色 / 浅色）与"减弱动态效果"

- 头部主题开关切换，选择自动记住。深色 = 墨蓝夜色，浅色 = 冰蓝纸面，**默认浅色**。**首帧不读系统 `prefers-color-scheme`**——`index.html` 只认「存储值 → 否则浅色」，回头客不该每开一站先被系统口径闪一下。
- 主题默认值只在 `index.html` 的首帧内联脚本里决定一次（避免首屏闪一下），`src/lib/theme.js` 只读取结果——**不要在别处再写一遍默认逻辑**。它唯一的例外：`data-theme` 压根没写上时补成浅色（只补属性、不写 `localStorage`，否则兜底值会被当成访客的选择永久固化）。这两条由 `tests/theme-default.test.mjs` 钉着，含负向对照。
- 改浅色配色：`site.css` 的 `html:root[data-theme='out']` 变量块；改深色配色：`html:root:not([data-theme='out'])` 变量块（它同时是 `data-theme` 缺失时的兜底，所以选择器不是 `[data-theme='well']`）。**两套都要改**（§3.1 第 4 条）。
- 访客系统开启"减弱视觉效果"时，全站动画自动关停、`fall` 转场取消；流体底纹与点阵刊头各只画一帧静态，无需手动处理。

### 3.4 性能与无障碍约定（改代码时请遵守）

- **动画只动 `opacity` / `transform`**。不要**新增**整页或大面积的 `filter: blur()`——那会每帧重新栅格化整棵子树。蓝色重做后这条**没有例外**：`fall` 转场已收成 opacity + 12px 位移，底片模糊滑杆随照片一起退役，文章列表也不再使用景深模糊。
- **不要给常驻浮在内容之上的元素加 `backdrop-filter`**——流体底纹每 40ms 动一帧，背后模糊就得跟着重算。现状是全站样式表里**一枚都没有**：纸层可读性靠填充本身（浅色 55% 白、深色 50% 墨蓝，对比度由 `check_contrast.mjs` 连纹理极值一起把关），顶栏滚动后也是高不透明实底。新组件请勿再引入这层。
- **`resize` 一律经 `src/lib/debounce.js` 去抖（150ms）**，因为大多数处理要重建画布或重新测量布局。
- **不要各自写滚动监听**。滚动深度统一由 `App.vue` 写入 `--shift`（0..1），CSS 里 `var(--shift, 0)`；JS 侧没有镜像（原 `lib/shift.js` 的 `shift.v` 只服务星轨已删的非交互分支，2026-11-01 随之删除）。`scrollHeight` 会强制同步布局，绝不能每帧读。
- **流体与点阵的数值约束**（改常量前必读 design.md §1、§3.1 现行说明）：① 流体画布受 `FLUID_BUDGET=1.05e6` 像素预算、`FLUID_DPR=1.25` 与帧间隔 `FLUID_FRAME_MS=40` 封顶，隐藏页签停帧，减弱动效只画一帧；② 四色令牌两套主题各定义一份，改色或改着色器后重导 `public/fluid-*.webp` 并跑 `check:contrast`；③ 点阵刊头的采样步长随容器宽取 `宽/250`（手机两行 `宽/100`），覆盖率 ≥0.16 才出点，点径 `step×(0.21+coverage×0.075)`；④ 任何新画布都在 `onUnmounted` 里注销观察器、移除监听并停掉 rAF。
- **焦点与播报**：新增模态 / 浮层请用 `src/lib/focus.js` 的 `trapFocus()` 锁住 Tab 并在关闭时归还焦点；`#main` 带 `tabindex="-1"` 供「跳到内容」使用；路由切换由 `App.vue` 的 `aria-live` 区域播报 `route.meta.t`——**新页面记得在 `src/router/index.js` 写上 `meta.t`**。
- **详情页的返回不要自己写**：`/blog/:slug` 与 `/projects/:slug` 共用 `src/lib/exit.js` 的 `useDetailExit(列表路径, canExit)`（Esc 与点空白）。再抄一份 Esc 监听就是站内第二套返回机制，`tests/detail-exit.test.mjs` 会红。
- **触控目标 ≥44px**：直接复用 `.en-btn` / `.en-chip` 就自动满足；只有自己写控件时才需补 `min-height: 44px`。
- **最小字号 11.5px**（`--fs-3xs`），不要再往下调。
- **复用现有组件，不要新造**：按钮、输入框、卡片、提示一律取 §3.1.1 的那套类。基元不够用时先扩 `site.css` 里的基元本身，再让所有页面一起切换——不要在建页面时顺手写一份"只有这个页面用"的样式。
- **状态提示用 `.en-note-ok` / `.en-note-err` / `.en-note-info`**，统一以 `//` 打头；不要新增 `.err` / `.warn` / `.notice` 之类的一次性类，也不要给"失败"用冷色、"成功"用热色。
- **界面只说人话**：按钮、眉标、提示、空态一律直陈其物。文案全在 `narrative.js`——**删字段是静默失败**：视图不会报错，只会渲染成空文本。

### 3.5 键盘与指针动作清单

站内所有"点开 / 收起"的既有动作，新页面照这套走，不要另发明：

| 位置 | 动作 | 结果 |
| --- | --- | --- |
| 详情页（文章 / 项目） | `Esc` | 退回列表（站内没有历史时也是回列表，不会把人送出站） |
| 详情页 | 点正文底板以外的空白 | 同上（按下与抬起都要落在空白才算，拖选文字不算） |
| 文章页灯箱 | `Esc` | 只关框，不退页 |
| 任意模态（顶栏抽屉 / 灯箱 / 播放器卡 / 设置卡 / 搜索卡） | `Tab` | 锁在框内，关闭后焦点回到触发它的那一枚 |
| 播放器卡 / 设置卡 / 搜索卡 | 卡头关闭键、点卡外或 `Esc` | 收起，焦点回顶栏按钮 |
| 播放器卡 | 系统媒体键（支持的浏览器） | 播放 / 暂停、上一首 / 下一首、进度；与卡内按钮共用 `lib/music.js` |
| 搜索卡 | 输入词 | 即时筛（标题 / 摘要 / 标签，与归档页 `?q=` 同一条判据）；`Enter` 带着词进 `/blog?q=`，点结果行进文章，换页即收卡 |
| 任意页面 | `/` 或 `Ctrl/⌘+K` | 开搜索卡并聚焦输入框。输入框 / 文本域里的 `/` 照常打字，不拦；`Ctrl/⌘+K` 即使在输入框里也接管 |
| 设置卡「卡片颜色」 | 方向键 | 在同组两档之间移动即选中（原生 `radio` 组，不用先 `Tab` 到另一枚再按空格） |
| 任意页面 | 第一次 `Tab` | 先落「跳到内容」，再进 `#main` |

---

## 4. 上传方法（部署上线）

现在只有两种交付方式：**方式 B（GitHub Pages，主线，绑 `escaping.top`）** 与 **方式 A（Vercel，只读镜像）**，两者都是纯静态托管，看到的内容完全一致。曾作为生产主推的 **方式 C（自有服务器 + nginx + 后端）已于 2026-10-16 下线**（§4.3）。

### 4.0 上传前自检

```powershell
npm run build       # 先过发文门禁并打回执，再生成 dist/（rss.xml / sitemap.xml / 每条路由一份静态壳）
npm test            # 零依赖防护网：node --test 跑 tests/ 下的 .mjs 用例
npm run check:content # 只跑发文门禁与回执（构建与 npm run check 都含它）
npm run check:docs  # 文档里的文件引用与 § 节号是否还指得到东西 + README 路由表 vs src/router 是否一致
npm run check:naming    # 命名规约扫描（文件名 / 类前缀 / 存储键字面量）
npm run check:contrast  # 双主题的文字与强调色对比度审计，任一项不达标即退出码非 0
npm run preview     # 本地模拟线上环境，浏览器打开检查一遍
```

四条 `check` 查的是**代码与文档有没有开始说谎**（漂移即退出码非 0），已串进 `npm run check`。其中两条要 `python`：脚本里写的是 `python`，只有 `python3` 的机器上直接跑 `python3 scripts/check_doc_refs.py` 等对应脚本；`check:contrast` 与 `check:naming` 另有 `--self` 负向对照模式（验证规则本身抓得住违规）。

发文门禁与 `npm test` 里的内容校验是同一套判据（`src/lib/schema.js`），构建期会再跑一遍：`content/posts/` 里的日期写歪、frontmatter 键拼错、正文引用了本卷没有的图，都会让 `npm run build` 红掉而不出产物。`npm run dev` 只打回执不拦——半篇稿子要能接着写。CI 的发布路径（`.github/workflows/deploy.yml`）现在跑 `npm test` 与 `npm run check` 再构建，任一条红就不发布。

**门禁核不到的一件事**：文档在讲一个已经删掉的功能。删功能时要自己把 `docs/` 与代码注释里的 `§` 引用一起清掉——`check:docs` 只扫那几份文档本身，`src/`、`scripts/`、`tests/` 里的引用不在扫描范围内。

构建会顺带跑 `scripts/build_seo.mjs` 产出 `dist/rss.xml` 与 `dist/sitemap.xml`，两者都是构建期生成的静态文件，直接随站点发布。

### 4.1 方式 A：Vercel（免费、自动更新，只读镜像）

1. 把代码推到 GitHub（首次）：

   ```powershell
   git init
   git add .
   git commit -m "init: Escaping Notes blog"
   git branch -M main
   git remote add origin https://github.com/你的用户名/你的仓库名.git
   git push -u origin main
   ```

   （需先安装 Git 并在 github.com 注册账号；推送时按提示登录。）
2. 打开 vercel.com → 用 GitHub 登录 → **Add New… → Project** → 选择刚推送的仓库 → **Import**。
3. Vercel 会自动识别 Vite：Build Command `npm run build`、Output `dist`，**不用改任何设置**，点 Deploy。
4. 完成后得到 `https://xxx.vercel.app` 地址。以后每次 `git push`，Vercel 自动重新部署。
5. 项目里已含 `vercel.json`，刷新任何子页面都不会 404。

### 4.2 方式 B：GitHub Pages（主线，绑 escaping.top）

项目已内置 Pages 自动部署：推送 `main` 后由 GitHub Actions 自动构建发布（`.github/workflows/deploy.yml`），**无需改任何配置**。站内只有一种路由模式（history，`base` 固定 `/`），而 Pages 不会把未知路径回退到 `index.html`——所以构建期为每条真实路由写一份 HTML：7 条导航、每一个合集、每一卷文章、每一个项目各一份 `index.html`，加一份 `404.html`（见 §4.0 与 `scripts/lib/shell.mjs`）。直接访问 `/blog/<slug>` 因此是 **200 + 这一篇自己的分享卡**；拼错的地址走 `404.html`，状态码就该是 404。

以前 Pages 走 hash（`/#/blog/<slug>`）。那种链接现在仍然能用：`src/main.js` 在应用挂载前把它改道成路径形状，不会静默落在首页。

镜像已绑自有域名 **`https://escaping.top/`**。绑域名后 `https://escap1ng.github.io/Escaping-Notes` 会 301 到域名根路径，**带仓库名前缀的那份不再单独服务**——这就是 `base` 不能写 `/Escaping-Notes/` 的原因。

1. 仓库 Settings → Pages → **Source** 选 **GitHub Actions**（仅首次）。
2. DNS 记录（仅首次，华为云）：控制台 → **云解析服务 → 公网权威解析** → `escaping.top` → 添加记录集：主机记录 `@`、类型 A、TTL 300、记录值四行一次填完。

   ```
   185.199.108.153
   185.199.109.153
   185.199.110.153
   185.199.111.153
   ```

   四条都要：GitHub 按这四个 IP 轮转发证书，少一条会概率性拿到无证书节点。裸域名不能用 CNAME。
   入口只认**云解析服务**；"域名注册"里那一排 tab（含"自定义 DNS Host"）是登记 NS 服务器与过户用的，没有解析记录。
3. 验证解析生效。用境内可达的解析器，`dns.google` 在境内不通，别拿它下结论：

   ```bash
   nslookup escaping.top 223.5.5.5
   curl -s -H 'accept: application/dns-json' "https://doh.pub/dns-query?name=escaping.top&type=A"
   ```

   第一条证明 AliDNS 缓存里已是这 4 个 IP；第二条 `Answer` 数组证明对外公共解析已生效（`TTL` 从 300 往下倒数正常）。PowerShell 里 `curl` 是 `Invoke-WebRequest` 的别名，要用 Git Bash 或改写 `curl.exe`。
4. 把域名登记到 Pages（**必须等第 3 步通了再做**，否则 GitHub 签不出证书）：Settings → Pages → Custom domain 填 `escaping.top` → Save → 勾 **Enforce HTTPS**。命令行等价：

   ```bash
   gh api -X PATCH repos/Escap1ng/Escaping-Notes/pages -f custom_domain=escaping.top -F enforce_https=true
   gh api repos/Escap1ng/Escaping-Notes/pages --jq '{cname:.cname,https:.https_enforced}'
   ```

   第二条是证明：返回 `escaping.top` 与 `true` 即绑定完成。

   两个实测过的坑，别再试第二遍：

   - **仓库里放 `public/CNAME` 不生效**。`build_type: workflow` 下 Pages 只认设置里的域名；CNAME 会被原样拷进 `dist`、部署也成功，但 `cname` 仍是 `null`。
   - **上面那条 `gh api` 需要 fine-grained token 的 Pages: Read and write 权限**。`gh auth login` 默认拿到的凭据没有，表现很迷惑：`PATCH /pages` 一律回 404，连只改 `enforce_https` 的 no-op 也 404，而同一时刻 GET 该端点和 `git push` 都正常。用浏览器点 UI 最快。

   绑完页面可能出现黄条 `www.escaping.top is improperly configured`：`www` 的解析记录已于 2026-10-16 删除，站点只保留裸域名 `escaping.top`，这条警告可忽略；判据是输入框下面那行 `DNS valid for primary`。
5. 推送代码：`git push`。
6. 等 Actions 跑完（约 1 分钟），访问 `https://escaping.top/`，F12 → Network 里 `index.html` 引的应是 `/assets/…`（不带 `/Escaping-Notes/`）。

   证明证书已为该域名签好（而不是 `*.github.io` 兜底）：

   ```bash
   curl -s -o /dev/null -w "HTTP %{http_code} ssl_verify=%{ssl_verify_result}\n" https://escaping.top/
   echo | openssl s_client -connect 185.199.110.153:443 -servername escaping.top 2>/dev/null | openssl x509 -noout -subject -issuer
   ```

   期望 `HTTP 200 ssl_verify=0` 与 `subject=CN=escaping.top`。
   旧地址 `escap1ng.github.io/Escaping-Notes`（不带尾斜杠）会 301 到新域名；带尾斜杠的那份可能仍直接返回产物、资源 404——GitHub 的重定向表要等 Fastly 缓存过期，不用管，站内所有 canonical/OG/RSS 都已指向 `escaping.top`。

Pages 是主线交付：文章用打包版，站点内容来自 `src/data/*.js`，页脚与 canonical / OG 都指向 `escaping.top`。Vercel 是同源只读镜像（§4.1）。

### 4.3 方式 C：自有轻量服务器（已于 2026-10-16 下线）

本节原讲第三种交付：在 2核2G 自有服务器上用 nginx 托管 `dist`，并跑一个单文件、零依赖的 Python 后端（原 `server/api.py`，监听 `127.0.0.1:8787`，由 nginx 反代），提供登录 / 网页发文 / 图片上传 / 阅读计数 / QQ 歌单代抓 / `/blog/:slug` 的服务端 OG 注入 / RSS；配 systemd 自启，用 `SITE_URL` / `SITE_DIST` / `SITE_DATA` 三个环境变量定位站点与数据，域名走 `www` 并涉及 ICP 备案。

2026-10-16，承载它的服务器与 `www.escaping.top` 的解析记录一并删除，**整条后端链路整体下线**：原 `server/api.py`、原 `docs/api.md`、登录 / 后台 / 阅读计数 / 服务端 OG 注入随之撤除，`SITE_DIST` / `SITE_DATA` / nginx / systemd / 备案那一套不再维护。站点此后只有两种纯静态交付：GitHub Pages（主线）与 Vercel（只读镜像）（§4.1、§4.2）。

### 4.4 以后更新内容的流程

改文章（`content/posts/*.md`）或站点内容（`src/data/*.js`）→ 本地 `npm run dev` 检查 → `git add . ; git commit -m "说明" ; git push` → 线上自动重建并更新（GitHub Pages / Vercel）。

---

## 5. 常见问题

| 症状 | 原因与处理 |
| --- | --- |
| 双击 `index.html` 打开是空白 | 必须通过 `npm run dev` 或 `npm run preview` 访问，不能直接双击文件 |
| 改了配置页面报错 | 99% 是少了逗号 / 引号。看终端报错行号，对照 §2.1 修复 |
| `npm install` 很慢 | 可换国内镜像：`npm install --registry=https://registry.npmmirror.com` |
| Pages 上直接打开 `/blog/<slug>` 是 404 | 这一份 `dist/` 里没有那条路由的静态壳。先跑 `npm run build`（`build_seo.mjs` 会按卷与按导航写出 `index.html`），再确认发布用的就是这个 `dist/`；只改了文章没重新构建、或 CI 缓存了旧产物都会出现这一条 |
| 端口 5173 被占用 | Vite 会自动换 5174…，以终端显示为准 |
| 文章列表短暂显示灰色骨架卡 | 加载态的占位，文章是构建期打包的，数据到位即替换，稍等即可 |
| `npm run build` 红：发文门禁 N 个问题 | 红之前那份回执逐条写着是哪一卷、哪一条（缺 `alt` / `date` 歪 / 键名拼错 / 正文引用的图不在这卷目录里 / 旧名被两卷同时认领）。对照 §2.2 改，改完再构建 |
| 改了卷目录名，旧链接还在吗 | 在——前提是你把旧名登记进那卷的 `movedFrom`（§2.2）。没登记的话旧链接落到「这里没有这一篇」；Pages 上那条旧网址首个请求仍是 404（它没有对应的壳），但应用装载后会改道到现名 |
| 草稿会不会被读者或搜索引擎看见 | 不会。`draft: true` 的卷不进列表 / 精选 / 读数 / RSS / sitemap / 壳，连封面文件都不拷进 `dist/`；只有 `npm run dev` 看得到它。回执会标出哪几卷是草稿，不会让你以为发出去了（§2.2） |
| 线上某张文章图 404 | 那一卷的 `cover.jpg` 或插图文件没提交进仓库（`*-src.*` 是烘图输入，永远不上线，这是故意的）。`content/posts/<slug>/` 里有的文件名，就是 `/blog/<slug>/` 里该有的那张 |
| 项目详情页显示"这里没有这个项目的介绍" | URL 拼错，或与 `src/data/projects.js` 里的 `name` 对不上——URL 由 `name` 现算，改过名字老链接就断（§2.4） |
| 分享链接没有卡片图 | 确认 `public/og.png` 存在，且 `index.html` 里的域名是你的真实域名（换域名见 §2.6） |
| 提交前该跑什么 | `npm test` + `npm run check`，两条都绿再提交（§4.0） |

---

## 6. 版本与里程碑

本站当前版本 **v1.5.0**（阅读层重做），其上待发布一轮「蓝色重做」。**这一节是写 GitHub Release 正文的取材处**，按版本记"当时交付了什么"；旧版本记录已清理，此后已下线的能力单列在末尾，不要当现状读。

- **未发布 · 蓝色重做**
  - 首页——星轨 / 地景照片 / 波脊 / 暗带 / 底片模糊整体退役；`FluidVeil` WebGL 流体底纹（5 倍频双域扭曲 + 高频细脉络、四色、1.05MP 预算、DPR 1.25、40ms 帧间隔、隐藏停帧、减弱动效单帧、静态 WebP 降级）与 `DotMasthead` 点阵刊头（Trebuchet MS 700 采样、手机两行、80ms 呼吸）；首页章节收成 720px 居中纸层卡片（此刻 / 精选 / 最近动态 / 最近合集 / 最近项目）；顶栏品牌收成纯文字衬线英文站名 + 一枚冷色句点（全站唯一品牌记号），导航绝对居中，手机抽屉收紧行距。
  - 列表与阅读——`/blog` 与合集详情改整页文章卡片，删除 `DepthList` 与框内滚动 / 吸附 / 景深模糊；子合集列表标题归位第一列；文章页浮动进度与回顶在页脚进入视野时让位；`/blog` 读数合并为单行基线对齐。
  - 外观——方角无描边无投影；纸层默认半透明（浅色 55% 白 / 深色 50% 墨蓝），设置卡只留「卡片颜色」半透明 / 实底两档；浮层 98% 不透明底避免文字穿透；`--font-display` 回到系统衬线栈、运行时不再加载自托管字体；`fall` 转场去掉缩放 / 模糊 / 色偏，首页改为纯 opacity 交叉淡化；`--panel-bg` 提到 98%。
  - 宽度——内容列只有一枚 `--col`：`clamp(720px, 62vw, 1040px)`，≤1160px 视口停在 720、1440 上 893、1677px 起封顶 1040，首页抽屉主列与所有次级页 `.en-shell`（板宽 + 左右各一档内边距）一起走它；阅读底板不再单独挑数，板宽 = 正文栏 + 左右内边距（`--prose-measure = --prose-size × 44`，一行 44 汉字，大屏 944 / 页根 1008），文章页右目录栏那档的临界视口随之重算为 1296px（断点 1401px 不动）。
  - 简介——全站摘要收成一句「Escap1ng 的个人博客：技术、设计与生活。」：删掉「想到哪写到哪」与「文章按时间排在这里」（排序是界面自己表现的事，写在摘要里没有指代对象）；关于页自述 `aboutBio` 不再另写一句，与 `description` 取同一个 `SITE_LINE` 常量。四处落点一起改：`narrative.js` 的字面量 + `index.html` 的 description / og / twitter 三枚 meta（`tests/content-rolls.test.mjs` 逐字核）。
  - 文档与配图——README 双语版按现状重写；标题图改用流体静态帧 + 纸层点阵刊头重出，刊头下那行换成站点口号的中文读法（图内不写拉丁语）；同轮把两份 README 收成正式门面（居中标题与章节导航、概览读数表、仓库结构两列表、质量门禁表、参与贡献节），并补五张真实页面截图（首屏深浅、文章页、搜索面板、播放器）与两张机制示意图（发布链路、流体分层，中英 × 深浅共 8 份 SVG，`npm run figs:build` 重出）；design.md / manual.md 同步现行机制与退役说明；`docs/assets/readme/README.md` 改写为三类配图的来源与重跑口径。
  - 防护网——162 项测试、四道门禁、构建全绿。
- **v1.5.0 · 阅读层重做**
  - 阅读层——文章页右栏粘顶目录竖栏（`.toc-inner` 粘顶、IntersectionObserver 高亮当前节，卡面保证小字在底片上可读）；代码块复制条（读 `data-lang`、带复制反馈）；灯箱左右翻页与计数（`1 / N`，方向键可翻）；浮动回顶；正文引用底色、星核分隔线、斑马纹表格。窄屏目录改竖直列表（标签独占一行、一条一行、h3 缩进），不再换行 flex 带。
  - 检索——搜索卡重做为命令面板：480px 面板、命中词 `<mark>` 高亮、一行摘要 + 至多三枚标签；方向键选择 + Enter 打开（combobox / `aria-activedescendant`，行仍是真链接），无选择时 Enter 交 `/blog?q=`；空查询显示最近搜索 chips（≤6 条、可清空、存储读不到也不坏）；文案进 `N.search`，底部键位提示条。
  - 首屏——下滑提示重做为标签 + 双折线箭头错峰下沉（色用 `--hero-cue / --hero-cue-accent`，减弱动效停成静止双箭头）；刊头撤 scaleX 伪宽，改自然 0.10em 字距 + 0.6px 同色描边，`--title-h` 与 `--lockup-h` 分离、居中约束只锚标题、铭牌下挂；顶栏品牌标改描边星轨环 + 两行刊头（替换浅色下读作黑点的实心环）。
  - 手机首屏接缝——≤720px 重采样 row 0 带 JPEG 边缘振铃（浅色 225,228,233 对页色 242,245,249，17 级色带），`Resample` 补 `edgeVeil` 一道把 row 0 落回页色并 6 行内收敛，两张手机底片重烘（浅色 row0 240,243,248，与桌面齐）。
  - Markdown——行内代码按字面渲染：先按反引号切段、强调/链接只作用码外，`` `**bold**` `` 不再被解析成粗体。
  - README——双语版去重、隐喻标题改名、徽章重排；计算首图换实拍标题卡（深浅两版，`npm run title:build` 由 `title.html` 烘出）；四对剖面图按简约风重绘（920 宽网格、无衬线标签、发丝边框、平涂，实测数字全保留）。
  - 防护网——170 项测试（新增目录竖栏几何、下滑提示、窄屏布局、行内代码字面量钉子），四道门禁、构建 24 份静态壳全绿。
- **v1.4.4 · 星环重建与界面打磨**
  - 星环——修三处可量化缺陷：星等与角度撞同一组数列（亮星集中度 R=0.996 → 按星数配额分档 + 角度等分圆周）、半径与角度同步递增（相关 0.998 → 互质步长排列后 0.205）、弧长各不相同（统一曝光窗口 `EXPOSURE_DEG=64`，层次交给星等）；笔画兜底 `LW_MIN=1.25`、星核画在当帧层不累积；显示增益收成单一来源（`DEV_DEEP` / `DEV_PAPER`），配图浓淡即页面浓淡。
  - 转场——`before-leave` 把离开方钉在原视野，修从折线以下导航时首屏「闪回」；位移走 `translate` 而非 `transform`，避免被 `fall-out` 的 scale 关键帧盖掉。
  - 界面——播放器重做为控制台（绕极唱盘、可拖可键盘的环形进度、文件名派生波形指纹、真静音）；窄屏菜单三根线形变成叉、每条导航带说明、当前页加竖线与圆点、快捷操作错开两层浮层的滚动锁；键盘焦点与指针同享反馈；中文排版（自动间距 / 标点悬挂 / 标题均衡）；修占位文字对比度缺陷。
  - 内容——六篇文章去 AI 味重写（技术事实 / 代码 / 引用全保留）；项目列表按 GitHub 复核 5 → 8 并按 star 降序；两份 README 简约现代化重写，新增宽幅首图（`ART_HERO=1` 复算，天极居中）与「星环」一节。
  - 加载次序（2026-11-15 补）——桌面首页折线以下的底片此前首帧就取（~1.5MB），与首屏 LCP 照片抢同一条下行，读作"底部先于顶部加载"；现在底片一律等首屏照片就位：桌面 load 完即取、手机维持再等首滚、次级页首帧即 live。
  - 星环密度与明暗（2026-11-15 补）——星数 96/50 → **76/40**（深色倍率 0.65 → 0.7，现浅色 76 / 深色 53）；"偏黑"是三层底色叠出来的，逐层量过再动：页底 `#020204` → **`#0b0e16`**（连带 `--ink-1/2`、`theme-color`、烘图天空纱 `$INK_DEEP`），深色首屏压暗系数 0.32 → **0.5**（meanL 37.3 → 59.5、近黑 58.2% → 25.5%），深色抽屉纱 0.62 → **0.42**（近黑 96.8% → 39.6%）；显示增益深色 1.0 → **1.6**、浅色 0.42 → **0.18**（深色缺光、浅色墨重，方向相反）。底片浓度 `DEP` 未动。烘图脚本末尾新增 `Resample`，四张手机档 `-sm` 从此随 `bg:build` 一起出——此前手工烘，重烘桌面时静默漏掉，窄屏一直用着旧调色。对比度仍全部达标（深色正文 17.10:1、次文字 5.84:1）。
  - 加载次序第二次修（2026-11-15）——上一次只把底片排到照片后面，顶部自己仍被扣着：刊头 `.title` 基础态透明、`.in` 由 `heroIn` 控制，而它初值 false、等 `whenHeroReady()` 才翻真，于是站名排在 1.45MB 地景之后，下方同步数据的合集/项目第一帧就画出来。现在 `heroIn` 初值 true，刊头挂载首帧即显影；照片对焦、星轨挂载、章节取数仍各自等闸门，视差行内样式仍等 `plateReady` 才写以免盖掉入场动画。
  - 防护网——156 项测试、四道门禁、构建 24 份静态壳全绿；负向对照换行符归一化（Windows CRLF 检出自造假阴性的修复），首屏顺序钉子补桌面底片等闸门与刊头不等照片两条判据。
- **v1.4.3 · 首屏与页头**
  - 首屏排程——星轨块在照片下载期间预取，挂载仍等照片 load 完（loader 命中模块缓存，省一个块的往返）；手机首页抽屉底片再后挪一拍：照片到位只摘字体降级类，0.5MB 底片等第一次滚动才取（`scroll-cue` 的平滑滚动与键盘也算），刷新时已滚过首屏或去次级页立即放行。
  - 转场——首页出入场只留 opacity 交叉淡化（进 0.5s / 出 0.45s、同一缓动、重叠 450ms），scale / 模糊 / 色偏全撤，其余页面维持 fall；整页 blur 的每帧重栅格化随之省掉；减弱动效名单补上首页两条复合选择器。
  - 页头——`.en-head` 改两列栅格：大字标题在左，副题贴右沿右对齐、与标题同基线，≤720px 叠回上下排；合集详情面包屑与篇数行跨满两列；详情页 lost 态页头撑满一行；`/projects` 与 `/updates` 页顶改吃 `--page-top` 令牌，撤掉裸 120px。
  - 首页时刻带——「此刻」从一行日期读数升为时刻带：时:分走展示衬线（`tabular-nums`），秒数与日期降为仪器小字、日期贴右沿（`YYYY · MM · DD ·` 加星期），章名与下方各章同大。
  - 文案——文章 / 合集 / 动态 / 项目副题与合集摘要改说人话，关于页补副题（`N.hints.about`）。
  - README——双语版重写为现在时；两张剖面图各补浅色版，用 `#gh-light-mode-only` / `#gh-dark-mode-only` 跟随 GitHub 主题；新增「首屏的加载次序」一节；深色复算图在冲印增益后按整像素等比压高光，锁住色相。
  - 防护网——新增 `tests/home-transition.test.mjs`（首页例外 + 负向对照），首屏顺序钉子补星轨预取与底片滚动闸门两条；154 项全过。
- **v1.4.2 · 文案与对齐收口**
  - 文案——全站措辞改说人话：站点简介（`N.description`，三处 meta 同句）与关于页自述去掉排比腔；关于页自述下新增标语 `Altiora petamus.`（`site.js` 的 `motto`，空串则不显示）；档案栏整列撤除，`location` / `coords` 两枚死字段随之删除。
  - 对齐——页头卡 `.en-head` 内边距改上下对称（单行标题不再被推偏；`.en-card` 内容从顶往下流，不吃这条）；动态行（`/updates` 与首页抽屉同一套语法）圆点归进日期组：点改绝对定位伪元素、与日期垂直居中，不再独占一列栅格；手机 ≤720px 正文整行换到圆点+日期之下，不留空点槽。
  - 友链——新增 Nisconder（`src/data/friends.js`）。
  - 文档——README 双语版与 design / manual 同步现状：151 项测试、10 个视图、看片框只剩文章一处；GitHub 旧 Release 正文统一措辞、删并冗余条目。
  - 防护网——零依赖 `node --test` 共 151 项。
- **v1.4.1 · 底片收敛与映像下线**
  - 退役——`/gallery` 映像墙整体下线：路由、视图、取数与数据门上的 `plates` 项随之拆除，导航重排 00–05（项目 04、关于 05），sitemap 16 条 URL、构建期静态壳 21 份（次级导航 5）。
  - 底片——浅色抽屉三张轮播收敛成单张常驻（作者定「浅色底片 · 其三」）：`plate-bg-paper1 / plate-bg-paper3` 四枚烘件删除、plates-src 的 plate3 源图挪 `photos-src/` 待用，plate1 源图保留只为烘深色压暗底；顶栏字色的动态采样（原 `lib/plateTone.js`）随之退役，改 `--plate-hdr` / `--plate-fg` 两枚静态令牌（两主题各定义一遍，规则在 `SiteHeader.vue` 的 `.plate` 块）。
  - 阅读层——文章页目录带（`N.reader.toc`，h2/h3 两级）与 markdown 代码高亮（`lib/highlight.js`：python / json / js / powershell 四种词法，`site.css` §9 的 `tok-*` 蓝灰单色系），`check:contrast` 增代码块两档判据。
  - 防护网——零依赖 `node --test` 共 151 项。
- **v1.4.0 · 全站收口**
  - 纯静态化——后端整体下线：原 `server/api.py`、登录 / 后台 / 自助注册与留言墙 / 阅读计数 / 服务端 OG 注入全部撤除（相关文件已删除），`www.escaping.top` 的解析与自建服务器一并停止维护；站点只剩 GitHub Pages（主线）与 Vercel（只读镜像）两处静态交付，`git push` 即发布。
  - 内容层——`content/posts/` 一篇一卷一个目录（`index.md` + 自己的图），slug 即目录名；`draft` 让草稿不进产物，`movedFrom` 给旧网址改道；文章必填 `collection`，`src/data/collections.js` 定义两级合集，合集页聚合后代文章，文章页补面包屑、组内上下篇与「返回合集」。
  - 路由与分享——路由收成 history 单模式；构建期为 6 条次级导航、3 个合集、3 篇文章、4 个项目与 404 写 17 份额外静态壳，深链返回 200 与该页自己的 head；旧 `#/` 链接在挂载前改道；sitemap 13 条 URL、RSS 全文、OG 图在构建期生成。
  - 首页与视觉——首屏照片先到、星轨后画：手机换 1800px 重采样（亮 1.45MB → 0.09MB、深 0.62MB → 0.05MB），垫 36px LQIP 替身再交叉淡入；星轨分片预热、底片按 DPR 1.25 与 6MP 预算取像素、摆放改黄金角；首屏只剩英文刊头（2026-11-16 定稿：0.10em 宽字距 + 0.6px 同色描边，不做 scaleX 拉伸；桌面单行 8vw、整行约 80% 视口；手机 ≤720 宽断两行、13.6vw；刊头下加 `site.motto` 斜体铭牌，居中只锚刊头、铭牌不参与），十六字联句与打字机撤除；折线以下按章分卡，接缝是一条连续波脊。
  - 设计系统——`site.css` 收成单表、`src/components/neo/` 拍平、类名统一 `en-` 前缀、`html:root` 作特异锚点；主题收冷、强调色只用蓝；页头两行搬上底卡，顶栏字色按当前底片顶带亮度逐张切 `--hdr-fg`，10s 与轮播同拍。
  - 性能与可访问性——展示衬线按 `unicode-range` 切 12 片、首页只取用到的片，刊头 Didone 3.6KB 单文件；路由视图块与入口并行 `modulepreload`；触控兜底四条，五层浮层统一锁 body 滚动，所有动效保留 `prefers-reduced-motion` 静态出口。
  - 防护网——零依赖 `node --test` 共 147 项；`check:content`（发文门禁）、`check:docs`（死引用 / 节号 / 路由表）、`check:naming`、`check:contrast` 全进门禁与 CI。
  - 03 音乐页、`/records`、QQ 快照与同步脚本下线，播放收敛为右上角播放器卡；曲目数据仍在 `src/data/music.js`。
- **此后已下线**：低语与 `/fragments` 碎片；自绘沉浸光标；每页一枚巨型空心汉字的签名装置；首屏变星（文章节点）入口；自助注册与留言墙；后端整体下线（服务器与 `www` 解析、原 `server/api.py`、原 `docs/api.md`、登录 / 后台 / 阅读计数 / 服务端 OG 均已删除）；03 音乐页、QQ 快照与同步脚本；04 映像墙（`/gallery`，2026-11-07）与浅色抽屉三张轮播——底片「其三」收敛为单张常驻，另两张源图挪 `photos-src/` 待用；同批退役的还有顶栏字色的动态采样（原 `lib/plateTone.js`，按底片顶带亮度逐张换色），次级页顶栏改为静态字色（`--plate-hdr` / `--plate-fg` 两枚令牌）。
