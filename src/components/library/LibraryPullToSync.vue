<script setup lang="ts">
import type { CSSProperties } from 'vue'

defineProps<{
  visible: boolean
  dragging: boolean
  active: boolean
  progress: number
  indicatorStyle: CSSProperties | Record<string, string | number>
}>()
</script>

<template>
  <div
    v-show="visible"
    class="pointer-events-none fixed top-0 left-1/2 z-40"
    :class="dragging ? '' : 'ease-spring transition-all duration-300'"
    :style="indicatorStyle"
  >
    <div class="border-ink bg-page flex h-9 items-center rounded-full border px-4 text-[13px] font-medium whitespace-nowrap">
      <span :class="active && 'animate-[pulse-soft_1.2s_ease-in-out_infinite]'">
        {{ active ? 'Syncing' : progress >= 1 ? 'Release to sync' : 'Pull to sync' }}
      </span>
    </div>
  </div>
</template>
