<script setup lang="ts">
import { useSync } from '../../composables/useSync'

const { configured, syncing, hasSyncError, triggerSync } = useSync()
</script>

<template>
  <button
    v-if="configured"
    type="button"
    class="btn btn-line"
    :disabled="syncing"
    @click="triggerSync"
  >
    <span v-if="hasSyncError && !syncing" class="bg-signal h-1.5 w-1.5" aria-hidden="true"></span>
    <span :class="syncing && 'animate-[pulse-soft_1.2s_ease-in-out_infinite]'">
      {{ syncing ? 'Syncing' : hasSyncError ? 'Retry sync' : 'Sync' }}
    </span>
  </button>
</template>
