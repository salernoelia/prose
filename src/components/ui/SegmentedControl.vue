<script setup lang="ts" generic="T extends string | number">
/** One choice from a few, with an ink thumb that slides to it. */
import { computed } from 'vue'

const props = defineProps<{
  options: ReadonlyArray<{ value: T; label: string }>
  modelValue: T
  label: string
}>()

const emit = defineEmits<{ (e: 'update:modelValue', value: T): void }>()

const index = computed(() => props.options.findIndex((o) => o.value === props.modelValue))
</script>

<template>
  <div class="border-edge rounded-full border p-0.5" role="group" :aria-label="label">
    <div
      class="relative grid"
      :style="{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }"
    >
      <span
        v-if="index >= 0"
        class="bg-ink ease-spring absolute inset-y-0 left-0 rounded-full transition-transform duration-500"
        :style="{ width: `${100 / options.length}%`, transform: `translateX(${index * 100}%)` }"
        aria-hidden="true"
      ></span>
      <button
        v-for="option in options"
        :key="option.value"
        type="button"
        class="relative h-10 min-w-0 truncate rounded-full px-1 text-[13px] font-medium transition-colors duration-300"
        :class="option.value === modelValue ? 'text-page' : 'text-ink'"
        :aria-pressed="option.value === modelValue"
        @click="emit('update:modelValue', option.value)"
      >
        {{ option.label }}
      </button>
    </div>
  </div>
</template>
