/**
 * Whether the first-run setup is showing. It opens once, for an empty library,
 * and can be run again from Settings. A device preference, not synced.
 */
import { computed, ref, watch } from 'vue'
import { libraryState, initLibraryStore } from '../stores/library'

const DONE_KEY = 'prose.setup.done'

function isDone(): boolean {
  try {
    return localStorage.getItem(DONE_KEY) === '1'
  } catch {
    return true
  }
}

const open = ref(false)

export function useOnboarding() {
  initLibraryStore()

  if (!open.value && !isDone()) {
    const stop = watch(
      () => libraryState.loaded,
      (loaded) => {
        if (!loaded) return
        if (libraryState.entries.length === 0) open.value = true
        // An existing library has no use for first-run setup.
        else finish()
        queueMicrotask(() => stop())
      },
      { immediate: true },
    )
  }

  function finish(): void {
    open.value = false
    try {
      localStorage.setItem(DONE_KEY, '1')
    } catch {
      // Storage can be unavailable; setup then simply shows again next time.
    }
  }

  function restart(): void {
    open.value = true
  }

  return { active: computed(() => open.value), finish, restart }
}
