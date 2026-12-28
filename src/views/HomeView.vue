<script setup>
import { computed, onMounted, onUnmounted, ref } from 'vue'
import HorizonHero from '../components/HorizonHero.vue'
import { loadPosts } from '../lib/posts.js'
import { mergeFeed } from '../lib/feed.js'
import { ancestorsOf, collectionHref, postsOf } from '../lib/collections.js'
import { projectSlug } from '../lib/projects.js'
import { content } from '../data/index.js'
import { N, navLabel } from '../data/narrative.js'

const posts = ref([]), loading = ref(true)
const featured = computed(() => posts.value.slice(0, 3))
const recent = computed(() => mergeFeed(content.updates, posts.value).slice(0, 5))
const recentCollections = computed(() => content.collections.map((c) => {
  const items = postsOf(content.collections, c.slug, posts.value)
  return {
    slug: c.slug, title: c.title, summary: c.summary, href: collectionHref(c.slug),
    latest: items.reduce((m, p) => p.date > m ? p.date : m, ''),
    up: ancestorsOf(content.collections, c.slug).map((a) => a.title).join(' / '),
    n: items.length, order: Number.isInteger(c.order) ? c.order : Number.MAX_SAFE_INTEGER,
  }
}).sort((a, b) => b.latest.localeCompare(a.latest) || a.order - b.order || a.title.localeCompare(b.title, 'zh-Hans-CN')).slice(0, 3))
function collectionMeta(c) {
  if (loading.value) return '—'
  return [c.up, c.latest, N.collection.posts.replace('{n}', c.n)].filter(Boolean).join(' · ')
}
const recentProjects = computed(() => content.projects.slice(0, 3))
const clock = ref('--:--:--'), dateNum = ref(''), weekday = ref('')
const WEEK = ['日', '一', '二', '三', '四', '五', '六']
let clk = 0
function tick() {
  const now = new Date()
  clock.value = now.toLocaleTimeString('zh-CN', { hour12: false })
  dateNum.value = `${now.getFullYear()} · ${String(now.getMonth() + 1).padStart(2, '0')} · ${String(now.getDate()).padStart(2, '0')} ·`
  weekday.value = `星期${WEEK[now.getDay()]}`
}
onMounted(async () => { tick(); clk = setInterval(tick, 1000); posts.value = await loadPosts(); loading.value = false })
onUnmounted(() => clearInterval(clk))
</script>

<template>
  <div class="home">
    <HorizonHero />
    <section id="home-chapters" class="drawer">
      <div class="content">
        <div class="dateline"><span class="dl-k">{{ N.drawer.clock }}</span><div class="dl-now"><span class="dl-v">{{ clock.slice(0, 5) }}</span><span class="dl-s en-mono">{{ clock.slice(5) }}</span><span class="dl-d"><span class="dl-num en-mono">{{ dateNum }}</span><span>{{ weekday }}</span></span></div></div>
        <section class="pane pane-picks" aria-labelledby="home-featured">
          <header class="pane-h"><h2 id="home-featured" class="pane-t">{{ N.drawer.featured }}</h2><RouterLink class="pane-link en-mono" to="/blog">{{ N.drawer.all }}{{ navLabel('/blog') }} →</RouterLink></header>
          <div class="picks" :aria-busy="loading">
            <RouterLink v-for="(p, i) in featured" :key="p.slug" :to="`/blog/${p.slug}`" class="pick">
              <span class="pick-no en-mono">{{ String(i + 1).padStart(2, '0') }}</span><span class="pick-body"><span class="pick-date en-mono">{{ p.date }}</span><span class="pick-ttl">{{ p.title }}</span><span class="pick-sum">{{ p.summary }}</span></span><span class="row-go" aria-hidden="true">→</span>
            </RouterLink>
            <p v-if="loading" class="empty en-mono">{{ N.collection.loading }}</p>
          </div>
        </section>
        <section class="pane pane-feed" aria-labelledby="home-recent">
          <header class="pane-h"><h2 id="home-recent" class="pane-t">{{ N.drawer.recent }}</h2><RouterLink class="pane-link en-mono" to="/updates">{{ N.drawer.all }}{{ navLabel('/updates') }} →</RouterLink></header>
          <ol class="feed"><li v-for="u in recent" :key="u.key" class="pulse"><span class="when en-mono">{{ u.date }}</span><RouterLink v-if="u.to" :to="u.to" class="what">{{ u.text }} <span aria-hidden="true">→</span></RouterLink><p v-else class="what">{{ u.text }}</p></li><li v-if="!recent.length" class="empty en-mono">{{ N.empty.updates }}</li></ol>
        </section>
        <section v-if="recentCollections.length" class="pane pane-colls" aria-labelledby="home-collections">
          <header class="pane-h"><h2 id="home-collections" class="pane-t">{{ N.drawer.collections }}</h2><RouterLink class="pane-link en-mono" to="/collections">{{ N.drawer.all }}{{ navLabel('/collections') }} →</RouterLink></header>
          <ul class="rows"><li v-for="c in recentCollections" :key="c.slug"><RouterLink class="row coll" :to="c.href"><span class="row-top"><span class="coll-ttl">{{ c.title }}</span><span class="row-go" aria-hidden="true">→</span></span><span class="coll-k en-mono">{{ collectionMeta(c) }}</span><span class="coll-sum">{{ c.summary }}</span></RouterLink></li></ul>
        </section>
        <section v-if="recentProjects.length" class="pane pane-projs" aria-labelledby="home-projects">
          <header class="pane-h"><h2 id="home-projects" class="pane-t">{{ N.drawer.projects }}</h2><RouterLink class="pane-link en-mono" to="/projects">{{ N.drawer.all }}{{ navLabel('/projects') }} →</RouterLink></header>
          <ul class="rows"><li v-for="p in recentProjects" :key="p.name"><RouterLink class="row proj" :to="`/projects/${projectSlug(p.name)}`"><span class="row-top"><h3 class="name">{{ p.name }}</h3><span class="year en-mono">{{ p.year }}</span><span class="row-go" aria-hidden="true">→</span></span><p class="desc">{{ p.desc }}</p><span v-if="p.stack" class="stack en-mono">{{ p.stack }}</span></RouterLink></li></ul>
        </section>
      </div>
    </section>
  </div>
