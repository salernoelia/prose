<script setup lang="ts">
/** The six reading themes as swatches. */
import type { Theme } from '../../ipc/types'
import { THEME_TOKENS } from '../../readers/themes'

defineProps<{ modelValue: Theme }>()
const emit = defineEmits<{ (e: 'update:modelValue', value: Theme): void }>()

const CHOICES: { value: Theme; label: string }[] = [
  { value: 'light', label: 'White' },
  { value: 'paper', label: 'Grey' },
  { value: 'sepia', label: 'Sepia' },
  { value: 'sepia-dark', label: 'Sepia dark' },
  { value: 'dark', label: 'Dark' },
  { value: 'oled', label: 'Black' },
]
</script>

<template>
  <div class="grid grid-cols-3 gap-2" role="group" aria-label="Theme">
    <button
      v-for="choice in CHOICES"
      :key="choice.value"
      type="button"
      class="ease-spring relative flex h-16 flex-col items-start justify-between border border-[color-mix(in_srgb,var(--text-primary)_25%,transparent)] px-2.5 py-2 transition-transform duration-300 active:scale-95"
      :style="{ background: THEME_TOKENS[choice.value].bg, color: THEME_TOKENS[choice.value].fg }"
      :aria-pressed="modelValue === choice.value"
      @click="emit('update:modelValue', choice.value)"
    >
      <span class="font-serif text-[17px] leading-none">Aa</span>
      <span class="text-[11px] whitespace-nowrap">{{ choice.label }}</span>
      <span
        class="border-ink pointer-events-none absolute -inset-px border-2 transition-opacity duration-200"
        :class="modelValue === choice.value ? 'opacity-100' : 'opacity-0'"
        aria-hidden="true"
      ></span>
    </button>
  </div>
</template>
