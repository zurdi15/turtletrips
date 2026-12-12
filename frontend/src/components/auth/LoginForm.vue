<script setup lang="ts">
import { AuAlert, AuButton, AuInput, AuPasswordInput } from 'audhumla'
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute } from 'vue-router'
import FormField from '../ui/FormField.vue'
import { useNotify } from '../../composables/useNotify'
import { useSessionStore } from '../../stores/session'

const emit = defineEmits<{ success: [] }>()

const { t } = useI18n()
const notify = useNotify()
const session = useSessionStore()
const route = useRoute()

const redirecting = ref(false)

// el callback OIDC vuelve aquí con ?sso=<motivo> cuando no puede abrir sesión
const ssoError =
  route.query.sso === 'unknown_user'
    ? t('auth.sso.unknownUser')
    : route.query.sso
      ? t('auth.sso.failed')
      : ''

// navegación completa, no fetch: el proveedor responde con redirecciones
function startSso() {
  redirecting.value = true
  window.location.assign('/api/v1/auth/oidc/login')
}

const username = ref('')
const password = ref('')
const loading = ref(false)

async function submit() {
  if (!username.value.trim() || !password.value) return
  loading.value = true
  try {
    await session.login(username.value.trim(), password.value)
    emit('success')
  } catch (err) {
    notify.error(t('auth.login.error'), err)
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="flex flex-col gap-4">
    <AuAlert tone="danger" v-if="ssoError">{{ ssoError }}</AuAlert>
    <!-- los campos entran en cascada al montarse -->
    <form v-if="session.passwordLogin" class="tt-stagger flex flex-col gap-4" @submit.prevent="submit">
      <FormField :label="t('auth.login.username')" required>
        <AuInput v-model="username" autocomplete="username" autofocus />
      </FormField>
      <FormField :label="t('auth.login.password')" required>
        <AuPasswordInput v-model="password" autocomplete="current-password" class="w-full" />
      </FormField>
      <AuButton
        variant="primary"
        type="submit"
        :loading="loading"
        :disabled="!username.trim() || !password"
      >
        {{ t('auth.login.submit') }}
      </AuButton>
    </form>
    <AuButton
      :variant="session.passwordLogin ? 'secondary' : 'primary'"
      v-if="session.sso"
      data-testid="sso-btn"
      :loading="redirecting"
      @click="startSso"
      :aria-label="t('auth.sso.button')"
    >
      <template #icon><i class="pi pi-sign-in" /></template>
      SSO
    </AuButton>
    <RouterLink
      v-if="session.passwordLogin"
      :to="{ name: 'forgot-password' }"
      class="text-center text-sm text-ink-muted hover:text-ink-strong"
    >
      {{ t('auth.forgot.link') }}
    </RouterLink>
  </div>
</template>
