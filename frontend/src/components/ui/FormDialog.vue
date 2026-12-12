<script setup lang="ts">
import { AuButton, AuDialog } from 'audhumla'
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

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
  <AuDialog v-model:open="visible" :title="header" :size="width === 'md' ? 'sm' : 'md'">
    <div class="flex flex-col gap-4">
      <slot />
    </div>
    <template #footer>
      <slot name="footer">
        <AuButton variant="ghost" @click="visible = false">{{ $t('common.actions.cancel') }}</AuButton>
        <AuButton variant="primary" :loading="saving" @click="$emit('save')">{{ saveText }}</AuButton>
      </slot>
    </template>
  </AuDialog>
</template>
