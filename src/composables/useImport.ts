/** The one path from "Import" to the library: native file picker, then the core. */
import { open } from '@tauri-apps/plugin-dialog'
import { useLibrary } from './useLibrary'

export function useImport() {
  const { importBook } = useLibrary()

  async function importPaths(paths: string[]): Promise<void> {
    for (const path of paths) {
      if (!/\.(epub|pdf)$/i.test(path)) continue
      try {
        await importBook(path)
      } catch (err) {
        console.error(`Failed to import book at ${path}:`, err)
      }
    }
  }

  async function pickAndImport(): Promise<void> {
    try {
      const selected = await open({
        multiple: true,
        directory: false,
        filters: [{ name: 'Books', extensions: ['epub', 'pdf'] }],
      })
      if (!selected) return
      await importPaths(Array.isArray(selected) ? selected : [selected])
    } catch (err) {
      console.error('Failed to open file dialog:', err)
    }
  }

  return { pickAndImport, importPaths }
}
