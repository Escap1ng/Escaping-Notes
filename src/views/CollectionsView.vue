<script setup>
// 合集总览：一卷一张底卡（与首页章节底卡同构），卷头负责"这是谁"，
// 卷内子合集与直接收录的文章统一走行式，不再摊两列卡片墙。
// 层级只由 src/data/collections.js 的 parent 决定；这里不判断深度，只渲染顶层。
import { computed, onMounted, ref } from 'vue'
import { content } from '../data/index.js'
import { loadPosts } from '../lib/posts.js'
import { childrenOf, collectionHref, directPostsOf, postsOf, rootsOf, subtreeOf } from '../lib/collections.js'
import { N, navLabel } from '../data/narrative.js'

const posts = ref([])
const loading = ref(true)
onMounted(async () => {
  posts.value = await loadPosts()
  loading.value = false
})

const roots = computed(() => rootsOf(content.collections))
const kidsOf = (c) => childrenOf(content.collections, c.slug)
const directOf = (c) => directPostsOf(posts.value, c.slug)
const countOf = (slug) => postsOf(content.collections, slug, posts.value).length
const pad = (n) => String(n).padStart(2, '0')

// 取数期间写「—」而不是 0：还没算到与一个都没有是两件事（design.md §2 原则 5）
const postLabel = (slug) => (loading.value ? '—' : N.collection.posts.replace('{n}', countOf(slug)))

// 「2 个子合集 · 3 篇文章」；没有子合集时只说文章数，不摆一个 0
function tally(c) {
  if (loading.value) return '—'
  const kids = subtreeOf(content.collections, c.slug).length - 1
  const n = countOf(c.slug)
  return kids
    ? `${N.collection.kids.replace('{n}', kids)} · ${N.collection.posts.replace('{n}', n)}`
    : N.collection.posts.replace('{n}', n)
}
</script>

<template>
  <section class="en-shell">
    <header class="en-head">
      <h2 class="en-h2">{{ navLabel('/collections') }}</h2>
      <p class="en-lede">{{ N.hints.collections }}</p>
    </header>

    <div class="volumes">
      <article v-for="(c, i) in roots" :key="c.slug" class="en-card volume">
        <header class="vol-head">
          <span class="vol-no en-mono" aria-hidden="true">{{ pad(i + 1) }}</span>
          <div class="vol-main">
            <h3 class="vol-title">
              <RouterLink :to="collectionHref(c.slug)" class="vol-link">{{ c.title }}</RouterLink>
            </h3>
            <p class="vol-sum">{{ c.summary }}</p>
          </div>
          <span class="vol-tally en-mono">{{ tally(c) }}</span>
        </header>

        <ul v-if="kidsOf(c).length || directOf(c).length" class="rows">
          <li v-for="k in kidsOf(c)" :key="k.slug">
            <RouterLink class="row" :to="collectionHref(k.slug)">
              <span class="row-k en-mono">{{ postLabel(k.slug) }}</span>
              <span class="row-body">
                <span class="row-ttl">{{ k.title }}</span>
                <span class="row-sum">{{ k.summary }}</span>
              </span>
              <span class="row-go" aria-hidden="true">→</span>
            </RouterLink>
          </li>
          <li v-for="p in directOf(c)" :key="p.slug">
            <RouterLink class="row" :to="p.url">
              <span class="row-k en-mono">{{ p.date }} · {{ p.minutes }} 分钟</span>
              <span class="row-body">
                <span class="row-ttl">{{ p.title }}</span>
                <span class="row-sum">{{ p.summary }}</span>
              </span>
              <span class="row-go" aria-hidden="true">→</span>
            </RouterLink>
          </li>
        </ul>
        <p v-else class="empty en-mono">{{ N.empty.collectionPosts }}</p>
      </article>

      <p v-if="!roots.length" class="empty en-mono">{{ N.empty.collections }}</p>
    </div>
  </section>
</template>

<style scoped>
/* 与 /blog、/updates 同一档页顶留白：绕过固定顶栏 */
.en-shell {
  padding-top: var(--page-top);
}

