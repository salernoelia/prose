<script setup lang="ts">
/** Seven bars against the dashed goal line: today in signal, met days in ink. */
import { computed } from 'vue'
import type { DayActivity } from '../../composables/useReadingStats'
import { dateToISO } from '../../composables/useReadingStats'

const props = withDefaults(
  defineProps<{ days: DayActivity[]; goal: number; height?: number; values?: boolean }>(),
  { height: 112, values: true },
)

const today = dateToISO(new Date())

const bars = computed(() => {
  const minutes = props.days.map((d) => Math.round(d.totalSeconds / 60))
  const top = Math.max(props.goal * 1.35, ...minutes)
  return props.days.map((day, i) => ({
    key: day.date,
    letter: day.label.charAt(0),
    minutes: minutes[i],
    ratio: minutes[i] / top,
    tone: day.date === today ? 'bg-signal' : minutes[i] >= props.goal ? 'bg-ink' : 'bg-edge',
    title: `${day.label}, ${minutes[i]} min`,
  }))
})

const goalRatio = computed(() => {
  const top = Math.max(props.goal * 1.35, ...props.days.map((d) => d.totalSeconds / 60))
  return props.goal / top
})
</script>

<template>
  <div role="img" :aria-label="`Minutes this week against a goal of ${goal} a day`">
    <div class="relative flex items-end justify-between gap-2" :style="{ height: `${height}px` }">
      <span
        class="border-edge ease-spring absolute inset-x-0 border-t border-dashed transition-[bottom] duration-700"
        :style="{ bottom: `${goalRatio * 100}%` }"
        aria-hidden="true"
      ></span>
      <div
        v-for="(bar, i) in bars"
        :key="bar.key"
        class="group flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1"
        :title="bar.title"
      >
        <span
          v-if="values"
          class="t-caption transition-colors group-hover:text-[var(--text-primary)]"
          >{{ bar.minutes || '' }}</span
        >
        <span
          class="bar ease-spring w-full max-w-7 origin-bottom transition-[height] duration-700"
          :class="bar.tone"
          :style="{
            height: bar.minutes ? `${bar.ratio * (values ? 82 : 100)}%` : '2px',
            animationDelay: `${i * 60}ms`,
          }"
        ></span>
      </div>
    </div>
    <div class="mt-1.5 flex justify-between gap-2" aria-hidden="true">
      <span v-for="bar in bars" :key="bar.key" class="t-caption flex-1 text-center">
        {{ bar.letter }}
      </span>
    </div>
  </div>
</template>

<style scoped>
.bar {
  animation: grow-up var(--dur-4) var(--ease-spring) both;
}
</style>
