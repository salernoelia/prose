<script setup lang="ts">
/** Phone, server, computer. The ticks between them move while connecting. */
defineProps<{ busy?: boolean }>()
</script>

<template>
  <div
    class="flex w-full items-center gap-2 text-[11px]"
    role="img"
    aria-label="Phone and computer syncing through your server"
  >
    <span class="border-ink flex h-19 w-11 shrink-0 items-center justify-center rounded-full border">Phone</span>
    <span class="wire h-3 flex-1" :class="busy && 'wire-busy'"></span>
    <span class="bg-ink text-page flex h-16 w-16 shrink-0 items-center justify-center font-semibold">Server</span>
    <span class="wire h-3 flex-1" :class="busy && 'wire-busy'"></span>
    <span class="border-ink flex h-15 w-22 shrink-0 items-center justify-center border">Desktop</span>
  </div>
</template>

<style scoped>
.wire {
  background: repeating-linear-gradient(90deg, var(--text-primary) 0 2px, transparent 2px 7px);
  animation: flow 1.6s linear infinite;
}

.wire-busy {
  animation-duration: 0.35s;
}

@keyframes flow {
  to {
    background-position: 14px 0;
  }
}
</style>
