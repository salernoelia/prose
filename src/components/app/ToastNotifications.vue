<script setup lang="ts">
/** Work in progress and failures, as ruled boxes above the navigation. */
import { computed } from 'vue'
import { TickBar } from '../ui'

const props = defineProps<{
  syncing: boolean
  progressMessage: string
  progressFraction: number
  importing: boolean
  importMessage: string
  importFraction: number
  lastFinishedResult: { success: boolean; message?: string } | null
}>()

const emit = defineEmits<{ (e: 'dismiss-sync'): void }>()

const tasks = computed(() =>
  [
    props.syncing && {
      key: 'sync',
      label: props.progressMessage || 'Syncing library...',
      fraction: props.progressFraction,
    },
    props.importing && {
      key: 'import',
      label: props.importMessage,
      fraction: props.importFraction,
    },
  ].filter((task) => !!task),
)
</script>

<template>
  <div
    class="pointer-events-none fixed bottom-[calc(var(--nav-height)+1rem)] left-1/2 z-50 flex w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 flex-col gap-2 md:bottom-6"
    aria-live="polite"
  >
    <TransitionGroup name="pop">
      <div
        v-for="task in tasks"
        :key="task.key"
        class="border-ink bg-page pointer-events-auto flex flex-col gap-2.5 border px-4 py-3 text-[13px]"
      >
        <div class="flex justify-between gap-3">
          <span class="min-w-0 truncate font-medium">{{ task.label }}</span>
          <span class="text-mute">{{ Math.round(task.fraction * 100) }}%</span>
        </div>
        <TickBar :value="task.fraction" tone="ink" :label="task.label" />
      </div>
      <div
        v-if="lastFinishedResult && !lastFinishedResult.success"
        key="error"
        class="border-ink bg-page pointer-events-auto flex items-center justify-between gap-3 border py-1 pr-3 pl-4 text-[13px]"
      >
        <span class="flex min-w-0 items-center gap-2.5 py-2">
          <span class="bg-signal h-2 w-2 shrink-0" aria-hidden="true"></span>
          <span class="min-w-0 font-medium break-words">
            Sync failed: {{ lastFinishedResult.message }}
          </span>
        </span>
        <button type="button" class="btn" @click="emit('dismiss-sync')">Dismiss</button>
      </div>
    </TransitionGroup>
  </div>
</template>
