<script setup lang="ts">
/** Phone page title. From `md` up the top bar carries the title and actions. */
defineProps<{ title: string }>()
</script>

<template>
  <header
    class="hairline-b flex items-end justify-between gap-3 px-6 pt-[calc(3rem+env(safe-area-inset-top,0px))] pb-4 md:hidden"
  >
    <h1 class="t-title">{{ title }}</h1>
    <div class="flex items-center gap-2"><slot /></div>
  </header>
</template>
