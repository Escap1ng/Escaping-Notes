<script setup>
import DotMasthead from '../components/DotMasthead.vue'
import { N } from '../data/narrative.js'
</script>
<template>
  <section class="en-shell nf">
    <div class="nf-number"><DotMasthead text="404" /></div>
    <h2 class="en-h2 title">{{ N.nf.title }}</h2><p class="lede">{{ N.nf.text }}</p>
    <div class="cta"><RouterLink class="en-btn en-btn-primary" to="/">{{ N.nf.home }} →</RouterLink><RouterLink class="en-btn en-btn-ghost" to="/blog">{{ N.nf.blog }} →</RouterLink></div>
  </section>
</template>
<style scoped>
.nf { min-height: 85svh; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; }
.nf-number { width: min(460px, 100%); margin-bottom: var(--space-4); }
.nf-number :deep(canvas) { aspect-ratio: 3; }
.title { font-size: var(--fs-2xl); }
.lede { max-width: 34ch; color: var(--text-1); margin: 0 0 var(--space-3); font-size: var(--fs-base); }
.cta { display: flex; gap: var(--space-3); flex-wrap: wrap; justify-content: center; }
</style>
