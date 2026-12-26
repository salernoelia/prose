<script setup lang="ts">
/** Four columns for the four parts of a day; the busiest one in ink. */
import { computed } from 'vue'
import { formatDuration } from '../../lib/format'
import { useArrived } from '../../composables/useMotion'

const props = defineProps<{
  parts: { id: string; label: string; seconds: number; sessionCount: number }[]
}>()

const arrived = useArrived()
const peak = computed(() => Math.max(...props.parts.map((p) => p.seconds), 1))
</script>

<template>
  <div class="grid grid-cols-4 items-end gap-0.5">
    <div
      v-for="(part, i) in parts"
      :key="part.id"
      class="group flex flex-col justify-end gap-2"
      :title="`${part.label}: ${part.sessionCount} sessions`"
    >
      <span
        class="ease-spring transition-[height] duration-1000"
        :class="part.seconds === peak ? 'bg-ink' : 'bg-edge group-hover:bg-ink'"
        :style="{
          height: arrived ? `${Math.max((part.seconds / peak) * 96, 2)}px` : '2px',
          transitionDelay: `${i * 90}ms`,
        }"
        aria-hidden="true"
      ></span>
      <span class="t-label">{{ formatDuration(part.seconds) }}</span>
      <span class="t-caption -mt-2">{{ part.label }}</span>
    </div>
  </div>
</template>