</template>

<style scoped>
.home { position: relative; isolation: isolate; }
.drawer { padding: var(--space-3) var(--space-3) var(--space-5); scroll-margin-top: 104px; }
.content { max-width: var(--col); margin: 0 auto; display: flex; flex-direction: column; gap: var(--space-3); }
.dateline, .pane { background: var(--card-bg); padding: var(--space-3); }
.dateline { display: flex; align-items: center; justify-content: space-between; gap: var(--space-2); }
.dl-k { font-size: var(--fs-sm); }
.dl-now { display: flex; align-items: baseline; flex-wrap: wrap; gap: var(--space-1); }
.dl-v { font-family: var(--font-mono); font-size: var(--fs-xl); line-height: var(--lh-tight); }
.dl-s { font-size: var(--fs-sm); }
.dl-d { display: flex; gap: var(--space-1); font-size: var(--fs-xs); margin-left: var(--space-2); }
.pane { padding-block: var(--space-3) var(--space-4); }
.pane-h { display: flex; align-items: baseline; justify-content: space-between; gap: var(--space-2); margin-bottom: var(--space-3); }
.pane-t { font-family: var(--font-display); font-size: var(--fs-2xl); font-weight: var(--fw-medium); letter-spacing: 0.025em; margin: 0; }
.pane-link { flex: none; }
.pane-link:hover { color: var(--text-0); }
.picks, .feed, .rows { list-style: none; margin: 0; padding: 0; }
.pick { position: relative; display: grid; grid-template-columns: 24px minmax(0, 1fr) auto; gap: var(--space-2); padding: var(--space-2) 0; }
.pick::before, .row::before { content: ''; position: absolute; left: -14px; top: 24px; width: 5px; height: 5px; border-radius: 50%; background: var(--text-0); opacity: 0; transition: opacity var(--dur-fast); }
.pick:hover::before, .row:hover::before { opacity: 1; }
.pick-no { padding-top: 2px; }
.pick-body { display: flex; flex-direction: column; gap: var(--space-1); }
.pick-ttl, .coll-ttl, .name { font-family: var(--font-sans); font-size: var(--fs-xl); font-weight: var(--fw-medium); line-height: var(--lh-tight); margin: 0; }
.pick-sum, .coll-sum, .desc { font-family: var(--font-serif); font-size: var(--fs-lg); color: var(--text-1); line-height: var(--lh-relaxed); margin: 0; }
.pick:hover .pick-ttl, .row:hover .coll-ttl, .row:hover .name { color: var(--cold); }
.row-go { margin-left: auto; }
.pulse { display: grid; grid-template-columns: max-content minmax(0, 1fr); gap: var(--space-2); padding: var(--space-2) 0; align-items: baseline; }
.when { font-size: var(--fs-2xs); }
.what { margin: 0; font-family: var(--font-serif); font-size: var(--fs-lg); line-height: var(--lh-relaxed); }
a.what:hover { color: var(--cold); }
.row { position: relative; display: flex; flex-direction: column; gap: var(--space-1); padding: var(--space-2) 0; }
.row-top { display: flex; align-items: baseline; gap: var(--space-1); }
.stack { text-transform: none; }
.empty { margin: 0; }
@media (max-width: 720px) {
  .drawer { padding-inline: var(--space-2); scroll-margin-top: 80px; }
  .dateline, .pane { padding: var(--space-3) var(--space-2); }
  .dateline { align-items: flex-start; }
  .dl-now { justify-content: flex-end; }
  .dl-d { width: 100%; justify-content: flex-end; margin-left: 0; }
  .pick { grid-template-columns: 20px minmax(0, 1fr); gap: var(--space-1); }
  .pick > .row-go { display: none; }
  .pulse { grid-template-columns: 1fr; gap: var(--space-0); }
  .pane-t { font-size: var(--fs-xl); }
}
</style>
