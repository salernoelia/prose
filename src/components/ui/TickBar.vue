<script setup lang="ts">
/** Progress through one thing, drawn as lines. They draw in from the left. */
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    value: number
    count?: number
    height?: number
    width?: number
    tone?: 'signal' | 'ink'
    label?: string
  }>(),
  { count: 40, height: 12, width: 2, tone: 'signal', label: undefined },
)

const on = computed(() => Math.round(Math.min(Math.max(props.value, 0), 1) * props.count))
</script>

<template>
  <div
    class="flex items-end justify-between overflow-hidden"
    role="img"
    :aria-label="label ?? `${Math.round(value * 100)} percent`"
    :style="{ height: `${height}px` }"
  >
    <span
      v-for="i in count"
      :key="i"
      class="tick origin-bottom shrink-0"
      :class="i <= on ? (tone === 'ink' ? 'bg-ink' : 'bg-signal') : 'bg-edge'"
      :style="{ width: `${width}px`, height: `${height}px`, animationDelay: `${(i * 420) / count}ms` }"
    ></span>
  </div>
</template>

<style scoped>
.tick {
  animation: tick-in var(--dur-3) var(--ease-spring) both;
  transition: background-color var(--dur-2) ease-out;
}
</style>
