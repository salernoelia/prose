<script setup lang="ts">
/**
 * Today at a glance. The focus book comes first, then whatever was open most
 * recently. On wide screens the same sections settle into three columns.
 */
import { computed } from 'vue'
import { useLibrary } from '../composables/useLibrary'
import { useReadingStats } from '../composables/useReadingStats'
import { useSettings } from '../composables/useSettings'
import { useImport } from '../composables/useImport'
import {
  BigNumber,
  BookCover,
  FluteGoal,
  PageHeader,
  SectionBlock,
  SyncButton,
  TickBar,
} from '../components/ui'
import StepChart from '../components/stats/StepChart.vue'
import WeekBars from '../components/stats/WeekBars.vue'
import { formatDuration, progressLabel } from '../lib/format'
import { trendWord, weekWord } from '../lib/stats'
import type { BookDto, LibraryEntryDto } from '../ipc/types'

const emit = defineEmits<{
  (e: 'select-book', book: BookDto): void
  (e: 'navigate', view: 'library' | 'stats' | 'settings'): void
}>()

const { entries, loaded } = useLibrary()
const { dailyGoal, focusBookId } = useSettings()
const { pickAndImport } = useImport()
const {
  todaySeconds,
  thisWeekSeconds,
  currentStreak,
  bestStreak,
  weeklyActivity,
  bookActivity,
  booksFinished,
  booksInProgress,
  booksUnstarted,
  getTrendPoints,
} = useReadingStats()

const shelf = computed(() => entries.value.filter((e) => !e.archived))
const focus = computed(() => shelf.value.find((e) => e.book.id === focusBookId.value) ?? null)

/** Unfinished books, most recently opened first, without the focus book. */
const recent = computed(() =>
  shelf.value
    .filter((e) => e !== focus.value && e.progress < 1)
    .sort((a, b) => (b.lastRead ?? 0) - (a.lastRead ?? 0) || b.progress - a.progress),
)

const hero = computed<LibraryEntryDto | null>(
  () => focus.value ?? recent.value[0] ?? shelf.value[0] ?? null,
)
const rows = computed(() => recent.value.filter((e) => e !== hero.value).slice(0, 3))

const heroTitle = computed(() => {
  if (focus.value) return 'Focus book'
  const entry = hero.value
  return entry && (entry.lastRead || entry.progress > 0) ? 'Resume' : 'Start here'
})
const rowsTitle = computed(() =>
  rows.value.some((e) => e.progress > 0) ? 'Continue reading' : 'Up next',
)

const heroTime = computed(() => {
  const activity = bookActivity.value.find((b) => b.bookId === hero.value?.book.id)
  return activity ? `${formatDuration(activity.totalSeconds)} read` : ''
})

const todayMinutes = computed(() => todaySeconds.value / 60)

const daysMet = computed(
  () => weeklyActivity.value.filter((d) => d.totalSeconds >= dailyGoal.value * 60).length,
)

const lastSevenDays = computed(() =>
  getTrendPoints('7d').map((p) => ({ date: p.date, read: p.seconds > 0 })),
)

const trend = computed(() => getTrendPoints('30d'))
const trendMinutes = computed(
  () => trend.value.reduce((sum, p) => sum + p.seconds, 0) / 60 / trend.value.length,
)
</script>

