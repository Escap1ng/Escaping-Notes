import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
const src = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8')
const store = new Map()
globalThis.localStorage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)) }
globalThis.document = { createElement: () => ({}), documentElement: { dataset: {} } }
const { CARD_DEFAULT, CARD_MODES, clampCardMode, applyCardSurface } = await import('../src/lib/surface.js')
const { KEYS } = await import('../src/lib/storage.js')
function boot(value) {
  const document = { documentElement: { dataset: {} } }
  runInNewContext(src('index.html').match(/<script>([\s\S]*?)<\/script>/)[1], { document, localStorage: { getItem: (k) => k === KEYS.cardSurface ? value : null } })
  return document.documentElement.dataset.cardSurface
}
test('半透明为默认，非法档位归一，显式实底仍被保留', () => {
  assert.equal(CARD_DEFAULT, 'glass')
  assert.deepEqual(CARD_MODES, ['solid', 'glass'])
  for (const value of [null, '', 'GLASS', 'wrong']) assert.equal(clampCardMode(value), 'glass')
  assert.equal(clampCardMode('solid'), 'solid')
  assert.equal(clampCardMode('wrong', 'solid'), 'solid')
})
test('首帧与设置只为实底写属性；存储与 DOM 口径相同', () => {
  for (const value of ['solid', 'glass', 'wrong', null]) {
    applyCardSurface(value)
    assert.equal(document.documentElement.dataset.cardSurface, boot(value))
    assert.equal(store.get(KEYS.cardSurface), clampCardMode(value))
  }
  assert.equal(boot('solid'), 'solid')
  assert.equal(boot('glass'), undefined)
})
test('浅色纸层 55%、深色 50%；实底只覆盖表面，不重定义主题', () => {
  const css = src('src/styles/site.css')
  assert.match(css, /--paper-bg: color-mix\(in srgb, #ffffff 55%, transparent\)/)
  assert.match(css, /--paper-bg: color-mix\(in srgb, var\(--ink-0\) 50%, transparent\)/)
  assert.match(css, /--card-bg: var\(--paper-bg\)/)
  assert.match(css, /html:root\[data-card-surface='solid'\] \{\s*--card-bg: var\(--card-solid\)/)
  assert.match(css, /--card-solid: #ffffff;/)
  assert.doesNotMatch(css, /backdrop-filter|data-card-surface='glass'/)
})
test('阅读纸与列表共用表面开关，纸层没有边框、投影与入场糊面', () => {
  const css = src('src/styles/site.css')
  const glass = css.match(/html:root \.en-glass \{([\s\S]*?)\}/)[1]
  assert.match(glass, /background: var\(--card-bg\)/)
  assert.match(glass, /border: 0/)
  assert.match(glass, /border-radius: 0/)
  assert.match(glass, /box-shadow: none/)
})
test('浮层与吸附页头底色足够实，背后正文不会透成重影', () => {
  const css = src('src/styles/site.css')
  assert.equal((css.match(/--panel-bg: color-mix\(in srgb, (?:(?:var\(--ink-0\))|#edf4fd) 98%, transparent\)/g) || []).length, 2)
  assert.doesNotMatch(css, /--panel-bg: [^;]*94%/)
})

test('旧版的实底存储不再压过新的半透明默认', () => {
  const document = { documentElement: { dataset: {} } }
  runInNewContext(src('index.html').match(/<script>([\s\S]*?)<\/script>/)[1], {
    document,
    localStorage: { getItem: (k) => (k === 'en-card-surface' ? 'solid' : null) },
  })
  assert.equal(KEYS.cardSurface, 'en-card-mode')
  assert.equal(document.documentElement.dataset.cardSurface, undefined)
})
test('负向对照：错误首帧档位和纸层分叉确实被识别', () => {
  assert.notEqual(boot('solid'), boot('glass'))
  const css = src('src/styles/site.css')
  const bad = css.replace('--card-bg: var(--paper-bg)', '--card-bg: var(--ink-0)')
  assert.notEqual(bad, css)
  assert.doesNotMatch(bad, /--card-bg: var\(--paper-bg\)/)
  const html = src('index.html').replace(`'${KEYS.cardSurface}'`, "'wrong-key'")
  assert.notEqual(html, src('index.html'))
  assert.equal(html.includes(`'${KEYS.cardSurface}'`), false)
})
