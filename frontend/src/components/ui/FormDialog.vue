<script setup lang="ts">
import { AuButton } from 'audhumla'
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import Dialog from 'primevue/dialog'

const props = withDefaults(
  defineProps<{
    header: string
    saving?: boolean
    saveLabel?: string
    width?: 'md' | 'lg'
  }>(),
  { saving: false, width: 'lg' },
)
const { t } = useI18n()
const saveText = computed(() => props.saveLabel ?? t('common.actions.save'))
const visible = defineModel<boolean>('visible', { required: true })
defineEmits<{ save: [] }>()
</script>

<template>
  <Dialog
    v-model:visible="visible"
    modal
    :header="header"
    :class="['w-full mx-4', width === 'md' ? 'max-w-md' : 'max-w-lg']"
  >
    <div class="flex flex-col gap-4">
      <slot />
    </div>
    <template #footer>
      <!-- el fallback vive DENTRO de un #footer siempre declarado: el patrón
           v-if="$slots.footer" sobre el template es frágil en PrimeVue -->
      <slot name="footer">
        <AuButton variant="ghost" @click="visible = false">{{ $t('common.actions.cancel') }}</AuButton>
        <AuButton variant="primary" :loading="saving" @click="$emit('save')">{{ saveText }}</AuButton>
      </slot>
    </template>
  </Dialog>
</template>
