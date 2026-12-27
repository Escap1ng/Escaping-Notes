// 浏览器存储键的唯一定义处。
// 为什么要收口：这些键此前散在 6 个文件里，同一个键被两处拼成不同名字时不会报错，
// 只会"用户设置静默丢失"。收口之后 check:naming 能查出字面量漂移，改名也只需改这里。
// 命名口径见 docs/design.md §5：统一 `en-` 前缀 + 概念名。

const PREFIX = 'en-'

export const KEYS = {
  theme: `${PREFIX}theme`, // 主题：'well' 深色 / 'out' 浅色。index.html 的首帧内联脚本按同样的
  // 字面量读它，并在没存过时直接写 'out'——首开浅色的默认值只在那一处决定；改键名必须同步改那边。
  volume: `${PREFIX}vol`, // 播放器音量 0–1
  track: `${PREFIX}track`, // 播放器上次所在曲目下标（刷新后第一次播放从这里续上）
  progress: `${PREFIX}track-progress`, // 播放器上次播放位置（秒，整数）
  blur: `${PREFIX}plate-blur`, // 底片模糊 0–12px（0 = 清晰）。index.html 的首帧内联脚本按同样
  // 的字面量读它，改这里必须同步改那边，否则进页会先清晰一闪。
  cardSurface: `${PREFIX}card-mode`, // 卡面档位：'glass' 半透明（**默认**）/ 'solid' 实底。旧版键名 en-card-surface
  // 的默认档是 solid，旧存储留着会把改版后的默认半透明盖回实底，所以蓝色重做时换了新键名；
  // index.html 的首帧内联按字面量读——只有显式选了 solid 才写 data-card-surface。
  // 四处口径（这里的键名、surface.js 的两档值、index.html、site.css 的 [data-card-surface]）
  // 由 tests/card-surface.test.mjs 钉住。
  recentSearch: `${PREFIX}recent-search`, // 搜索卡最近用过的词（JSON 数组，≤6 条，新的在前）。
  // 只是 convenience：读不出 / 解析不了就当没有，不炸站；清空即 removeItem。
}

export function read(key, fallback = null, area = localStorage) {
  try {
    const v = area.getItem(key)
    return v === null ? fallback : v
  } catch {
    // 隐私模式/存储被禁用时不炸站，按"没存过"处理
    return fallback
  }
}

export function write(key, value, area = localStorage) {
  try {
    if (value === null || value === undefined) area.removeItem(key)
    else area.setItem(key, String(value))
  } catch {
    /* 写不进去就不写：这些都只是偏好，丢了不影响内容可读 */
  }
}
