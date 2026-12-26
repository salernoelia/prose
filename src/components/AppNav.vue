<script setup lang="ts">
/**
 * The one navigation. A bottom bar with a sliding signal mark on phones, a top bar
 * with the wordmark and the library actions from `md` up.
 */
import { computed } from 'vue'
import { useImport } from '../composables/useImport'
import { SyncButton, TabRow } from './ui'

export type NavView = 'home' | 'library' | 'stats' | 'settings'

const props = defineProps<{ currentView: NavView; inset?: boolean }>()
const emit = defineEmits<{ (e: 'navigate', view: NavView): void }>()

const { pickAndImport } = useImport()

const ITEMS: { value: NavView; label: string }[] = [
  { value: 'home', label: 'Home' },
  { value: 'library', label: 'Library' },
  { value: 'stats', label: 'Stats' },
  { value: 'settings', label: 'Settings' },
]

const index = computed(() => ITEMS.findIndex((item) => item.value === props.currentView))
</script>

<template>
  <header
    class="hairline-b hidden h-[calc(var(--top-bar-height)+env(safe-area-inset-top,0px))] pt-[env(safe-area-inset-top,0px)] shrink-0 items-center gap-10 px-10 md:flex"
    :class="inset && 'md:pl-24'"
    data-tauri-drag-region
  >
    <span class="text-xl font-semibold tracking-[-0.03em]" data-tauri-drag-region>Prose</span>
    <TabRow
      class="[--tab-h:calc(var(--top-bar-height)-1px)]"
      label="Sections"
      :model-value="currentView"
      :options="ITEMS"
      @update:model-value="(view) => emit('navigate', view)"
    />
    <div class="ml-auto flex items-center gap-3">
      <SyncButton />
      <button type="button" class="btn btn-solid" @click="pickAndImport">Import</button>
    </div>
  </header>

  <nav
    class="border-line bg-page fixed inset-x-0 bottom-0 z-40 border-t px-3 pb-[calc(1.25rem+env(safe-area-inset-bottom,0px))] md:hidden"
    aria-label="Sections"
  >
    <div class="relative grid grid-cols-4">
      <span
        class="ease-spring absolute -top-px left-0 flex w-1/4 justify-center transition-transform duration-500"
        :style="{ transform: `translateX(${Math.max(index, 0) * 100}%)` }"
        aria-hidden="true"
      >
        <span class="bg-signal h-0.5 w-6"></span>
      </span>
      <button
        v-for="item in ITEMS"
        :key="item.value"
        type="button"
        class="h-[52px] text-[13px] font-medium transition-[color,transform] duration-300 active:scale-95"
        :class="item.value === currentView ? 'text-ink' : 'text-mute'"
        :aria-current="item.value === currentView ? 'page' : undefined"
        @click="emit('navigate', item.value)"
      >
        {{ item.label }}
      </button>
    </div>
  </nav>
</template>
