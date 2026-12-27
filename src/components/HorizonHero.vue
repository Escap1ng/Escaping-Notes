<script setup>
import DotMasthead from './DotMasthead.vue'
import { content } from '../data/index.js'
import { N } from '../data/narrative.js'
function scrollDown() {
  document.getElementById('home-chapters')?.scrollIntoView({
    behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    block: 'start',
  })
}
</script>

<template>
  <section class="hero" aria-label="Escaping Notes">
    <div class="hero-paper">
      <DotMasthead :text="N.heroTitle" />
      <p class="motto">{{ content.site.motto }}</p>
    </div>
    <button class="scroll-cue" type="button" :aria-label="N.hero.scroll" @click="scrollDown">
      向下 <span aria-hidden="true">↓</span>
    </button>
  </section>
</template>

<style scoped>
.hero {
  position: relative;
  min-height: 100svh;
  display: flex;
  align-items: center;
  padding: var(--page-top) var(--space-4) var(--space-5);
}
.hero-paper {
  width: 100%;
  max-width: 1360px;
  margin: 0 auto;
  padding: var(--space-4) var(--space-3);
  background: var(--card-bg);
}
.motto {
  margin: var(--space-3) 0 0;
  text-align: center;
  font-family: Georgia, var(--font-serif);
  font-style: italic;
  font-size: clamp(var(--fs-xl), 2vw, var(--fs-3xl));
  color: var(--text-1);
}
.scroll-cue {
  position: absolute;
  right: var(--space-4);
  bottom: var(--space-3);
  display: flex;
  align-items: center;
  gap: var(--space-2);
  min-height: 44px;
  padding: var(--space-1) 0;
  border: 0;
  background: none;
  color: var(--hero-cue);
  font-family: var(--font-sans);
  font-size: var(--fs-lg);
}
.scroll-cue:hover { color: var(--hero-cue-accent); text-decoration: underline; text-underline-offset: 8px; }
@media (max-width: 720px) {
  .hero { padding: var(--page-top) var(--space-2) var(--space-5); }
  .hero-paper { padding: var(--space-3) var(--space-2); }
  .motto { margin-top: var(--space-2); }
  .scroll-cue { right: var(--space-3); bottom: var(--space-3); }
}
@media (max-height: 500px) and (min-width: 721px) {
  .hero { min-height: 620px; }
}
</style>
