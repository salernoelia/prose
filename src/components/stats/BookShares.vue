<script setup lang="ts">
/** Time per book, each as its share of all reading time. */
import { computed, ref } from 'vue'
import { TickBar } from '../ui'
import { formatDuration } from '../../lib/format'
import type { BookDto } from '../../ipc/types'

const props = defineProps<{ books: { book: BookDto; totalSeconds: number }[] }>()
const emit = defineEmits<{ (e: 'select', book: BookDto): void }>()

const LIMIT = 4
const expanded = ref(false)

const read = computed(() => props.books.filter((b) => b.totalSeconds > 0))
const total = computed(() => read.value.reduce((sum, b) => sum + b.totalSeconds, 0))
const shown = computed(() => (expanded.value ? read.value : read.value.slice(0, LIMIT)))
</script>

<template>
  <p v-if="!read.length" class="t-meta">No reading time recorded yet.</p>
  <div v-else class="flex flex-col gap-4">
    <TransitionGroup name="shuffle" tag="ul" class="flex flex-col gap-4">
      <li v-for="entry in shown" :key="entry.book.id">
        <button type="button" class="row-link flex w-full flex-col gap-1.5 text-left" @click="emit('select', entry.book)">
          <span class="flex justify-between gap-3 text-[13px]">
            <span class="truncate font-medium">{{ entry.book.title }}</span>
            <span class="shrink-0">{{ formatDuration(entry.totalSeconds) }}</span>
          </span>
          <TickBar :value="entry.totalSeconds / total" :count="50" :height="10" />
        </button>
      </li>
    </TransitionGroup>
    <button v-if="read.length > LIMIT" type="button" class="btn self-start" @click="expanded = !expanded">
      {{ expanded ? 'Show fewer' : `Show all ${read.length}` }}
    </button>
  </div>
</template>
