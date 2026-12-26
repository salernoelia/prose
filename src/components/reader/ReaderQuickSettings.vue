<script setup lang="ts">
/** Appearance, changed with the page still in view. */
import { onMounted, onUnmounted } from 'vue'
import { SegmentedControl, ThemeGrid } from '../ui'
import { useSettings } from '../../composables/useSettings'
import { ALIGN_OPTIONS, FONT_OPTIONS, FONT_SIZE, LINE_HEIGHT } from '../../lib/typography'

const props = defineProps<{ visible: boolean }>()
const emit = defineEmits<{ (e: 'close'): void }>()

const { theme, fontFamily, fontSize, lineHeight, textAlign } = useSettings()

const clamp = (value: number, range: { min: number; max: number }) =>
  Math.min(Math.max(value, range.min), range.max)

function stepFont(delta: number) {
  fontSize.value = clamp(fontSize.value + delta, FONT_SIZE)
}

function stepLine(delta: number) {
  lineHeight.value = clamp(Math.round((lineHeight.value + delta) * 10) / 10, LINE_HEIGHT)
}

function onKey(event: KeyboardEvent) {
  if (props.visible && event.key === 'Escape') emit('close')
}

onMounted(() => window.addEventListener('keydown', onKey))
onUnmounted(() => window.removeEventListener('keydown', onKey))
</script>

<template>
  <Transition name="fade">
    <div v-if="visible" class="fixed inset-0 z-40 bg-black/35" @click="emit('close')"></div>
  </Transition>

  <Transition name="sheet-up">
    <div
      v-if="visible"
      class="border-ink bg-page fixed inset-x-0 bottom-0 z-50 flex max-h-[85%] flex-col gap-4 overflow-y-auto border-t px-6 pt-3 pb-[calc(1.5rem+env(safe-area-inset-bottom,0px))] select-none md:right-10 md:bottom-24 md:left-auto md:w-[24rem] md:border"
      role="dialog"
      aria-label="Appearance"
    >
      <div class="flex items-center justify-between gap-3">
        <h2 class="t-heading">Appearance</h2>
        <button type="button" class="btn" @click="emit('close')">Done</button>
      </div>

      <ThemeGrid v-model="theme" />

      <SegmentedControl v-model="fontFamily" :options="FONT_OPTIONS" label="Typeface" />

      <div class="flex flex-col">
        <div class="hairline-b flex h-12 items-center justify-between">
          <span class="t-label">Size</span>
          <span class="flex items-center gap-2">
            <button type="button" class="btn text-[17px]" aria-label="Smaller text" :disabled="fontSize <= FONT_SIZE.min" @click="stepFont(-1)">
              −
            </button>
            <span class="w-9 text-center text-[13px]">{{ fontSize }}</span>
            <button type="button" class="btn text-[17px]" aria-label="Larger text" :disabled="fontSize >= FONT_SIZE.max" @click="stepFont(1)">
              +
            </button>
          </span>
        </div>
        <div class="hairline-b flex h-12 items-center justify-between">
          <span class="t-label">Spacing</span>
          <span class="flex items-center gap-2">
            <button type="button" class="btn text-[17px]" aria-label="Tighter spacing" :disabled="lineHeight <= LINE_HEIGHT.min" @click="stepLine(-0.1)">
              −
            </button>
            <span class="w-9 text-center text-[13px]">{{ lineHeight.toFixed(1) }}</span>
            <button type="button" class="btn text-[17px]" aria-label="Looser spacing" :disabled="lineHeight >= LINE_HEIGHT.max" @click="stepLine(0.1)">
              +
            </button>
          </span>
        </div>
      </div>

      <SegmentedControl v-model="textAlign" :options="ALIGN_OPTIONS" label="Alignment" />
    </div>
  </Transition>
</template>
