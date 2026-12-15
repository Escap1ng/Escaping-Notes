<script setup>
// 动态时间线：按月分组（左月份标尺、右一条一枚满宽卡），筛选签分 全部 / 文章 / 手记。
// 合并与排序在 lib/feed.js 一处；分组也走那里的 groupFeed，视图不另抄口径。
import { computed, onMounted, ref } from 'vue'
import { content } from '../data/index.js'
import { loadPosts } from '../lib/posts.js'
import { groupFeed, mergeFeed } from '../lib/feed.js'
import { onLens } from '../lib/lens.js'
import { N, navLabel } from '../data/narrative.js'

// 文章自动进动态：手写条目只记文章之外的事，合并与排序在 lib/feed.js 一处
const posts = ref([])
const feed = computed(() => mergeFeed(content.updates, posts.value))
onMounted(async () => {
  posts.value = await loadPosts()
})

const filter = ref('all')
const filters = computed(() => [
  { key: 'all', label: N.feed.all, n: feed.value.length },
  { key: 'post', label: N.feed.posts, n: feed.value.filter((u) => u.kind === 'post').length },
  { key: 'note', label: N.feed.notes, n: feed.value.filter((u) => u.kind === 'note').length },
])
const shown = computed(() =>
  filter.value === 'all' ? feed.value : feed.value.filter((u) => u.kind === filter.value)
)
const groups = computed(() => groupFeed(shown.value))
// 暖点只给全时间线最新一条：筛到「手记」时不硬造一个"最新"
const hotKey = computed(() => feed.value[0]?.key)
</script>

<template>
  <section class="en-shell">
    <header class="en-head">
      <h2 class="en-h2">{{ navLabel('/updates') }}</h2>
      <p class="en-lede">{{ N.hints.updates }}</p>
    </header>

    <div class="chips" role="group" aria-label="按类型筛">
      <button
        v-for="f in filters"
        :key="f.key"
        class="en-chip"
        :class="{ on: filter === f.key }"
        type="button"
        :aria-pressed="filter === f.key"
        @click="filter = f.key"
      >
        {{ f.label }}<span class="n">{{ f.n }}</span>
      </button>
    </div>

    <div v-if="groups.length" class="timeline">
      <section v-for="g in groups" :key="g.key" class="month">
        <h3 class="rail">
          <span class="rail-line">
            <span class="rail-m en-mono">{{ Number(g.month) }}</span>
            <span class="rail-unit">月</span>
          </span>
          <span class="rail-y en-mono">{{ g.year }}</span>
        </h3>
        <ol class="feed">
          <li
            v-for="u in g.items"
            :key="u.key"
            class="en-card pulse en-lens"
            @pointermove="onLens"
          >
            <span class="meta" :class="u.key === hotKey ? 'hot' : 'cold'">
              <span class="when en-mono">{{ u.date }}</span>
              <span class="tag en-mono">{{ u.kind === 'post' ? N.feed.posts : N.feed.notes }}</span>
            </span>
            <RouterLink v-if="u.to" :to="u.to" class="what">
              《{{ u.title }}》<span class="go" aria-hidden="true">→</span>
            </RouterLink>
            <p v-else class="what">{{ u.text }}</p>
          </li>
        </ol>
      </section>
    </div>
    <!-- 「筛选后为空」≠「本来就没有内容」，两句空态分开（N.empty.search / updates） -->
    <p v-else class="empty en-mono">{{ feed.length ? N.empty.search : N.empty.updates }}</p>
  </section>
</template>

<style scoped>
.en-shell {
  padding-top: var(--page-top);
}

.chips {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-1);
  margin-bottom: var(--space-3);
}

/* 胶囊里的计数：与 /blog 同一套，等宽数字，筛与不筛之间宽度不跳 */
.en-chip .n {
  font-size: var(--fs-3xs);
  opacity: 0.72;
  font-variant-numeric: tabular-nums;
}

