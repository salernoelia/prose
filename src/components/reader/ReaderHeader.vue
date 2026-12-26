<script setup lang="ts">
import type { BookDto } from '../../ipc/types'
import { shortAuthor } from '../../lib/format'

defineProps<{ book: BookDto }>()
</script>

<template>
  <header
    class="fade-in text-mute flex justify-between gap-4 overflow-hidden px-7 pt-[calc(0.75rem+env(safe-area-inset-top,0px))] pb-2 text-[11px] whitespace-nowrap select-none md:pt-8"
  >
    <span class="min-w-0 truncate">{{ book.title }}</span>
    <span class="shrink-0">{{ shortAuthor(book.author) }}</span>
  </header>
</template>
