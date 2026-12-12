import { createApp } from 'vue'
import { createPinia } from 'pinia'

import '@fontsource-variable/inter'
import 'primeicons/primeicons.css'
import '@mdi/font/css/materialdesignicons.min.css'
import 'leaflet/dist/leaflet.css'
import './style.css'

import App from './App.vue'
import { router } from './router'
import { i18n, initLocale } from './i18n'
import { initTheme } from './composables/useTheme'
import { setUnauthorizedHandler } from './api/client'
import { useSessionStore } from './stores/session'

// anti-flash: el último tema/idioma conocidos (localStorage) hasta que
// /auth/me aplique los guardados en DB (antes del primer paint, ver isReady)
initTheme()
initLocale()

const app = createApp(App)
app.use(createPinia())
app.use(router)
app.use(i18n)

// sesión caducada en cualquier llamada → limpiar y volver al login
setUnauthorizedHandler(() => {
  const session = useSessionStore()
  session.clearSession()
  const current = router.currentRoute.value
  if (current.name !== 'login') {
    router.push({ name: 'login', query: { redirect: current.fullPath } })
  }
})

// la navegación inicial (y su fetchMe en el guard) termina antes del primer
// paint: sin flash de tema/idioma ni de UI protegida
router.isReady().then(() => app.mount('#app'))
