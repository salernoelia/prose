<script setup lang="ts">
/** A live page, then the theme and typeface that shape it. */
import type { Theme, SettingsDto } from '../../ipc/types'
import { SectionBlock, SegmentedControl, ThemeGrid } from '../ui'
import { FONT_OPTIONS } from '../../lib/typography'

defineProps<{
  theme: Theme
  fontFamily: string
  settings: SettingsDto
}>()

const emit = defineEmits<{
  (e: 'update:theme', value: Theme): void
  (e: 'update:fontFamily', value: string): void
}>()
</script>

<template>
  <div class="flex flex-col">
    <SectionBlock title="Preview">
      <div
        class="bg-card h-48 overflow-hidden py-5 transition-all duration-500 select-none"
        :style="{
          fontFamily: settings.fontFamily,
          fontSize: `${settings.fontSize}px`,
          lineHeight: settings.lineHeight,
          paddingInline: `${Math.max(16, settings.margin * 20)}px`,
          textAlign: settings.textAlign,
        }"
      >
        <p>
          Alice was beginning to get very tired of sitting by her sister on the bank, and of having
          nothing to do: once or twice she had peeped into the book her sister was reading, but it
          had no pictures or conversations in it, &ldquo;and what is the use of a book,&rdquo;
          thought Alice, &ldquo;without pictures or conversations?&rdquo;
        </p>
      </div>
    </SectionBlock>

    <SectionBlock title="Theme">
      <ThemeGrid :model-value="theme" @update:model-value="(v) => emit('update:theme', v)" />
    </SectionBlock>

    <SectionBlock title="Typeface">
      <SegmentedControl
        label="Typeface"
        :options="FONT_OPTIONS"
        :model-value="fontFamily"
        @update:model-value="(v) => emit('update:fontFamily', v)"
      />
    </SectionBlock>
  </div>
</template>
