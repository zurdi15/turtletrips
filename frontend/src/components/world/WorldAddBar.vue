<script setup lang="ts">
import Button from 'primevue/button'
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
    <Button
      icon="pi pi-plus"
      :label="$t('world.search.addCity')"
      severity="primary"
      @click="emit('add-city')"
    />
    <CountrySelect
      v-model="codes"
      multiple
      :exclude="markedCountryCodes"
      :placeholder="$t('world.search.countryPlaceholder')"
      :disabled="adding"
      class="w-full sm:w-80"
    />
    <Button
      v-if="codes.length"
      class="tt-pop-in max-sm:w-full"
      icon="pi pi-plus"
      :label="$t('world.search.addCountries', { n: codes.length }, codes.length)"
      :loading="adding"
      @click="emit('add')"
    />
  </div>
</template>
