<script setup lang="ts">
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute } from 'vue-router'
import InputText from 'primevue/inputtext'
import Password from 'primevue/password'
import Button from 'primevue/button'
import Message from 'primevue/message'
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
    <Message v-if="ssoError" severity="error" :closable="false">{{ ssoError }}</Message>
    <!-- los campos entran en cascada al montarse -->
    <form v-if="session.passwordLogin" class="tt-stagger flex flex-col gap-4" @submit.prevent="submit">
      <FormField :label="t('auth.login.username')" required>
        <InputText v-model="username" autocomplete="username" autofocus />
      </FormField>
      <FormField :label="t('auth.login.password')" required>
        <Password
          v-model="password"
          :feedback="false"
          toggle-mask
          autocomplete="current-password"
          input-class="w-full"
          class="w-full"
        />
      </FormField>
      <Button
        type="submit"
        :label="t('auth.login.submit')"
        :loading="loading"
        :disabled="!username.trim() || !password"
      />
    </form>
    <Button
      v-if="session.sso"
      data-testid="sso-btn"
      label="SSO"
      icon="pi pi-sign-in"
      :aria-label="t('auth.sso.button')"
      :outlined="session.passwordLogin"
      :loading="redirecting"
      @click="startSso"
    />
    <RouterLink
      v-if="session.passwordLogin"
      :to="{ name: 'forgot-password' }"
      class="text-center text-sm text-ink-muted hover:text-ink-strong"
    >
      {{ t('auth.forgot.link') }}
    </RouterLink>
  </div>
</template>
