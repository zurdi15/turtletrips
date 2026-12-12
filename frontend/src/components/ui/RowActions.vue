<script setup lang="ts">
import { AuIconButton, AuMenu } from 'audhumla'
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

import { useMediaQuery } from '../../composables/useMediaQuery'
import { fontIcon } from '../../utils/fontIcon'

// Editar y borrar de una fila. Con ratón, dos iconos (ocultos hasta el hover
// salvo `always`; el reveal depende de una clase .group en el ANCESTRO de la
// fila, ver .hover-actions en style.css). En pantallas táctiles, donde no hay
// hover y cada icono es un blanco pequeño, un único "⋯" que abre las dos
// acciones como hoja: la fila queda limpia y nada se borra por un roce.
withDefaults(defineProps<{ always?: boolean }>(), { always: false })
const emit = defineEmits<{ edit: []; remove: [] }>()

const { t } = useI18n()
const touch = useMediaQuery('(pointer: coarse)')

const menuItems = computed(() => [
  { label: t('common.actions.edit'), icon: fontIcon('pi pi-pencil'), onSelect: () => emit('edit') },
  { type: 'separator' as const },
  { label: t('common.actions.delete'), icon: fontIcon('pi pi-trash'), tone: 'danger' as const, onSelect: () => emit('remove') },
])
</script>

<template>
  <div class="flex items-center gap-1" :class="always || touch ? '' : 'hover-actions'">
    <slot name="before" />
    <AuMenu v-if="touch" :items="menuItems" :title="t('common.actions.more')">
      <template #trigger>
        <AuIconButton :label="t('common.actions.more')" variant="ghost" size="sm">
          <template #icon><i class="pi pi-ellipsis-v" /></template>
        </AuIconButton>
      </template>
    </AuMenu>
    <template v-else>
      <AuIconButton
        :label="t('common.actions.edit')"
        variant="ghost"
        size="sm"
        @click="emit('edit')"
      >
        <template #icon><i class="pi pi-pencil" /></template>
      </AuIconButton>
      <AuIconButton
        :label="t('common.actions.delete')"
        variant="ghost"
        tone="danger"
        size="sm"
        @click="emit('remove')"
      >
        <template #icon><i class="pi pi-trash" /></template>
      </AuIconButton>
    </template>
  </div>
</template>
