<script setup>
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { content } from '../data/index.js'
import { theme, toggleTheme } from '../lib/theme.js'
import { music } from '../lib/music.js'
import { debounce } from '../lib/debounce.js'
import { trapFocus } from '../lib/focus.js'
import MusicCard from './MusicCard.vue'
import SettingsCard from './SettingsCard.vue'
import SearchCard from './SearchCard.vue'
import { N } from '../data/narrative.js'

const route = useRoute()
const activeIdx = computed(() => N.nav.findIndex((n) => n.to === '/' ? route.path === '/' : route.path.startsWith(n.to)))
const stuck = ref(false)
const drawer = ref(false), drawerEl = ref(null)
const player = ref(false), settings = ref(false), search = ref(false)
let trap, menuTimer = 0
function onScroll() { stuck.value = scrollY > 40 }
function togglePlayer() { drawer.value = false; settings.value = false; search.value = false; player.value = !player.value }
function toggleSettings() { drawer.value = false; player.value = false; search.value = false; settings.value = !settings.value }
function toggleSearch() { drawer.value = false; player.value = false; settings.value = false; search.value = !search.value }
function toggleDrawer() { player.value = false; settings.value = false; search.value = false; drawer.value = !drawer.value }
function closeDrawer() { drawer.value = false }
function menuHint(to) { return to === '/' ? N.menu.home : N.hints[to.slice(1)] || '' }
function fromMenu(which) {
  closeDrawer()
  clearTimeout(menuTimer)
  menuTimer = setTimeout(() => {
    if (which === 'search') search.value = true
    else if (which === 'player') player.value = true
    else if (which === 'settings') settings.value = true
  }, 240)
}
function onKey(e) { if (e.key === 'Escape') closeDrawer() }
function onHotkey(e) {
  const t = e.target
  const typing = !!t && (t.isContentEditable || /^(input|textarea|select)$/i.test(t.tagName || ''))
  if ((e.ctrlKey || e.metaKey) && !e.altKey && e.key.toLowerCase() === 'k') { e.preventDefault(); toggleSearch(); return }
  if (e.key === '/' && !typing && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); if (!search.value) toggleSearch() }
}
watch(() => route.path, closeDrawer)
watch(drawer, async (open) => {
  document.body.style.overflow = open ? 'hidden' : ''
  if (open) { await nextTick(); trap = trapFocus(drawerEl.value) }
  else { trap?.(); trap = null }
})
const onResize = debounce(() => { if (innerWidth > 1280) closeDrawer() }, 150)
onMounted(() => {
  addEventListener('scroll', onScroll, { passive: true })
  addEventListener('resize', onResize)
  addEventListener('keydown', onKey)
  addEventListener('keydown', onHotkey)
  onScroll()
})
onUnmounted(() => {
  removeEventListener('scroll', onScroll)
  removeEventListener('resize', onResize)
  removeEventListener('keydown', onKey)
  removeEventListener('keydown', onHotkey)
  onResize.cancel()
  clearTimeout(menuTimer)
  trap?.()
  document.body.style.overflow = ''
})
const themeLabel = computed(() => theme.mode === 'well' ? N.theme.dark : N.theme.light)
const brandDots = Array.from({ length: 10 }, (_, i) => {
  const a = -Math.PI / 2 + i * Math.PI / 5
  return { x: +(13 + 10.2 * Math.cos(a)).toFixed(2), y: +(13 + 10.2 * Math.sin(a)).toFixed(2) }
})
</script>

