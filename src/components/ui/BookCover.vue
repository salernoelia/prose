<script setup lang="ts">
/**
 * A flat, square-cornered cover. The embedded image when the book has one,
 * otherwise a typographic cover in black, white or grey, fixed by the book id.
 * Fills its parent's width at 2:3.
 */
import { computed, ref, watch } from 'vue'
import { useCovers } from '../../composables/useCovers'
import type { BookDto } from '../../ipc/types'

const props = withDefaults(defineProps<{ book: BookDto; size?: 'xs' | 'sm' | 'lg' }>(), {
  size: 'lg',
})

const { coverUrl } = useCovers()
const url = computed(() => coverUrl(props.book.cover))

const failed = ref(false)
const loaded = ref(false)
watch(url, () => {
  failed.value = false
  loaded.value = false
})

const VARIANTS = [
  'bg-[#0a0a0a] text-white border-[#2a2a2a]',
  'bg-white text-[#0a0a0a] border-[#c9c9c9]',
  'bg-[#d9d9d9] text-[#0a0a0a] border-[#d9d9d9]',
]

const variant = computed(() => {
  let hash = 0
  for (const char of props.book.id + props.book.title) hash = (hash * 31 + char.charCodeAt(0)) | 0
  return VARIANTS[Math.abs(hash) % VARIANTS.length]
})
</script>

<template>
  <div
    class="@container relative aspect-[2/3] w-full overflow-hidden border"
    :class="url && !failed ? 'border-line bg-card' : variant"
    :data-cover="book.id"
  >
    <img
      v-if="url && !failed"
      :src="url"
      alt=""
      class="h-full w-full object-cover transition-opacity duration-500"
      :class="loaded ? 'opacity-100' : 'opacity-0'"
      loading="lazy"
      decoding="async"
      @load="loaded = true"
      @error="failed = true"
    />
    <div
      v-else
      class="flex h-full flex-col justify-between"
      :class="size === 'xs' ? 'p-1' : 'p-[7cqw]'"
    >
      <span v-if="size === 'xs'" class="text-[9px] leading-none font-semibold">
        {{ book.title.charAt(0) }}
      </span>
      <template v-else>
        <span
          class="line-clamp-5 text-[max(10px,8cqw)] leading-[1.15] font-medium tracking-[-0.01em] break-words"
        >
          {{ book.title }}
        </span>
        <span class="truncate text-[max(9px,6cqw)]">{{ book.author }}</span>
      </template>
    </div>
  </div>
</template>
