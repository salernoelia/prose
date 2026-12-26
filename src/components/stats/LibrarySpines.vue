<script setup lang="ts">
/** The whole library as spines, each filled from the bottom to its progress. */
import type { BookDto, LibraryEntryDto } from '../../ipc/types'
import { progressLabel } from '../../lib/format'
import { useArrived } from '../../composables/useMotion'

defineProps<{ entries: readonly LibraryEntryDto[]; focusId: string | null }>()
const emit = defineEmits<{ (e: 'select', book: BookDto): void }>()

const arrived = useArrived()
</script>

<template>
  <div class="no-scrollbar flex gap-1.5 overflow-x-auto pb-1">
    <button
      v-for="(entry, i) in entries"
      :key="entry.book.id"
      type="button"
      class="spine ease-spring relative h-44 min-w-6 max-w-11 flex-1 overflow-hidden border transition-transform duration-300 hover:-translate-y-1.5"
      :class="entry.book.id === focusId ? 'border-signal' : 'border-edge'"
      :title="`${entry.book.title}, ${progressLabel(entry.progress)}`"
      :aria-label="`${entry.book.title}, ${progressLabel(entry.progress)}`"
      @click="emit('select', entry.book)"
    >
      <span class="title text-ink" aria-hidden="true">
        <span class="truncate">{{ entry.book.title }}</span>
      </span>
      <span
        class="bg-ink ease-spring absolute inset-x-0 bottom-0 overflow-hidden transition-[height] duration-1000"
        :style="{
          height: arrived ? `${Math.min(entry.progress, 1) * 100}%` : '0%',
          transitionDelay: `${i * 50}ms`,
        }"
        aria-hidden="true"
      >
        <span class="title text-page !top-auto h-[calc(11rem-2px)]">
          <span class="truncate">{{ entry.book.title }}</span>
        </span>
      </span>
    </button>
  </div>
</template>

<style scoped>
/* One vertical title, drawn twice: ink on the empty spine, page on the fill. */
.title {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  overflow: hidden;
  padding: 0.5rem 0;
  font-size: 11px;
  font-weight: 500;
  writing-mode: vertical-rl;
  rotate: 180deg;
}
</style>