<template>
  <header class="en-header" :class="{ stuck }">
    <a class="skip-link" href="#main">跳到内容</a>
    <RouterLink to="/" class="brand" aria-label="返回首页">
      <svg class="mark" viewBox="0 0 26 26" aria-hidden="true"><circle v-for="(dot, i) in brandDots" :key="i" :cx="dot.x" :cy="dot.y" r="1.65" /></svg>
      <span class="brand-text"><span class="brand-name">{{ content.site.name }}</span><span class="brand-sub">{{ N.brand.sub }}<span class="brand-author"> · {{ content.site.author }}</span></span></span>
    </RouterLink>
    <nav class="nav" aria-label="主导航">
      <RouterLink v-for="(item, i) in N.nav" :key="item.to" :to="item.to" class="nav-link" :class="{ active: i === activeIdx }" :aria-current="i === activeIdx ? 'page' : undefined">
        {{ item.label }}
      </RouterLink>
    </nav>
    <div class="right">
      <button class="ico-btn search-btn" type="button" :aria-expanded="search" aria-controls="en-search" :aria-label="search ? '搜索：收起' : '搜索文章（按 / 或 Ctrl+K）'" title="搜索文章 · / 或 Ctrl/⌘+K" @click="toggleSearch">
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.6"/><path d="M15.7 15.7 20.4 20.4"/></svg>
      </button>
      <button class="ico-btn" type="button" :aria-pressed="theme.mode === 'out'" :aria-label="`主题：${themeLabel}`" :title="`主题：${themeLabel}`" @click="toggleTheme">
        <svg v-if="theme.mode === 'well'" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.2A8.4 8.4 0 1 1 9.8 4 6.8 6.8 0 0 0 20 14.2Z"/></svg>
        <svg v-else viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2.8v2.1M12 19.1v2.1M2.8 12h2.1M19.1 12h2.1M5.4 5.4l1.5 1.5M17.1 17.1l1.5 1.5M18.6 5.4l-1.5 1.5M6.9 17.1l-1.5 1.5"/></svg>
      </button>
      <button class="ico-btn music-btn" :class="{ on: music.playing }" type="button" :disabled="!music.available" :aria-expanded="player" aria-controls="en-player" :aria-label="music.available ? (player ? '播放器：收起' : '播放器：展开') : '播放器：暂无曲目'" title="播放器" @click="togglePlayer">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 17.4V5.9l9-1.8v11.4"/><circle cx="6.6" cy="17.4" r="2.4"/><circle cx="15.6" cy="15.5" r="2.4"/></svg>
      </button>
      <button class="ico-btn settings-btn" type="button" :aria-expanded="settings" aria-controls="en-settings" :aria-label="settings ? '设置：收起' : '设置：展开'" title="设置" @click="toggleSettings">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h8.8M17.2 8h2.8M4 16h2.8M11.2 16h8.8"/><circle cx="15" cy="8" r="2.2"/><circle cx="9" cy="16" r="2.2"/></svg>
      </button>
      <button class="burger ico-btn" type="button" :aria-expanded="drawer" aria-controls="en-drawer" :aria-label="drawer ? N.menu.close : N.menu.open" @click="toggleDrawer">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path v-if="drawer" d="m6 6 12 12M18 6 6 18"/><path v-else d="M4 7h16M4 12h16M4 17h16"/></svg>
      </button>
    </div>
    <Transition name="pop"><MusicCard v-if="player" @close="player = false"/></Transition>
    <Transition name="pop"><SettingsCard v-if="settings" @close="settings = false"/></Transition>
    <Transition name="pop"><SearchCard v-if="search" @close="search = false"/></Transition>
    <Transition name="sheet">
      <div v-if="drawer" id="en-drawer" ref="drawerEl" class="drawer" role="dialog" aria-modal="true" aria-label="站点菜单" @click.self="closeDrawer">
        <div class="drawer-inner">
          <div class="sheet-head"><span class="en-mono">{{ N.menu.title }}</span><button class="ico-btn" type="button" :aria-label="N.menu.close" @click="closeDrawer"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg></button></div>
          <nav class="sheet-nav" :aria-label="N.menu.nav">
            <RouterLink v-for="(item, i) in N.nav" :key="item.to" :to="item.to" class="sheet-link" :class="{ active: i === activeIdx }" :aria-current="i === activeIdx ? 'page' : undefined" @click="closeDrawer">
              <span class="sheet-txt"><span class="sheet-label">{{ item.label }}</span><span class="sheet-hint">{{ menuHint(item.to) }}</span></span><span class="sheet-arrow" aria-hidden="true">{{ i === activeIdx ? '●' : '→' }}</span>
            </RouterLink>
          </nav>
          <div class="sheet-quick"><p class="en-mono">{{ N.menu.quick }}</p><div class="quick-row">
            <button class="en-btn" type="button" @click="fromMenu('search')">{{ N.menu.search }} →</button>
            <button class="en-btn" type="button" @click="toggleTheme">{{ themeLabel }} →</button>
            <button class="en-btn" type="button" :disabled="!music.available" @click="fromMenu('player')">{{ N.menu.player }} →</button>
            <button class="en-btn" type="button" @click="fromMenu('settings')">{{ N.menu.settings }} →</button>
          </div></div>
          <p class="sheet-foot en-mono">{{ N.menu.keys }}</p>
        </div>
      </div>
    </Transition>
  </header>
</template>

