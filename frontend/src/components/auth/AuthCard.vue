<script setup lang="ts">
import { computed, watchEffect } from 'vue'
import { useI18n } from 'vue-i18n'
import ClusterBtn from '../ui/ClusterBtn.vue'
import { applyVisitorLocale, setLocale, type AppLocale } from '../../i18n'
import { useSessionStore } from '../../stores/session'

// Marco de las pantallas sin sesión (login, alta del admin, recuperación):
// icono, título y el selector de idioma pre-sesión. Mismas medidas que
// AuLoginScreen de Audhumla, para que el login sea igual en todas las apps
// (Audhumla pide Tailwind 4 y aquí vamos con la 3, así que se replica).
defineProps<{ title: string; subtitle?: string }>()

const { t, locale } = useI18n()
const session = useSessionStore()

// sin selector (solo SSO) y sin cuenta todavía, manda el navegador
watchEffect(() => {
  if (!session.passwordLogin) applyVisitorLocale()
})

// pre-sesión: la elección vive en localStorage; tras el login manda la de la
// cuenta (y el bootstrap crea la cuenta con el idioma elegido aquí)
const language = computed<AppLocale>({
  get: () => locale.value as AppLocale,
  set: (v) => setLocale(v),
})
// endónimos: el nombre de cada idioma no se traduce
const languageOptions = [
  { value: 'es', label: 'Español' },
  { value: 'en', label: 'English' },
] as const
</script>

<template>
  <!-- el main de la app ya pone 1.5rem arriba y abajo: así la tarjeta queda centrada en la pantalla -->
  <div class="min-h-[calc(100dvh-3rem)] flex flex-col items-center justify-center gap-4">
    <div class="w-full max-w-sm bg-surface border border-line rounded-card shadow-lift p-6 text-center tt-anim-rise">
      <img src="/favicon.svg" alt="" class="mx-auto w-16 h-16" />
      <h1 class="mt-4 text-base font-semibold text-ink-heading">{{ title }}</h1>
      <p v-if="subtitle" class="auth-tagline mt-1 text-ink-muted">{{ subtitle }}</p>
      <div class="auth-ways mt-6 text-start">
        <slot />
      </div>
    </div>
    <!-- con SSO como única entrada la pantalla es la misma que en el resto de
         apps: sin selector de idioma -->
    <ClusterBtn
      v-if="session.passwordLogin"
      v-model="language"
      :options="languageOptions"
      size="small"
      :aria-label="t('settings.language.title')"
    />
  </div>
</template>

<style scoped>
.auth-tagline {
  font-size: 0.8125rem;
  line-height: 1.25rem;
  text-wrap: pretty;
}
.auth-ways :deep(.p-button:not(.p-button-icon-only)) {
  min-height: 2.75rem;
}
</style>
