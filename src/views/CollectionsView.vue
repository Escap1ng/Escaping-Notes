<script setup>
import { computed, onMounted, ref } from 'vue'
import { content } from '../data/index.js'
import { loadPosts } from '../lib/posts.js'
import { childrenOf, collectionHref, directPostsOf, postsOf, rootsOf, subtreeOf } from '../lib/collections.js'
import { N, navLabel } from '../data/narrative.js'
const posts = ref([]), loading = ref(true)
onMounted(async () => { posts.value = await loadPosts(); loading.value = false })
const roots = computed(() => rootsOf(content.collections))
const kidsOf = (c) => childrenOf(content.collections, c.slug)
const directOf = (c) => directPostsOf(posts.value, c.slug)
const countOf = (slug) => postsOf(content.collections, slug, posts.value).length
const pad = (n) => String(n).padStart(2, '0')
const postLabel = (slug) => loading.value ? '—' : N.collection.posts.replace('{n}', countOf(slug))
function tally(c) {
  if (loading.value) return '—'
  const kids = subtreeOf(content.collections, c.slug).length - 1
  const n = countOf(c.slug)
  return kids ? `${N.collection.kids.replace('{n}', kids)} · ${N.collection.posts.replace('{n}', n)}` : N.collection.posts.replace('{n}', n)
}
</script>

<template>
  <section class="en-shell">
    <header class="en-head"><h2 class="en-h2">{{ navLabel('/collections') }}</h2><p class="en-lede">{{ N.hints.collections }}</p></header>
    <div class="volumes">
      <article v-for="(c, i) in roots" :key="c.slug" class="en-card volume">
        <header class="vol-head"><span class="vol-no en-mono" aria-hidden="true">{{ pad(i + 1) }}</span><div class="vol-main"><h3 class="vol-title"><RouterLink :to="collectionHref(c.slug)" class="vol-link">{{ c.title }}</RouterLink></h3><p class="vol-sum">{{ c.summary }}</p><span class="vol-tally en-mono">{{ tally(c) }}</span></div></header>
        <ul v-if="kidsOf(c).length || directOf(c).length" class="rows">
          <li v-for="k in kidsOf(c)" :key="k.slug"><RouterLink class="row" :to="collectionHref(k.slug)"><span class="row-k en-mono">{{ postLabel(k.slug) }}</span><span class="row-body"><span class="row-ttl">{{ k.title }}</span><span class="row-sum">{{ k.summary }}</span></span><span class="row-go" aria-hidden="true">→</span></RouterLink></li>
          <li v-for="p in directOf(c)" :key="p.slug"><RouterLink class="row" :to="p.url"><span class="row-k en-mono">{{ p.date }} · {{ p.minutes }} 分钟</span><span class="row-body"><span class="row-ttl">{{ p.title }}</span><span class="row-sum">{{ p.summary }}</span></span><span class="row-go" aria-hidden="true">→</span></RouterLink></li>
        </ul>
        <p v-else class="empty en-mono">{{ N.empty.collectionPosts }}</p>
      </article>
      <p v-if="!roots.length" class="empty en-mono">{{ N.empty.collections }}</p>
    </div>
  </section>
</template>

<style scoped>
.volumes { display: flex; flex-direction: column; gap: var(--space-3); }
.volume { gap: var(--space-3); padding: var(--space-3); }
.vol-head { display: grid; grid-template-columns: 32px minmax(0, 1fr); gap: var(--space-2); }
.vol-no { padding-top: var(--space-1); font-size: var(--fs-sm); }
.vol-title { margin: 0; font-size: var(--fs-3xl); font-weight: var(--fw-medium); line-height: var(--lh-tight); }
.vol-sum { margin: var(--space-1) 0 var(--space-2); font-family: var(--font-serif); color: var(--text-1); font-size: var(--fs-lg); line-height: var(--lh-normal); }
.rows { list-style: none; margin: 0; padding: 0; }
.row { position: relative; display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: var(--space-1) var(--space-2); padding: var(--space-2) 0 var(--space-2) 48px; }
.row::before { content: ''; position: absolute; left: 32px; top: 47px; width: 5px; height: 5px; border-radius: 50%; background: currentColor; opacity: 0; }
.row:hover::before { opacity: 1; }
.row-k, .row-body { grid-column: 1; }
.row-body { display: flex; flex-direction: column; gap: var(--space-1); min-width: 0; }
.row-ttl { font-size: var(--fs-xl); line-height: var(--lh-tight); }
.row-sum { font-family: var(--font-serif); font-size: var(--fs-lg); color: var(--text-1); line-height: var(--lh-normal); }
.row-go { grid-column: 2; grid-row: 2; }
.row:hover .row-ttl { color: var(--cold); }
.empty { margin: 0; }
@media (max-width: 720px) { .volume { padding: var(--space-3) var(--space-2); } .vol-head { grid-template-columns: 24px minmax(0, 1fr); gap: var(--space-1); } .row { padding-left: 32px; } .row::before { left: 18px; } .vol-title { font-size: var(--fs-2xl); } }
</style>
