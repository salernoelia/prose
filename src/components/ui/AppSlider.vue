<script setup lang="ts">
/** Label and value over a PrimeVue slider with a 44px hit area. */
import Slider from 'primevue/slider'

defineProps<{
  label: string
  display: string
  modelValue: number
  min: number
  max: number
  step?: number
}>()

const emit = defineEmits<{ (e: 'update:modelValue', value: number): void }>()
</script>

<template>
  <div class="flex flex-col gap-1">
    <div class="flex justify-between gap-3 text-[13px]">
      <span class="font-medium">{{ label }}</span>
      <span class="text-mute">{{ display }}</span>
    </div>
    <div class="flex h-11 items-center px-[7px]">
      <Slider
        class="w-full"
        :model-value="modelValue"
        :min="min"
        :max="max"
        :step="step ?? 1"
        :aria-label="label"
        @update:model-value="(v) => emit('update:modelValue', v as number)"
      />
    </div>
  </div>
</template>
