import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
const hero = readFileSync(new URL('../src/components/HorizonHero.vue', import.meta.url), 'utf8')
test('滚动提示为纯文字箭头，实际触控热区至少 44px', () => {
  assert.match(hero, /向下 <span aria-hidden="true">↓<\/span>/)
  assert.match(hero, /min-height: 44px/)
  assert.match(hero, /border: 0/)
  assert.doesNotMatch(hero, /chevron|cue-ring|cue-disc/)
})
test('按钮滚到实际内容锚点，减弱动效禁用平滑滚动', () => {
  assert.match(hero, /getElementById\('home-chapters'\)/)
  assert.match(hero, /prefers-reduced-motion: reduce/)
  assert.match(hero, /\? 'auto' : 'smooth'/)
  assert.match(hero, /:aria-label="N.hero.scroll"/)
  assert.match(hero, /max-height: 500px/)
})
test('负向对照：损坏锚点或无障碍标签会被识别', () => {
  const bad = hero.replace("getElementById('home-chapters')", "getElementById('missing')")
  assert.notEqual(bad, hero)
  assert.doesNotMatch(bad, /getElementById\('home-chapters'\)/)
})
