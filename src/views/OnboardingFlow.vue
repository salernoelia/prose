<script setup lang="ts">
/**
 * First run: welcome, four short steps, a summary. Every choice writes straight
 * through the same settings and library paths the app uses, so leaving early
 * keeps whatever was already done.
 */
import { computed, ref } from 'vue'
import { useLibrary } from '../composables/useLibrary'
import { useSettings } from '../composables/useSettings'
import { useImport } from '../composables/useImport'
import { useSyncForm } from '../composables/useSyncForm'
import { useOnboarding } from '../composables/useOnboarding'
import {
  AppSlider,
  BookCover,
  FluteGoal,
  SegmentedControl,
  ThemeGrid,
  TickBar,
} from '../components/ui'
import SyncFields from '../components/settings/SyncFields.vue'
import LightArt from '../components/onboarding/LightArt.vue'
import DeviceDiagram from '../components/onboarding/DeviceDiagram.vue'
import { FONT_OPTIONS, FONT_SIZE, GOAL_OPTIONS } from '../lib/typography'
import { formatDuration, progressLabel } from '../lib/format'

const { entries, importing, importMessage, importFraction } = useLibrary()
const { settings, theme, fontFamily, fontSize, dailyGoal } = useSettings()
const { pickAndImport } = useImport()
const { config, url, username, password, working, message, save } = useSyncForm()
const { finish } = useOnboarding()

const STEPS = [
  { name: 'Books', lead: 'Add your first books.', rest: 'EPUB and PDF, kept on this device.' },
  { name: 'Page', lead: 'Set your page.', rest: 'You can change it while reading.' },
  { name: 'Goal', lead: 'Pick a daily goal.', rest: 'Small and steady adds up.' },
  { name: 'Sync', lead: 'Keep devices in step.', rest: 'Optional, with any WebDAV server.' },
]
const READY = STEPS.length + 1

/** 0 is the welcome screen, then one per step, then the summary. */
const position = ref(0)
const forward = ref(true)
const step = computed(() => STEPS[position.value - 1])

function go(to: number) {
  forward.value = to > position.value
  position.value = to
}

async function next() {
  if (position.value === 4 && !config.value.configured && (url.value || password.value)) {
    if (!(await save())) return
  }
  go(position.value + 1)
}

const nextLabel = computed(() => {
  if (position.value !== 4) return 'Continue'
  if (working.value) return 'Connecting'
  return config.value.configured ? 'Continue' : 'Connect'
})
const nextDisabled = computed(
  () => position.value === 4 && !config.value.configured && (working.value || !url.value),
)

const weekly = computed(() => `${formatDuration(dailyGoal.value * 7 * 60)} a week`)

const THEME_NAMES: Record<string, string> = {
  light: 'White',
  paper: 'Grey',
  sepia: 'Sepia',
  'sepia-dark': 'Sepia dark',
  dark: 'Dark',
  oled: 'Black',
}

const summary = computed(() => [
  {
    label: 'Library',
    value: `${entries.value.length} ${entries.value.length === 1 ? 'book' : 'books'}`,
  },
  { label: 'Daily goal', value: `${dailyGoal.value} minutes` },
  {
    label: 'Page',
    value: `${THEME_NAMES[theme.value] ?? theme.value}, ${fontFamily.value} ${fontSize.value}`,
  },
  { label: 'Sync', value: config.value.configured ? 'On' : 'Off' },
])

const sampleStyle = computed(() => ({
  fontFamily: settings.value.fontFamily,
  fontSize: `${settings.value.fontSize}px`,
  lineHeight: settings.value.lineHeight,
}))
</script>

