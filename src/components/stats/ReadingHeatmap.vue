<script setup lang="ts">
/** Eighteen weeks of days; depth is minutes against the goal, the last seven in signal. */
import { computed } from 'vue'
import { dateToISO } from '../../composables/useReadingStats'
import { formatDay } from '../../lib/format'

const props = defineProps<{ secondsByDate: ReadonlyMap<string, number>; goal: number }>()

const WEEKS = 18

const weeks = computed(() => {
  const now = new Date()
  now.setHours(0, 0, 0, 0)
  const start = new Date(now)
  start.setDate(now.getDate() - ((now.getDay() + 6) % 7) - (WEEKS - 1) * 7)
  const recent = new Date(now)
  recent.setDate(now.getDate() - 6)

  return Array.from({ length: WEEKS }, (_, w) =>
    Array.from({ length: 7 }, (_, d) => {
      const date = new Date(start)
      date.setDate(start.getDate() + w * 7 + d)
      const minutes = Math.round((props.secondsByDate.get(dateToISO(date)) ?? 0) / 60)
      const level = minutes === 0 ? 0 : minutes >= props.goal ? 3 : minutes >= props.goal / 2 ? 2 : 1
      return {
        key: dateToISO(date),
        level,
        future: date > now,
        recent: date >= recent,
        title: `${formatDay(date.getTime())}, ${minutes} min`,
      }
    }),
  )
})

const shade = (level: number, recent: boolean) => {
  if (level === 0) return 'var(--bg-card)'
  const tone = recent ? 'var(--accent-color)' : 'var(--text-primary)'
  return `color-mix(in srgb, ${tone} ${[0, 26, 55, 100][level]}%, var(--bg-card))`
}
</script>

<template>
  <div>
    <div
      class="grid grid-flow-col gap-[3px]"
      :style="{ gridTemplateColumns: `repeat(${weeks.length}, minmax(0, 1fr))` }"
      role="img"
      aria-label="Reading days over the last eighteen weeks"
    >
      <div v-for="(week, w) in weeks" :key="w" class="column grid gap-[3px]" :style="{ '--i': w }">
        <span
          v-for="day in week"
          :key="day.key"
          class="cell aspect-square w-full"
          :class="day.future && 'invisible'"
          :style="{ background: shade(day.level, day.recent) }"
          :title="day.title"
        ></span>
      </div>
    </div>
    <div class="t-caption mt-2.5 flex items-center justify-between gap-3">
      <span>{{ WEEKS }} weeks, last 7 days in orange</span>
      <span class="flex items-center gap-1" aria-hidden="true">
        Less
        <span
          v-for="level in [0, 1, 2, 3]"
          :key="level"
          class="h-2 w-2"
          :style="{ background: shade(level, false) }"
        ></span>
        More
      </span>
    </div>
  </div>
</template>

<style scoped>
.column {
  animation: rise var(--dur-3) var(--ease-spring) both;
  animation-delay: calc(var(--i) * 28ms);
}

.cell {
  transition: transform var(--dur-2) var(--ease-spring);
}

.cell:hover {
  transform: scale(1.35);
}
</style>
