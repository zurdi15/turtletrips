<script setup lang="ts">
import { AuButton } from 'audhumla'
import CountrySelect from '../ui/CountrySelect.vue'

// Alta al diario: buscador de ciudades/sitios y selector de países. Visible en
// TODAS las vistas del mapa, porque las estadísticas también se alimentan aquí.
defineProps<{
  /** países ya marcados: no vuelven a ofrecerse */
  markedCountryCodes: string[]
  adding: boolean
}>()

const emit = defineEmits<{ 'add-city': []; add: [] }>()

/** el padre conserva la selección de los que fallaron, así que el modelo es suyo */
const codes = defineModel<string[]>('codes', { required: true })
</script>

<template>
  <div class="flex flex-wrap items-center gap-2 mb-3">
    <AuButton
      variant="primary"
      @click="emit('add-city')"
    >
      <template #icon><i class="pi pi-plus" /></template>
      {{ $t('world.search.addCity') }}
    </AuButton>
    <!-- acciones de la vista (orden, filtros) a la derecha de la misma fila -->
    <div class="ml-auto flex items-center gap-2 sm:order-last">
      <slot />
    </div>
    <CountrySelect
      v-model="codes"
      multiple
      :exclude="markedCountryCodes"
      :placeholder="$t('world.search.countryPlaceholder')"
      :disabled="adding"
      class="w-full sm:w-80 sm:order-2"
    />
    <AuButton
      variant="primary"
      v-if="codes.length"
      class="tt-pop-in max-sm:w-full sm:order-3"
      :loading="adding"
      @click="emit('add')"
    >
      <template #icon><i class="pi pi-plus" /></template>
      {{ $t('world.search.addCountries', { n: codes.length }, codes.length) }}
    </AuButton>
  </div>
</template>
