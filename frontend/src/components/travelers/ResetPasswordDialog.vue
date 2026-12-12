<script setup lang="ts">
import { AuPasswordInput } from 'audhumla'
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import FormDialog from '../ui/FormDialog.vue'
import FormField from '../ui/FormField.vue'
import type { User } from '../../api/types'
import { useFormDialog } from '../../composables/useFormDialog'
import { useNotify } from '../../composables/useNotify'
import { useUsersStore } from '../../stores/users'
import { validatePassword } from '../../utils/auth'

const props = defineProps<{ user: User | null }>()
const visible = defineModel<boolean>('visible', { required: true })

const { t } = useI18n()
const notify = useNotify()
const users = useUsersStore()

const password = ref('')
const confirm = ref('')

const { saving, save } = useFormDialog({
  visible,
  entity: () => props.user,
  reset: () => {
    password.value = ''
    confirm.value = ''
  },
  validate: () => {
    const pwError = validatePassword(password.value, confirm.value)
    return pwError ? t(`auth.password.${pwError}`) : null
  },
  submit: () => users.resetPassword((props.user as User).id, password.value),
  onSaved: () => notify.success(t('travelers.account.resetDone')),
})
</script>

<template>
  <FormDialog
    v-model:visible="visible"
    :header="`${t('travelers.account.resetTitle')} · ${user?.username ?? ''}`"
    :saving="saving"
    width="md"
    @save="save"
  >
    <FormField :label="t('auth.password.new')" required>
      <AuPasswordInput v-model="password" class="w-full" autofocus />
    </FormField>
    <FormField :label="t('auth.password.confirm')" required>
      <AuPasswordInput v-model="confirm" class="w-full" />
    </FormField>
  </FormDialog>
</template>
