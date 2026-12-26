import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/vue'
import PrimeVue from 'primevue/config'
import Library from '../views/LibraryView.vue'
import { initLibraryStore } from '../stores/library'

vi.mock('@tauri-apps/api/core', () => ({
  invoke: vi.fn(),
  convertFileSrc: vi.fn((path) => path),
}))

vi.mock('@tauri-apps/api/event', () => ({
  listen: vi.fn().mockResolvedValue(() => {}),
}))

vi.mock('@tauri-apps/api/path', () => ({
  appDataDir: vi.fn().mockResolvedValue('/app/data'),
}))

vi.mock('@tauri-apps/plugin-dialog', () => ({
  open: vi.fn(),
}))

import { invoke } from '@tauri-apps/api/core'
const mockedInvoke = vi.mocked(invoke)

describe('Library View Component', () => {
  beforeEach(() => {
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      value: vi.fn().mockImplementation(query => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
    })
    mockedInvoke.mockReset()
    const mockEntries = [
      {
        book: {
          id: '1',
          format: 'epub' as const,
          title: 'Alice in Wonderland',
          author: 'Lewis Carroll',
          cover: null,
        },
        progress: 0.35,
        lastRead: 100,
      },
      {
        book: {
          id: '2',
          format: 'pdf' as const,
          title: 'The Odyssey',
          author: 'Homer',
          cover: null,
        },
        progress: 0.12,
        lastRead: 200,
      },
    ]
    mockedInvoke.mockResolvedValue(mockEntries)
  })

  it('renders the library view and search elements', async () => {
    await initLibraryStore()

    render(Library, {
      global: {
        plugins: [PrimeVue],
      },
    })

    expect(screen.getByText('Library')).toBeTruthy()
    expect(screen.getByPlaceholderText('Search title or author')).toBeTruthy()
  })

  it('opens the book actions sheet from a book', async () => {
    await initLibraryStore()

    const { fireEvent } = await import('@testing-library/vue')
    render(Library, {
      global: {
        plugins: [PrimeVue],
      },
    })

    const actionButtons = screen.getAllByLabelText(/^Actions for /)
    expect(actionButtons.length).toBeGreaterThan(0)

    await fireEvent.click(actionButtons[0])

    expect(await screen.findByText('Set as focus book')).toBeTruthy()
    expect(screen.getByText('Archive')).toBeTruthy()
    expect(screen.getByText('Delete from library')).toBeTruthy()
  })
})
