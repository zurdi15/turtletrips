<script setup lang="ts">
import { AuButton, AuInput, AuSelect } from 'audhumla'
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import CountrySelect from '../ui/CountrySelect.vue'
import type { TripStatus } from '../../api/types'

defineProps<{
  statusOptions: { value: TripStatus | 'all'; label: string }[]
  /** países presentes en los viajes: los únicos que filtran algo */
  countryCodes: string[]
  activeCount: number
}>()
defineEmits<{ clear: [] }>()

const search = defineModel<string>('search', { required: true })
const status = defineModel<TripStatus | 'all'>('status', { required: true })
const country = defineModel<string>('country', { required: true })

const { t } = useI18n()
// 'all' como centinela: con null PrimeVue mostraría el placeholder vacío
const allCountriesOption = computed(() => ({
  value: 'all',
  label: t('trips.filters.allCountries'),
}))
</script>

<template>
  <!-- controles de búsqueda y filtrado (colapsados por defecto);
       en móvil el buscador ocupa su propia línea, en desktop todo en una fila -->
  <div class="flex flex-wrap items-center gap-2 bg-surface-muted border border-line rounded-card p-3">
    <AuInput
      v-model="search"
      :placeholder="$t('trips.filters.searchPlaceholder')"
      class="w-full sm:w-auto sm:flex-1"
    />
    <AuSelect :items="statusOptions" v-model="status" class="flex-1 min-w-32 sm:flex-none sm:w-44" />
    <CountrySelect
      v-model="country"
      :codes="countryCodes"
      :emptyOption="allCountriesOption"
      class="flex-1 min-w-32 sm:flex-none sm:w-48"
    />
    <AuButton
      variant="ghost"
      size="sm"
      v-if="activeCount"
      @click="$emit('clear')"
    >
      <template #icon><i class="pi pi-times" /></template>
      {{ $t('common.actions.clear') }}
    </AuButton>
  </div>
</template>
