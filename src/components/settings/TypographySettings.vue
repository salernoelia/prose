<script setup lang="ts">
import type { TextAlign } from '../../ipc/types'
import { AppSlider, SectionBlock, SegmentedControl } from '../ui'
import { ALIGN_OPTIONS, FONT_SIZE, LINE_HEIGHT, MARGIN } from '../../lib/typography'

defineProps<{
  fontSize: number
  lineHeight: number
  margin: number
  textAlign: TextAlign
}>()

const emit = defineEmits<{
  (e: 'update:fontSize', value: number): void
  (e: 'update:lineHeight', value: number): void
  (e: 'update:margin', value: number): void
  (e: 'update:textAlign', value: TextAlign): void
}>()
</script>

<template>
  <SectionBlock title="Layout">
    <AppSlider
      label="Size"
      :display="`${fontSize} px`"
      :model-value="fontSize"
      v-bind="FONT_SIZE"
      @update:model-value="(v) => emit('update:fontSize', v)"
    />
    <AppSlider
      label="Line spacing"
      :display="lineHeight.toFixed(1)"
      :model-value="lineHeight"
      v-bind="LINE_HEIGHT"
      :step="0.1"
      @update:model-value="(v) => emit('update:lineHeight', Math.round(v * 10) / 10)"
    />
    <AppSlider
      label="Margins"
      :display="margin.toFixed(1)"
      :model-value="margin"
      v-bind="MARGIN"
      :step="0.1"
      @update:model-value="(v) => emit('update:margin', Math.round(v * 10) / 10)"
    />
    <SegmentedControl
      label="Alignment"
      :options="ALIGN_OPTIONS"
      :model-value="textAlign"
      @update:model-value="(v) => emit('update:textAlign', v)"
    />
  </SectionBlock>
</template>
