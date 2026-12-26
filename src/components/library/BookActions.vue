<script setup lang="ts">
/**
 * What can be done with one book: a bottom sheet on phones, a menu at the
 * pointer on wider screens, and the confirmation before deleting.
 */
import { computed, ref } from 'vue'
import Dialog from 'primevue/dialog'
import Drawer from 'primevue/drawer'
import Menu from 'primevue/menu'
import { BookCover } from '../ui'
import { useLibrary } from '../../composables/useLibrary'
import { useSettings } from '../../composables/useSettings'
import type { BookDto, LibraryEntryDto } from '../../ipc/types'

const { removeBook, setBookArchived } = useLibrary()
const { focusBookId } = useSettings()

const entry = ref<LibraryEntryDto | null>(null)
const sheetOpen = ref(false)
const menu = ref<InstanceType<typeof Menu> | null>(null)
const doomed = ref<BookDto | null>(null)
const confirmOpen = ref(false)

const isFocus = computed(() => entry.value?.book.id === focusBookId.value)

const actions = computed(() => {
  const current = entry.value
  if (!current) return []
  return [
    {
      label: isFocus.value ? 'Remove focus' : 'Set as focus book',
      hint: isFocus.value ? '' : 'First on Home',
      signal: true,
      command: () => (focusBookId.value = isFocus.value ? null : current.book.id),
    },
    {
      label: current.archived ? 'Unarchive' : 'Archive',
      hint: '',
      signal: false,
      command: () => void setBookArchived(current.book.id, !current.archived),
    },
    {
      label: 'Delete from library',
      hint: '',
      signal: false,
      command: () => {
        doomed.value = current.book
        confirmOpen.value = true
      },
    },
  ]
})

function open(event: MouseEvent, target: LibraryEntryDto) {
  entry.value = target
  if (window.matchMedia?.('(min-width: 768px)').matches) menu.value?.show(event)
  else sheetOpen.value = true
}

function run(command: () => void) {
  sheetOpen.value = false
  command()
}

async function confirmDelete() {
  const book = doomed.value
  if (!book) return
  if (focusBookId.value === book.id) focusBookId.value = null
  await removeBook(book.id)
  confirmOpen.value = false
}

defineExpose({ open })
</script>

<template>
  <Drawer v-model:visible="sheetOpen" position="bottom">
    <template #container>
      <div v-if="entry" class="pb-[env(safe-area-inset-bottom,0px)]">
        <div class="hairline-b flex items-center gap-4 px-6 py-4">
          <span class="block w-10 shrink-0"><BookCover :book="entry.book" size="xs" /></span>
          <div class="flex min-w-0 flex-col">
            <span class="truncate font-medium">{{ entry.book.title }}</span>
            <span class="t-meta truncate">{{ entry.book.author }}</span>
          </div>
        </div>
        <button
          v-for="(action, i) in actions"
          :key="action.label"
          type="button"
          class="rise border-line flex h-14 w-full items-center gap-3 border-b px-6 text-left last:border-b-0 active:bg-card"
          :style="{ '--i': i }"
          @click="run(action.command)"
        >
          <span v-if="action.signal" class="bg-signal h-2 w-2 shrink-0" aria-hidden="true"></span>
          <span class="flex-1 font-medium">{{ action.label }}</span>
          <span v-if="action.hint" class="t-meta">{{ action.hint }}</span>
        </button>
      </div>
    </template>
  </Drawer>

  <Menu ref="menu" :model="actions" popup class="min-w-60">
    <template #item="{ item, props: itemProps }">
      <a v-bind="itemProps.action" class="flex h-11 items-center gap-2.5 px-4">
        <span v-if="item.signal" class="bg-signal h-1.5 w-1.5 shrink-0" aria-hidden="true"></span>
        <span class="flex-1">{{ item.label }}</span>
        <span v-if="item.hint" class="t-caption">{{ item.hint }}</span>
      </a>
    </template>
  </Menu>

  <Dialog
    v-model:visible="confirmOpen"
    modal
    :show-header="false"
    :style="{ width: '22.5rem', maxWidth: 'calc(100vw - 3rem)' }"
    :pt="{ content: { class: '!p-0' } }"
  >
    <div class="border-ink bg-page text-ink flex flex-col gap-6 border p-6">
      <div class="flex flex-col gap-2">
        <h2 class="t-heading">Delete {{ doomed?.title }}?</h2>
        <p class="t-meta">
          Its bookmarks, highlights and reading history on this device go with it.
        </p>
      </div>
      <div class="flex justify-end gap-3">
        <button type="button" class="btn btn-line" @click="confirmOpen = false">Cancel</button>
        <button type="button" class="btn btn-solid" @click="confirmDelete">Delete</button>
      </div>
    </div>
  </Dialog>
</template>
