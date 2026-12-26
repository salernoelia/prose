<script setup lang="ts">
import { computed, ref } from 'vue'
import { useReadingStats } from '../composables/useReadingStats'
import { useSettings } from '../composables/useSettings'
import { deleteSession } from '../stores/sessions'
import { BigNumber, FluteGoal, PageHeader, SectionBlock, TabRow } from '../components/ui'
import BookShares from '../components/stats/BookShares.vue'
import LibrarySpines from '../components/stats/LibrarySpines.vue'
import ReadingHeatmap from '../components/stats/ReadingHeatmap.vue'
import SessionHistory from '../components/stats/SessionHistory.vue'
import StepChart from '../components/stats/StepChart.vue'
import TimeOfDay from '../components/stats/TimeOfDay.vue'
import WeekBars from '../components/stats/WeekBars.vue'
import { formatDuration } from '../lib/format'
import { trendWord, weekWord } from '../lib/stats'
import { libraryState } from '../stores/library'
import type { BookDto } from '../ipc/types'

const emit = defineEmits<{ (e: 'select-book', book: BookDto): void }>()

const {
  totalBooks,
  booksFinished,
  booksInProgress,
  booksUnstarted,
  totalReadingSeconds,
  todaySeconds,
  thisWeekSeconds,
  currentStreak,
  bestStreak,
  weeklyActivity,
  sessionsByDate,
  enrichedBookActivity,
  timeOfDayDistribution,
  sessionHistory,
  getTrendPoints,
} = useReadingStats()
const { dailyGoal, focusBookId } = useSettings()

const entries = computed(() => libraryState.entries)

type Timeframe = '7d' | '30d' | '90d' | 'all'
const TIMEFRAMES: { value: Timeframe; label: string }[] = [
  { value: '7d', label: '7 days' },
  { value: '30d', label: '30 days' },
  { value: '90d', label: '90 days' },
  { value: 'all', label: 'All' },
]
const timeframe = ref<Timeframe>('30d')
const trend = computed(() => getTrendPoints(timeframe.value))

/** Minutes a day across the range, whatever size the buckets are. */
const trendMinutes = computed(() => {
  const days = Number.parseInt(timeframe.value) || Math.max(sessionsByDate.value.size, 1)
  const seconds =
    timeframe.value === 'all'
      ? totalReadingSeconds.value
      : trend.value.reduce((sum, p) => sum + p.seconds, 0)
  return seconds / 60 / days
})

const todayMinutes = computed(() => todaySeconds.value / 60)
const todayPercent = computed(() => Math.round((todayMinutes.value / dailyGoal.value) * 100))
const todayWord = computed(() =>
  todayPercent.value >= 100 ? 'Done' : todayPercent.value >= 50 ? 'On pace' : 'Open',
)

const daysMet = computed(
  () => weeklyActivity.value.filter((d) => d.totalSeconds >= dailyGoal.value * 60).length,
)
</script>

<template>
  <div class="flex min-h-full flex-col">
    <PageHeader title="Stats">
      <span v-if="totalReadingSeconds > 0" class="t-meta">
        {{ formatDuration(totalReadingSeconds) }} total
      </span>
    </PageHeader>

    <p
      v-if="totalBooks === 0"
      class="rise mx-auto w-full max-w-md px-6 py-12 text-[28px] leading-[1.15] font-medium tracking-[-0.025em]"
    >
      Nothing to measure yet.
      <span class="text-mute">Import a book and read; your statistics start here.</span>
    </p>

    <div v-else class="mx-auto flex w-full max-w-2xl flex-col lg:grid lg:max-w-none lg:grid-cols-3">
      <SectionBlock
        title="Today"
        :note="todayPercent >= 100 ? 'Goal met' : `${Math.ceil(dailyGoal - todayMinutes)} min to go`"
        class="rise lg:border-line order-1 lg:border-r"
      >
        <div class="mx-auto w-full max-w-[21rem]">
          <FluteGoal :minutes="todayMinutes" :goal="dailyGoal" />
        </div>
        <BigNumber :value="todayPercent" unit="%" :word="todayWord" />
      </SectionBlock>

      <SectionBlock title="Streak" class="rise order-2 lg:order-3" style="--i: 1">
        <BigNumber
          :value="currentStreak"
          :unit="currentStreak === 1 ? 'day' : 'days'"
          :word="`Best ${bestStreak}`"
          :size="72"
        />
        <ReadingHeatmap :seconds-by-date="sessionsByDate" :goal="dailyGoal" />
      </SectionBlock>

      <SectionBlock
        title="This week"
        :note="formatDuration(thisWeekSeconds)"
        class="rise lg:border-line order-3 lg:order-2 lg:border-r"
        style="--i: 2"
      >
        <p class="flex flex-col gap-0.5">
          <span class="t-label">{{ dailyGoal }} min a day, {{ weekWord(daysMet) }}</span>
          <span class="t-meta">Goal met {{ daysMet }} {{ daysMet === 1 ? 'time' : 'times' }}</span>
        </p>
        <WeekBars class="mt-auto" :days="weeklyActivity" :goal="dailyGoal" :height="140" />
      </SectionBlock>

      <SectionBlock title="Trend" class="rise lg:border-line order-4 lg:col-span-2 lg:border-r" style="--i: 3">
        <template #note>
          <BigNumber :value="trendMinutes" unit="min" :word="trendWord(trend.map((p) => p.seconds))" :size="28" />
        </template>
        <StepChart :points="trend" :goal="dailyGoal" :height="160" />
        <TabRow v-model="timeframe" :options="TIMEFRAMES" label="Range" />
      </SectionBlock>

      <SectionBlock title="Library" :note="`${totalBooks} ${totalBooks === 1 ? 'book' : 'books'}`" class="rise lg:border-line order-5 lg:order-6 lg:col-span-2 lg:border-r" style="--i: 4">
        <LibrarySpines :entries="entries" :focus-id="focusBookId" @select="(book) => emit('select-book', book)" />
        <p class="t-meta">
          {{ booksFinished }} read, {{ booksInProgress }} in progress, {{ booksUnstarted }} unread
        </p>
      </SectionBlock>

      <SectionBlock title="Books" class="rise order-6 lg:order-7" style="--i: 5">
        <BookShares :books="enrichedBookActivity" @select="(book) => emit('select-book', book)" />
      </SectionBlock>

      <SectionBlock title="Time of day" class="rise order-7 lg:order-5" style="--i: 5">
        <TimeOfDay class="mt-auto" :parts="timeOfDayDistribution" />
      </SectionBlock>

      <SectionBlock v-if="sessionHistory.length" title="History" class="rise order-8 !border-b-0 lg:col-span-3" style="--i: 6">
        <SessionHistory :sessions="sessionHistory" @delete-session="deleteSession" />
      </SectionBlock>
    </div>
  </div>
</template>