<style scoped>
.en-header { position: fixed; inset: 0 0 auto; z-index: 60; display: flex; align-items: center; justify-content: space-between; gap: var(--space-3); min-height: 104px; padding: var(--space-2) var(--space-4); color: var(--text-0); transition: background var(--dur-fast); }
.en-header.stuck { background: var(--panel-bg); }
.skip-link { position: absolute; left: -9999px; }
.skip-link:focus-visible { left: var(--space-2); top: var(--space-2); padding: var(--space-1); z-index: 20; background: var(--ink-0); }
.brand { display: inline-flex; align-items: center; gap: var(--space-2); flex: none; min-height: 44px; }
.mark { width: 26px; height: 26px; flex: none; fill: currentColor; color: var(--cold); }
.brand-text { display: flex; flex-direction: column; gap: var(--space-0); }
.brand-name { font-family: Georgia, 'Times New Roman', serif; font-size: var(--fs-2xl); font-weight: var(--fw-normal); line-height: 1.15; letter-spacing: -0.035em; white-space: nowrap; }
.brand-sub { font-family: var(--font-sans); font-size: var(--fs-xs); letter-spacing: 0.08em; color: var(--text-1); }
.brand-author { font-family: var(--font-mono); font-size: var(--fs-2xs); letter-spacing: 0; }
.nav { position: absolute; left: 50%; top: 0; bottom: 0; transform: translateX(-50%); display: flex; align-items: center; gap: var(--space-2); }
.nav-link { position: relative; display: inline-flex; align-items: baseline; gap: var(--space-1); padding: var(--space-2) 0; color: var(--text-0); font-family: var(--font-sans); font-size: var(--fs-lg); white-space: nowrap; }
.nav-link::after { content: ''; position: absolute; width: 5px; height: 5px; border-radius: 50%; left: 50%; bottom: 4px; background: currentColor; opacity: 0; transition: opacity var(--dur-fast); }
.nav-link:hover::after, .nav-link.active::after { opacity: 1; }
.nav-link.active { font-weight: var(--fw-medium); }
.right { display: flex; gap: var(--space-0); flex: none; }
.ico-btn { display: inline-grid; place-items: center; width: 44px; height: 44px; padding: 0; border: 0; border-radius: 0; background: none; color: var(--text-0); transition: background var(--dur-fast); }
.ico-btn svg { width: 22px; height: 22px; fill: none; stroke: currentColor; stroke-width: 1.5; stroke-linecap: round; stroke-linejoin: round; }
.ico-btn:hover, .ico-btn[aria-expanded='true'] { background: var(--card-bg); }
.ico-btn:disabled { opacity: 0.35; }
.music-btn.on { color: var(--hot); }
.burger { display: none; }
.drawer { position: fixed; inset: 0; z-index: 70; display: flex; padding: var(--space-3); background: var(--panel-bg); overflow-y: auto; overscroll-behavior: contain; }
.drawer-inner { width: min(540px, 100%); margin: auto; display: flex; flex-direction: column; gap: var(--space-3); }
.sheet-head { display: flex; justify-content: space-between; align-items: center; }
.sheet-nav { display: flex; flex-direction: column; }
.sheet-link { display: flex; align-items: center; gap: var(--space-3); padding: var(--space-2) 0; }
.sheet-txt { display: flex; flex-direction: column; gap: var(--space-0); min-width: 0; }
.sheet-label { font-size: var(--fs-2xl); }
.sheet-hint { font-size: var(--fs-xs); color: var(--text-1); }
.sheet-arrow { margin-left: auto; }
.sheet-link.active .sheet-label { font-weight: var(--fw-medium); }
.quick-row { display: grid; grid-template-columns: 1fr 1fr; gap: var(--space-1); }
.quick-row .en-btn { justify-content: flex-start; }
.sheet-foot { margin: 0; }
.pop-enter-active, .pop-leave-active, .sheet-enter-active, .sheet-leave-active { transition: opacity var(--dur-fast); }
.pop-enter-from, .pop-leave-to, .sheet-enter-from, .sheet-leave-to { opacity: 0; }
@media (max-width: 1280px) {
  .en-header { padding-inline: var(--space-3); }
  .nav { display: none; }
  .burger { display: inline-grid; }
}
@media (max-width: 720px) {
  .en-header { min-height: 80px; padding: var(--space-2); gap: var(--space-1); }
  .drawer-inner { gap: var(--space-2); }
  .sheet-link { padding: var(--space-1) 0; }
  .brand { gap: var(--space-1); }
  .brand-name { font-size: var(--fs-xl); }
  .brand-sub { font-size: var(--fs-2xs); }
  .right { gap: 0; }
}
@media (max-width: 480px) {
  .right > .music-btn, .right > .settings-btn { display: none; }
  .brand-name { font-size: var(--fs-xl); }
  .mark { width: 20px; height: 20px; }
  .drawer { padding: var(--space-2) var(--space-3); }
}
@media (max-width: 360px) {
  .mark, .brand-author { display: none; }
  .brand-name { font-size: var(--fs-lg); }
}
</style>
