<script setup>
import { computed, onMounted, onUnmounted, provide, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import SiteHeader from './components/SiteHeader.vue'
import SiteFooter from './components/SiteFooter.vue'
import FluidVeil from './components/FluidVeil.vue'
import { debounce } from './lib/debounce.js'

const route = useRoute()
const router = useRouter()
const isSub = computed(() => route.path !== '/')
const announced = ref('')
const scrollProgress = ref(0)
provide('scrollProgress', scrollProgress)
watch(() => route.path, () => { announced.value = route.meta.t || '' })
const warmed = new Set()
function warm(e) {
  const a = e.target?.closest?.('a[href]')
  if (!a || a.target || a.hasAttribute('download')) return
  const url = new URL(a.href, location.href)
  if (url.origin !== location.origin) return
  const to = url.pathname + url.search
  if (warmed.has(to)) return
  warmed.add(to)
  for (const m of router.resolve(to).matched) {
    const load = m.components?.default
    if (typeof load === 'function') Promise.resolve(load()).catch(() => {})
  }
}
function onLeaveStart(el) {
  const y = scrollY
  if (y > 0 && el?.style) el.style.translate = `0 ${-y}px`
}
function onLeaveDone(el) {
  if (el?.style) el.style.translate = ''
}
let shiftRaf = 0, maxScroll = 0, lastShift = -1, ro
function measure() { maxScroll = document.documentElement.scrollHeight - innerHeight }
function applyShift() {
  shiftRaf = 0
  const p = maxScroll > 0 ? Math.min(1, Math.max(0, scrollY / maxScroll)) : 0
  if (p === lastShift) return
  lastShift = p
  scrollProgress.value = p
  document.documentElement.style.setProperty('--shift', p.toFixed(4))
}
function onScroll() { if (!shiftRaf) shiftRaf = requestAnimationFrame(applyShift) }
const onResize = debounce(() => { measure(); onScroll() }, 150)
onMounted(() => {
  measure()
  ro = new ResizeObserver(() => { measure(); onScroll() })
  ro.observe(document.body)
  addEventListener('scroll', onScroll, { passive: true })
  addEventListener('resize', onResize)
  addEventListener('pointerover', warm, { passive: true })
  addEventListener('focusin', warm)
  applyShift()
})
onUnmounted(() => {
  if (shiftRaf) cancelAnimationFrame(shiftRaf)
  ro?.disconnect()
  removeEventListener('scroll', onScroll)
  removeEventListener('resize', onResize)
  removeEventListener('pointerover', warm)
  removeEventListener('focusin', warm)
  onResize.cancel()
  document.documentElement.style.removeProperty('--shift')
})
</script>

<template>
  <FluidVeil />
  <SiteHeader />
  <main id="main" tabindex="-1" :class="{ 'en-sub': isSub }">
    <RouterView v-slot="{ Component, route }">
      <Transition name="fall" @before-leave="onLeaveStart" @after-leave="onLeaveDone">
        <component :is="Component" :key="route.path" />
      </Transition>
    </RouterView>
  </main>
  <SiteFooter />
  <p class="sr-only" role="status" aria-live="polite">{{ announced }}</p>
</template>
