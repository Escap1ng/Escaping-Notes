<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { content } from '../data/index.js'
import { loadPosts } from '../lib/posts.js'
import { chainOf, childrenOf, collectionHref, findCollection, postsOf, sectionize } from '../lib/collections.js'
import { N, pageTitle } from '../data/narrative.js'
const route = useRoute(), posts = ref([]), loading = ref(true)
const slug = computed(() => String(route.params.slug || ''))
const collection = computed(() => findCollection(content.collections, slug.value))
const chain = computed(() => chainOf(content.collections, slug.value))
const kids = computed(() => childrenOf(content.collections, slug.value))
const sections = computed(() => sectionize(content.collections, slug.value, posts.value))
const total = computed(() => postsOf(content.collections, slug.value, posts.value).length)
const countOf = (s) => postsOf(content.collections, s, posts.value).length
const totalLabel = computed(() => loading.value ? '—' : N.collection.posts.replace('{n}', total.value))
const countLabel = (s) => loading.value ? '—' : N.collection.posts.replace('{n}', countOf(s))
watch(collection, (c) => { if (c) document.title = pageTitle(c.title) })
onMounted(async () => { posts.value = await loadPosts(); loading.value = false; if (collection.value) document.title = pageTitle(collection.value.title) })
</script>

<template>
  <section class="en-shell">
    <header class="en-head">
      <nav class="crumbs en-mono" aria-label="合集路径"><RouterLink to="/collections">{{ N.collection.crumb }}</RouterLink><template v-for="c in chain" :key="c.slug"><span aria-hidden="true">/</span><RouterLink v-if="c.slug !== slug" :to="collectionHref(c.slug)">{{ c.title }}</RouterLink><span v-else aria-current="page">{{ c.title }}</span></template></nav>
      <h2 class="en-h2">{{ collection ? collection.title : N.collection.lost }}</h2>
      <template v-if="collection"><p class="en-lede">{{ collection.summary }}</p><p class="tally en-mono">{{ totalLabel }}<span v-if="kids.length"> · {{ N.collection.kids.replace('{n}', kids.length) }}</span></p></template>
    </header>
    <RouterLink v-if="!collection" class="en-btn en-btn-ghost" to="/collections">{{ N.collection.crumb }} →</RouterLink>
    <template v-else>
      <section v-if="kids.length" class="block"><h3 class="block-head en-mono">{{ N.collection.children }}</h3><ul class="children"><li v-for="k in kids" :key="k.slug"><RouterLink class="child" :to="collectionHref(k.slug)"><span class="en-mono">{{ countLabel(k.slug) }}</span><span class="child-title">{{ k.title }}</span><span class="child-summary">{{ k.summary }}</span><span aria-hidden="true">→</span></RouterLink></li></ul></section>
      <section class="block" :aria-busy="loading"><h3 class="block-head en-mono">{{ N.collection.articles }}</h3>
        <div v-if="sections.length" class="groups"><div v-for="s in sections" :key="s.collection.slug" class="group" :class="{ nested: s.depth > 0 }">
          <header v-if="s.collection.slug !== slug" class="group-head"><RouterLink :to="collectionHref(s.collection.slug)">{{ s.collection.title }}</RouterLink><span class="en-mono">{{ N.collection.posts.replace('{n}', s.posts.length) }}</span></header>
          <ol class="articles" :aria-label="s.collection.title">
            <li v-for="p in s.posts" :key="p.slug">
              <RouterLink class="en-card article" :to="p.url">
                <div class="article-meta en-mono"><time :datetime="p.date">{{ p.date }}</time><span>{{ p.minutes }} 分钟</span></div>
                <h3 class="article-title">{{ p.title }}</h3>
                <p v-if="p.summary" class="article-summary">{{ p.summary }}</p>
                <div class="article-foot"><span class="en-mono">{{ p.words }} 字</span><span aria-hidden="true">→</span></div>
              </RouterLink>
            </li>
          </ol>
        </div></div>
        <p v-else class="empty en-mono">{{ loading ? N.collection.loading : N.empty.collectionPosts }}</p>
      </section>
    </template>
  </section>
</template>

<style scoped>
.crumbs { display: flex; align-items: baseline; flex-wrap: wrap; gap: var(--space-1); }
.crumbs [aria-current='page'] { color: var(--text-0); }
.tally { margin: 0; }
.block { margin-top: var(--space-4); }
.block-head { margin: 0 0 var(--space-2); font-size: var(--fs-xs); }
.children { padding: var(--space-3); margin: 0; list-style: none; background: var(--card-bg); }
.child { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: var(--space-1); padding: var(--space-2) 0; }
.child .en-mono, .child-title, .child-summary { grid-column: 1; }
.child-title { font-size: var(--fs-xl); }
.child-summary { font-family: var(--font-serif); font-size: var(--fs-lg); color: var(--text-1); line-height: var(--lh-normal); }
.child > :last-child { grid-column: 2; grid-row: 2; }
.groups { display: flex; flex-direction: column; gap: var(--space-4); }
.group-head { display: flex; justify-content: space-between; align-items: baseline; gap: var(--space-2); margin-bottom: var(--space-2); }
.group-head a { font-family: var(--font-display); font-size: var(--fs-xl); }
.articles { display: flex; flex-direction: column; gap: var(--space-3); list-style: none; margin: 0; padding: 0; }
.article { gap: var(--space-2); }
.article-meta, .article-foot { display: flex; align-items: baseline; justify-content: space-between; flex-wrap: wrap; gap: var(--space-1) var(--space-2); }
.article-title { font-family: var(--font-display); font-size: var(--fs-2xl); font-weight: var(--fw-medium); line-height: 1.45; overflow-wrap: anywhere; margin: 0; }
.article-summary { font-family: var(--font-serif); font-size: var(--fs-lg); line-height: var(--lh-normal); color: var(--text-1); margin: 0; }
.empty { margin: 0; padding: var(--space-3); background: var(--card-bg); }
@media (max-width: 720px) { .children { padding: var(--space-2); } .article-title { font-size: var(--fs-xl); } }
</style>
