/** Turns a stored cover path into a URL the WebView can load through the asset protocol. */
import { ref } from 'vue'
import { appDataDir } from '@tauri-apps/api/path'
import { convertFileSrc } from '@tauri-apps/api/core'

const appDataPath = ref('')
let pending: Promise<void> | null = null

async function resolveAppData(): Promise<void> {
  try {
    appDataPath.value = await appDataDir()
  } catch {
    // Outside Tauri (tests, plain browser) covers fall back to their typographic form.
    pending = null
  }
}

export function useCovers() {
  pending ??= resolveAppData()

  function coverUrl(cover: string | null): string | null {
    if (!cover || !appDataPath.value) return null
    const base = appDataPath.value.replace(/[\\/]+$/, '')
    return convertFileSrc(`${base}/${cover.replace(/^[\\/]+/, '')}`)
  }

  return { coverUrl }
}
