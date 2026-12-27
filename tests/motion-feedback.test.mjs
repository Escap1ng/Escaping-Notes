import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
const src = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8')
const strip = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1')
test('纸层不升降、不投影；交互反馈只用颜色与点', () => {
  const css = strip(src('src/styles/site.css'))
  assert.match(css, /--dur-fast: 0\.24s/)
  assert.match(css, /--dur: 0\.24s/)
  assert.doesNotMatch(css, /--nudge|--lift|backdrop-filter/)
  for (const path of ['src/views/HomeView.vue', 'src/views/BlogView.vue', 'src/views/CollectionsView.vue', 'src/views/CollectionView.vue', 'src/views/UpdatesView.vue', 'src/views/ProjectsView.vue', 'src/views/ProjectView.vue', 'src/views/AboutView.vue', 'src/components/SiteFooter.vue']) {
    assert.doesNotMatch(strip(src(path)), /translateX|translateY|var\(--nudge\)|var\(--lift\)/)
  }
  assert.match(css, /a\.en-card:hover/)
  assert.doesNotMatch(css, /(?:^|[\s,])\.en-card:hover/)
})
test('路由坠入保留时长与顶部锚定，不使用模糊、色偏或折叠', () => {
  const css = strip(src('src/styles/site.css'))
  assert.match(css, /fall-in 0\.56s/)
  assert.match(css, /fall-out 0\.38s/)
  assert.doesNotMatch(css, /sepia|scaleY/)
  assert.match(src('src/App.vue'), /el\.style\.translate = `0 \$\{-y\}px`/)
  assert.match(css, /prefers-reduced-motion: reduce/)
})
test('文章列表整页滚动，不使用框内滚动或景深模糊', () => {
  for (const path of ['src/views/BlogView.vue', 'src/views/CollectionView.vue']) {
    const view = strip(src(path))
    assert.doesNotMatch(view, /scroll-snap|overflow-y|filter: blur|depth-viewport/)
    assert.match(view, /\.article-summary \{[^}]*font-size: var\(--fs-lg\)/)
  }
})
test('文章页页脚进入视口时收起浮动进度与回顶钮，避免盖住页脚', () => {
  const post = src('src/views/PostView.vue')
  assert.match(post, /const footerVisible = ref\(false\)/)
  assert.match(post, /const footer = document\.querySelector\('\.en-footer'\)/)
  assert.match(post, /v-if="post && !footerVisible" class="reading-progress"/)
  assert.match(post, /v-if="showTop && !footerVisible"/)
  assert.match(post, /footerObserver\?\.disconnect\(\)/)
  assert.match(src('src/views/CollectionsView.vue'), /\.volume \{[^}]*padding: var\(--space-3\);/)
})

test('负向对照：升降与非可点纸层 hover 能被发现', () => {
  const css = strip(src('src/styles/site.css'))
  assert.match(css + '\n.en-card:hover { transform: translateY(-3px); }', /translateY\(-3px\)/)
  assert.match(css.replace('a.en-card:hover', '.en-card:hover'), /(?:^|[\s,])\.en-card:hover/)
})
