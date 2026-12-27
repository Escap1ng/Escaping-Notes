<script setup>
import { computed, onMounted, ref } from 'vue'
import { content } from '../data/index.js'
import { loadPosts } from '../lib/posts.js'
import { N, navLabel } from '../data/narrative.js'
const posts = ref([])
const counted = ref(false)
onMounted(async () => { posts.value = await loadPosts(); counted.value = true })
const stats = computed(() => {
  const tags = new Set()
  let words = 0
  for (const p of posts.value) { for (const t of p.tags || []) tags.add(t); words += Number(p.words) || 0 }
  const show = (n) => counted.value ? n : '—'
  return [{ k: N.archive.posts, v: show(posts.value.length) }, { k: N.archive.tags, v: show(tags.size) }, { k: N.archive.words, v: show(words.toLocaleString('en-US')) }]
})
</script>
<template>
  <section class="en-shell">
    <header class="en-head"><h2 class="en-h2">{{ navLabel('/about') }}</h2><p class="en-lede">{{ N.hints.about }}</p></header>
    <div class="about-stack">
      <section class="en-card profile"><h3 class="en-eyebrow">{{ N.about.profile }}</h3><div class="profile-row"><img v-if="content.site.avatar" class="avatar" :src="content.site.avatar" :alt="`${content.site.author} 的头像`" width="112" height="112" loading="lazy" decoding="async" /><div class="profile-main"><h4 class="author">{{ content.site.author }}</h4><p class="bio">{{ N.aboutBio }}</p><p v-if="content.site.motto" class="motto">{{ content.site.motto }}</p></div></div><ul class="stats"><li v-for="s in stats" :key="s.k" class="stat"><span class="sv en-mono">{{ s.v }}</span><span class="sk en-mono">{{ s.k }}</span></li></ul></section>
      <section class="en-card info"><div class="info-col"><h3 class="en-eyebrow">{{ N.about.social }}</h3><ul class="links"><li v-for="s in content.site.socials" :key="s.label"><a class="link" :href="s.url" target="_blank" rel="noopener noreferrer">{{ s.label }}<span aria-hidden="true">↗</span></a></li><li><a class="link" :href="`mailto:${content.site.email}`">Mail · {{ content.site.email }}<span aria-hidden="true">↗</span></a></li></ul></div><div class="info-col"><h3 class="en-eyebrow">{{ N.about.friends }}</h3><ul class="links"><li v-for="f in content.friends" :key="f.url"><a class="link" :href="f.url" target="_blank" rel="noopener noreferrer">{{ f.label }}<span aria-hidden="true">↗</span></a></li></ul></div></section>
      <section class="en-card tech"><h3 class="en-eyebrow">{{ N.about.gear }}</h3><div class="gears"><div v-for="g in content.site.gear" :key="g.name" class="gear"><h4 class="gn">{{ g.name }}</h4><p v-if="g.note" class="gno">{{ g.note }}</p></div></div></section>
    </div>
  </section>
</template>
<style scoped>
.about-stack { display: flex; flex-direction: column; gap: var(--space-3); }
.profile-row { display: flex; gap: var(--space-3); align-items: center; margin-top: var(--space-2); }
.avatar { width: 112px; height: 112px; border-radius: 50%; object-fit: cover; flex: none; }
.profile-main { min-width: 0; }
.author { font-family: Georgia, 'Times New Roman', serif; font-size: var(--fs-3xl); font-weight: var(--fw-normal); line-height: var(--lh-tight); margin: 0 0 var(--space-1); }
.bio { margin: 0; font-family: var(--font-serif); font-size: var(--fs-lg); line-height: var(--lh-relaxed); }
.motto { font-family: Georgia, var(--font-serif); font-size: var(--fs-xl); font-style: italic; color: var(--text-1); margin: var(--space-2) 0 0; }
.stats { display: flex; flex-wrap: wrap; list-style: none; margin: var(--space-3) 0 0; padding: 0; gap: var(--space-1) var(--space-3); }
.stat { display: inline-flex; align-items: baseline; gap: var(--space-0); }
.sv { font-size: var(--fs-lg); color: var(--text-0); letter-spacing: 0; }
.sk { font-family: var(--font-sans); font-size: var(--fs-xs); }
.info { display: grid; grid-template-columns: 1fr 1fr; gap: var(--space-3); }
.links { padding: 0; margin: var(--space-2) 0 0; list-style: none; }
.link { min-height: 44px; display: flex; align-items: baseline; justify-content: space-between; gap: var(--space-2); padding-block: var(--space-1); font-size: var(--fs-base); overflow-wrap: anywhere; }
.link:hover { text-decoration: underline; text-underline-offset: 5px; }
.link span { flex: none; }
.gears { display: grid; grid-template-columns: 1fr 1fr; gap: var(--space-3); margin-top: var(--space-2); }
.gn { font-family: var(--font-sans); font-weight: var(--fw-medium); font-size: var(--fs-xl); margin: 0; }
.gno { font-family: var(--font-serif); font-size: var(--fs-lg); color: var(--text-1); line-height: var(--lh-relaxed); margin: var(--space-1) 0 0; }
@media (max-width: 720px) { .en-card { padding: var(--space-3) var(--space-2); } .profile-row { flex-direction: column; align-items: flex-start; gap: var(--space-2); } .info, .gears { grid-template-columns: 1fr; } .sv { font-size: var(--fs-lg); } .sk { font-size: var(--fs-xs); } }
</style>
