// 模糊滑杆退役的钉子（2026-12-27 蓝色重做）：底片模糊随照片背景一起下线，
// 但 localStorage 里的旧键不许把任何运行时行为带回来——首帧、样式表与设置卡都不该再读它。
// 跑法：npm test
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
const src = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8')
const { KEYS } = await import('../src/lib/storage.js')

test('模糊不再被首帧、样式表与设置卡消费', () => {
  const html = src('index.html')
  const css = src('src/styles/site.css')
  const settings = src('src/components/SettingsCard.vue')
  for (const [name, text] of [['index.html', html], ['site.css', css], ['SettingsCard', settings]]) {
    assert.doesNotMatch(text, /plateBlur|plate-blur|--plate-blur/, `${name} 还在接模糊`)
    assert.equal(text.includes(`'${KEYS.blur}'`), false, `${name} 还在读旧模糊键`)
  }
  assert.doesNotMatch(settings, /lib\/plate\.js/, '设置卡还 import 着模糊库')
})

test('负向对照：把模糊接线塞回去会被抓到', () => {
  const html = src('index.html').replace('</head>', `<script>document.documentElement.dataset.plateBlur = '8'</script></head>`)
  assert.notEqual(html, src('index.html'))
  assert.match(html, /plateBlur/)
  const settings = src('src/components/SettingsCard.vue') + "\nimport '../lib/plate.js'"
  assert.match(settings, /lib\/plate\.js/)
  assert.doesNotMatch(src('src/components/SettingsCard.vue'), /lib\/plate\.js/)
})
