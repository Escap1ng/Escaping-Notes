// 下滑提示钮的重做钉子（2026-12-15 第五版：标签 + 双折线箭头向下错峰步进）。
// 前四版圆盘方案已否（白贴纸 / 裸细环看不清 / 整色仍不清楚 / 加卡面成悬浮钮），
// 上一版垂线 + 滑行星点也于 2026-12-15 重做掉。现行契约：
// ① 不做容器——无 border / 无 background / 无 border-radius 圆盘；
// ② 结构是 标签 + 双箭头(cue-chev 内两枚 <i>)；
// ③ 颜色走首屏专用 --hero-cue / --hero-cue-accent（两主题都是压在暗山体上的浅色，
//    不再借顶栏的 --plate-*，浅色主题改纯白底后顶栏字色已是墨色），**不许用 --cold 当主色**；
// ④ 箭头错峰下沉动画、减弱动效下停成静止双箭头（第一枚压暗保留层次）；
// ⑤ 淡出挂 --shift、热区靠 ::after、矮屏让位、文案走 N.hero.scroll。各带负向对照。
// 跑法：npm test
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const HERO = readFileSync(join(ROOT, 'src/components/HorizonHero.vue'), 'utf8')
const CSS = readFileSync(join(ROOT, 'src/styles/site.css'), 'utf8')
const N = readFileSync(join(ROOT, 'src/data/narrative.js'), 'utf8')

const code = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|\s)\/\/[^\n]*/g, '$1')
const impl = code(HERO)

function block(css, selector) {
  const re = new RegExp(`(^|\\})\\s*${selector.replace(/[.]/g, '\\.')}\\s*\\{([^}]*)\\}`, 'm')
  const m = css.match(re)
  return m ? m[2] : null
}

test('第五版不做圆盘容器：无实边、无底、无圆角盘', () => {
  const b = block(impl, '.scroll-cue')
  assert.ok(b, '找不到 .scroll-cue 块')
  assert.match(b, /border:\s*0/, '实边回来了：圆盘容器的老路')
  assert.match(b, /background:\s*none/, '底板回来了：加底更重，作者已否')
  assert.ok(!/border-radius:\s*50%/.test(b), '又是圆盘：形态本身就是病根')
  // 旧的环/箭头/垂线/星点结构不许复活
  assert.ok(!/class="cue-ring"/.test(impl), 'cue-ring 复活了')
  assert.ok(!/class="cue-arrow"/.test(impl), 'cue-arrow 复活了')
  assert.ok(!/class="cue-track"/.test(impl), '旧版垂线 cue-track 复活了')
  assert.ok(!/class="cue-star"/.test(impl), '旧版星点 cue-star 复活了')
  // 负向对照：塞回卡面底 + 圆角，判据必须变红
  const bad = impl
    .replace(/background:\s*none/, 'background: var(--card-bg)')
    .replace(/border:\s*0/, 'border: 1px solid var(--card-brd)')
  const bb = block(bad, '.scroll-cue')
  assert.ok(!/background:\s*none/.test(bb) && !/border:\s*0/.test(bb), '负向对照没造出圆盘')
})

test('结构是 标签 + 两枚折线箭头错峰下沉', () => {
  assert.match(impl, /class="cue-label"/, '缺小字标签')
  // 真因钉子：.en-mono 把 color:--text-1（灰）直接设在元素上，标签不挂基元、样式显式写
  assert.ok(!/class="cue-label en-mono"/.test(impl), '标签又挂了 .en-mono：灰色会压掉浅色，标签发虚')
  const lb = block(impl, '.cue-label')
  assert.ok(lb, '找不到 .cue-label 块')
  assert.match(lb, /font-family:\s*var\(--font-mono\)/, '等宽字族没显式写：脱离基元后就不是仪器文字了')
  assert.match(lb, /color:\s*var\(--hero-cue\)/, '标签没显式给浅色：会继承或被基元压成灰')
  assert.match(impl, /class="cue-chev"[^>]*><i><\/i><i><\/i><\/span>/, '双箭头结构不对')
  const c = block(impl, '.cue-chev')
  assert.ok(c, '找不到 .cue-chev 块')
  // 箭头本体：旋转 45° 的右/下边折线与错峰动画
  const arrow = impl.match(/\.cue-chev i\s*\{([^}]*)\}/)
  assert.ok(arrow, '找不到 .cue-chev i 块')
  assert.match(arrow[1], /rotate\(45deg\)/, '箭头不是 45° 折线')
  assert.match(arrow[1], /animation:\s*cue-step/, '箭头没有下沉动画')
  assert.match(impl, /\.cue-chev i:last-child\s*\{[^}]*animation-delay/, '两枚箭头没有错峰')
  assert.match(impl, /@keyframes cue-step\s*\{[\s\S]*?translate:\s*0 6px/, '箭头没走完整段下落')
})

test('颜色走首屏专用令牌，不许用 --cold 当主色', () => {
  const b = block(impl, '.scroll-cue')
  assert.match(b, /color:\s*var\(--hero-cue\)/, '主色没用 --hero-cue：两主题压暗山脊才都清晰')
  const c = block(impl, '.cue-chev')
  assert.match(c, /color:\s*var\(--hero-cue-accent\)/, '箭头没用 --hero-cue-accent')
  // --cold 只许出现在注释里，不许当这枚钮的实际着色（浅色深蓝压暗山 1.8:1）
  assert.ok(!/var\(--cold\)/.test(b), '主色用了 --cold：浅色主题压暗山只有 1.8:1')
  assert.ok(!/var\(--cold\)/.test(c), '箭头用了 --cold')
  // 两套主题块都必须定义这两枚（token-single-source 也管，这里就近钉住用途）
  assert.match(CSS, /--hero-cue:\s*#f2f5f9;/, '浅色块缺 --hero-cue')
  assert.match(CSS, /--hero-cue-accent:\s*#f2f5f9;/, '浅色块缺 --hero-cue-accent')
})

test('减弱动效下箭头停住且保留双箭头层次', () => {
  const rms = [...impl.matchAll(/@media \(prefers-reduced-motion: reduce\)\s*\{([\s\S]*?)\n\}/g)]
  const rm = rms.find((m) => m[1].includes('.cue-chev i'))
  assert.ok(rm, '找不到管箭头的减弱动效分支')
  assert.match(rm[1], /\.cue-chev i\s*\{[\s\S]*?animation:\s*none/, '减弱动效下箭头动画没停')
  assert.match(rm[1], /\.cue-chev i:first-child\s*\{[\s\S]*?opacity:\s*0\.45/, '减弱动效下两枚箭头没拉开层次')
})

test('契约不变：--shift 淡出、::after 热区、矮屏让位、文案走 N', () => {
  const b = block(impl, '.scroll-cue')
  assert.match(b, /opacity:\s*calc\(1 - var\(--shift, 0\) \* 6\)/, '淡出不再挂 --shift')
  assert.match(impl, /\.scroll-cue::after\s*\{[^}]*inset:\s*-6px/, '触控热区没了')
  assert.match(impl, /@media \(max-height: 430px\)\s*\{\s*\.scroll-cue\s*\{\s*display:\s*none/, '矮屏不让位会压刊头')
  assert.match(impl, /:aria-label="N\.hero\.scroll"/, '无障碍名又硬编码了')
  assert.match(code(N), /hero:\s*\{\s*scroll:\s*'向下滚动'\s*\}/, '文案层没有这枚钮的名字')
})
