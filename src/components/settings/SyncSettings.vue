<script setup lang="ts">
import { ref } from 'vue'
import type { SyncStatusDto } from '../../ipc/types'
import { SectionBlock } from '../ui'
import SyncFields from './SyncFields.vue'

defineProps<{
  syncConfig: SyncStatusDto
  syncWorking: boolean
  syncMessage: { text: string; ok: boolean } | null
}>()

const syncUrl = defineModel<string>('url', { default: '' })
const syncUsername = defineModel<string>('username', { default: '' })
const syncPassword = defineModel<string>('password', { default: '' })

const emit = defineEmits<{
  (e: 'save'): void
  (e: 'disconnect'): void
}>()

const disconnectArmed = ref(false)

function onDisconnect() {
  if (!disconnectArmed.value) {
    disconnectArmed.value = true
    return
  }
  disconnectArmed.value = false
  emit('disconnect')
}
</script>

<template>
  <SectionBlock title="Sync" :note="syncConfig.configured ? 'Connected' : 'Off'">
    <form class="flex flex-col gap-4" @submit.prevent="emit('save')">
      <SyncFields
        v-model:url="syncUrl"
        v-model:username="syncUsername"
        v-model:password="syncPassword"
        :disabled="syncWorking"
      />
      <Transition name="fade">
        <p v-if="syncMessage" class="flex items-center gap-2.5 text-[13px] font-medium" role="status">
          <span class="h-2 w-2 shrink-0" :class="syncMessage.ok ? 'bg-ink' : 'bg-signal'" aria-hidden="true"></span>
          {{ syncMessage.text }}
        </p>
      </Transition>
      <button type="submit" class="btn btn-solid btn-lg w-full" :disabled="syncWorking">
        {{ syncWorking ? 'Working' : 'Save and connect' }}
      </button>
      <button
        v-if="syncConfig.configured"
        type="button"
        class="btn w-full"
        :disabled="syncWorking"
        @click="onDisconnect"
      >
        {{ disconnectArmed ? 'Press again to disconnect' : 'Disconnect' }}
      </button>
    </form>
  </SectionBlock>
</template>