<template>
  <div
    class="bg-page text-ink fixed inset-0 z-50 overflow-hidden"
    role="dialog"
    aria-modal="true"
    aria-label="Set up Prose"
  >
    <Transition :name="forward ? 'step' : 'step-back'" mode="out-in">
      <!-- Welcome -->
      <div v-if="position === 0" key="welcome" class="grid h-full lg:grid-cols-[560px_minmax(0,1fr)]">
        <div class="lg:border-line flex h-full min-h-0 flex-col gap-6 overflow-y-auto px-6 pt-[calc(2.5rem+env(safe-area-inset-top,0px))] pb-[calc(1rem+env(safe-area-inset-bottom,0px))] lg:justify-between lg:border-r lg:px-16 lg:py-10">
          <span class="rise text-xl font-semibold tracking-[-0.04em]">Prose</span>
          <div class="flex flex-1 flex-col justify-center gap-10 lg:flex-none lg:gap-6">
            <LightArt class="fade-in mx-auto max-h-[48vh] max-w-md lg:hidden" />
            <div class="flex flex-col gap-3 lg:gap-6">
              <h1 class="rise text-[40px] leading-[1.08] font-medium tracking-[-0.035em] lg:text-[72px]" style="--i: 2">
                Your books. <span class="text-mute block">Nothing else.</span>
              </h1>
              <p class="rise text-mute lg:text-xl" style="--i: 3">An offline reader for EPUB and PDF.</p>
            </div>
          </div>
          <div class="rise flex flex-col gap-1 lg:flex-row lg:gap-6" style="--i: 4">
            <button type="button" class="btn btn-solid btn-lg w-full lg:w-52" @click="go(1)">Set up Prose</button>
            <button type="button" class="btn w-full lg:w-auto" @click="finish">Skip setup</button>
          </div>
        </div>
        <div class="fade-in hidden items-center justify-center overflow-hidden lg:flex">
          <LightArt class="max-h-[90vh] max-w-[720px]" />
        </div>
      </div>

      <!-- Summary -->
      <div
        v-else-if="position === READY"
        key="ready"
        class="flex h-full flex-col justify-between gap-8 overflow-y-auto px-6 pt-[calc(2.5rem+env(safe-area-inset-top,0px))] pb-[calc(2rem+env(safe-area-inset-bottom,0px))] lg:px-16 lg:py-10"
      >
        <span class="text-xl font-semibold tracking-[-0.04em]">Prose</span>
        <div class="mx-auto flex w-full max-w-md flex-col gap-12 lg:grid lg:max-w-none lg:grid-cols-[minmax(0,1fr)_420px] lg:items-end lg:gap-24">
          <h2 class="rise t-num text-[80px] font-medium tracking-[-0.055em] whitespace-normal lg:text-[168px]" style="line-height: 0.92">
            You are<br />set.
          </h2>
          <div class="flex flex-col gap-8">
            <dl class="border-line border-b">
              <div
                v-for="(row, i) in summary"
                :key="row.label"
                class="rise border-line flex h-13 items-center justify-between gap-3 border-t"
                :style="{ '--i': i + 3 }"
              >
                <dt>{{ row.label }}</dt>
                <dd class="m-0 truncate font-semibold">{{ row.value }}</dd>
              </div>
            </dl>
            <button type="button" class="rise btn btn-solid btn-lg w-full lg:w-52" style="--i: 7" @click="finish">
              Start reading
            </button>
          </div>
        </div>
        <span></span>
      </div>

      <!-- Steps -->
      <div v-else :key="position" class="grid h-full lg:grid-cols-[560px_minmax(0,1fr)]">
        <div class="lg:border-line mx-auto flex h-full min-h-0 w-full max-w-md flex-col lg:max-w-none lg:border-r">
          <div class="flex flex-col gap-1 px-6 pt-[calc(2rem+env(safe-area-inset-top,0px))] lg:gap-8 lg:px-16 lg:pt-10">
            <div class="flex items-center justify-between gap-3 text-[13px]">
              <span class="text-mute lg:hidden">{{ position }} of {{ STEPS.length }}</span>
              <span class="hidden text-xl font-semibold tracking-[-0.04em] lg:block">Prose</span>
              <button type="button" class="btn" @click="finish">Skip</button>
            </div>
            <TickBar class="lg:!hidden" :value="position / STEPS.length" :count="48" :height="14" tone="ink" />
            <ol class="hidden gap-4 lg:flex">
              <li v-for="(item, i) in STEPS" :key="item.name" class="flex min-w-0 flex-1 flex-col gap-2 text-[13px]" :class="[i === position - 1 ? 'font-semibold' : '', i >= position ? 'text-mute' : '']">
                <TickBar :value="i < position ? 1 : 0" :count="16" tone="ink" />
                {{ item.name }}
              </li>
            </ol>
          </div>

          <div class="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-6 pt-7 pb-4 lg:px-16 lg:pt-10">
            <h2 class="rise text-[32px] leading-[1.12] font-medium tracking-[-0.03em] lg:text-[40px]">
              {{ step.lead }} <span class="text-mute">{{ step.rest }}</span>
            </h2>

            <template v-if="position === 1">
              <div class="rise border-ink flex h-33 shrink-0 flex-col items-center justify-center gap-3 border border-dashed lg:h-50" style="--i: 1">
                <button type="button" class="btn btn-line" @click="pickAndImport">Choose files</button>
                <span class="t-meta">or drop them here</span>
              </div>
              <TransitionGroup name="shuffle" tag="ul" class="flex flex-col">
                <li v-if="importing" key="importing" class="hairline-b flex h-18 flex-col justify-center gap-2 text-[13px]">
                  <span class="truncate font-medium">{{ importMessage }}</span>
                  <TickBar :value="importFraction" tone="ink" :height="8" />
                </li>
                <li v-for="entry in entries" :key="entry.book.id" class="hairline-b flex h-18 shrink-0 items-center gap-4 lg:hidden">
                  <span class="block w-8.5 shrink-0"><BookCover :book="entry.book" size="xs" /></span>
                  <span class="flex min-w-0 flex-1 flex-col gap-1.5">
                    <span class="flex justify-between gap-2 text-[13px]">
                      <span class="truncate font-medium">{{ entry.book.title }}</span>
                      <span>{{ entry.progress > 0 ? progressLabel(entry.progress) : 'Added' }}</span>
                    </span>
                    <TickBar :value="entry.progress > 0 ? entry.progress : 1" tone="ink" :height="8" />
                  </span>
                </li>
              </TransitionGroup>
            </template>

            <template v-else-if="position === 2">
              <div class="rise bg-card shrink-0 p-5 lg:hidden" style="--i: 1" :style="sampleStyle">
                Alice was beginning to get very tired of sitting by her sister on the bank.
              </div>
              <ThemeGrid v-model="theme" class="rise shrink-0" style="--i: 2" />
              <SegmentedControl v-model="fontFamily" class="rise shrink-0" style="--i: 3" :options="FONT_OPTIONS" label="Typeface" />
              <AppSlider v-model="fontSize" class="rise" style="--i: 4" label="Size" :display="`${fontSize} px`" v-bind="FONT_SIZE" />
            </template>

            <template v-else-if="position === 3">
              <div class="rise py-2 lg:hidden" style="--i: 1">
                <FluteGoal :minutes="dailyGoal" :goal="dailyGoal" caption="minutes a day" :note="weekly" />
              </div>
              <SegmentedControl v-model="dailyGoal" class="rise shrink-0" style="--i: 2" :options="GOAL_OPTIONS" label="Daily goal" />
            </template>

            <template v-else>
              <DeviceDiagram class="rise py-2 lg:!hidden" style="--i: 1" :busy="working" />
              <form class="rise flex flex-col gap-4" style="--i: 2" @submit.prevent="next">
                <SyncFields v-model:url="url" v-model:username="username" v-model:password="password" :disabled="working" />
                <button type="submit" class="sr-only" tabindex="-1" aria-hidden="true">Connect</button>
                <p v-if="message" class="flex items-center gap-2.5 text-[13px] font-medium" role="status">
                  <span class="h-2 w-2 shrink-0" :class="message.ok ? 'bg-ink' : 'bg-signal'" aria-hidden="true"></span>
                  {{ message.text }}
                </p>
              </form>
            </template>
          </div>

          <div class="flex flex-col gap-1 px-6 pb-[calc(1rem+env(safe-area-inset-bottom,0px))] lg:flex-row lg:items-center lg:gap-6 lg:px-16 lg:pb-10">
            <button type="button" class="btn btn-solid btn-lg w-full lg:w-52" :disabled="nextDisabled" @click="next">
              {{ nextLabel }}
            </button>
            <div class="flex justify-center gap-6">
              <button type="button" class="btn" @click="go(position - 1)">Back</button>
              <button v-if="position === 4 && !config.configured" type="button" class="btn" @click="go(READY)">
                Not now
              </button>
            </div>
          </div>
        </div>

        <!-- The step's picture, given its own half on wide screens. -->
        <div class="hidden min-h-0 items-center justify-center overflow-hidden p-16 lg:flex">
          <TransitionGroup v-if="position === 1" name="shuffle" tag="div" class="flex flex-wrap justify-center gap-6">
            <div v-for="(entry, i) in entries.slice(0, 6)" :key="entry.book.id" class="rise flex w-43 flex-col gap-2.5" :style="{ '--i': i }">
              <BookCover :book="entry.book" />
              <TickBar :value="entry.progress > 0 ? entry.progress : 1" tone="ink" :count="30" :height="8" />
              <span class="truncate text-[13px]">{{ entry.book.title }}</span>
            </div>
            <p v-if="!entries.length" key="none" class="text-mute max-w-xs text-center text-xl">
              Your books appear here as they arrive.
            </p>
          </TransitionGroup>

          <div v-else-if="position === 2" class="rise border-line h-full max-h-170 w-full max-w-120 overflow-hidden border px-10 py-8">
            <div class="text-mute flex justify-between text-[11px]">
              <span>Alice in Wonderland</span><span>L. Carroll</span>
            </div>
            <p class="mt-10 transition-all duration-300" :style="sampleStyle">
              Alice was beginning to get very tired of sitting by her sister on the bank, and of
              having nothing to do: once or twice she had peeped into the book her sister was
              reading, but it had no pictures or conversations in it, &ldquo;and what is the use of
              a book,&rdquo; thought Alice, &ldquo;without pictures or conversations?&rdquo;
            </p>
          </div>

          <div v-else-if="position === 3" class="rise w-full max-w-135">
            <FluteGoal :minutes="dailyGoal" :goal="dailyGoal" caption="minutes a day" :note="weekly" />
          </div>

          <DeviceDiagram v-else class="rise max-w-140 scale-110" :busy="working" />
        </div>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.step-enter-active,
.step-back-enter-active {
  transition:
    opacity var(--dur-3) ease-out,
    transform var(--dur-3) var(--ease-spring);
}

.step-leave-active,
.step-back-leave-active {
  transition:
    opacity var(--dur-1) ease-in,
    transform var(--dur-1) ease-in;
}

.step-enter-from,
.step-back-leave-to {
  opacity: 0;
  transform: translateX(32px);
}

.step-leave-to,
.step-back-enter-from {
  opacity: 0;
  transform: translateX(-32px);
}
</style>
