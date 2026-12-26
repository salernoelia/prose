<script setup lang="ts">
import Select from 'primevue/select'
import { AppSlider, SectionBlock } from '../ui'
import { TRANSLATION_LANGUAGES } from '../../lib/externalLookup'

defineProps<{
  clickZoneSize: number
  translationLanguage: string
}>()

const emit = defineEmits<{
  (e: 'update:clickZoneSize', value: number): void
  (e: 'update:translationLanguage', value: string): void
}>()

const translationOptions = [...TRANSLATION_LANGUAGES]
</script>

<template>
  <SectionBlock title="Navigation">
    <AppSlider
      label="Page turn zone"
      :display="`${clickZoneSize}%`"
      :model-value="clickZoneSize"
      :min="5"
      :max="45"
      @update:model-value="(v) => emit('update:clickZoneSize', v)"
    />
    <p class="t-meta -mt-3">
      Tap inside this share of the left or right edge to turn the page. Tap the centre for controls.
    </p>
    <div class="hairline-b flex h-12 items-center justify-between gap-3">
      <label for="translation-lang-select" class="t-label">Translate into</label>
      <Select
        input-id="translation-lang-select"
        :model-value="translationLanguage"
        :options="translationOptions"
        option-label="label"
        option-value="value"
        @update:model-value="(val) => emit('update:translationLanguage', val as string)"
      />
    </div>
  </SectionBlock>
</template>
