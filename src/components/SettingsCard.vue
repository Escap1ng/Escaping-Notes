<script setup>
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { trapFocus } from '../lib/focus.js'
import { cardSurface, applyCardSurface, CARD_GLASS, CARD_SOLID } from '../lib/surface.js'
import { theme } from '../lib/theme.js'
const emit = defineEmits(['close'])
const cardEl = ref(null)
const solidLabel = computed(() => theme.mode === 'out' ? '纯白' : '实底')
function onMode(e) { applyCardSurface(e.target.value) }
function onKey(e) { if (e.key === 'Escape') emit('close') }
function onDoc(e) {
  if (!cardEl.value || cardEl.value.contains(e.target) || e.target.closest?.('.settings-btn')) return
  emit('close')
}
let trap
onMounted(() => {
  addEventListener('keydown', onKey)
  addEventListener('pointerdown', onDoc, true)
  document.body.style.overflow = 'hidden'
  trap = trapFocus(cardEl.value)
})
onUnmounted(() => {
  removeEventListener('keydown', onKey)
  removeEventListener('pointerdown', onDoc, true)
  document.body.style.overflow = ''
  trap?.()
})
</script>

<template>
  <div ref="cardEl" id="en-settings" class="card" role="dialog" aria-label="设置">
    <div class="head"><h2 class="ttl">设置</h2><button class="close" type="button" aria-label="关闭设置" @click="emit('close')">×</button></div>
    <span class="lab" id="card-surface-label">卡片颜色</span>
    <div class="seg" role="radiogroup" aria-labelledby="card-surface-label">
      <label class="opt"><input type="radio" name="card-surface" :value="CARD_GLASS" :checked="cardSurface.mode === CARD_GLASS" @change="onMode"/><span>半透明</span></label>
      <label class="opt"><input type="radio" name="card-surface" :value="CARD_SOLID" :checked="cardSurface.mode === CARD_SOLID" @change="onMode"/><span>{{ solidLabel }}</span></label>
    </div>
    <p class="hint">默认半透明，让蓝色纹理透过纸层。选择实底可隐藏纸层下的纹理；阅读页与列表同步切换。</p>
  </div>
</template>

<style scoped>
.card { position: absolute; top: calc(100% + 8px); right: var(--space-4); z-index: 70; display: flex; flex-direction: column; gap: var(--space-2); width: 360px; max-width: calc(100vw - 32px); padding: var(--space-3); border: 0; border-radius: 0; background: var(--panel-bg); }
.head { display: flex; align-items: center; justify-content: space-between; }
.ttl { margin: 0; font-size: var(--fs-xl); font-weight: var(--fw-medium); }
.close { width: 44px; height: 44px; border: 0; background: none; color: var(--text-0); font-size: var(--fs-2xl); }
.close:hover { background: var(--card-bg); }
.lab, .opt { font-size: var(--fs-sm); }
.seg { display: flex; gap: var(--space-3); }
.opt { display: inline-flex; align-items: center; gap: var(--space-1); min-height: 44px; }
.opt input { margin: 0; accent-color: var(--cold); }
.hint { margin: 0; color: var(--text-1); font-size: var(--fs-xs); line-height: var(--lh-normal); }
@media (max-width: 1280px) { .card { right: var(--space-3); } }
@media (max-width: 720px) { .card { right: var(--space-2); } }
</style>
