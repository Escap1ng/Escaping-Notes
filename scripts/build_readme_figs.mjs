// README 示意图生成器：两条机制图 × 中英 × 深浅 = 8 份 SVG。
//   npm run figs:build
// 画布 1600×430，按 GitHub 内容宽（约 1012px）显示时缩放约 0.63，
// 所以主标签 26px、说明小字 17px 起（再小就糊）。深浅两套只换配色，几何不动。
import { writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'docs', 'assets', 'readme')
const W = 1600
const H = 500

const THEME = {
  light: { bg: '#f4f8fd', card: '#ffffff', line: '#c9d8ea', ink: '#19344f', sub: '#4a637d', accent: '#1d4ed8', cap: '#7b8ea6' },
  dark: { bg: '#0e2035', card: '#152b44', line: '#2c4a6f', ink: '#dceafb', sub: '#a4bed9', accent: '#7fb0f5', cap: '#6f8aa8' },
}

const COPY = {
  zh: {
    pipeline: {
      title: '从仓库到线上',
      caption: 'push 到 main 之后发生的事：门禁跑在构建之前，任何一条红就不发布。',
      steps: [
        ['仓库', 'content/posts · src/data', 'push → main'],
        ['Actions', 'npm ci → test → check → build', '162 项测试 · 四道门禁'],
        ['dist/', '27 份静态壳 · rss.xml · sitemap', '每条真实路由一份壳'],
        ['Pages', 'escaping.top', '裸域名，base 保持 /'],
      ],
      branch: ['Vercel', '同一份产物的只读镜像', '未知路径 rewrite 到 index.html'],
      branchNote: '同一条产物的两个出口',
    },
    fluid: {
      title: '流体底纹怎么画',
      caption: '一块固定的 WebGL1 画布：两段域扭曲叠一层高频细脉络，四色分层，下浓上淡。',
      steps: [
        ['坐标 p', 'u_time × 0.14', '流速压得比直觉慢'],
        ['域扭曲 q→r', '5 倍频 fbm 串两次', 'q 喂给 r'],
        ['主场 field', 'p + r × 2.8', '等值线 0.5 处拉脉络'],
        ['四色分层', 'base / vein / tide / bloom', '越靠底部越浓'],
      ],
      branch: ['三重封顶', 'DPR ≤ 1.25 · 1.05e6 像素 · ≥40ms/帧', '无 WebGL 退回 fluid-*.webp'],
      branchNote: '渲染预算与静态降级',
    },
  },
  en: {
    pipeline: {
      title: 'From repo to live',
      caption: 'What a push to main triggers: the gates run before the build, and any failure stops the release.',
      steps: [
        ['Repo', 'content/posts · src/data', 'push → main'],
        ['Actions', 'npm ci → test → check → build', '162 tests · 4 gates'],
        ['dist/', '27 static shells · rss.xml · sitemap', 'one shell per real route'],
        ['Pages', 'escaping.top', 'apex domain, base stays /'],
      ],
      branch: ['Vercel', 'read-only mirror of the same build', 'unknown paths rewrite to index.html'],
      branchNote: 'two exits from one build',
    },
    fluid: {
      title: 'How the fluid is drawn',
      caption: 'One fixed WebGL1 canvas: two domain warps plus a high-frequency vein layer, four colour bands, denser downward.',
      steps: [
        ['coord p', 'u_time × 0.14', 'slower than intuition'],
        ['warp q→r', '5-octave fbm, twice', 'q feeds r'],
        ['field', 'p + r × 2.8', 'veins along the 0.5 contour'],
        ['bands', 'base / vein / tide / bloom', 'denser near the foot'],
      ],
      branch: ['Three caps', 'DPR ≤ 1.25 · 1.05e6 px · ≥40ms/frame', 'no WebGL → fluid-*.webp'],
      branchNote: 'render budget and static fallback',
    },
  },
}

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

function card(c, x, y, w, h, head, mono, note) {
  return (
    '<g>' +
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c.card}" stroke="${c.line}" stroke-width="1"/>` +
    `<rect x="${x}" y="${y}" width="${w}" height="3" fill="${c.accent}"/>` +
    `<text x="${x + 24}" y="${y + 52}" font-family="Georgia, 'Noto Serif SC', serif" font-size="26" font-weight="700" fill="${c.ink}">${esc(head)}</text>` +
    `<text x="${x + 24}" y="${y + 90}" font-family="'Cascadia Mono', Consolas, monospace" font-size="18" fill="${c.accent}">${esc(mono)}</text>` +
    `<text x="${x + 24}" y="${y + 126}" font-family="system-ui, 'Noto Sans SC', sans-serif" font-size="17" fill="${c.sub}">${esc(note)}</text>` +
    '</g>'
  )
}

function arrow(c, x, y) {
  return (
    '<g>' +
    `<line x1="${x}" y1="${y}" x2="${x + 30}" y2="${y}" stroke="${c.line}" stroke-width="1.5"/>` +
    `<circle cx="${x + 37}" cy="${y}" r="3.5" fill="${c.accent}"/>` +
    '</g>'
  )
}

function figure(key, lang, theme) {
  const c = THEME[theme]
  const f = COPY[lang][key]
  const n = f.steps.length
  const gap = 26
  const cw = Math.floor((W - 80 - gap * (n - 1)) / n)
  const cy = 118
  const ch = 152
  let body = ''
  f.steps.forEach((s, i) => {
    const x = 40 + i * (cw + gap)
    body += card(c, x, cy, cw, ch, s[0], s[1], s[2])
    if (i < n - 1) body += arrow(c, x + cw + 3, cy + ch / 2)
  })
  const bw = Math.floor((W - 80) / 2)
  const by = cy + ch + 40
  body += card(c, 40, by, bw, ch, f.branch[0], f.branch[1], f.branch[2])
  body +=
    `<line x1="${40 + bw + 30}" y1="${by + 76}" x2="${W - 40}" y2="${by + 76}" stroke="${c.line}" stroke-width="1" stroke-dasharray="5 6"/>` +
    `<text x="${40 + bw + 30}" y="${by + 56}" font-family="system-ui, 'Noto Sans SC', sans-serif" font-size="17" fill="${c.cap}">${esc(f.branchNote)}</text>`
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(f.title)}">` +
    `<rect width="${W}" height="${H}" fill="${c.bg}"/>` +
    `<text x="40" y="58" font-family="Georgia, 'Noto Serif SC', serif" font-size="34" font-weight="700" fill="${c.ink}">${esc(f.title)}</text>` +
    `<text x="40" y="92" font-family="system-ui, 'Noto Sans SC', sans-serif" font-size="18" fill="${c.sub}">${esc(f.caption)}</text>` +
    body +
    '</svg>'
  )
}

let made = 0
for (const key of ['pipeline', 'fluid']) {
  for (const lang of ['zh', 'en']) {
    for (const theme of ['light', 'dark']) {
      writeFileSync(join(OUT, `fig-${key}-${lang}-${theme}.svg`), figure(key, lang, theme), 'utf8')
      made++
    }
  }
}
console.log(`figs: ${made} svg -> docs/assets/readme`)
