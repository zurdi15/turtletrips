<script setup lang="ts">
import { AuIconButton } from 'audhumla'

// El reveal en hover depende de una clase .group (o .group/item) en el
// ANCESTRO de la fila — ver .hover-actions en style.css. Con `always` los
// botones quedan siempre visibles.
withDefaults(defineProps<{ always?: boolean }>(), { always: false })
defineEmits<{ edit: []; remove: [] }>()
</script>

<template>
  <div class="flex gap-1" :class="always ? '' : 'hover-actions'">
    <slot name="before" />
    <AuIconButton
      :label="$t('common.actions.edit')"
      variant="ghost"
      size="sm"
      @click="$emit('edit')"
    >
      <template #icon><i class="pi pi-pencil" /></template>
    </AuIconButton>
    <AuIconButton
      :label="$t('common.actions.delete')"
      variant="ghost"
      tone="danger"
      size="sm"
      @click="$emit('remove')"
    >
      <template #icon><i class="pi pi-trash" /></template>
    </AuIconButton>
  </div>
</template>
