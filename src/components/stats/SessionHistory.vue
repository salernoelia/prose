<script setup lang="ts">
/** Every recorded session, newest first. Deleting takes a second press. */
import { computed, onUnmounted, ref } from 'vue'
import { formatDuration, formatMoment } from '../../lib/format'
import type { SessionEntry } from '../../composables/useReadingStats'

const props = defineProps<{ sessions: SessionEntry[] }>()
const emit = defineEmits<{ (e: 'delete-session', id: string): void }>()

const PAGE = 6
const limit = ref(PAGE)
const shown = computed(() => props.sessions.slice(0, limit.value))

const armed = ref<string | null>(null)
let timer: ReturnType<typeof setTimeout> | null = null

function onDelete(id: string) {
  if (timer) clearTimeout(timer)
  if (armed.value === id) {
    armed.value = null
    emit('delete-session', id)
    return
  }
  armed.value = id
  timer = setTimeout(() => (armed.value = null), 3000)
}

onUnmounted(() => {
  if (timer) clearTimeout(timer)
})
</script>

<template>
  <div class="flex flex-col gap-3">
    <TransitionGroup name="shuffle" tag="ul" class="flex flex-col">
      <li v-for="session in shown" :key="session.id" class="border-line flex h-14 items-center gap-3 border-t">
        <div class="flex min-w-0 flex-1 flex-col">
          <span class="t-label truncate">{{ session.bookTitle }}</span>
          <span class="t-caption">{{ formatMoment(session.startedAt) }}</span>
        </div>
        <span class="text-[13px]">{{ formatDuration(session.durationSeconds) }}</span>
        <button
          type="button"
          class="btn min-w-16 !justify-end"
          :class="armed === session.id ? 'text-ink font-semibold' : 'text-mute'"
          :aria-label="armed === session.id ? 'Confirm delete session' : 'Delete session'"
          @click="onDelete(session.id)"
        >
          {{ armed === session.id ? 'Confirm' : 'Delete' }}
        </button>
      </li>
    </TransitionGroup>
    <button v-if="sessions.length > limit" type="button" class="btn self-start" @click="limit += PAGE * 3">
      Show more
    </button>
  </div>
</template>
