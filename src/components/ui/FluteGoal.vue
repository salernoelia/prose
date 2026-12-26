<script setup lang="ts">
/**
 * The daily goal: minutes read as a numeral cut into flutes and lit from the
 * bottom, beside a minute ruler. The light rises to today's level on arrival.
 */
import { computed, toRef, useId } from 'vue'
import { useArrived, useCountUp } from '../../composables/useMotion'

const props = withDefaults(
  defineProps<{
    minutes: number
    goal: number
    caption?: string
    note?: string
  }>(),
  { caption: 'minutes today', note: undefined },
)

const BASE = 196
const CAP = 188
const RIBS = Array.from({ length: 40 }, (_, i) => i * 7)

const uid = `flute-${useId()}`
const arrived = useArrived()

const fraction = computed(() => Math.min(Math.max(props.minutes / Math.max(props.goal, 1), 0), 1))
const level = computed(() => BASE - CAP * (arrived.value ? fraction.value : 0))

const counted = useCountUp(toRef(props, 'minutes'), 1100)
const value = computed(() => String(Math.round(counted.value)))

const note = computed(() => {
  if (props.note !== undefined) return props.note
  const left = Math.max(props.goal - Math.floor(props.minutes), 0)
  return left > 0 ? `${left} to go of ${props.goal}` : `Goal of ${props.goal} met`
})

/** 31 marks; the labelled ones split the goal into thirds, or halves. */
const scale = computed(() => {
  const parts = props.goal % 3 === 0 ? 3 : 2
  return Array.from({ length: 31 }, (_, i) => ({
    i,
    y: BASE - (CAP * i) / 30,
    major: i % (30 / parts) === 0,
    lit: fraction.value > 0 && i <= Math.round(fraction.value * 30),
    label: Math.round((props.goal * i) / 30),
  }))
})
</script>

<template>
  <div class="flex w-full flex-col gap-2.5">
    <svg
      viewBox="0 0 340 200"
      class="block w-full"
      role="img"
      :aria-label="`${Math.floor(minutes)} ${caption}, goal ${goal}`"
    >
      <defs>
        <linearGradient :id="`${uid}-light`" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="0" y2="72">
          <stop offset="0" style="stop-color: var(--accent-color)" />
          <stop offset="0.25" style="stop-color: var(--accent-color)" />
          <stop offset="1" style="stop-color: var(--text-primary)" />
        </linearGradient>
        <clipPath :id="uid">
          <text
            x="0"
            :y="BASE"
            style="font-family: var(--font-sans); font-size: 264px; font-weight: 600"
            :textLength="value.length > 1 ? 264 : undefined"
            :lengthAdjust="value.length > 1 ? 'spacingAndGlyphs' : undefined"
          >
            {{ value }}
          </text>
        </clipPath>
      </defs>

      <g :clip-path="`url(#${uid})`">
        <rect v-for="x in RIBS" :key="x" :x="x" y="0" width="5" height="200" class="fill-edge" />
        <g class="rising" :style="{ transform: `translateY(${level}px)` }">
          <rect
            v-for="x in RIBS"
            :key="x"
            :x="x"
            y="0"
            width="5"
            height="200"
            :fill="`url(#${uid}-light)`"
          />
        </g>
      </g>

      <g>
        <template v-for="mark in scale" :key="mark.i">
          <line
            :x1="mark.major ? 292 : 300"
            x2="312"
            :y1="mark.y"
            :y2="mark.y"
            stroke-width="1.5"
            class="mark"
            :class="mark.lit ? 'stroke-ink' : 'stroke-edge'"
            :style="{ transitionDelay: `${mark.i * 22}ms` }"
          />
          <text
            v-if="mark.major"
            x="340"
            :y="mark.y + 4"
            text-anchor="end"
            class="fill-mute text-[11px]"
          >
            {{ mark.label }}
          </text>
        </template>
      </g>

      <line
        x1="0"
        x2="316"
        y1="0"
        y2="0"
        stroke-width="2"
        class="rising stroke-signal"
        :class="fraction > 0 ? 'opacity-100' : 'opacity-0'"
        :style="{ transform: `translateY(${level}px)` }"
      />
    </svg>
    <div class="flex justify-between gap-3 text-[13px]">
      <span class="font-medium">{{ caption }}</span>
      <span class="text-mute">{{ note }}</span>
    </div>
  </div>
</template>

<style scoped>
.rising {
  transition:
    transform 1.3s var(--ease-spring),
    opacity var(--dur-3) ease-out;
}

.mark {
  transition: stroke var(--dur-2) ease-out;
}
</style>
