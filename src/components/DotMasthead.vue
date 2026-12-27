<script setup>
import { onMounted, onUnmounted, ref } from 'vue'
import { sampleDots } from '../lib/masthead.js'

const props = defineProps({ text: { type: String, required: true } })
const canvasEl = ref(null)
const ready = ref(false)
let ctx, dots = [], step = 6, ink = '', media, ro, observer
let frame = 0, last = 0

function draw(now = 0, single = false) {
  frame = 0
  if (document.hidden && !single) return
  if (!last || now - last >= 80 || media.matches) {
    last = now
    ctx.clearRect(0, 0, canvasEl.value.width, canvasEl.value.height)
    ctx.fillStyle = ink
    for (const dot of dots) {
      const light = media.matches ? 1 : 0.98 + 0.02 * Math.sin(now / 9000 + dot.x / 120 + dot.y / 90)
      ctx.globalAlpha = (0.55 + dot.coverage * 0.45) * light
      ctx.beginPath()
      ctx.arc(dot.x, dot.y, step * (0.21 + dot.coverage * 0.075), 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.globalAlpha = 1
    ready.value = dots.length > 0
  }
  if (!single && !media.matches) frame = requestAnimationFrame(draw)
}
function restart() {
  if (frame) cancelAnimationFrame(frame)
  frame = 0
  last = 0
  if (!document.hidden && ctx) frame = requestAnimationFrame(draw)
}
function sample() {
  const canvas = canvasEl.value
  const rect = canvas.getBoundingClientRect()
  if (rect.width <= 0 || rect.height <= 0) return
  const dpr = Math.min(devicePixelRatio, 1.25)
  canvas.width = Math.round(rect.width * dpr)
  canvas.height = Math.round(rect.height * dpr)
  const mask = document.createElement('canvas')
  mask.width = canvas.width
  mask.height = canvas.height
  const m = mask.getContext('2d', { willReadFrequently: true })
  const lines = matchMedia('(max-width: 720px)').matches ? props.text.split(' ') : [props.text]
  const lineHeight = mask.height / lines.length
  m.textAlign = 'center'
  m.textBaseline = 'alphabetic'
  m.fillStyle = '#000000'
  for (let i = 0; i < lines.length; i++) {
    let size = lineHeight * 0.94
    m.font = `700 ${size}px "Trebuchet MS", Verdana, sans-serif`
    size *= Math.min(1, mask.width * 0.94 / (m.measureText(lines[i]).width + size * 0.055 * (lines[i].length - 1)))
    m.font = `700 ${size}px "Trebuchet MS", Verdana, sans-serif`
    const tracking = size * 0.055
    const glyphs = [...lines[i]].map((char) => ({ char, width: m.measureText(char).width }))
    const width = glyphs.reduce((sum, glyph) => sum + glyph.width, 0) + tracking * (glyphs.length - 1)
    const metrics = m.measureText(lines[i])
    const baseline = lineHeight * (i + 0.5) + (metrics.actualBoundingBoxAscent - metrics.actualBoundingBoxDescent) / 2
    let x = (mask.width - width) / 2
    for (const glyph of glyphs) {
      m.fillText(glyph.char, x + glyph.width / 2, baseline)
      x += glyph.width + tracking
    }
  }
  step = Math.max(2.5, Math.round(rect.width / (lines.length > 1 ? 100 : 250))) * dpr
  step = Math.round(step)
  dots = sampleDots(m.getImageData(0, 0, mask.width, mask.height).data, mask.width, mask.height, step)
  ink = getComputedStyle(document.documentElement).getPropertyValue('--text-0').trim()
  if (frame) cancelAnimationFrame(frame)
  draw(0, true)
  restart()
}
onMounted(() => {
  ctx = canvasEl.value.getContext('2d')
  if (!ctx) return
  media = matchMedia('(prefers-reduced-motion: reduce)')
  ro = new ResizeObserver(sample)
  ro.observe(canvasEl.value)
  observer = new MutationObserver(sample)
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
  media.addEventListener('change', restart)
  document.addEventListener('visibilitychange', restart)
  sample()
})
onUnmounted(() => {
  if (frame) cancelAnimationFrame(frame)
  ro?.disconnect()
  observer?.disconnect()
  media?.removeEventListener('change', restart)
  document.removeEventListener('visibilitychange', restart)
})
</script>

<template>
  <h1 class="dot-masthead" :class="{ ready }">
    <span :class="{ 'sr-only': ready }">{{ text }}</span>
    <canvas ref="canvasEl" aria-hidden="true"></canvas>
  </h1>
</template>

<style scoped>
.dot-masthead {
  position: relative;
  width: 100%;
  margin: 0;
  color: var(--text-0);
  font-family: var(--font-sans);
  font-size: clamp(var(--fs-4xl), 8vw, 150px);
  font-weight: var(--fw-bold);
  line-height: 1.1;
}
canvas { display: block; width: 100%; aspect-ratio: 8; }
.dot-masthead:not(.ready) canvas { position: absolute; top: 0; }
@media (max-width: 720px) {
  .dot-masthead { font-size: 13vw; }
  canvas { aspect-ratio: 3; }
}
</style>
