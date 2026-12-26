<script setup lang="ts">
defineProps<{ visible: boolean }>()
</script>

<template>
  <Transition name="fade">
    <div
      v-if="visible"
      class="bg-ink text-page pointer-events-none fixed inset-0 z-[70] p-6"
    >
      <div
        class="drop border-page flex h-full flex-col items-center justify-center gap-4 border border-dashed text-center"
      >
        <h2 class="t-num px-4 text-[clamp(3rem,10vw,7.5rem)] whitespace-normal">Drop to import</h2>
        <p class="text-[13px]">EPUB or PDF. Files are added to your library.</p>
      </div>
    </div>
  </Transition>
</template>

<style scoped>
.drop {
  animation: rise var(--dur-4) var(--ease-spring) both;
}
</style>