.timeline {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

/* 月份标尺在左、条目在右；标尺组内 sticky，滚过这个月才让位给下一个月 */
.month {
  display: grid;
  grid-template-columns: 72px minmax(0, 1fr);
  gap: var(--space-2);
  align-items: start;
}

.rail {
  position: sticky;
  top: calc(var(--page-top) + var(--space-2));
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: var(--space-0);
}

.rail-line {
  display: flex;
  align-items: baseline;
  gap: 2px;
}

/* 数字走等宽仪器体；「月」单拎出来走无衬线——留在 mono 里会落进 CJK 回退
   （Windows 上是宋体，与数字不同族，首页时刻带的「星期X」同一教训） */
.rail-m {
  font-size: var(--fs-xl);
  font-weight: var(--fw-bold);
  line-height: var(--lh-tight);
  color: var(--text-0);
}

.rail-unit {
  font-family: var(--font-sans);
  font-size: var(--fs-sm);
  color: var(--text-1);
}

.rail-y {
  font-size: var(--fs-3xs);
  color: var(--text-1);
}

/* 动态是一句话，一条一枚满宽卡（不逐条改两列报纸）；卡面仍是 §6d 那一张 */
.feed {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: var(--space-2);
}

.pulse {
  min-height: 0;
  gap: var(--space-2);
  padding: var(--card-pad) var(--card-pad-lg);
  display: grid;
  grid-template-columns: max-content minmax(0, 1fr);
  align-items: baseline;
}

/* 首列取 max-content 而不是 10ch：ch 在栅格列上按容器字体度量算（这里是 body 的 sans），
   换一台机器 mono 就不是那个宽度。所有日期都是十个字符，所以各行正文对齐在同一条竖线上。
   类型小标挂在日期之下、与日期文字左对齐 */
.meta {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.when {
  position: relative;
  padding-left: 14px;
  color: var(--text-1);
  font-size: var(--fs-sm);
  line-height: var(--lh-tight);
  white-space: nowrap;
  transition: color var(--dur-fast);
}

/* 圆点与日期垂直居中，不独占一列栅格 */
.when::before {
  content: '';
  position: absolute;
  left: 0;
  top: 50%;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  transform: translateY(-50%);
  background: var(--cold);
  transition: transform var(--dur) cubic-bezier(0.2, 0.8, 0.2, 1);
}

.meta.hot .when::before {
  background: var(--hot);
}

.pulse:hover .when::before {
  transform: translateY(-50%) scale(1.8);
}

.pulse:hover .when {
  color: var(--cold);
}

.tag {
  padding-left: 14px;
  font-size: var(--fs-3xs);
  color: var(--text-1);
}

.what {
  margin: 0;
  font-family: var(--font-serif);
  font-size: var(--fs-md);
  line-height: var(--lh-relaxed);
  transition: transform var(--dur) cubic-bezier(0.2, 0.8, 0.2, 1);
}

/* 文章条目是链接：正文同色，hover 冷移；箭头只做"能点进去"的提示 */
a.what {
  color: inherit;
  text-decoration: none;
}

a.what:hover {
  color: var(--cold);
}

.go {
  display: inline-block;
  margin-left: var(--space-1);
  color: var(--cold);
  font-family: var(--font-sans);
  font-size: var(--fs-sm);
  transition: transform var(--dur) cubic-bezier(0.2, 0.8, 0.2, 1);
}

a.what:hover .go {
  transform: translateX(var(--nudge));
}

.pulse:hover .what {
  transform: translateX(var(--nudge));
}

.empty {
  padding: var(--card-pad) var(--card-pad-lg);
  border: 1px solid var(--card-brd);
  border-radius: var(--r-md);
  color: var(--text-1);
}

/* 手机上标尺转为组顶横向小标；日期与正文并排只剩一行七八个字，正文整行换到日期之下 */
@media (max-width: 720px) {
  .month {
    grid-template-columns: minmax(0, 1fr);
    gap: var(--space-1);
  }

  .rail {
    position: static;
    flex-direction: row;
    align-items: baseline;
    gap: var(--space-1);
  }

  .rail-m {
    font-size: var(--fs-lg);
  }

  .pulse {
    grid-template-columns: 1fr;
    row-gap: var(--space-1);
  }

  .meta {
    flex-direction: row;
    align-items: baseline;
    gap: var(--space-1);
  }

  .tag {
    padding-left: 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .pulse:hover .when::before,
  .pulse:hover .what,
  a.what:hover .go {
    transform: none;
  }
}
</style>