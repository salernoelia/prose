<script setup lang="ts">
/** A light numeral, a small unit, a qualifier: 8.1 h/Good. Counts up on arrival. */
import { computed, toRef } from 'vue'
import { useCountUp } from '../../composables/useMotion'

const props = withDefaults(
  defineProps<{
    value: number
    unit?: string
    word?: string
    size?: number
    decimals?: number
  }>(),
  { unit: '', word: '', size: 56, decimals: 0 },
)

const shown = useCountUp(toRef(props, 'value'))
const text = computed(() => shown.value.toFixed(props.decimals))
</script>

<template>
  <span class="t-num" :style="{ fontSize: `${size}px` }">
    {{ text }}<span v-if="unit || word" class="text-mute text-[13px] tracking-normal"
      >&nbsp;{{ unit }}<span v-if="word" class="text-ink">/{{ word }}</span></span
    >
  </span>
</template>
