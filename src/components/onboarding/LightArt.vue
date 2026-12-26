<script setup lang="ts">
/** A full sun rippling behind fluted glass. Decoration only. */
import { useId } from 'vue'

const SIZE = 400
const CENTRE = SIZE / 2
const RADIUS = 184
const COUNT = 24
/** Each flute shows a wider slice than it covers, which is what reads as glass. */
const REFRACTION = 1.3

const pitch = (RADIUS * 2) / COUNT

function flute(i: number): string {
  const left = CENTRE - RADIUS + i * pitch
  const middle = left + pitch / 2
  const shift = RADIUS * 0.055 * Math.sin((i / (COUNT - 1)) * Math.PI * 2 + 0.6)
  const edge = [0, 0.25, 0.5, 0.75, 1].map((t) => {
    const x = left + t * (pitch + 0.4)
    const sample = middle + (x - middle) * REFRACTION - CENTRE
    return { x, half: Math.sqrt(Math.max(0, RADIUS ** 2 - sample ** 2)) }
  })
  const top = edge.map(({ x, half }) => `${x.toFixed(2)} ${(CENTRE - half + shift).toFixed(2)}`)
  const bottom = edge.map(({ x, half }) => `${x.toFixed(2)} ${(CENTRE + half + shift).toFixed(2)}`)
  return `M${top.join('L')}L${bottom.reverse().join('L')}Z`
}

const flutes = Array.from({ length: COUNT }, (_, i) => ({ i, d: flute(i) }))

const STOPS: [number, string, number][] = [
  [0, 'var(--accent-color)', 0.08],
  [0.24, 'var(--accent-color)', 0.45],
  [0.46, 'var(--accent-color)', 1],
  [0.56, 'var(--accent-color)', 1],
  [0.82, 'var(--text-primary)', 1],
  [1, 'var(--text-primary)', 1],
]

const uid = `light-${useId()}`
</script>

<template>
  <svg :viewBox="`0 0 ${SIZE} ${SIZE}`" class="block w-full overflow-visible" aria-hidden="true">
    <defs>
      <linearGradient
        :id="`${uid}-light`"
        gradientUnits="userSpaceOnUse"
        x1="0"
        x2="0"
        :y1="CENTRE - RADIUS"
        :y2="CENTRE + RADIUS"
      >
        <stop
          v-for="[offset, color, opacity] in STOPS"
          :key="offset"
          :offset="offset"
          :style="{ stopColor: color, stopOpacity: opacity }"
        />
      </linearGradient>
      <linearGradient :id="`${uid}-rib`" x1="0" x2="1" y1="0" y2="0">
        <stop offset="0" stop-color="#fff" stop-opacity="0.55" />
        <stop offset="0.45" stop-color="#fff" stop-opacity="0" />
        <stop offset="1" stop-color="#000" stop-opacity="0.14" />
      </linearGradient>
      <radialGradient :id="`${uid}-glow`">
        <stop offset="0.55" style="stop-color: var(--accent-color); stop-opacity: 0.22" />
        <stop offset="1" style="stop-color: var(--accent-color); stop-opacity: 0" />
      </radialGradient>
    </defs>

    <circle class="breathe" :cx="CENTRE" :cy="CENTRE" :r="RADIUS * 1.22" :fill="`url(#${uid}-glow)`" />
    <g class="float">
      <g v-for="item in flutes" :key="item.i" class="wave" :style="{ animationDelay: `-${item.i * 0.19}s` }">
        <path :d="item.d" :fill="`url(#${uid}-light)`" />
        <path :d="item.d" :fill="`url(#${uid}-rib)`" />
      </g>
    </g>
  </svg>
</template>

<style scoped>
.wave {
  transform-box: fill-box;
  animation: wave 3.8s ease-in-out infinite alternate;
}

.float {
  animation: float 7s ease-in-out infinite alternate;
}

.breathe {
  animation: breathe 3.8s ease-in-out infinite alternate;
}

@keyframes wave {
  from {
    transform: translateY(-3.5%);
  }
  to {
    transform: translateY(3.5%);
  }
}

@keyframes float {
  from {
    transform: translateY(-8px);
  }
  to {
    transform: translateY(8px);
  }
}

@keyframes breathe {
  from {
    opacity: 0.45;
  }
  to {
    opacity: 1;
  }
}
</style>
