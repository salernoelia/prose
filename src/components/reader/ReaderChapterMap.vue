<script setup lang="ts">
/** The book as one line: a segment per chapter, as long as the chapter. */
import { computed } from 'vue'
import type { ChapterMark } from '../../readers'

const props = defineProps<{
  chapters: ChapterMark[]
  current: number
  progression: number
  timeRead: string
}>()

const emit = defineEmits<{ (e: 'select', href: string): void }>()

const segments = computed(() =>
  props.chapters.map((chapter, i) => {
    const start = i === 0 ? 0 : chapter.start
    const end = props.chapters[i + 1]?.start ?? 1
    const length = Math.max(end - start, 0.002)
    const done = Math.min(Math.max((props.progression - start) / length, 0), 1)
    return { ...chapter, length, done }
  }),
)

const caption = computed(() =>
  [
    `${Math.round(props.progression * 100)}% read`,
    props.current >= 0 && `Chapter ${props.current + 1} of ${props.chapters.length}`,
    props.timeRead,
  ]
    .filter(Boolean)
    .join(' · '),
)
</script>

<template>
  <div class="flex flex-col gap-2">
    <div class="flex h-6 items-stretch" :class="chapters.length > 30 ? 'gap-px' : 'gap-0.5'">
      <button
        v-for="(segment, i) in segments"
        :key="segment.href"
        type="button"
        class="segment ease-spring min-w-0 origin-left transition-transform duration-300 hover:scale-y-125"
        :style="{
          flex: `${segment.length} 1 0`,
          background:
            i === current
              ? `linear-gradient(90deg, var(--accent-color) ${Math.max(segment.done, 0.12) * 100}%, var(--border-color-hover) 0)`
              : i < current
                ? 'var(--text-primary)'
                : 'var(--border-color-hover)',
          animationDelay: `${(i * 400) / segments.length}ms`,
        }"
        :title="segment.label"
        :aria-label="segment.label"
        @click="emit('select', segment.href)"
      ></button>
    </div>
    <span class="t-caption">{{ caption }}</span>
  </div>
</template>

<style scoped>
.segment {
  animation: tick-in var(--dur-3) var(--ease-spring) backwards;
}
</style>
