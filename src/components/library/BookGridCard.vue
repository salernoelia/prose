<script setup lang="ts">
import { BookCover, TickBar } from '../ui'
import { progressLabel } from '../../lib/format'
import type { LibraryEntryDto } from '../../ipc/types'

defineProps<{ entry: LibraryEntryDto; focused?: boolean }>()

const emit = defineEmits<{
  (e: 'select'): void
  (e: 'open-menu', event: MouseEvent): void
}>()
</script>

<template>
  <article class="flex min-w-0 flex-col gap-2" @contextmenu.prevent="emit('open-menu', $event)">
    <button
      type="button"
      class="ease-spring block w-full text-left transition-transform duration-500 hover:-translate-y-1.5 active:scale-[0.98]"
      :aria-label="`Open ${entry.book.title}`"
      @click="emit('select')"
    >
      <BookCover :book="entry.book" />
    </button>
    <TickBar :value="entry.progress" :count="30" :height="6" />
    <div class="flex items-start justify-between gap-2">
      <div class="flex min-w-0 flex-col">
        <span class="t-label truncate" :title="entry.book.title">{{ entry.book.title }}</span>
        <span class="t-meta flex items-center gap-1.5 truncate">
          <template v-if="focused">
            <span class="bg-signal h-1.5 w-1.5 shrink-0" aria-hidden="true"></span>Focus ·
          </template>
          {{ progressLabel(entry.progress) }}
        </span>
      </div>
      <button
        type="button"
        class="text-mute hover:text-ink -mt-2 -mr-3 h-11 w-11 shrink-0 text-[15px] transition-colors"
        :aria-label="`Actions for ${entry.book.title}`"
        @click.stop="emit('open-menu', $event)"
      >
        ···
      </button>
    </div>
  </article>
</template>
