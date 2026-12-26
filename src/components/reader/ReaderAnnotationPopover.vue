<script lang="ts">
export interface SelectionAction {
  label: string
  run: () => void
}
</script>

<script setup lang="ts">
/** The actions on a selection or a highlight, as an inverted block of words. */
import { computed, onUnmounted, ref, watch } from 'vue'
import type { ViewportRect } from '../../readers'

const props = defineProps<{
  rect: ViewportRect | null
  actions: SelectionAction[]
}>()

// Approximate toolbar height, used only to decide whether a placement would run
// off the top or bottom of the viewport.
const TOOLBAR_HEIGHT = 96

// Gap between the selection and the toolbar, on whichever side it sits. Kept
// generous so the toolbar clears the native selection menu (Copy / Look Up /
// handles), which hugs the selection on the side with room. iOS draws a taller
// menu that can land on either side, so it needs extra clearance. The same gap
// applies above and below: the native menu moves to the free side too, and an
// asymmetric gap would leave the flipped toolbar underneath it.
const IS_IOS =
  /iPad|iPhone|iPod/.test(navigator.userAgent) ||
  (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
const SELECTION_GAP = IS_IOS ? 64 : 32

// The toolbar's measured half-width, kept current so the horizontal clamp uses
// the real size.
const toolbarEl = ref<HTMLDivElement | null>(null)
const halfWidth = ref(144)
let observer: ResizeObserver | null = null

watch(toolbarEl, (el) => {
  observer?.disconnect()
  observer = null
  if (!el || typeof ResizeObserver === 'undefined') return
  observer = new ResizeObserver(() => {
    const width = el.offsetWidth
    if (width) halfWidth.value = width / 2
  })
  observer.observe(el)
})

onUnmounted(() => observer?.disconnect())

// Float the toolbar over the target rect, nudged back inside the viewport
// horizontally so it never clips off-screen on a near-edge selection. Always
// prefer placing below the selection: the OS selection menu (Copy / Look Up /
// Translate) sits above the selection, and a toolbar there would be covered.
// Fall back to above only when there is no room below.
const placement = computed(() => {
  const rect = props.rect
  if (!rect) return null
  const centerX = rect.x + rect.width / 2
  const margin = halfWidth.value + 8
  const left = Math.min(Math.max(centerX, margin), window.innerWidth - margin)

  const below = rect.y + rect.height + SELECTION_GAP
  if (below + TOOLBAR_HEIGHT <= window.innerHeight) return { left, top: below, above: false }
  return { left, top: rect.y - SELECTION_GAP, above: true }
})
</script>

<template>
  <div
    v-if="placement"
    class="reader-annotation-popover fixed z-50 -translate-x-1/2"
    :class="placement.above && '-translate-y-full'"
    :style="{ left: `${placement.left}px`, top: `${placement.top}px` }"
    @pointerdown.stop
    @touchstart.stop
    @mousedown.stop
    @click.stop
  >
    <div
      ref="toolbarEl"
      class="pop bg-ink text-page flex w-72 max-w-[calc(100vw-1rem)] flex-wrap select-none"
    >
      <button
        v-for="(action, i) in actions"
        :key="action.label"
        type="button"
        class="fade-in h-11 grow basis-1/3 px-2 text-[13px] font-medium whitespace-nowrap transition-colors hover:bg-[color-mix(in_srgb,var(--bg-app)_18%,transparent)] active:bg-[color-mix(in_srgb,var(--bg-app)_30%,transparent)]"
        :style="{ '--i': i }"
        @click="action.run"
      >
        {{ action.label }}
      </button>
    </div>
  </div>
</template>

<style scoped>
.pop {
  animation: rise var(--dur-3) var(--ease-spring) backwards;
}
</style>
