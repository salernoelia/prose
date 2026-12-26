<script setup lang="ts">
/** A heading, a short note on the right, then content, closed by a hairline. */
defineProps<{ title: string; note?: string }>()
</script>

<template>
  <section class="section">
    <div class="flex items-baseline justify-between gap-3">
      <h2 class="t-heading flex items-center gap-2.5"><slot name="mark" />{{ title }}</h2>
      <slot name="note">
        <span v-if="note" class="t-meta shrink-0">{{ note }}</span>
      </slot>
    </div>
    <slot />
  </section>
</template>
