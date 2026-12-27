<script setup>
import { onMounted, onUnmounted, ref } from 'vue'
import { createFluidRenderer, hexColor, FLUID_FRAME_MS } from '../lib/fluid.js'

const canvasEl = ref(null)
const live = ref(false)
let renderer, observer, resizeObserver, media
let frame = 0
let last = 0
let elapsed = 0
let colors = []
let target = []

function readPalette() {
  const css = getComputedStyle(document.documentElement)
  target = ['--fluid-base', '--fluid-vein', '--fluid-tide', '--fluid-bloom'].map((key) => hexColor(css.getPropertyValue(key).trim()))
  if (!colors.length || media.matches) colors = target.map((c) => [...c])
  restart()
}
function paint(now) {
  frame = 0
  if (!renderer || document.hidden) return
  if (!last || now - last >= FLUID_FRAME_MS || media.matches) {
    const delta = last ? Math.min(now - last, 100) : FLUID_FRAME_MS
    if (!media.matches) elapsed += delta / 1000
    last = now
    colors = colors.map((c, i) => c.map((v, j) => v + (target[i][j] - v) * Math.min(1, delta / 280)))
    renderer.draw(elapsed, colors)
    live.value = true
  }
  if (!media.matches) frame = requestAnimationFrame(paint)
}
function restart() {
  if (frame) cancelAnimationFrame(frame)
  frame = 0
  last = 0
  if (!document.hidden && renderer) frame = requestAnimationFrame(paint)
}
function resize() {
  if (!renderer) return
  const rect = canvasEl.value.getBoundingClientRect()
  renderer.resize(rect.width, rect.height, devicePixelRatio)
  restart()
}
function onMotion() {
  if (media.matches) colors = target.map((c) => [...c])
  restart()
}
function onLost(event) {
  event.preventDefault()
  if (frame) cancelAnimationFrame(frame)
  frame = 0
  renderer = null
  live.value = false
}
function onRestored() {
  renderer = createFluidRenderer(canvasEl.value)
  if (renderer) { resize(); readPalette() }
}
onMounted(() => {
  renderer = createFluidRenderer(canvasEl.value)
  if (!renderer) return
  media = matchMedia('(prefers-reduced-motion: reduce)')
  resize()
  readPalette()
  observer = new MutationObserver(readPalette)
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
  resizeObserver = new ResizeObserver(resize)
  resizeObserver.observe(canvasEl.value)
  media.addEventListener('change', onMotion)
  document.addEventListener('visibilitychange', restart)
  canvasEl.value.addEventListener('webglcontextlost', onLost)
  canvasEl.value.addEventListener('webglcontextrestored', onRestored)
})
onUnmounted(() => {
  if (frame) cancelAnimationFrame(frame)
  observer?.disconnect()
  resizeObserver?.disconnect()
  media?.removeEventListener('change', onMotion)
  document.removeEventListener('visibilitychange', restart)
  canvasEl.value?.removeEventListener('webglcontextlost', onLost)
  canvasEl.value?.removeEventListener('webglcontextrestored', onRestored)
  renderer?.dispose()
})
</script>

<template>
  <div class="fluid-veil" :data-renderer="live ? 'webgl' : 'static'" aria-hidden="true">
    <canvas ref="canvasEl" :class="{ live }"></canvas>
  </div>
</template>

<style scoped>
.fluid-veil {
  position: fixed;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  background: var(--fluid-fallback) center / cover, var(--fluid-base);
}
canvas {
  display: block;
  width: 100%;
  height: 100%;
  opacity: 0;
}
canvas.live { opacity: 1; }
</style>
