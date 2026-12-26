/** The WebDAV connection form's state, shared by Settings and first-run setup. */
import { onMounted, ref } from 'vue'
import { syncConfigure, syncDisconnect, syncStatus } from '../ipc/sync'
import { refreshSyncConfig } from '../stores/sync'
import type { SyncStatusDto } from '../ipc/types'

const OFF: SyncStatusDto = { configured: false, url: null, username: null }

export function useSyncForm() {
  const config = ref<SyncStatusDto>({ ...OFF })
  const url = ref('')
  const username = ref('')
  const password = ref('')
  const working = ref(false)
  const message = ref<{ text: string; ok: boolean } | null>(null)

  onMounted(async () => {
    try {
      config.value = await syncStatus()
      if (config.value.url) url.value = config.value.url
      if (config.value.username) username.value = config.value.username
    } catch {
      // Not configured yet
    }
  })

  /** Returns whether the connection was saved. */
  async function save(): Promise<boolean> {
    if (!url.value.trim() || !username.value.trim() || !password.value) {
      message.value = { text: 'URL, username and password are required.', ok: false }
      return false
    }
    working.value = true
    message.value = null
    try {
      await syncConfigure(url.value.trim(), username.value.trim(), password.value)
      config.value = await syncStatus()
      await refreshSyncConfig()
      password.value = ''
      message.value = { text: 'Connected successfully.', ok: true }
      return true
    } catch (e: unknown) {
      const text =
        e && typeof e === 'object' && 'message' in e
          ? String((e as { message: string }).message)
          : String(e)
      message.value = { text, ok: false }
      return false
    } finally {
      working.value = false
    }
  }

  async function disconnect() {
    working.value = true
    message.value = null
    try {
      await syncDisconnect()
      config.value = { ...OFF }
      await refreshSyncConfig()
      url.value = ''
      username.value = ''
      password.value = ''
      message.value = { text: 'Disconnected.', ok: true }
    } finally {
      working.value = false
    }
  }

  return { config, url, username, password, working, message, save, disconnect }
}
