import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
const src = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8')
const app = src('src/App.vue')
const home = src('src/views/HomeView.vue')
const hero = src('src/components/HorizonHero.vue')
test('共享流体背景位于路由转场之外，不等待照片与滚动闸门', () => {
  assert.ok(app.indexOf('<FluidVeil') < app.indexOf('<main'))
  assert.doesNotMatch(app + home + hero, /whenHeroReady|StarTrails|hero-pending|releasePlate|plateLive|ridgePath/)
  assert.match(home, /onMounted\(async \(\) => \{[^}]*posts\.value = await loadPosts\(\)/)
})
test('首帧主题在模块加载前写入，默认浅色；没有旧图预载与模糊持久化', () => {
  const html = src('index.html')
  assert.ok(html.indexOf('dataset.theme') < html.indexOf('type="module"'))
  assert.match(html, /: 'out'/)
  assert.doesNotMatch(html, /rel = 'preload'|\/plates\/|en-plate-blur|hero-pending/)
  assert.doesNotMatch(src('src/main.js'), /font-display\.css/)
})
test('点阵与流体都有独立降级；隐藏与减弱动效均能停帧', () => {
  const dot = src('src/components/DotMasthead.vue')
  const fluid = src('src/components/FluidVeil.vue')
  for (const code of [dot, fluid]) {
    assert.match(code, /prefers-reduced-motion/)
    assert.match(code, /document\.hidden/)
    assert.match(code, /cancelAnimationFrame/)
    assert.match(code, /onUnmounted/)
  }
  assert.match(dot, /rect\.width <= 0 \|\| rect\.height <= 0/)
  assert.match(dot, /'sr-only': ready/)
  assert.match(fluid, /var\(--fluid-fallback\)/)
})
test('滚动深度只有一个写入口，阅读进度走注入而非第二监听', () => {
  const post = src('src/views/PostView.vue')
  assert.equal((app.match(/addEventListener\('scroll'/g) || []).length, 1, 'App.vue 里出现第二个滚动监听')
  assert.doesNotMatch(post, /addEventListener\('scroll'/, 'PostView 自己挂了滚动监听')
  assert.match(app, /provide\('scrollProgress'/)
  assert.match(post, /inject\('scrollProgress'\)/)
  assert.match(post, /aria-valuenow="progressPercent"/)
})
test('负向对照：重新接入照片闸门和预载会被检测到', () => {
  assert.match(app + '\nwhenHeroReady()', /whenHeroReady/)
  assert.match(src('index.html') + '<link href="/plates/old.jpg">', /\/plates\//)
})
