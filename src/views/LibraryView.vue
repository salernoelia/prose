<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import DataView from 'primevue/dataview'
import { useLibrary } from '../composables/useLibrary'
import { useSync } from '../composables/useSync'
import { useSettings } from '../composables/useSettings'
import { useImport } from '../composables/useImport'
import { usePullToSync } from '../composables/usePullToSync'
import { PageHeader, SyncButton } from '../components/ui'
import {
  LibraryToolbar,
  BookActions,
  BookGridCard,
  BookListItem,
  LibraryPullToSync,
  type FilterMode,
} from '../components/library'
import type { BookDto, LibraryEntryDto } from '../ipc/types'

const emit = defineEmits<{ (e: 'select-book', book: BookDto): void }>()

const { entries, query, loaded, updateLibraryQuery } = useLibrary()
const { configured, syncing, triggerSync, refreshSyncConfig } = useSync()
const { focusBookId } = useSettings()
const { pickAndImport } = useImport()

const FILTER_MODE_KEY = 'prose.library.filterMode'
const loadFilterMode = (): FilterMode => {
  if (typeof localStorage === 'undefined') return 'all'
  const saved = localStorage.getItem(FILTER_MODE_KEY)
  return saved === 'reading' || saved === 'read' || saved === 'archived' ? saved : 'all'
}

const filterMode = ref<FilterMode>(loadFilterMode())
watch(filterMode, (mode) => {
  if (typeof localStorage !== 'undefined') localStorage.setItem(FILTER_MODE_KEY, mode)
})

const rootEl = ref<HTMLElement | null>(null)
const pullInitiated = ref(false)
const { pull, dragging, threshold } = usePullToSync(() => rootEl.value?.closest('main') ?? null, {
  enabled: () => configured.value && !syncing.value,
  onTrigger: () => {
    pullInitiated.value = true
    triggerSync()
  },
})

watch(syncing, (active) => {
  if (!active) pullInitiated.value = false
})

const pullActive = computed(() => syncing.value && pullInitiated.value)
const pullVisible = computed(() => pull.value > 0 || pullActive.value)
const pullProgress = computed(() => Math.min(pull.value / threshold, 1))
const pullIndicatorStyle = computed(() => {
  const travel = pullActive.value ? threshold : pull.value
  return {
    transform: `translateX(-50%) translateY(calc(${travel - 44}px + env(safe-area-inset-top, 0px)))`,
    opacity: pullActive.value ? 1 : pullProgress.value,
  }
})

const shown = computed(() => {
  if (filterMode.value === 'archived') return entries.value.filter((e) => e.archived)
  const shelf = entries.value.filter((e) => !e.archived)
  if (filterMode.value === 'reading') return shelf.filter((e) => e.progress > 0 && e.progress < 1)
  if (filterMode.value === 'read') return shelf.filter((e) => e.progress >= 1)
  return [...shelf]
})

const layout = defineModel<'grid' | 'list'>('layout', { default: 'grid' })
const actions = ref<InstanceType<typeof BookActions> | null>(null)
const openActions = (event: MouseEvent, entry: LibraryEntryDto) => actions.value?.open(event, entry)

onMounted(async () => {
  try {
    await refreshSyncConfig()
  } catch (err) {
    console.error('Failed to refresh sync status:', err)
  }
})

// The query is shared with Home and Stats, so a search must not outlive this screen.
onBeforeUnmount(() => {
  if (query.value.search) void updateLibraryQuery({ search: null })
})
</script>

<template>
  <div ref="rootEl" class="flex min-h-full flex-col">
    <LibraryPullToSync
      :visible="pullVisible"
      :dragging="dragging"
      :active="pullActive"
      :progress="pullProgress"
      :indicator-style="pullIndicatorStyle"
    />

    <PageHeader title="Library">
      <SyncButton />
      <button type="button" class="btn btn-solid" @click="pickAndImport">Import</button>
    </PageHeader>

    <LibraryToolbar
      :search="query.search || ''"
      :layout="layout"
      :filter-mode="filterMode"
      :sort-key="query.sort"
      :descending="query.descending"
      @update:search="(value) => updateLibraryQuery({ search: value })"
      @update:layout="(value) => (layout = value)"
      @update:filter-mode="(value) => (filterMode = value)"
      @update:sort-key="(value) => updateLibraryQuery({ sort: value })"
      @toggle-direction="updateLibraryQuery({ descending: !query.descending })"
    />

    <div
      v-if="!loaded"
      class="grid grid-cols-2 gap-x-4 gap-y-7 px-6 py-4 sm:grid-cols-3 md:grid-cols-4 md:px-10 lg:grid-cols-6"
    >
      <div
        v-for="i in 12"
        :key="i"
        class="bg-card aspect-[2/3] animate-[pulse-soft_1.4s_ease-in-out_infinite]"
        :style="{ animationDelay: `${i * 70}ms` }"
      ></div>
    </div>

    <div
      v-else-if="shown.length === 0"
      class="rise mx-auto flex w-full max-w-md flex-col items-start gap-6 px-6 py-12"
    >
      <p class="text-[28px] leading-[1.15] font-medium tracking-[-0.025em]">
        <template v-if="entries.length === 0 && !query.search">
          Your library is empty.
          <span class="text-mute">Import an EPUB or PDF and it stays on this device.</span>
        </template>
        <template v-else>
          Nothing here.
          <span class="text-mute">No book matches this search and filter.</span>
        </template>
      </p>
      <button
        v-if="entries.length === 0 && !query.search"
        type="button"
        class="btn btn-solid btn-lg w-full"
        @click="pickAndImport"
      >
        Import a book
      </button>
    </div>

    <DataView v-else :value="shown" :layout="layout" data-key="book.id" class="w-full">
      <template #grid="{ items }">
        <TransitionGroup
          name="shuffle"
          tag="div"
          class="grid grid-cols-2 gap-x-4 gap-y-7 px-6 py-4 sm:grid-cols-3 md:grid-cols-4 md:px-10 md:py-8 lg:grid-cols-6"
        >
          <BookGridCard
            v-for="(entry, i) in items as LibraryEntryDto[]"
            :key="entry.book.id"
            class="rise"
            :style="{ '--i': Math.min(i, 11) }"
            :entry="entry"
            :focused="entry.book.id === focusBookId"
            @select="emit('select-book', entry.book)"
            @open-menu="(event) => openActions(event, entry)"
          />
        </TransitionGroup>
      </template>

      <template #list="{ items }">
        <TransitionGroup name="shuffle" tag="div" class="flex flex-col px-6 md:px-10">
          <BookListItem
            v-for="(entry, i) in items as LibraryEntryDto[]"
            :key="entry.book.id"
            class="rise"
            :style="{ '--i': Math.min(i, 11) }"
            :entry="entry"
            :focused="entry.book.id === focusBookId"
            @select="emit('select-book', entry.book)"
            @open-menu="(event) => openActions(event, entry)"
          />
        </TransitionGroup>
      </template>
    </DataView>

    <BookActions ref="actions" />
  </div>
</template>
