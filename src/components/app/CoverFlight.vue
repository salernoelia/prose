<script setup lang="ts">
/** Carries the tapped cover to the middle of the screen while the reader opens. */
import { computed, onMounted, ref } from 'vue'
import { BookCover } from '../ui'
import type { BookDto } from '../../ipc/types'

const props = defineProps<{
  book: BookDto
  from: { x: number; y: number; width: number; height: number }
}>()
const emit = defineEmits<{ (e: 'done'): void }>()

const stage = ref<'start' | 'centre' | 'gone'>('start')

const centred = computed(() => {
  const width = Math.min(200, window.innerWidth * 0.46)
  const scale = width / Math.max(props.from.width, 1)
  const x = (window.innerWidth - width) / 2 - props.from.x
  const y = (window.innerHeight - props.from.height * scale) / 2 - props.from.y
  return `translate(${x}px, ${y}px) scale(${scale})`
})

onMounted(() => {
  requestAnimationFrame(() => requestAnimationFrame(() => (stage.value = 'centre')))
  setTimeout(() => (stage.value = 'gone'), 620)
  setTimeout(() => emit('done'), 1000)
})
</script>

<template>
  <div
    class="pointer-events-none fixed inset-0 z-[60] transition-opacity duration-300"
    :class="stage === 'gone' ? 'opacity-0' : 'opacity-100'"
    aria-hidden="true"
  >
    <div
      class="bg-page absolute inset-0 transition-opacity duration-300"
      :class="stage === 'start' ? 'opacity-0' : 'opacity-100'"
    ></div>
    <div
      class="ease-spring absolute origin-top-left transition-transform duration-[600ms]"
      :style="{
        left: `${from.x}px`,
        top: `${from.y}px`,
        width: `${from.width}px`,
        transform: stage === 'start' ? 'none' : centred,
      }"
    >
      <BookCover :book="book" />
    </div>
  </div>
</template>
