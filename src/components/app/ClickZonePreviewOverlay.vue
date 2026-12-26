<script setup lang="ts">
defineProps<{
  visible: boolean
  clickZoneSize: number
}>()
</script>

<template>
  <Transition name="fade">
    <div v-if="visible" class="pointer-events-none fixed inset-0 z-50">
      <div
        v-for="side in ['left-0 border-r', 'right-0 border-l']"
        :key="side"
        class="border-ink absolute inset-y-0 flex items-center justify-center border-dashed bg-[color-mix(in_srgb,var(--text-primary)_8%,transparent)] transition-[width] duration-200"
        :class="side"
        :style="{ width: `${clickZoneSize}vw` }"
      >
        <span class="bg-ink text-page px-2 py-1 text-[13px] font-medium">
          {{ side.startsWith('left') ? 'Previous' : 'Next' }}
        </span>
      </div>
    </div>
  </Transition>
</template>
