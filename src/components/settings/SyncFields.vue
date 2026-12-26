<script setup lang="ts">
/** The three things a WebDAV server needs, used by Settings and by setup. */
import { nextTick, ref } from 'vue'

defineProps<{ disabled?: boolean }>()

const url = defineModel<string>('url', { default: '' })
const username = defineModel<string>('username', { default: '' })
const password = defineModel<string>('password', { default: '' })

const showPassword = ref(false)

/** The host in the example, selected after filling so typing replaces it. */
const HOST = 'example.com'
const DAV_PATH = '/remote.php/dav/files/'

const address = ref<HTMLInputElement | null>(null)

/** Completes whatever is typed into the usual Nextcloud WebDAV address. */
async function fillAddress() {
  const typed = url.value.trim().replace(/\/+$/, '') || HOST
  const base = typed.includes('://') ? typed : `https://${typed}`
  if (!base.includes('/remote.php/')) {
    url.value = `${base}${DAV_PATH}${encodeURIComponent(username.value.trim() || 'you')}/`
  }
  await nextTick()
  address.value?.focus()
  const at = url.value.indexOf(HOST)
  if (at >= 0) address.value?.setSelectionRange(at, at + HOST.length)
}
</script>

<template>
  <div class="flex flex-col gap-4">
    <div class="flex flex-col">
      <label class="t-label" for="sync-url">Server URL</label>
      <div class="relative">
        <input
          id="sync-url"
          ref="address"
          v-model="url"
          class="field pr-12"
          type="url"
          autocomplete="off"
          spellcheck="false"
          :placeholder="`https://${HOST}${DAV_PATH}you/`"
          :disabled="disabled"
        />
        <button
          type="button"
          class="btn text-mute absolute top-0 right-0"
          aria-label="Fill in the usual address"
          title="Fill in the usual address"
          :disabled="disabled"
          @click="fillAddress"
        >
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
            <path d="M10 4v12M4 10h12" />
          </svg>
        </button>
      </div>
    </div>
    <label class="flex flex-col">
      <span class="t-label">Username</span>
      <input
        id="sync-username"
        v-model="username"
        class="field"
        type="text"
        autocomplete="username"
        spellcheck="false"
        :disabled="disabled"
      />
    </label>
    <div class="flex flex-col">
      <label class="t-label" for="sync-password">Password or app token</label>
      <div class="relative">
        <input
          id="sync-password"
          v-model="password"
          class="field pr-14"
          :type="showPassword ? 'text' : 'password'"
          autocomplete="current-password"
          :disabled="disabled"
        />
        <button
          type="button"
          class="btn text-mute absolute top-0 right-0"
          :aria-label="showPassword ? 'Hide password' : 'Show password'"
          @click="showPassword = !showPassword"
        >
          {{ showPassword ? 'Hide' : 'Show' }}
        </button>
      </div>
    </div>
  </div>
</template>
