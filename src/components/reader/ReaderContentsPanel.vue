<script lang="ts">
export type ContentsTab = 'contents' | 'bookmarks' | 'highlights'
</script>

<script setup lang="ts">
/** Contents, bookmarks and notes: a full screen on phones, a side panel beyond. */
import { computed, nextTick, ref, watch } from 'vue'
import Drawer from 'primevue/drawer'
import { TabRow } from '../ui'
import ReaderChapterMap from './ReaderChapterMap.vue'
import ReaderTocList from './ReaderTocList.vue'
import { chapterAt, type ChapterMark, type TocItem } from '../../readers'
import type { BookmarkDto, HighlightDto } from '../../ipc/types'
import { formatDay } from '../../lib/format'

const props = withDefaults(
  defineProps<{
    visible: boolean
    initialTab?: ContentsTab
    tocItems?: TocItem[]
    chapters?: ChapterMark[]
    chapterHref?: string | null
    progression?: number
    timeRead?: string
    bookmarks?: BookmarkDto[]
    highlights?: HighlightDto[]
  }>(),
  {
    initialTab: 'contents',
    tocItems: () => [],
    chapters: () => [],
    chapterHref: null,
    progression: 0,
    timeRead: '',
    bookmarks: () => [],
    highlights: () => [],
  },
)

const emit = defineEmits<{
  (e: 'update:visible', value: boolean): void
  (e: 'select-toc', href: string): void
  (e: 'select-bookmark', bookmark: BookmarkDto): void
  (e: 'delete-bookmark', id: string): void
  (e: 'select-highlight', highlight: HighlightDto): void
  (e: 'delete-highlight', id: string): void
}>()

const activeTab = ref<ContentsTab>(props.initialTab)
const search = ref('')
const body = ref<HTMLElement | null>(null)

const tabs = computed(() => {
  const count = (label: string, n: number) => (n ? `${label} ${n}` : label)
  return [
    { value: 'contents' as const, label: 'Contents' },
    { value: 'bookmarks' as const, label: count('Bookmarks', props.bookmarks.length) },
    { value: 'highlights' as const, label: count('Notes', props.highlights.length) },
  ]
})

const current = computed(() => chapterAt(props.chapters, props.progression, props.chapterHref))
const currentHref = computed(() => props.chapters[current.value]?.href ?? props.chapterHref)

const chapterName = (progression: number) =>
  props.chapters[chapterAt(props.chapters, progression)]?.label ?? 'Front matter'

const percent = (progression: number) => `${Math.round(progression * 100)}%`

// Each opening starts on the requested tab, unfiltered, at the current chapter.
watch(
  () => props.visible,
  async (visible) => {
    if (!visible) return
    activeTab.value = props.initialTab
    search.value = ''
    await nextTick()
    setTimeout(() => {
      body.value?.querySelector('[aria-current]')?.scrollIntoView({ block: 'center' })
    }, 60)
  },
)

function copyText(text: string) {
  if (text && navigator.clipboard) void navigator.clipboard.writeText(text)
}

function filterToc(items: TocItem[], query: string): TocItem[] {
  return items.flatMap((item) => {
    const subitems = filterToc(item.subitems, query)
    const matches = item.label.toLowerCase().includes(query)
    return matches || subitems.length ? [{ ...item, subitems }] : []
  })
}

const query = computed(() => search.value.trim().toLowerCase())
const shownToc = computed(() =>
  query.value ? filterToc(props.tocItems, query.value) : props.tocItems,
)
const shownBookmarks = computed(() =>
  props.bookmarks.filter(
    (b) =>
      !query.value ||
      `${percent(b.locator.progression)} ${chapterName(b.locator.progression)}`
        .toLowerCase()
        .includes(query.value),
  ),
)
const shownHighlights = computed(() =>
  props.highlights.filter((h) => !query.value || h.text.toLowerCase().includes(query.value)),
)

const placeholder = computed(
  () =>
    ({
      contents: 'Filter chapters',
      bookmarks: 'Filter bookmarks',
      highlights: 'Search notes',
    })[activeTab.value],
)

function close() {
  emit('update:visible', false)
}

function selectToc(href: string) {
  emit('select-toc', href)
  close()
}
</script>

