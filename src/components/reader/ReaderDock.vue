<script setup lang="ts">
/**
 * The reading controls. Two rows under the page on phones, one bar on wider
 * screens. Hidden, only the percentage stays. ReaderView keeps the page clear of
 * this height, so anything added here must not add a row.
 */
import { TickBar } from '../ui'

defineProps<{
  visible: boolean
  progress: number
  canPrev: boolean
  canNext: boolean
  bookmarked: boolean
  hasToc: boolean
  canZoom: boolean
  canUndoJump: boolean
}>()

const emit = defineEmits<{
  (e: 'back'): void
  (e: 'toc'): void
  (e: 'annotations'): void
  (e: 'toggle-bookmark'): void
  (e: 'prev'): void
  (e: 'next'): void
  (e: 'undo-jump'): void
  (e: 'zoom-in'): void
  (e: 'zoom-out'): void
  (e: 'quick-settings'): void
  (e: 'show'): void
}>()
</script>

<template>
  <Transition name="sheet-up">
    <div
      v-if="visible"
      class="border-line bg-page fixed inset-x-0 bottom-0 z-40 border-t px-4 pb-[calc(0.25rem+env(safe-area-inset-bottom,0px))] md:px-10 md:py-4"
    >
      <div v-if="canZoom" class="flex items-center justify-end gap-2 px-2 md:bg-page md:border-line md:absolute md:right-10 md:bottom-full md:border md:border-b-0 md:px-4">
        <button type="button" class="btn text-[17px]" aria-label="Zoom out" @click="emit('zoom-out')">
          −
        </button>
        <span class="t-meta">Zoom</span>
        <button type="button" class="btn text-[17px]" aria-label="Zoom in" @click="emit('zoom-in')">
          +
        </button>
      </div>

      <div class="flex flex-wrap items-center justify-between md:flex-nowrap md:gap-6">
        <div class="order-1 flex w-full items-center gap-2 md:order-5 md:min-w-0 md:flex-1 md:gap-4">
          <button
            type="button"
            class="btn order-1 md:order-3"
            :disabled="!canPrev"
            aria-label="Previous page"
            @click="emit('prev')"
          >
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
              <path d="M12.5 4l-6 6 6 6" />
            </svg>
          </button>
          <button
            v-if="canUndoJump"
            type="button"
            class="btn order-2 min-w-0 flex-1 md:order-1"
            aria-label="Back to previous position"
            @click="emit('undo-jump')"
          >
            Back to where you were
          </button>
          <template v-else>
            <span class="t-label order-2 w-9">{{ progress }}%</span>
            <TickBar class="order-3 flex-1 md:order-1" :value="progress / 100" :count="60" :height="10" :width="1" />
          </template>
          <button
            type="button"
            class="btn order-4"
            :disabled="!canNext"
            aria-label="Next page"
            @click="emit('next')"
          >
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
              <path d="M7.5 4l6 6-6 6" />
            </svg>
          </button>
        </div>

        <button type="button" class="btn order-2 !justify-start md:order-1" aria-label="Back to Library" @click="emit('back')">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
            <path d="M17 10H3M9 4l-6 6 6 6" />
          </svg>
        </button>
        <button type="button" class="btn order-2" :disabled="!hasToc" @click="emit('toc')">Contents</button>
        <button type="button" class="btn order-3" :aria-pressed="bookmarked" aria-label="Toggle Bookmark" @click="emit('toggle-bookmark')">
          <span
            class="bg-signal ease-spring h-2 transition-all duration-300"
            :class="bookmarked ? 'w-2' : '-mr-2 w-0'"
            aria-hidden="true"
          ></span>
          {{ bookmarked ? 'Bookmarked' : 'Bookmark' }}
        </button>
        <button type="button" class="btn order-4" @click="emit('annotations')">Notes</button>
        <button type="button" class="btn order-6 !justify-end text-[17px]" aria-label="Appearance and typography" @click="emit('quick-settings')">
          Aa
        </button>
      </div>
    </div>
  </Transition>

  <Transition name="pop">
    <button
      v-if="!visible"
      type="button"
      class="t-caption fixed bottom-[calc(0.25rem+env(safe-area-inset-bottom,0px))] left-1/2 z-40 h-11 min-w-16 -translate-x-1/2"
      :aria-label="`Show controls, ${progress} percent read`"
      @click="emit('show')"
    >
      {{ progress }}%
    </button>
  </Transition>
</template>