.volumes {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

/* 卷卡走 .en-card 卡面（边/角/底/hover 同一组令牌），这里只收形态：
   不撑 210px、内边距四边同档，卷头与行之间靠留白分层，不发丝线 */
.volume {
  min-height: 0;
  gap: var(--space-2);
  padding: var(--card-pad-lg);
}

.vol-head {
  display: grid;
  grid-template-columns: 3.2rem minmax(0, 1fr) auto;
  gap: var(--space-2);
  align-items: start;
}

.vol-no {
  padding-top: 10px;
  font-size: var(--fs-sm);
  letter-spacing: 0.16em;
  color: var(--text-1);
}

.vol-main {
  min-width: 0;
}

.vol-title {
  margin: 0;
  font-family: var(--font-display);
  font-size: clamp(28px, 4.2vw, 42px);
  font-weight: var(--fw-bold);
  line-height: var(--lh-tight);
  letter-spacing: -0.01em;
  text-wrap: balance; /* 折行均衡（design.md §4.7） */
}

.vol-link {
  color: inherit;
  text-decoration: none;
  transition: color var(--dur-fast);
}

.vol-link:hover {
  color: var(--cold);
}

.vol-sum {
  max-width: 62ch;
  margin: var(--space-1) 0 0;
  font-family: var(--font-serif);
  font-size: var(--fs-sm);
  line-height: var(--lh-relaxed);
  color: var(--text-1);
}

.vol-tally {
  padding-top: 12px;
  font-size: var(--fs-3xs);
  white-space: nowrap;
  color: var(--text-1);
}

/* 卷内行式与首页章节里的行同一套语法：不逐条包卡，hover 铺一行 5% 底色。
   左小字（子合集=篇数，文章=日期·分钟）、中标题+一行简介、右箭头 */
.rows {
  list-style: none;
  margin: 0 calc(var(--space-1) * -1);
  padding: 0;
}

.row {
  display: grid;
  grid-template-columns: max-content minmax(0, 1fr) auto;
  align-items: baseline;
  gap: var(--space-2);
  padding: calc(var(--space-1) * 1.5) var(--space-1);
  border-radius: var(--r-sm);
  color: inherit;
  text-decoration: none;
  transition: background var(--dur-fast);
}

.row:hover {
  background: color-mix(in srgb, var(--text-0) 5%, transparent);
}

.row-k {
  font-size: var(--fs-3xs);
  color: var(--text-1);
  white-space: nowrap;
  transition: color var(--dur-fast);
}

.row:hover .row-k {
  color: var(--cold);
}

.row-body {
  display: flex;
  flex-direction: column;
  gap: calc(var(--space-1) / 2);
  min-width: 0;
}

.row-ttl {
  font-family: var(--font-display);
  font-size: clamp(19px, 2.2vw, 24px);
  font-weight: var(--fw-bold);
  line-height: var(--lh-tight);
  letter-spacing: -0.01em;
  text-wrap: balance; /* 折行均衡（design.md §4.7） */
  transition: color var(--dur-fast), transform var(--dur) cubic-bezier(0.2, 0.8, 0.2, 1);
}

.row:hover .row-ttl {
  color: var(--cold);
  transform: translateX(var(--nudge));
}

.row-sum {
  font-family: var(--font-serif);
  font-size: var(--fs-sm);
  line-height: var(--lh-normal);
  color: var(--text-1);
  display: -webkit-box;
  -webkit-line-clamp: 1;
  line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.row-go {
  color: var(--cold);
  transition: transform var(--dur) cubic-bezier(0.2, 0.8, 0.2, 1);
}

.row:hover .row-go {
  transform: translateX(var(--nudge));
}

.empty {
  margin: 0;
  color: var(--text-1);
}

@media (max-width: 720px) {
  .vol-head {
    grid-template-columns: 2.4rem minmax(0, 1fr);
  }
  .vol-tally {
    grid-column: 2;
    padding-top: 0;
  }

  /* 左小字与正文并排只剩一行几个字：小字整行换到标题之上 */
  .row {
    grid-template-columns: minmax(0, 1fr);
    row-gap: calc(var(--space-1) / 2);
  }
  .row-go {
    display: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .row:hover .row-ttl,
  .row:hover .row-go {
    transform: none;
  }
}
</style>