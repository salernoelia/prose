<script setup lang="ts" generic="T extends string">
/** Text tabs over a hairline; a 2px signal rule slides under the current one. */
import { nextTick, onMounted, onUnmounted, ref, watch } from 'vue'

const props = defineProps<{
  options: ReadonlyArray<{ value: T; label: string }>
  modelValue: T
  label: string
}>()

const emit = defineEmits<{ (e: 'update:modelValue', value: T): void }>()

const row = ref<HTMLElement | null>(null)
const mark = ref({ x: 0, width: 0 })
const settled = ref(false)

function measure() {
  const active = row.value?.querySelector<HTMLElement>('[aria-pressed="true"]')
  if (active) mark.value = { x: active.offsetLeft, width: active.offsetWidth }
}

let observer: ResizeObserver | null = null

onMounted(() => {
  measure()
  if (typeof ResizeObserver !== 'undefined' && row.value) {
    observer = new ResizeObserver(measure)
    observer.observe(row.value)
  }
  requestAnimationFrame(() => (settled.value = true))
})
onUnmounted(() => observer?.disconnect())

watch(
  () => [props.modelValue, props.options.map((o) => o.label).join()],
  () => void nextTick(measure),
)
</script>

<template>
  <div ref="row" class="relative flex gap-5" role="group" :aria-label="label">
    <button
      v-for="option in options"
      :key="option.value"
      type="button"
      class="h-[var(--tab-h,2.75rem)] min-w-11 text-[13px] font-medium whitespace-nowrap transition-colors duration-300"
      :class="option.value === modelValue ? 'text-ink' : 'text-mute hover:text-ink'"
      :aria-pressed="option.value === modelValue"
      @click="emit('update:modelValue', option.value)"
    >
      {{ option.label }}
    </button>
    <span
      class="bg-signal absolute bottom-0 left-0 h-0.5"
      :class="settled && 'ease-spring transition-all duration-500'"
      :style="{ transform: `translateX(${mark.x}px)`, width: `${mark.width}px` }"
      aria-hidden="true"
    ></span>
  </div>
</template>