<template>
  <Drawer
    :visible="visible"
    position="right"
    class="!w-full md:!w-[26rem]"
    @update:visible="emit('update:visible', $event)"
  >
    <template #container="{ closeCallback }">
      <div class="bg-page text-ink flex h-full flex-col">
        <header class="hairline-b flex flex-col gap-3 px-6 pt-[calc(1.25rem+env(safe-area-inset-top,0px))]">
          <div class="flex items-center justify-between gap-3">
            <h2 class="text-2xl font-medium tracking-[-0.025em]">
              {{ activeTab === 'contents' ? 'Contents' : activeTab === 'bookmarks' ? 'Bookmarks' : 'Notes' }}
            </h2>
            <button type="button" class="btn" @click="closeCallback">Close</button>
          </div>
          <TabRow v-model="activeTab" :options="tabs" label="Panel" />
        </header>

        <div class="hairline-b flex flex-col gap-3 px-6 py-3">
          <ReaderChapterMap
            v-if="activeTab === 'contents' && chapters.length > 1"
            :chapters="chapters"
            :current="current"
            :progression="progression"
            :time-read="timeRead"
            @select="selectToc"
          />
          <input v-model="search" type="search" class="field text-[15px]" :aria-label="placeholder" :placeholder="placeholder" />
        </div>

        <div ref="body" class="flex-1 overflow-y-auto pb-[calc(1.5rem+env(safe-area-inset-bottom,0px))]">
          <Transition name="page" mode="out-in">
            <div v-if="activeTab === 'contents'" key="contents">
              <ReaderTocList v-if="shownToc.length" :items="shownToc" :current="currentHref" @select="selectToc" />
              <p v-else class="t-meta px-6 py-10">No chapters found.</p>
            </div>

            <div v-else-if="activeTab === 'bookmarks'" key="bookmarks">
              <TransitionGroup v-if="shownBookmarks.length" name="shuffle" tag="ul">
                <li v-for="bookmark in shownBookmarks" :key="bookmark.id" class="hairline-b flex h-22 items-center gap-3 pr-4 pl-6">
                  <button type="button" class="row-link flex min-w-0 flex-1 items-center gap-5 self-stretch text-left" @click="emit('select-bookmark', bookmark)">
                    <span class="t-num w-18 shrink-0 text-[32px]">{{ percent(bookmark.locator.progression) }}</span>
                    <span class="flex min-w-0 flex-col">
                      <span class="t-label truncate">{{ chapterName(bookmark.locator.progression) }}</span>
                      <span class="t-caption">{{ formatDay(bookmark.createdAt) }}</span>
                    </span>
                  </button>
                  <button type="button" class="btn text-mute" aria-label="Delete bookmark" @click="emit('delete-bookmark', bookmark.id)">
                    Delete
                  </button>
                </li>
              </TransitionGroup>
              <p v-else class="px-6 py-10 text-xl leading-snug font-medium">
                No bookmarks.
                <span class="text-mute">Press Bookmark while reading to keep your place.</span>
              </p>
            </div>

            <div v-else key="highlights">
              <TransitionGroup v-if="shownHighlights.length" name="shuffle" tag="ul">
                <li v-for="highlight in shownHighlights" :key="highlight.id" class="hairline-b flex flex-col gap-2 px-6 pt-5 pb-2">
                  <button type="button" class="row-link border-signal border-l-2 pl-4 text-left font-serif text-[15px] leading-relaxed" @click="emit('select-highlight', highlight)">
                    <span class="line-clamp-5">{{ highlight.text }}</span>
                  </button>
                  <div class="flex items-center justify-between gap-3">
                    <span class="t-caption">{{ percent(highlight.locator.progression) }} · {{ formatDay(highlight.createdAt) }}</span>
                    <span class="flex gap-4">
                      <button type="button" class="btn" aria-label="Copy quote" @click="copyText(highlight.text)">Copy</button>
                      <button type="button" class="btn text-mute" aria-label="Delete highlight" @click="emit('delete-highlight', highlight.id)">Delete</button>
                    </span>
                  </div>
                </li>
              </TransitionGroup>
              <p v-else class="px-6 py-10 text-xl leading-snug font-medium">
                No notes yet.
                <span class="text-mute">Select text while reading to highlight it.</span>
              </p>
            </div>
          </Transition>
        </div>
      </div>
    </template>
  </Drawer>
</template>
