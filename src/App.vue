<script setup lang="ts">
import { computed, ref, watch, watchEffect, onUnmounted, onMounted, type Component } from 'vue'
import { listen, type UnlistenFn } from '@tauri-apps/api/event'
import { useSettings } from './composables/useSettings'
import { useLibrary } from './composables/useLibrary'
import { useSync } from './composables/useSync'
import { useImport } from './composables/useImport'
import { useOnboarding } from './composables/useOnboarding'
import { prefersReducedMotion } from './composables/useMotion'
import HomeView from './views/HomeView.vue'
import SettingsView from './views/SettingsView.vue'
import LibraryView from './views/LibraryView.vue'
import ReaderView from './views/ReaderView.vue'
import StatsView from './views/StatsView.vue'
import OnboardingFlow from './views/OnboardingFlow.vue'
import AppNav, { type NavView } from './components/AppNav.vue'
import {
  DragDropOverlay,
  ClickZonePreviewOverlay,
  CoverFlight,
  ToastNotifications,
} from './components/app'
import type { BookDto } from './ipc/types'

const { theme, loaded, showClickZonePreview, clickZoneSize } = useSettings()
const { importing, importMessage, importFraction } = useLibrary()
const { syncing, progressMessage, progressFraction, lastFinishedResult, dismissSyncResult } =
  useSync()
const { importPaths } = useImport()
const { active: onboarding } = useOnboarding()

let syncErrorTimeout: ReturnType<typeof setTimeout> | null = null
watch(
  lastFinishedResult,
  (result) => {
    if (syncErrorTimeout) clearTimeout(syncErrorTimeout)
    syncErrorTimeout = null
    if (result && !result.success) {
      syncErrorTimeout = setTimeout(dismissSyncResult, 6000)
    }
  },
  { immediate: true },
)

const THEME_CLASSES: Record<string, string[]> = {
  light: [],
  paper: ['paper'],
  dark: ['dark'],
  oled: ['dark', 'oled'],
  night: ['dark', 'night'],
  sepia: ['sepia'],
  'sepia-dark': ['dark', 'sepia-dark'],
  eink: ['eink'],
  'eink-dark': ['dark', 'eink-dark'],
}

const ALL_THEME_CLASSES = [
  'dark',
  'sepia',
  'paper',
  'oled',
  'night',
  'sepia-dark',
  'eink',
  'eink-dark',
]

watchEffect(() => {
  if (!loaded.value) return

  const root = document.documentElement
  root.classList.remove(...ALL_THEME_CLASSES)
  root.classList.add(...(THEME_CLASSES[theme.value] ?? []))
})

export type ViewType = NavView | 'reader'

const currentView = ref<ViewType>('home')
const previousView = ref<NavView>('home')
const selectedBook = ref<BookDto | null>(null)
const libraryLayout = ref<'grid' | 'list'>('grid')

const VIEWS: Record<NavView, Component> = {
  home: HomeView,
  library: LibraryView,
  stats: StatsView,
  settings: SettingsView,
}

const navView = computed<NavView>(() =>
  currentView.value === 'reader' ? previousView.value : currentView.value,
)

function setView(view: ViewType) {
  if (currentView.value !== 'reader') previousView.value = currentView.value
  currentView.value = view
  if (view !== 'reader') selectedBook.value = null
}

const scroller = ref<HTMLElement | null>(null)

/** Each screen starts at its top: the scroll container is shared between them. */
function resetScroll() {
  if (scroller.value) scroller.value.scrollTop = 0
}

const flight = ref<{ book: BookDto; from: DOMRect } | null>(null)

function onSelectBook(book: BookDto) {
  const cover = document.querySelector(`[data-cover="${book.id}"]`)
  const from = cover?.getBoundingClientRect()
  if (from && from.width > 0 && !prefersReducedMotion()) flight.value = { book, from }
  selectedBook.value = book
  setView('reader')
}

const isDraggingOver = ref(false)
const isMac = ref(typeof navigator !== 'undefined' && /macintosh|mac os x/i.test(navigator.userAgent))
const unlisten: UnlistenFn[] = []

const acceptsDrop = () =>
  onboarding.value || currentView.value === 'home' || currentView.value === 'library'

onMounted(async () => {
  try {
    unlisten.push(
      await listen('tauri://drag-enter', () => {
        if (acceptsDrop()) isDraggingOver.value = true
      }),
      await listen('tauri://drag-leave', () => {
        isDraggingOver.value = false
      }),
      await listen<{ paths?: string[] }>('tauri://drag-drop', async (event) => {
        isDraggingOver.value = false
        if (acceptsDrop()) await importPaths(event.payload?.paths ?? [])
      }),
    )
  } catch (err) {
    console.error('Failed to setup drag & drop listeners in App:', err)
  }
})

onUnmounted(() => {
  if (syncErrorTimeout) clearTimeout(syncErrorTimeout)
  unlisten.forEach((stop) => stop())
})
</script>

<template>
  <div class="bg-page text-ink relative flex h-full flex-col overflow-hidden">
    <DragDropOverlay :visible="isDraggingOver" />

    <!-- The mac title bar is an overlay, so something has to stay draggable. -->
    <div
      v-if="isMac"
      data-tauri-drag-region
      class="fixed top-0 right-0 left-20 z-[9999] h-[22px] bg-[rgba(0,0,0,0.001)]"
    ></div>

    <Transition name="fade">
      <OnboardingFlow v-if="onboarding" />
    </Transition>

    <AppNav
      v-if="currentView !== 'reader' && !onboarding"
      :current-view="navView"
      :inset="isMac"
      @navigate="setView"
    />

    <main
      ref="scroller"
      class="min-h-0 w-full flex-1"
      :class="
        currentView === 'reader'
          ? 'overflow-hidden'
          : 'overflow-x-hidden overflow-y-auto pb-[var(--nav-height)] pointer-fine:[scrollbar-gutter:stable] md:pb-0'
      "
      :inert="onboarding"
      style="touch-action: pan-y; -webkit-overflow-scrolling: touch"
    >
      <Transition name="page" mode="out-in" @before-enter="resetScroll">
        <div
          v-if="currentView === 'reader' && selectedBook"
          :key="`reader-${selectedBook.id}`"
          class="h-full w-full"
        >
          <ReaderView :book="selectedBook" @back-to-library="setView(previousView)" />
        </div>
        <component
          :is="VIEWS[navView]"
          v-else
          :key="navView"
          v-model:layout="libraryLayout"
          @select-book="onSelectBook"
          @navigate="setView"
        />
      </Transition>
    </main>

    <ToastNotifications
      v-if="currentView !== 'reader'"
      :syncing="syncing"
      :progress-message="progressMessage"
      :progress-fraction="progressFraction"
      :importing="importing"
      :import-message="importMessage"
      :import-fraction="importFraction"
      :last-finished-result="lastFinishedResult"
      @dismiss-sync="dismissSyncResult"
    />

    <ClickZonePreviewOverlay :visible="showClickZonePreview" :click-zone-size="clickZoneSize" />

    <CoverFlight v-if="flight" :book="flight.book" :from="flight.from" @done="flight = null" />
  </div>
</template>
