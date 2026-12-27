// 文章列表（/blog 与合集详情）统一整页滚动：
//   ⑴ 页面视图不挂框内滚动容器，不启用滚动吸附或景深模糊；
//   ⑵ 列表仍由真实 RouterLink 卡片组成，日期、标题、摘要、字数为同一套结构；
//   ⑶ 无消费者的 DepthList 组件不再留在源码里。
// 跑法：npm test
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
const src = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8')
const blog = src('src/views/BlogView.vue')
const collection = src('src/views/CollectionView.vue')

test('文章与合集列表都是整页自然滚动，不挂框内滚动容器', () => {
  for (const view of [blog, collection]) {
    assert.doesNotMatch(view, /DepthList|depth-viewport|scroll-snap|overflow-y/)
    assert.match(view, /<ol[^>]*class="articles"/)
    assert.match(view, /<RouterLink[^>]*class="en-card article"/)
    assert.match(view, /\.articles \{[^}]*display: flex;[^}]*flex-direction: column/)
  }
  assert.equal(existsSync(new URL('../src/components/DepthList.vue', import.meta.url)), false)
})

test('两处文章卡片使用同一套结构，合集列表保留真实链接', () => {
  assert.match(blog, /<li v-for="p in filtered" :key="p\.slug"/)
  assert.match(blog, /<RouterLink :to="`\/blog\/\$\{p\.slug\}`" class="en-card article"/)
  assert.match(collection, /<li v-for="p in s\.posts" :key="p\.slug"/)
  assert.match(collection, /<RouterLink class="en-card article" :to="p\.url"/)
  for (const view of [blog, collection]) {
    for (const cls of ['article-meta', 'article-title', 'article-summary', 'article-foot']) {
      assert.ok(view.includes(`class="${cls}`), `文章卡片缺少 ${cls}`)
    }
  }
  assert.match(collection, /\.child \.en-mono, \.child-title, \.child-summary \{ grid-column: 1; \}/)
})

test('负向对照：把列表改回框内滚动或恢复景深组件都会被拦住', () => {
  const framed = blog.replace('class="articles"', 'class="depth-viewport"')
  assert.notEqual(framed, blog)
  assert.match(framed, /depth-viewport/)
  const snap = collection.replace('.articles {', '.articles { overflow-y: auto; scroll-snap-type: y mandatory;')
  assert.notEqual(snap, collection)
  assert.match(snap, /scroll-snap-type: y mandatory/)
})
