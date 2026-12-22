<script setup lang="ts">
import { UploadIcon } from '@lucide/vue'
import { AuButton } from 'audhumla'
import { ref, type Component } from 'vue'

withDefaults(
  defineProps<{
    label?: string
    /** en móvil solo queda el icono; el texto sigue siendo el nombre accesible */
    collapseLabel?: boolean
    icon?: Component
    accept?: string
    loading?: boolean
    severity?: string
    outlined?: boolean
    size?: 'small' | 'large'
  }>(),
  { icon: () => UploadIcon, loading: false, outlined: false },
)
const emit = defineEmits<{ file: [file: File] }>()

const input = ref<HTMLInputElement>()

function onChange(event: Event) {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]
  // reset para poder volver a elegir el mismo fichero
  target.value = ''
  if (file) emit('file', file)
}
</script>

<template>
  <span>
    <input ref="input" type="file" :accept="accept" class="hidden" @change="onChange" />
    <AuButton
      :variant="outlined ? 'secondary' : 'primary'"
      :tone="severity === 'danger' ? 'danger' : 'default'"
      :size="size === 'small' ? 'sm' : size === 'large' ? 'lg' : 'md'"
      :loading="loading"
      :collapse-label="collapseLabel"
      @click="input?.click()" :icon="icon">
      {{ label }}
    </AuButton>
  </span>
</template>
