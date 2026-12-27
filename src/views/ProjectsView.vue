<script setup>
import { content } from '../data/index.js'
import { projectSlug } from '../lib/projects.js'
import { N, navLabel } from '../data/narrative.js'
</script>
<template>
  <section class="en-shell">
    <header class="en-head"><h2 class="en-h2">{{ navLabel('/projects') }}</h2><p class="en-lede">{{ N.hints.projects }}</p></header>
    <ul class="projects"><li v-for="(p, i) in content.projects" :key="p.name"><RouterLink class="en-card project" :to="`/projects/${projectSlug(p.name)}`"><div class="meta en-mono"><span>{{ String(i + 1).padStart(2, '0') }}</span><span>{{ p.year }}</span></div><h3 class="name">{{ p.name }}</h3><p class="desc">{{ p.desc }}</p><div class="foot"><span v-if="p.stack" class="stack en-mono">{{ p.stack }}</span><span aria-hidden="true">→</span></div></RouterLink></li><li v-if="!content.projects.length" class="empty en-mono">{{ N.empty.projects }}</li></ul>
  </section>
</template>
<style scoped>
.projects { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: var(--space-3); }
.project { padding: var(--space-3); }
.meta { display: flex; justify-content: space-between; }
.name { margin: var(--space-1) 0 0; font-family: var(--font-sans); font-size: var(--fs-2xl); font-weight: var(--fw-medium); line-height: var(--lh-tight); overflow-wrap: anywhere; }
.desc { margin: 0; font-family: var(--font-serif); font-size: var(--fs-lg); color: var(--text-1); line-height: var(--lh-relaxed); }
.foot { display: flex; align-items: baseline; justify-content: space-between; gap: var(--space-2); margin-top: var(--space-3); }
.stack { min-width: 0; text-transform: none; overflow-wrap: anywhere; }
.empty { padding: var(--space-3); background: var(--card-bg); }
@media (max-width: 720px) { .project { padding: var(--space-3) var(--space-2); } .name { font-size: var(--fs-2xl); } }
</style>
