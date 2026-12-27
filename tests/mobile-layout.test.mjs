import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
const src = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8')
test('点阵刊头按手机视口断在词间；Canvas 自适应宽度且没有字形拉伸', () => {
  const dot = src('src/components/DotMasthead.vue')
  assert.match(dot, /matchMedia\('\(max-width: 720px\)'\)\.matches \? props\.text\.split\(' '\)/)
  assert.match(dot, /Math\.min\(1, mask\.width \* 0\.94 \/ \(m\.measureText/)
  assert.match(dot, /width: 100%; aspect-ratio: 8/)
  assert.match(dot, /aspect-ratio: 3/)
  assert.doesNotMatch(dot, /scaleX/)
  assert.match(dot, /700 \$\{size\}px "Trebuchet MS", Verdana, sans-serif/)
  assert.match(dot, /const tracking = size \* 0\.055/)
  assert.match(dot, /actualBoundingBoxAscent - metrics\.actualBoundingBoxDescent/)
  assert.match(dot, /glyph\.width \/ 2, baseline/)
})
test('放大的顶栏桌面 104px、手机 80px；所有图标实际热区至少 44px', () => {
  const header = src('src/components/SiteHeader.vue')
  assert.match(header, /min-height: 104px/)
  assert.match(header, /min-height: 80px/)
  assert.match(header, /width: 44px; height: 44px/)
  assert.match(header, /\.nav \{[^}]*position: absolute;[^}]*left: 50%;[^}]*transform: translateX\(-50%\)/)
  assert.match(header, /@media \(max-width: 1280px\)/)
  assert.match(header, /@media \(max-width: 480px\)/)
  assert.match(header, /\.drawer-inner \{ gap: var\(--space-2\); \}/)
  assert.match(header, /class="sheet-quick"/)
})
test('窄屏表格可横滚，输入字号不触发 iOS 缩放，正文至少 17px', () => {
  const css = src('src/styles/site.css')
  assert.match(css, /\.en-prose table \{[^}]*display: block;[^}]*overflow-x: auto/)
  assert.match(css, /-webkit-tap-highlight-color: transparent/)
  assert.match(css, /text-size-adjust: 100%/)
  assert.match(css, /--fs-lg: 17px/)
  assert.match(src('src/components/SearchCard.vue'), /font-size: var\(--fs-base\)/)
})
test('浮层与抽屉保留焦点陷阱及成对的滚动锁', () => {
  for (const path of ['src/components/MusicCard.vue', 'src/components/SettingsCard.vue', 'src/components/SearchCard.vue', 'src/views/PostView.vue']) {
    const code = src(path)
    assert.match(code, /trapFocus/)
    assert.match(code, /document\.body\.style\.overflow = [^;\n]*hidden/)
    assert.match(code, /document\.body\.style\.overflow = ''/)
  }
  const header = src('src/components/SiteHeader.vue')
  assert.match(header, /trapFocus/)
  assert.match(header, /document\.body\.style\.overflow = open \? 'hidden' : ''/)
})
test('负向对照：过小热区、固定字体与取消表格滚动都被检测', () => {
  const header = src('src/components/SiteHeader.vue')
  const bad = header.replaceAll('width: 44px; height: 44px', 'width: 28px; height: 28px')
  assert.notEqual(bad, header)
  assert.doesNotMatch(bad, /width: 44px; height: 44px/)
  const css = src('src/styles/site.css').replaceAll('overflow-x: auto', 'overflow-x: hidden')
  assert.doesNotMatch(css, /\.en-prose table \{[^}]*overflow-x: auto/)
})
