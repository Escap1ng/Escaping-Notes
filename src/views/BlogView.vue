<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { loadPosts } from '../lib/posts.js'
import { findCollection } from '../lib/collections.js'
import { content } from '../data/index.js'
import { N, navLabel } from '../data/narrative.js'
const route = useRoute(), router = useRouter()
const posts = ref([]), loading = ref(true)
const tag = ref(typeof route.query.tag === 'string' ? route.query.tag : '')
const q = ref(typeof route.query.q === 'string' ? route.query.q : '')
onMounted(async () => { posts.value = await loadPosts(); loading.value = false })
watch([tag, q], () => {
  const query = {}
  if (tag.value) query.tag = tag.value
  if (q.value) query.q = q.value
  router.replace({ query })
})
watch(() => route.query, (qs) => {
  const t = typeof qs.tag === 'string' ? qs.tag : ''
  const k = typeof qs.q === 'string' ? qs.q : ''
  if (t !== tag.value) tag.value = t
  if (k !== q.value) q.value = k
})
const tags = computed(() => {
  const m = new Map()
  posts.value.forEach((p) => (p.tags || []).forEach((t) => m.set(t, (m.get(t) || 0) + 1)))
  return [...m].map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'zh-Hans-CN'))
})
const stats = computed(() => {
  let words = 0, latest = ''
  for (const p of posts.value) { words += Number(p.words) || 0; if (p.date > latest) latest = p.date }
  const show = (v) => loading.value ? '--' : v
  return [{ k: N.archive.posts, v: show(posts.value.length) }, { k: N.archive.tags, v: show(tags.value.length) }, { k: N.archive.words, v: show(words.toLocaleString('en-US')) }, { k: N.archive.latest, v: show(latest) }]
})
const filtered = computed(() => posts.value.filter((p) => {
  if (tag.value && !(p.tags || []).includes(tag.value)) return false
  const k = q.value.trim().toLowerCase()
  return !k || [p.title, p.summary, ...(p.tags || [])].join(' ').toLowerCase().includes(k)
}))
const filterText = computed(() => {
  const parts = []
  if (q.value.trim()) parts.push(`搜索「${q.value.trim()}」`)
  if (tag.value) parts.push(`标签「${tag.value}」`)
  return `${parts.join(' · ')} · ${filtered.value.length} 篇`
})
function clearFilters() { tag.value = ''; q.value = '' }
function collectionName(p) { return findCollection(content.collections, p.collection)?.title || '' }
</script>

<template>
  <section class="en-shell">
    <header class="en-head"><h2 class="en-h2">{{ navLabel('/blog') }}</h2><p class="en-lede">{{ N.notes.archive }}</p></header>
    <ul class="stats" :aria-busy="loading"><li v-for="s in stats" :key="s.k" class="stat"><span class="sv">{{ s.v }}</span><span class="sk en-mono">{{ s.k }}</span></li></ul>
    <div class="chips" role="group" aria-label="按标签筛">
      <button class="en-chip" :class="{ on: !tag }" :aria-pressed="!tag" type="button" @click="tag = ''">全部<span class="n en-mono">{{ loading ? '--' : posts.length }}</span></button>
      <button v-for="t in tags" :key="t.name" class="en-chip" :class="{ on: tag === t.name }" :aria-pressed="tag === t.name" type="button" @click="tag = tag === t.name ? '' : t.name">{{ t.name }}<span class="n en-mono">{{ t.count }}</span></button>
    </div>
    <p v-if="q.trim() || tag" class="filter en-mono"><span>{{ filterText }}</span><button class="en-btn en-btn-sm" type="button" @click="clearFilters">清除筛选 ×</button></p>
    <p v-if="loading" class="empty en-mono" aria-busy="true">{{ N.collection.loading }}</p>
    <ol v-else-if="filtered.length" class="articles" aria-label="文章目录">
      <li v-for="p in filtered" :key="p.slug">
        <RouterLink :to="`/blog/${p.slug}`" class="en-card article">
          <div class="article-meta en-mono"><time :datetime="p.date">{{ p.date }}</time><span v-if="collectionName(p)">{{ collectionName(p) }}</span></div>
          <h3 class="article-title">{{ p.title }}</h3>
          <p v-if="p.summary" class="article-summary">{{ p.summary }}</p>
          <div class="article-foot"><span class="en-mono">{{ p.words }} 字 · {{ p.minutes }} 分钟</span><span aria-hidden="true">→</span></div>
        </RouterLink>
      </li>
    </ol>
    <p v-else class="empty en-mono">{{ posts.length ? N.empty.search : N.empty.posts }}</p>
  </section>
</template>

<style scoped>
.stats { list-style: none; margin: 0 0 var(--space-3); padding: 0; display: flex; flex-wrap: wrap; gap: var(--space-1) var(--space-3); }
.stat { display: inline-flex; align-items: baseline; gap: var(--space-0); min-width: 0; white-space: nowrap; }
.sv, .sk { line-height: var(--lh-snug); }
.sv { font-family: var(--font-mono); font-size: var(--fs-lg); font-weight: var(--fw-normal); }
.sk { font-family: var(--font-sans); font-size: var(--fs-xs); }
.chips { display: flex; flex-wrap: wrap; gap: var(--space-0) var(--space-1); margin: 0 0 var(--space-3); }
.n { font-size: var(--fs-3xs); }
.filter { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: var(--space-2); margin-bottom: var(--space-2); }
.articles { display: flex; flex-direction: column; gap: var(--space-3); list-style: none; margin: 0; padding: 0; }
.article { gap: var(--space-2); }
.article-meta, .article-foot { display: flex; align-items: baseline; justify-content: space-between; flex-wrap: wrap; gap: var(--space-1) var(--space-2); }
.article-title { font-family: var(--font-display); font-size: var(--fs-2xl); font-weight: var(--fw-medium); line-height: 1.45; overflow-wrap: anywhere; margin: 0; }
.article-summary { font-family: var(--font-serif); font-size: var(--fs-lg); line-height: var(--lh-normal); color: var(--text-1); margin: 0; }
.article-foot { margin-top: var(--space-1); }
.empty { padding: var(--space-3); background: var(--card-bg); }
@media (max-width: 720px) { .stats { gap: var(--space-1) var(--space-2); } .article-title { font-size: var(--fs-xl); } }
</style>
