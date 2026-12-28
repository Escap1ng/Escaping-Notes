<script setup>
import { computed, watch } from 'vue'
import { useRoute } from 'vue-router'
import { content } from '../data/index.js'
import { findProject } from '../lib/projects.js'
import { useDetailExit } from '../lib/exit.js'
import { N } from '../data/narrative.js'
const route = useRoute()
const p = computed(() => findProject(content.projects, route.params.slug))
const missing = computed(() => !p.value)
useDetailExit('/projects')
watch(p, (v) => { if (v) document.title = v.name === content.site.name ? v.name : `${v.name} · ${content.site.name}` }, { immediate: true })
</script>
<template>
  <section class="en-shell project">
    <div v-if="missing" class="lost"><header class="en-head"><h2 class="en-h2">{{ N.projects.lost }}</h2></header><RouterLink class="en-btn en-btn-ghost" to="/projects">{{ N.projects.back }} →</RouterLink></div>
    <article v-else-if="p" class="en-glass">
      <header class="head"><p class="en-eyebrow">{{ p.year }}</p><h1 class="en-h2">{{ p.name }}</h1><p class="en-lede">{{ p.desc }}</p></header>
      <div v-if="p.detail" class="en-prose"><p v-for="(d, i) in p.detail" :key="i">{{ d }}</p></div>
      <template v-if="p.points && p.points.length"><p class="block-eyebrow en-eyebrow">{{ N.projects.points }}</p><div class="en-prose"><ul><li v-for="(pt, i) in p.points" :key="i">{{ pt }}</li></ul></div></template>
      <template v-if="p.stack"><p class="block-eyebrow en-eyebrow">{{ N.projects.stack }}</p><p class="stack-line">{{ p.stack }}</p></template>
      <div class="exit"><a class="en-btn en-btn-ghost" :href="p.url" target="_blank" rel="noopener noreferrer">{{ N.projects.repo }} ↗</a><RouterLink class="en-btn en-btn-primary" to="/projects">{{ N.projects.back }} →</RouterLink></div>
    </article>
  </section>
</template>
<style scoped>
.project { max-width: calc(var(--prose-measure) + var(--space-3) * 4); }
.head, .block-eyebrow, .stack-line, .exit { max-width: var(--measure); margin-inline: auto; }
.head { display: flex; flex-direction: column; gap: var(--space-2); }
.head .en-h2, .head .en-lede { margin: 0; }
.block-eyebrow { margin-top: var(--space-4); }
.stack-line { font-family: var(--font-mono); font-size: var(--fs-sm); margin-top: var(--space-2); }
.exit { display: flex; justify-content: space-between; gap: var(--space-2); margin-top: var(--space-4); }
@media (max-width: 720px) { .exit { flex-wrap: wrap; } }
</style>
