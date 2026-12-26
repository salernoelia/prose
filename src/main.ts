import { createApp } from 'vue'
import App from './App.vue'
import PrimeVue from 'primevue/config'
import { definePreset } from '@primeuix/themes'
import Aura from '@primeuix/themes/aura'
import '@fontsource-variable/schibsted-grotesk/wght.css'
// Static cuts, not the variable package: that one registers the family as
// "Literata Variable", which never matches the "Literata" stored in settings.
import '@fontsource/literata/400.css'
import '@fontsource/literata/400-italic.css'
import '@fontsource/literata/700.css'
import '@fontsource/inter/400.css'
import '@fontsource/inter/500.css'
import '@fontsource/outfit/400.css'
import '@fontsource/outfit/500.css'
import './assets/main.css'

const Preset = definePreset(Aura, {
  semantic: {
    transitionDuration: '0.2s',
    focusRing: { width: '2px', style: 'solid', color: 'var(--text-primary)', offset: '2px' },
  },
})

const app = createApp(App)
app.use(PrimeVue, {
  theme: {
    preset: Preset,
    options: {
      darkModeSelector: '.dark',
      cssLayer: { name: 'primevue', order: 'theme, base, primevue, components, utilities' },
    },
  },
})
app.mount('#app')
