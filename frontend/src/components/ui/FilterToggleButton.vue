<script setup lang="ts">
import { AuButton } from 'audhumla'

// Botón de mostrar/ocultar filtros: en móvil se queda en el icono (el texto
// sigue siendo su nombre accesible) y el contador de filtros activos va en
// una pastilla sobre el icono, así se ve en los dos tamaños.
defineProps<{ count: number }>()
const open = defineModel<boolean>({ required: true })
</script>

<template>
  <AuButton
    variant="secondary"
    collapse-label
    :aria-pressed="open"
    :class="open && 'bg-surface-sunken'"
    @click="open = !open"
  >
    <template #icon>
      <span class="relative grid place-items-center">
        <i class="pi pi-sliders-h" />
        <span
          v-if="count"
          class="absolute -top-2 -right-2.5 grid h-4 min-w-4 place-items-center rounded-pill bg-accent px-1 text-3xs font-semibold text-on-accent"
        >{{ count }}</span>
      </span>
    </template>
    {{ $t('common.actions.filters') }}
  </AuButton>
</template>
