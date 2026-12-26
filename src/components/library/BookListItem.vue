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
  <article
    class="hairline-b flex h-[5.625rem] items-center gap-4"
    @contextmenu.prevent="emit('open-menu', $event)"
  >
    <button
      type="button"
      class="row-link flex min-w-0 flex-1 items-center gap-4 text-left"
      :aria-label="`Open ${entry.book.title}`"
      @click="emit('select')"
    >
      <span class="block w-11 shrink-0"><BookCover :book="entry.book" size="xs" /></span>
      <span class="flex min-w-0 flex-1 flex-col gap-1">
        <span class="truncate font-medium">{{ entry.book.title }}</span>
        <span class="flex justify-between gap-3 text-[13px]">
          <span class="text-mute truncate">{{ entry.book.author ?? 'Unknown author' }}</span>
          <span class="flex shrink-0 items-center gap-1.5">
            <template v-if="focused">
              <span class="bg-signal h-1.5 w-1.5" aria-hidden="true"></span>Focus ·
            </template>
            {{ progressLabel(entry.progress) }}
          </span>
        </span>
        <TickBar :value="entry.progress" :height="6" />
      </span>
    </button>
    <button
      type="button"
      class="text-mute hover:text-ink h-11 w-8 shrink-0 text-right text-[15px] transition-colors"
      :aria-label="`Actions for ${entry.book.title}`"
      @click.stop="emit('open-menu', $event)"
    >
      ···
    </button>
  </article>
</template>
