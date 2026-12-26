<script setup lang="ts">
import { computed, ref } from 'vue'
import Menu from 'primevue/menu'
import { TabRow } from '../ui'
import type { SortKey } from '../../ipc/types'

export type FilterMode = 'all' | 'reading' | 'read' | 'archived'

const props = defineProps<{
  search: string
  layout: 'grid' | 'list'
  filterMode: FilterMode
  sortKey: SortKey
  descending: boolean
}>()

const emit = defineEmits<{
  (e: 'update:search', value: string | null): void
  (e: 'update:layout', value: 'grid' | 'list'): void
  (e: 'update:filterMode', value: FilterMode): void
  (e: 'update:sortKey', value: SortKey): void
  (e: 'toggle-direction'): void
}>()

const FILTERS: { value: FilterMode; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'reading', label: 'Reading' },
  { value: 'read', label: 'Read' },
  { value: 'archived', label: 'Archived' },
]

const SORTS: { value: SortKey; label: string }[] = [
  { value: 'progress', label: 'Progress' },
  { value: 'last_read', label: 'Recent' },
  { value: 'title', label: 'Title' },
  { value: 'author', label: 'Author' },
]

const arrow = computed(() => (props.descending ? '↓' : '↑'))
const sortLabel = computed(() => SORTS.find((s) => s.value === props.sortKey)?.label ?? 'Sort')

/** Picking the current order again reverses it. */
const sortItems = computed(() =>
  SORTS.map((sort) => ({
    label: sort.label,
    current: sort.value === props.sortKey,
    command: () =>
      sort.value === props.sortKey ? emit('toggle-direction') : emit('update:sortKey', sort.value),
  })),
)

const sortMenu = ref<InstanceType<typeof Menu> | null>(null)
</script>

<template>
  <div class="flex flex-col px-6 pt-2 md:flex-row md:items-center md:gap-8 md:px-10 md:pt-0 md:hairline-b">
    <div class="hairline-b relative md:flex-1 md:border-b-0">
      <input
        :value="search"
        type="search"
        aria-label="Search by title or author"
        placeholder="Search title or author"
        class="h-13 w-full border-0 bg-transparent pr-14 text-[17px] outline-none md:h-18 md:text-xl [&::-webkit-search-cancel-button]:hidden"
        @input="(e) => emit('update:search', (e.target as HTMLInputElement).value || null)"
      />
      <Transition name="fade">
        <button
          v-if="search"
          type="button"
          class="btn text-mute absolute top-1/2 right-0 -translate-y-1/2"
          @click="emit('update:search', null)"
        >
          Clear
        </button>
      </Transition>
    </div>

    <TabRow
      class="hairline-b md:border-b-0 md:[--tab-h:4.5rem]"
      label="Filter"
      :model-value="filterMode"
      :options="FILTERS"
      @update:model-value="(value) => emit('update:filterMode', value)"
    />

    <span class="bg-line hidden h-6 w-px md:block" aria-hidden="true"></span>

    <div class="flex justify-between gap-6 md:justify-end">
      <button
        type="button"
        class="btn !justify-start"
        aria-haspopup="true"
        :aria-label="`Sort by ${sortLabel}, ${descending ? 'descending' : 'ascending'}`"
        @click="(event) => sortMenu?.toggle(event)"
      >
        {{ sortLabel }} {{ arrow }}
      </button>
      <div class="flex gap-4" role="group" aria-label="Layout">
        <button
          v-for="option in ['grid', 'list'] as const"
          :key="option"
          type="button"
          class="btn"
          :class="layout !== option && 'text-mute'"
          :aria-pressed="layout === option"
          @click="emit('update:layout', option)"
        >
          {{ option === 'grid' ? 'Grid' : 'List' }}
        </button>
      </div>
    </div>

    <Menu ref="sortMenu" :model="sortItems" popup class="min-w-44">
      <template #item="{ item, props: itemProps }">
        <a v-bind="itemProps.action" class="flex h-11 items-center justify-between gap-6 px-4">
          <span :class="item.current && 'font-semibold'">{{ item.label }}</span>
          <span v-if="item.current" aria-hidden="true">{{ arrow }}</span>
        </a>
      </template>
    </Menu>
  </div>
</template>
