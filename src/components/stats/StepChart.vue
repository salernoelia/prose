<script setup lang="ts">
/**
 * Minutes per day (or week) as a stepped line with the goal dashed across it.
 * The line wipes in; pointing at it reads out any bucket.
 */
import { computed, ref } from 'vue'
import type { ChartPoint } from '../../composables/useReadingStats'
import { formatDay } from '../../lib/format'

const props = withDefaults(
  defineProps<{ points: ChartPoint[]; goal: number; height?: number }>(),
  { height: 128 },
)

const parse = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d).getTime()
}

/** The all-time series switches to week buckets on long histories. */
const weekly = computed(
  () =>
    props.points.length > 1 &&
    parse(props.points[1].date) - parse(props.points[0].date) > 36 * 3600 * 1000,
)

const goalLine = computed(() => props.goal * (weekly.value ? 7 : 1))
const minutes = computed(() => props.points.map((p) => Math.round(p.seconds / 60)))
const top = computed(() => Math.max(goalLine.value * 1.25, ...minutes.value))

const y = (value: number) => 98 - (value / top.value) * 94

const path = computed(() => {
  const count = minutes.value.length
  if (!count) return ''
  const step = 100 / count
  return minutes.value
    .map((value, i) => `${i === 0 ? 'M0' : ''} ${i === 0 ? y(value) : `V${y(value)}`} H${(i + 1) * step}`)
    .join(' ')
})

const hovered = ref<number | null>(null)

function onPointer(event: PointerEvent) {
  const box = (event.currentTarget as HTMLElement).getBoundingClientRect()
  const ratio = (event.clientX - box.left) / Math.max(box.width, 1)
  const index = Math.floor(ratio * props.points.length)
  hovered.value = Math.min(Math.max(index, 0), props.points.length - 1)
}

const active = computed(() => hovered.value ?? props.points.length - 1)

const dot = computed(() => ({
  left: `${((active.value + (hovered.value === null ? 1 : 0.5)) * 100) / Math.max(props.points.length, 1)}%`,
  top: `${y(minutes.value[active.value] ?? 0)}%`,
}))

const readout = computed(() => {
  if (hovered.value === null) {
    return `Dashed line: ${goalLine.value} min ${weekly.value ? 'a week' : 'goal'}`
  }
  const point = props.points[hovered.value]
  return `${formatDay(parse(point.date))}, ${minutes.value[hovered.value]} min`
})
</script>

<template>
  <div v-if="points.length">
    <div
      class="relative touch-pan-y"
      :style="{ height: `${height}px` }"
      role="img"
      :aria-label="`Reading time over the last ${points.length} ${weekly ? 'weeks' : 'days'}`"
      @pointermove="onPointer"
      @pointerdown="onPointer"
      @pointerleave="hovered = null"
    >
      <svg class="wipe h-full w-full overflow-visible" viewBox="0 0 100 100" preserveAspectRatio="none" :key="points.length">
        <line
          x1="0"
          x2="100"
          :y1="y(goalLine)"
          :y2="y(goalLine)"
          class="stroke-edge"
          stroke-dasharray="4 4"
          vector-effect="non-scaling-stroke"
        />
        <path
          :d="path"
          fill="none"
          class="stroke-ink"
          stroke-width="1.5"
          vector-effect="non-scaling-stroke"
        />
        <line x1="0" x2="100" y1="100" y2="100" class="stroke-line" vector-effect="non-scaling-stroke" />
      </svg>
      <span
        v-if="hovered !== null"
        class="bg-edge absolute inset-y-0 w-px -translate-x-1/2"
        :style="{ left: dot.left }"
        aria-hidden="true"
      ></span>
      <span
        class="dot bg-signal absolute h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full"
        :style="dot"
        aria-hidden="true"
      ></span>
    </div>
    <div class="t-caption mt-2 flex justify-between gap-2">
      <span>{{ formatDay(parse(points[0].date)) }}</span>
      <span class="truncate">{{ readout }}</span>
      <span>Today</span>
    </div>
  </div>
  <p v-else class="t-meta">Nothing recorded yet. Your first session draws the line.</p>
</template>

<style scoped>
.wipe {
  animation: wipe 1.1s var(--ease-out-soft) both;
}

.dot {
  animation: fade-in var(--dur-3) ease-out 0.9s both;
  transition:
    left var(--dur-2) var(--ease-spring),
    top var(--dur-2) var(--ease-spring);
}

@keyframes wipe {
  from {
    clip-path: inset(-10% 100% -10% 0);
  }
  to {
    clip-path: inset(-10% -3% -10% 0);
  }
}
</style>
