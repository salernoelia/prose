<script setup lang="ts">
import type { TocItem } from '../../readers'

defineProps<{
  items: TocItem[]
  /** The chapter on screen, shown inverted. */
  current?: string | null
  /** Nesting depth, used only for indentation. */
  level?: number
}>()

const emit = defineEmits<{ (e: 'select', href: string): void }>()
</script>

<template>
  <ul class="flex flex-col">
    <li v-for="(item, index) in items" :key="item.href + ':' + index">
      <button
        type="button"
        class="row-link border-line flex min-h-12 w-full items-center gap-4 border-b py-2 pr-6 text-left"
        :class="item.href === current && 'bg-ink text-page'"
        :style="{ paddingLeft: `${1.5 + (level ?? 0) * 1.25}rem` }"
        :aria-current="item.href === current ? 'location' : undefined"
        @click="emit('select', item.href)"
      >
        <span v-if="!level" class="w-6 shrink-0 text-[13px] opacity-60">{{ index + 1 }}</span>
        <span class="min-w-0 flex-1" :class="level ? 'text-[13px]' : 'font-medium'">
          {{ item.label || 'Untitled chapter' }}
        </span>
      </button>
      <ReaderTocList
        v-if="item.subitems.length"
        :items="item.subitems"
        :current="current"
        :level="(level ?? 0) + 1"
        @select="emit('select', $event)"
      />
    </li>
  </ul>
</template>
