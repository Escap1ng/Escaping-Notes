<script setup>
import { computed, onMounted, ref } from 'vue'
import { content } from '../data/index.js'
import { loadPosts } from '../lib/posts.js'
import { groupFeed, mergeFeed } from '../lib/feed.js'
import { N, navLabel } from '../data/narrative.js'
const posts = ref([])
const feed = computed(() => mergeFeed(content.updates, posts.value))
onMounted(async () => { posts.value = await loadPosts() })
const filter = ref('all')
const filters = computed(() => [
  { key: 'all', label: N.feed.all, n: feed.value.length },
  { key: 'post', label: N.feed.posts, n: feed.value.filter((u) => u.kind === 'post').length },
  { key: 'note', label: N.feed.notes, n: feed.value.filter((u) => u.kind === 'note').length },
])
const shown = computed(() => filter.value === 'all' ? feed.value : feed.value.filter((u) => u.kind === filter.value))
const groups = computed(() => groupFeed(shown.value))
const hotKey = computed(() => feed.value[0]?.key)
</script>

<template>
  <section class="en-shell">
    <header class="en-head"><h2 class="en-h2">{{ navLabel('/updates') }}</h2><p class="en-lede">{{ N.hints.updates }}</p></header>
    <div class="chips" role="group" aria-label="按类型筛"><button v-for="f in filters" :key="f.key" class="en-chip" :class="{ on: filter === f.key }" type="button" :aria-pressed="filter === f.key" @click="filter = f.key">{{ f.label }}<span class="n en-mono">{{ f.n }}</span></button></div>
    <div v-if="groups.length" class="timeline"><section v-for="g in groups" :key="g.key" class="month">
      <h3 class="rail"><span class="rail-m en-mono">{{ g.year }} / {{ g.month }}</span><span class="rail-unit">月</span></h3>
      <ol class="feed"><li v-for="u in g.items" :key="u.key" class="pulse"><span class="meta" :class="{ latest: u.key === hotKey }"><span class="when en-mono">{{ u.date }}</span><span class="tag en-mono">{{ u.kind === 'post' ? N.feed.posts : N.feed.notes }}</span></span><RouterLink v-if="u.to" :to="u.to" class="what">《{{ u.title }}》 <span aria-hidden="true">→</span></RouterLink><p v-else class="what">{{ u.text }}</p></li></ol>
    </section></div>
    <p v-else class="empty en-mono">{{ feed.length ? N.empty.search : N.empty.updates }}</p>
  </section>
</template>

<style scoped>
.chips { display: flex; flex-wrap: wrap; gap: var(--space-1); margin-bottom: var(--space-3); }
.timeline { display: flex; flex-direction: column; gap: var(--space-3); }
.month { padding: var(--space-3); background: var(--card-bg); }
.rail { margin: 0 0 var(--space-3); display: flex; align-items: baseline; gap: var(--space-1); }
.rail-m { font-family: var(--font-serif); color: var(--text-0); font-size: var(--fs-2xl); letter-spacing: 0; }
.rail-unit { font-family: var(--font-sans); font-size: var(--fs-xs); color: var(--text-1); }
.feed { list-style: none; padding: 0; margin: 0; }
.pulse { display: grid; grid-template-columns: max-content minmax(0, 1fr); gap: var(--space-3); padding: var(--space-2) 0; align-items: baseline; }
.meta { display: flex; flex-direction: column; gap: var(--space-0); }
.when { position: relative; }
.latest .when::before { content: ''; position: absolute; left: -13px; top: 7px; width: 5px; height: 5px; border-radius: 50%; background: var(--text-0); }
.what { margin: 0; font-family: var(--font-serif); font-size: var(--fs-lg); line-height: var(--lh-relaxed); }
a.what:hover { color: var(--cold); }
.tag { font-size: var(--fs-3xs); }
.empty { background: var(--card-bg); padding: var(--space-3); }
@media (max-width: 720px) { .month { padding: var(--space-3) var(--space-2); } .pulse { grid-template-columns: 1fr; gap: var(--space-1); } .meta { flex-direction: row; gap: var(--space-2); } .what { font-size: var(--fs-lg); } }
</style>
