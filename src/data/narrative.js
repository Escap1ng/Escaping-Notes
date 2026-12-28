// 全站界面文案（长曝光星轨这套设计系统）；站点信息配置见 src/data/site.js
// 分工：**界面只说人话**。按钮、眉标、提示、空态一律直陈其物，不借隐喻；
// 关于页自述 `aboutBio` 用的就是全站摘要那一句（见下 SITE_LINE），站内已无文学位。
// 主题名同样直白为「深色 / 浅色」，「夜拍 / 显影」的说法留在 docs/design.md §2 原则 2 讲概念，不进界面。
// 改新版文案 → 只改这个文件
import { site } from './site.js'

// 全站摘要：RSS 频道、分享卡、index.html 的三枚 <meta>、关于页自述共用这一句。
// 字面量只此一处——`description` 与 `aboutBio` 都取它，改简介不会漏掉关于页那一行。
const SITE_LINE = 'Escap1ng 的个人博客：技术、设计与生活。'

export const N = {
  // t 是这一页在标签页上说的整句话：路由 meta 与构建期那份静态壳（scripts/lib/shell.mjs
  // 给 /blog/<slug> 与各导航路由写好的 <title>/og:title）读的都是这一列。
  // 写第二处不会报错，只会让"分享出去的标题"和"打开后的标题"是两个句子。
  nav: [
    { to: '/', label: '首页', code: '00', t: 'Escaping Notes · 逃逸笔记' },
    { to: '/blog', label: '文章', code: '01', t: '文章 · Escaping Notes' },
    { to: '/collections', label: '合集', code: '02', t: '合集 · Escaping Notes' },
    { to: '/updates', label: '动态', code: '03', t: '动态 · Escaping Notes' },
    { to: '/projects', label: '项目', code: '04', t: '项目 · Escaping Notes' },
    { to: '/about', label: '关于', code: '05', t: '关于 · Escaping Notes' },
  ],

  // 首屏站名。`description` 是全站摘要：RSS 频道与分享卡的说法都从这里出，
  // 静态壳里那三枚 <meta> 逐字与它对齐（tests/content-rolls.test.mjs 会核）
  heroTitle: 'ESCAPING NOTES',

  // 首屏右下角那枚下滑提示的无障碍名（2026-11-17 重做时收归，原先硬编码在组件里）
  hero: { scroll: '向下滚动' },
  description: SITE_LINE,

  // 首屏之下的卡片区：此刻一条时刻带 + 四组内容。`all` 与导航标签拼成每组的出口
  //（全部文章 / 全部动态 / 全部合集 / 全部项目），所以这里只放"全部"两个字。
  drawer: {
    clock: '此刻',
    featured: '精选',
    recent: '最近动态',
    collections: '最近合集',
    projects: '最近项目',
    all: '全部',
  },

  notes: {
    archive: '记录技术、设计和生活，新的文章排在前面。',
  },
  archive: { posts: '篇文章', tags: '个标签', words: '字', latest: '最近更新' },
  about: { profile: '关于我', social: '在别处', friends: '朋友们', gear: '这个博客的构成' },

  hints: {
    blog: '全部文章，新的在前。',
    collections: '收录同一主题的文章。',
    updates: '随手记几笔。',
    projects: '制作的项目，点卡片看介绍。',
    about: '关于我，以及这个博客。',
  },

  // 动态时间线里文章自动条目的前缀（标题由 src/lib/feed.js 拼上去）。
  // all / posts / notes 是 /updates 的筛选签与条目类型小标；首页抽屉只读 post。
  feed: {
    post: '新文上线',
    all: '全部',
    posts: '文章',
    notes: '手记',
  },

  // 合集（/collections）：树由 src/data/collections.js 定，这里只放界面读得懂的说法。
  // `{n}` 由页面替换；正文页的篇序用 `{i}` 与 `{n}`。
  collection: {
    crumb: '合集',
    children: '子合集',
    articles: '文章',
    kids: '{n} 个子合集',
    posts: '{n} 篇文章',
    position: '第 {i} 篇 · 共 {n} 篇',
    back: '返回合集',
    lost: '这里没有这个合集',
    loading: '正在取文章…',
  },

  // 项目页（/projects）：卡片点进去是 /projects/:slug 那一页（与 /blog → /blog/:slug 同一套路），
  // 所以这里只剩那一页上的两块眉标、仓库出口、返回与「名字对不上」那一态
  projects: {
    points: '要点',
    stack: '技术栈',
    repo: '查看仓库',
    back: '返回项目列表',
    lost: '这里没有这个项目的介绍',
  },

  // 看片灯箱：/blog/:slug 的单图框专用这一组标签（原先与 /gallery 的轮播框共用，
  // 映像模块 2026-11-07 下线后只剩这一处，别再各自抄第二份）
  lightbox: {
    aria: '图片预览',
    close: '关闭',
    prev: '上一张',
    next: '下一张',
    keys: '← / → 翻页 · Esc 关闭',
  },

  // 播放器卡（顶栏「音乐」点开的那张）：界面只说人话，标题直陈其物。
  // 2026-11-14 重做界面时曾把文案硬编码进组件，违反 §2 原则 4，现收归这里。
  player: {
    title: '播放器',
    sub: 'PLAYER',
    standby: '待播',
    hint: '按下播放，开始播放曲单',
    loading: '载入中…',
    error: '无法播放 · 检查音频文件',
    queue: '曲单',
    keys: 'SPACE 播放 / 暂停',
    close: '关闭播放器',
    prev: '上一首',
    next: '下一首',
    play: '播放',
    pause: '暂停',
    mute: '静音',
    unmute: '取消静音',
    progress: '播放进度',
    volume: '音量',
    remain: '剩余',
  },

  // 汉堡菜单（窄屏顶栏那枚按钮点开的全屏抽屉）。文案收在这里，组件不再各抄一份字面量。
  // 每条导航的一句说明复用 hints，另给首页补一条——菜单里光有「首页 / 文章」这类标签，
  // 读者点进去之前不知道那一页有什么。
  menu: {
    title: '菜单',
    open: '打开菜单',
    close: '关闭菜单',
    aria: '站点菜单',
    nav: '主导航',
    quick: '快捷操作',
    search: '搜索',
    theme: '切换深色 / 浅色',
    player: '播放器',
    settings: '设置',
    keys: 'Esc 关闭 · 点空白处也收',
    home: '点阵刊头与最近更新。',
  },

  // 关于页自述：取全站摘要那一句，不再另写。原先这里是唯一一处文学位
  //（「想到哪写到哪」），与简介撞同半句，两处各改一遍必然漂移。
  aboutBio: SITE_LINE,

  // 文章页：页尾出口、上下篇、复制链接、目录带与插图 alt。
  // 原先正文末尾那枚「时间膨胀」手记已删——字数与时长本来就在页眉读着，那行只是把同一件事说成诗
  reader: {
    copy: '复制链接',
    copied: '已复制 ✓',
    endsAria: '上下篇与返回目录',
    imgAlt: '文章插图，点按关闭预览',
    toc: '目录',
    // 代码块右上角那枚复制钮（PostView 挂载后注入 .en-prose pre）。
    // copyFail 是剪贴板被浏览器拒掉时的那一句：非安全上下文（http 直连 IP）与
    // 未授权的 iframe 里 navigator.clipboard 压根不存在，静默失败读者会以为按了没用。
    codeCopy: '复制代码',
    codeCopied: '已复制 ✓',
    codeFail: '复制失败 · 请手动选择',
  },
  postEnd: { back: '返回文章列表' },
  postPrev: '← 上一篇',
  postNext: '下一篇 →',

  nf: {
    title: '这里没有页面',
    text: '你访问的地址没有对应的页面，也许链接已经过期。可以从首页或文章列表继续。',
    home: '回到首页',
    blog: '查看文章',
  },

  // 协议链接的作用域提示：CC 只管博客内容，代码与设计不在它下面。放悬停不放页面上，
  // 因为这行只对"我能不能转载"这一类读者有用
  footer: {
    thanks: '谢谢你读到这里。',
    top: '回到顶部',
    licenseScope: '只覆盖博客内容（文章、原创图片与文案）；源代码与设计依 Apache-2.0 授权',
  },
  theme: { dark: '深色', light: '浅色' },

  // 搜索卡（2026-11-17 重做）：界面只说人话，状态行沿用全站 "//" 仪器前缀。
  // {n} 由组件替换。判据与 /blog 同一套 filter，文案不另起一套口径。
  search: {
    aria: '搜索文章',
    placeholder: '标题 / 摘要 / 标签',
    close: '关闭搜索',
    loading: '// 取数中',
    idle: '// 输入词即筛',
    hits: '// {n} 篇相符',
    all: '在文章列表看全部 {n} 篇',
    recent: '最近搜索',
    clear: '清空',
    keys: '↑↓ 选择 · Enter 打开 · Esc 关闭',
    enter: 'Enter 看全部',
  },

  empty: {
    posts: '// 还没有文章',
    search: '// 没有符合条件的结果', // 「筛选后为空」≠「本来就没有内容」
    collections: '// 还没有合集',
    collectionPosts: '// 这个合集还没有文章',
    updates: '// 还没有动态',
    projects: '// 还没有项目',
  },
}

// 各页的 <h2> 就是导航里那枚标签，不再各抄一份字面量：两处各写一遍的话，改名只会改到一处，
// 另一处静默留着旧词（顶栏说「映像」、页面大标题说「相册」就是这么来的）。
export const navLabel = (to) => N.nav.find((n) => n.to === to)?.label ?? ''

// 标签页那整句话（路由 meta 与构建期的静态壳共用，见 N.nav 上那条注释）
export const navTitle = (to) => N.nav.find((n) => n.to === to)?.t ?? ''

// 「这一页 · 站名」的形状只写一次：导航之外的三类标题（文章、项目、找不到页）都从这里出。
// 路由与 scripts/build_seo.mjs 各拼一遍的话，分享卡上的标题和标签页上的迟早分成两句话。
export const pageTitle = (subject) => `${subject} · ${site.name}`