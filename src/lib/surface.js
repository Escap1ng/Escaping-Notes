import { reactive } from 'vue'
import { KEYS, read, write } from './storage.js'

export const CARD_SOLID = 'solid'
export const CARD_GLASS = 'glass'
export const CARD_MODES = [CARD_SOLID, CARD_GLASS]
export const CARD_DEFAULT = CARD_GLASS
export function clampCardMode(v, fallback = CARD_DEFAULT) {
  return CARD_MODES.includes(v) ? v : fallback
}
export const cardSurface = reactive({ mode: clampCardMode(read(KEYS.cardSurface, null)) })
export function applyCardSurface(mode) {
  const v = clampCardMode(mode)
  cardSurface.mode = v
  if (v === CARD_SOLID) document.documentElement.dataset.cardSurface = v
  else delete document.documentElement.dataset.cardSurface
  write(KEYS.cardSurface, v)
  return v
}