<template>
  <div class="flex min-h-full flex-col">
    <PageHeader title="Home"><SyncButton /></PageHeader>

    <template v-if="!loaded"></template>

    <div
      v-else-if="shelf.length === 0"
      class="mx-auto flex w-full max-w-md flex-col justify-center gap-8 px-6 py-10 md:flex-1"
    >
      <div class="rise">
        <FluteGoal :minutes="todayMinutes" :goal="dailyGoal" :note="`goal ${dailyGoal}`" />
      </div>
      <p class="rise text-[28px] leading-[1.15] font-medium tracking-[-0.025em]" style="--i: 1">
        {{ entries.length ? 'Nothing on the shelf.' : 'Your library is empty.' }}
        <span class="text-mute">Import an EPUB or PDF and it stays on this device.</span>
      </p>
      <button type="button" class="rise btn btn-solid btn-lg w-full" style="--i: 2" @click="pickAndImport">
        Import a book
      </button>
    </div>

    <div
      v-else
      class="mx-auto grid w-full max-w-2xl grid-cols-2 content-start lg:max-w-none lg:flex-1 lg:grid-cols-[280px_minmax(0,1fr)_260px] lg:content-stretch xl:grid-cols-[360px_minmax(0,1fr)_320px]"
    >
      <div class="contents lg:border-line lg:flex lg:flex-col lg:border-r">
        <SectionBlock title="Today" class="rise order-1 col-span-2">
          <div class="mx-auto w-full max-w-[21rem]">
            <FluteGoal :minutes="todayMinutes" :goal="dailyGoal" />
          </div>
        </SectionBlock>

        <button
          type="button"
          class="rise order-3 flex flex-col gap-3 border-b border-line px-6 py-4 text-left transition-opacity hover:opacity-70"
          style="--i: 2"
          aria-label="Open statistics, this week"
          @click="emit('navigate', 'stats')"
        >
          <span class="t-label">This week</span>
          <WeekBars :days="weeklyActivity" :goal="dailyGoal" :height="44" :values="false" />
          <BigNumber
            :value="thisWeekSeconds / 3600"
            :decimals="1"
            unit="h"
            :word="weekWord(daysMet)"
            :size="36"
          />
        </button>
      </div>

      <div class="contents lg:flex lg:min-w-0 lg:flex-col">
        <section v-if="hero" class="rise section order-4 col-span-2 lg:py-8 xl:px-10" style="--i: 3">
          <h2 class="t-heading flex items-center gap-2.5">
            <span v-if="focus" class="bg-signal h-2 w-2 shrink-0" aria-hidden="true"></span>
            {{ heroTitle }}
          </h2>
          <button
            type="button"
            class="group flex w-full items-stretch gap-5 text-left xl:gap-10"
            @click="emit('select-book', hero.book)"
          >
            <span class="ease-spring block w-22 shrink-0 transition-transform duration-500 group-hover:-translate-y-1.5 group-active:scale-[0.98] lg:w-32 xl:w-[200px]">
              <BookCover :book="hero.book" />
            </span>
            <span class="flex min-w-0 flex-1 flex-col justify-between gap-3">
              <span class="flex min-w-0 flex-col gap-1.5">
                <span class="line-clamp-3 text-2xl leading-[1.12] font-medium tracking-[-0.025em] xl:text-[40px]">
                  {{ hero.book.title }}
                </span>
                <span class="t-meta truncate">{{ hero.book.author ?? 'Unknown author' }}</span>
              </span>
              <span class="flex flex-col gap-2">
                <TickBar :value="hero.progress" />
                <span class="flex justify-between gap-3 text-[13px]">
                  <span class="font-medium">
                    {{ hero.progress > 0 ? progressLabel(hero.progress) : 'Not started' }}
                  </span>
                  <span class="text-mute truncate">{{ heroTime }}</span>
                </span>
              </span>
            </span>
          </button>
        </section>

        <SectionBlock v-if="rows.length" :title="rowsTitle" class="rise order-5 col-span-2 lg:!border-b-0 lg:py-8 xl:px-10" style="--i: 4">
          <template #note>
            <button type="button" class="btn text-mute -my-3" @click="emit('navigate', 'library')">
              All books
            </button>
          </template>
          <ul class="-mt-2 flex flex-col">
            <li v-for="entry in rows" :key="entry.book.id" class="border-line border-b last:border-b-0">
              <button
                type="button"
                class="row-link flex h-16 w-full items-center gap-4 text-left lg:h-18"
                @click="emit('select-book', entry.book)"
              >
                <span class="block w-7 shrink-0"><BookCover :book="entry.book" size="xs" /></span>
                <span class="flex min-w-0 flex-1 flex-col">
                  <span class="truncate text-[15px] font-medium">{{ entry.book.title }}</span>
                  <span class="t-meta truncate">{{ entry.book.author ?? 'Unknown author' }}</span>
                </span>
                <span class="text-[13px]">{{ progressLabel(entry.progress) }}</span>
              </button>
            </li>
          </ul>
        </SectionBlock>
      </div>

      <div class="contents lg:border-line lg:flex lg:flex-col lg:border-l">
        <button
          type="button"
          class="rise order-2 flex flex-col justify-between gap-3 border-r border-b border-line px-6 py-4 text-left transition-opacity hover:opacity-70 lg:border-r-0 lg:py-6"
          style="--i: 1"
          aria-label="Open statistics, streak"
          @click="emit('navigate', 'stats')"
        >
          <span class="t-label">Streak</span>
          <span class="flex gap-1.5" aria-hidden="true">
            <span
              v-for="(day, i) in lastSevenDays"
              :key="day.date"
              class="rise h-3 w-3"
              :class="day.read ? 'bg-signal' : 'bg-card'"
              :style="{ '--i': i + 3 }"
            ></span>
          </span>
          <BigNumber
            :value="currentStreak"
            :unit="currentStreak === 1 ? 'day' : 'days'"
            :word="`Best ${bestStreak}`"
            :size="36"
          />
        </button>

        <SectionBlock title="Trend" note="30 days" class="rise !hidden lg:order-3 lg:!flex" style="--i: 3">
          <BigNumber :value="trendMinutes" unit="min" :word="trendWord(trend.map((p) => p.seconds))" />
          <StepChart :points="trend" :goal="dailyGoal" :height="96" />
        </SectionBlock>

        <SectionBlock title="Library" class="rise !hidden lg:order-4 lg:!flex lg:!border-b-0" style="--i: 4">
          <dl class="grid grid-cols-3 gap-3">
            <div
              v-for="stat in [
                { label: 'Read', value: booksFinished },
                { label: 'Reading', value: booksInProgress },
                { label: 'Unread', value: booksUnstarted },
              ]"
              :key="stat.label"
              class="flex flex-col gap-1"
            >
              <dt class="t-caption order-2">{{ stat.label }}</dt>
              <dd class="m-0"><BigNumber :value="stat.value" :size="64" /></dd>
            </div>
          </dl>
        </SectionBlock>
      </div>
    </div>
  </div>
</template>
