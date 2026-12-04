// 小型 Markdown 渲染器：先转义再渲染，覆盖个人博客常用语法
// 支持：标题/加粗/斜体/行内代码/链接/图片/代码块/列表/引用/分隔线/表格（GFM 管道语法）
// 链接与图片的 URL 走白名单（见下方 safeHref）：站内相对路径、锚点、http(s)、mailto、tel
// 代码块交 lib/highlight.js 上色（python/json/js/powershell）：它收未转义原文、自己转义，
// 所以 code 缓冲存原文、flush 时才交出去
import { highlight } from './highlight.js'

const esc = (s) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

// URL 口径：渲染结果经 v-html 进 DOM，而文章正文是带 frontmatter 的 Markdown，来源会变
// （引用、转载、别人提的 PR 都可能进来），所以"写文章的人一定可信"不成立——一个 javascript:
// 链接足以在读者页面上动手。白名单之外一律不成链接/图片，但保留可见文字，与修表格时定下的
// "不吞内容"是同一条取向。由 tests/markdown.test.mjs 把守。
const SAFE_SCHEME = /^(?:https?:|mailto:|tel:)/i
// 浏览器解析 URL 时会自行剥掉前导控制符与空白，所以这里也先按同一口径擦一遍再判
const CTRL = new RegExp('[\\u0000-\\u0020]', 'g')

function safeHref(u) {
  const s = u.replace(CTRL, '')
  return /^[#./]/.test(s) || s.startsWith('//') || SAFE_SCHEME.test(s)
}

const spans = (s) =>
  s
    .replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, (m, alt, url) =>
      safeHref(url) ? `<img src="${url}" alt="${alt}" loading="lazy" decoding="async" />` : alt,
    )
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, text, url) =>
      safeHref(url) ? `<a href="${url}" target="_blank" rel="noopener noreferrer">${text}</a>` : text,
    )
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<em>$2</em>')

function inline(s) {
  // 先按反引号切段（奇数段=码内），强调/链接只作用于码外——否则 `**bold**` 这类字面量会被再解析
  return esc(s)
    .split(/`([^`]+)`/g)
    .map((part, i) => (i % 2 ? `<code>${part}</code>` : spans(part)))
    .join('')
}

/* ---------------- 表格 ---------------- */
// 只认 GFM 的必需分隔行：没有 `|---|` 那一行就不算表，退回普通段落文本。
const DELIM = /^\|?\s*:?-{1,}:?\s*(?:\|\s*:?-{1,}:?\s*)*\|?$/
const cells = (s) => s.replace(/^\s*\|/, '').replace(/\|\s*$/, '').split('|').map((c) => c.trim())
// 对齐只可能取 left/right/center 三个自造值（分隔行除 : - | 与空格外无其他字符），不来自用户文本
const alignOf = (c) =>
  c.startsWith(':') && c.endsWith(':') ? 'center' : c.endsWith(':') ? 'right' : c.startsWith(':') ? 'left' : ''
const al = (a) => (a ? ` style="text-align:${a}"` : '')

export function renderMarkdown(src) {
  const lines = src.split('\n')
  const out = []
  const toc = []
  let para = []
  let list = null // { t: 'ul'|'ol', items: [] }
  let quote = []
  let code = null
  let lang = ''
  let hn = 0
  let tbl = null // 已确认的分隔行之后才是表：{ head, align: [], rows }

  const flushPara = () => {
    if (para.length) {
      out.push(`<p>${para.map(inline).join('<br />')}</p>`)
      para = []
    }
  }
  const flushList = () => {
    if (list) {
      out.push(`<${list.t}>${list.items.map((i) => `<li>${inline(i)}</li>`).join('')}</${list.t}>`)
      list = null
    }
  }
  const flushQuote = () => {
    if (quote.length) {
      out.push(`<blockquote><p>${quote.map(inline).join('<br />')}</p></blockquote>`)
      quote = []
    }
  }
  const flushTable = () => {
    if (!tbl) return
    const th = tbl.head.map((c, i) => `<th${al(tbl.align[i])}>${inline(c)}</th>`).join('')
    const body = tbl.rows
      .map((r) => `<tr>${r.map((c, i) => `<td${al(tbl.align[i])}>${inline(c)}</td>`).join('')}</tr>`)
      .join('')
    out.push(`<table><thead><tr>${th}</tr></thead><tbody>${body}</tbody></table>`)
    tbl = null
  }
  const flushAll = () => {
    flushPara()
    flushList()
    flushQuote()
    flushTable()
  }

  for (let li = 0; li < lines.length; li++) {
    const raw = lines[li]
    const t = raw.trim()

    if (code !== null) {
      if (/^```/.test(t)) {
        out.push(`<pre data-lang="${esc(lang)}"><code>${highlight(code.join('\n'), lang)}</code></pre>`)
        code = null
      } else {
        code.push(raw)
      }
      continue
    }

    if (/^```/.test(t)) {
      flushAll()
      code = []
      lang = t.slice(3).trim()
      continue
    }
    if (!t) {
      flushAll()
      continue
    }

    const h = /^(#{1,5})\s+(.*)$/.exec(t)
    if (h) {
      flushAll()
      const level = h[1].length + 1 // h1 留给文章标题
      const id = `h-${++hn}`
      if (level <= 3) toc.push({ level, text: h[2], id })
      out.push(`<h${level} id="${id}">${inline(h[2])}</h${level}>`)
      continue
    }

    if (/^(-{3,}|\*{3,})$/.test(t)) {
      flushAll()
      out.push('<hr />')
      continue
    }

    const q = /^>\s?(.*)$/.exec(t)
    if (q) {
      flushPara()
      flushList()
      flushTable()
      quote.push(q[1])
      continue
    }

    const ul = /^[-*]\s+(.*)$/.exec(t)
    if (ul) {
      flushPara()
      flushQuote()
      flushTable()
      if (!list || list.t !== 'ul') {
        flushList()
        list = { t: 'ul', items: [] }
      }
      list.items.push(ul[1])
      continue
    }

    const ol = /^\d+[.)]\s+(.*)$/.exec(t)
    if (ol) {
      flushPara()
      flushQuote()
      flushTable()
      if (!list || list.t !== 'ol') {
        flushList()
        list = { t: 'ol', items: [] }
      }
      list.items.push(ol[1])
      continue
    }

    // 表格：正在表中 → 后续竖线行都是数据行
    if (tbl && t.includes('|')) {
      tbl.rows.push(cells(t))
      continue
    }
    // 开表：必须"下一行就是分隔行"才算，否则只是碰巧含竖线的普通文字
    if (t.includes('|') && DELIM.test((lines[li + 1] || '').trim())) {
      flushAll()
      tbl = { head: cells(t), align: cells(lines[++li].trim()).map(alignOf), rows: [] }
      continue
    }

    flushList()
    flushQuote()
    flushTable()
    para.push(t)
  }

  if (code !== null) out.push(`<pre data-lang="${esc(lang)}"><code>${highlight(code.join('\n'), lang)}</code></pre>`)
  flushAll()
  return { html: out.join('\n'), toc }
}
