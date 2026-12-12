<script setup lang="ts">
import { AuButton, AuPasswordInput } from 'audhumla'
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import FormField from '../ui/FormField.vue'
import { useNotify } from '../../composables/useNotify'
import { useSessionStore } from '../../stores/session'
import { validatePassword } from '../../utils/auth'

const { t } = useI18n()
const notify = useNotify()
const session = useSessionStore()

const current = ref('')
const password = ref('')
const confirm = ref('')
const saving = ref(false)

const passwordError = computed(() => {
  if (!password.value && !confirm.value) return null
  return validatePassword(password.value, confirm.value)
})
const valid = computed(
  () => current.value.length > 0 && validatePassword(password.value, confirm.value) === null,
)

async function submit() {
  if (!valid.value) return
  saving.value = true
  try {
    await session.changePassword(current.value, password.value)
    notify.success(t('auth.password.changed'))
    current.value = ''
    password.value = ''
    confirm.value = ''
  } catch (err) {
    notify.error(t('auth.password.changeError'), err)
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <form class="flex flex-col gap-4 max-w-sm" @submit.prevent="submit">
    <FormField :label="t('auth.password.current')" required>
      <AuPasswordInput v-model="current" autocomplete="current-password" class="w-full" />
    </FormField>
    <FormField :label="t('auth.password.new')" required>
      <AuPasswordInput v-model="password" autocomplete="new-password" class="w-full" />
    </FormField>
    <FormField :label="t('auth.password.confirm')" required>
      <AuPasswordInput v-model="confirm" autocomplete="new-password" class="w-full" />
      <template #hint>
        <small v-if="passwordError" class="text-red-600">
          {{ t(`auth.password.${passwordError}`) }}
        </small>
      </template>
    </FormField>
    <div>
      <AuButton
        variant="primary"
        type="submit"
        :loading="saving"
        :disabled="!valid"
      >
        {{ t('auth.password.change') }}
      </AuButton>
    </div>
  </form>
</template>
