import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import PrimeVue from 'primevue/config'
import BookShares from '../components/stats/BookShares.vue'
import LibrarySpines from '../components/stats/LibrarySpines.vue'
import SessionHistory from '../components/stats/SessionHistory.vue'
import StepChart from '../components/stats/StepChart.vue'
import TimeOfDay from '../components/stats/TimeOfDay.vue'
import WeekBars from '../components/stats/WeekBars.vue'
import BookListItem from '../components/library/BookListItem.vue'
import SyncFields from '../components/settings/SyncFields.vue'
import SyncSettings from '../components/settings/SyncSettings.vue'
import AppNav from '../components/AppNav.vue'
import { FluteGoal, SegmentedControl, ThemeGrid } from '../components/ui'
import HomeView from '../views/HomeView.vue'

const book = {
  id: '1',
  title: 'Moby Dick',
  author: 'Herman Melville',
  format: 'epub' as const,
  cover: null,
}

describe('Charts', () => {
  it('reads the daily goal out, lit by minutes', () => {
    const wrapper = mount(FluteGoal, { props: { minutes: 18, goal: 30 } })
    expect(wrapper.text()).toContain('12 to go of 30')
    expect(wrapper.find('svg').attributes('aria-label')).toBe('18 minutes today, goal 30')
  })

  it('says when the goal is met', () => {
    const wrapper = mount(FluteGoal, { props: { minutes: 31, goal: 30 } })
    expect(wrapper.text()).toContain('Goal of 30 met')
  })

  it('draws a bar for each day of the week', () => {
    const days = [
      { date: '2026-07-20', label: 'Mon', totalSeconds: 600 },
      { date: '2026-07-21', label: 'Tue', totalSeconds: 0 },
    ]
    const wrapper = mount(WeekBars, { props: { days, goal: 30 } })
    expect(wrapper.text()).toContain('10')
    expect(wrapper.find('[title="Tue, 0 min"]').exists()).toBe(true)
  })

  it('scales the goal line to weekly buckets', () => {
    const points = [
      { date: '2026-07-06', seconds: 3600, isToday: false },
      { date: '2026-07-13', seconds: 1800, isToday: true },
    ]
    const wrapper = mount(StepChart, { props: { points, goal: 30 } })
    expect(wrapper.text()).toContain('210 min a week')
  })

  it('shows each part of the day with its time', () => {
    const parts = [
      { id: 'morning', label: 'Morning', seconds: 1200, sessionCount: 1 },
      { id: 'evening', label: 'Evening', seconds: 2820, sessionCount: 2 },
    ]
    const wrapper = mount(TimeOfDay, { props: { parts } })
    expect(wrapper.text()).toContain('Evening')
    expect(wrapper.text()).toContain('47 min')
  })

  it('lists time per book and opens one', async () => {
    const wrapper = mount(BookShares, { props: { books: [{ book, totalSeconds: 3600 }] } })
    expect(wrapper.text()).toContain('Moby Dick')
    expect(wrapper.text()).toContain('1 h')

    await wrapper.find('button').trigger('click')
    expect(wrapper.emitted('select')?.[0]?.[0]).toEqual(book)
  })

  it('names each spine with its progress', () => {
    const entries = [{ book, progress: 0.75, lastRead: 100, archived: false }]
    const wrapper = mount(LibrarySpines, { props: { entries, focusId: null } })
    expect(wrapper.find('button').attributes('aria-label')).toBe('Moby Dick, 75%')
  })

  it('deletes a session only on the second press', async () => {
    const sessions = [{ id: 's1', bookTitle: 'Dune', startedAt: Date.now(), durationSeconds: 1500 }]
    const wrapper = mount(SessionHistory, { props: { sessions } })
    expect(wrapper.text()).toContain('25 min')

    await wrapper.find('button[aria-label="Delete session"]').trigger('click')
    expect(wrapper.emitted('delete-session')).toBeFalsy()
    await wrapper.find('button[aria-label="Confirm delete session"]').trigger('click')
    expect(wrapper.emitted('delete-session')?.[0]?.[0]).toBe('s1')
  })
})

describe('Controls', () => {
  it('reports the chosen segment', async () => {
    const options = [
      { value: 10, label: '10 min' },
      { value: 30, label: '30 min' },
    ]
    const wrapper = mount(SegmentedControl, {
      props: { options, modelValue: 30, label: 'Daily goal' },
    })
    await wrapper.find('button').trigger('click')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([10])
  })

  it('offers the six themes and marks the current one', async () => {
    const wrapper = mount(ThemeGrid, { props: { modelValue: 'sepia' } })
    const buttons = wrapper.findAll('button')
    expect(buttons).toHaveLength(6)
    expect(wrapper.find('[aria-pressed="true"]').text()).toContain('Sepia')
    await buttons[5].trigger('click')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['oled'])
  })
})

describe('App components', () => {
  it('renders a library row and opens the book', async () => {
    const entry = { book, progress: 0.42, lastRead: 100, archived: false }
    const wrapper = mount(BookListItem, { props: { entry } })
    expect(wrapper.text()).toContain('Herman Melville')
    expect(wrapper.text()).toContain('42%')

    await wrapper.find('[aria-label="Open Moby Dick"]').trigger('click')
    expect(wrapper.emitted('select')).toBeTruthy()
  })

  it('navigates from the bottom bar and marks the current section', async () => {
    const wrapper = mount(AppNav, { props: { currentView: 'stats' } })
    const bar = wrapper.find('nav')
    expect(bar.find('[aria-current="page"]').text()).toBe('Stats')

    await bar.findAll('button')[0].trigger('click')
    expect(wrapper.emitted('navigate')?.[0]).toEqual(['home'])
  })

  it('renders SyncSettings and toggles password visibility', async () => {
    const wrapper = mount(SyncSettings, {
      props: {
        syncConfig: { configured: false, url: '', username: '' },
        syncWorking: false,
        syncMessage: null,
      },
      global: { plugins: [PrimeVue] },
    })

    expect(wrapper.find('#sync-password').attributes('type')).toBe('password')
    await wrapper.find('button[aria-label="Show password"]').trigger('click')
    expect(wrapper.find('#sync-password').attributes('type')).toBe('text')
    expect(wrapper.find('button[aria-label="Hide password"]').exists()).toBe(true)
  })

  it('completes a typed host into the usual WebDAV address', async () => {
    const wrapper = mount(SyncFields, {
      props: { url: 'cloud.example.org/', username: 'ana b' },
    })

    await wrapper.find('button[aria-label="Fill in the usual address"]').trigger('click')

    expect(wrapper.emitted('update:url')).toEqual([
      ['https://cloud.example.org/remote.php/dav/files/ana%20b/'],
    ])
  })

  it('renders HomeView', () => {
    const wrapper = mount(HomeView, { global: { plugins: [PrimeVue] } })
    expect(wrapper.text()).toContain('Home')
  })
})
