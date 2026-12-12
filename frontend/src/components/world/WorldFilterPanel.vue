<script setup lang="ts">
import { AuButton, AuInput, AuMultiSelect } from 'audhumla'
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import CountrySelect from '../ui/CountrySelect.vue'
import type { WorldPlaceKind } from '../../api/types'
import type { WorldFilterState } from '../../utils/worldGrouping'
import { CONTINENT_KEYS, CONTINENT_ORDER } from '../../continents'

// Filtros del diario (mismo patrón que ExpenseFilterPanel: recibe el estado
// reactivo y lo muta; las opciones que dependen de los datos vienen dadas).
const props = defineProps<{
  filters: WorldFilterState
  /** países presentes en el diario: los únicos que filtran algo */
  journalCountryCodes: string[]
  /** años con entradas, del más reciente al más antiguo */
  yearOptions: { value: number; label: string }[]
  activeFilterCount: number
  countriesOnly: boolean
}>()

defineEmits<{ clear: []; 'update:countriesOnly': [value: boolean] }>()

const { t } = useI18n()

const kindFilterOptions = computed<{ value: WorldPlaceKind; label: string }[]>(() => [
  { value: 'country', label: t('world.filters.countries') },
  { value: 'region', label: t('world.filters.regions') },
  { value: 'city', label: t('world.filters.cities') },
  { value: 'place', label: t('world.filters.places') },
])

const sourceFilterOptions = computed<{ value: 'auto' | 'manual'; label: string }[]>(() => [
  { value: 'auto', label: t('world.filters.fromTrips') },
  { value: 'manual', label: t('world.filters.manual') },
])

const continentFilterOptions = computed(() =>
  CONTINENT_ORDER.map((value) => ({ value, label: t(CONTINENT_KEYS[value]) })),
)

const filters = computed(() => props.filters)
</script>

<template>
  <div class="flex flex-wrap items-center gap-2 bg-surface-muted border border-line rounded-card p-3">
    <AuInput
      v-model="filters.searchText"
      :placeholder="t('world.filters.searchPlaceholder')"
      class="w-full sm:w-auto sm:flex-1"
    />
    <AuMultiSelect
      v-model="filters.kinds"
      :items="kindFilterOptions"
      :placeholder="t('world.filters.all')"
      :max-labels="2"
      class="flex-1 min-w-menu sm:flex-none sm:w-40"
    />
    <CountrySelect
      v-model="filters.countries"
      multiple
      display="comma"
      :codes="journalCountryCodes"
      :placeholder="t('world.filters.allCountries')"
      :maxSelectedLabels="1"
      class="flex-1 min-w-menu sm:flex-none sm:w-52"
    />
    <AuMultiSelect
      v-model="filters.continents"
      :items="continentFilterOptions"
      :placeholder="t('world.filters.anyContinent')"
      :max-labels="1"
      class="flex-1 min-w-menu sm:flex-none sm:w-48"
    />
    <AuMultiSelect
      v-model="filters.sources"
      :items="sourceFilterOptions"
      :placeholder="t('world.filters.anySource')"
      :max-labels="1"
      class="flex-1 min-w-menu sm:flex-none sm:w-48"
    />
    <AuMultiSelect
      v-model="filters.years"
      :items="yearOptions"
      :placeholder="t('world.filters.anyYear')"
      :max-labels="2"
      class="flex-1 min-w-menu sm:flex-none sm:w-40"
    />
    <AuButton
      :variant="!countriesOnly ? 'secondary' : 'primary'"
      size="sm"
      @click="$emit('update:countriesOnly', !countriesOnly)"
    >
      <template #icon><i class="pi pi-flag" /></template>
      {{ t('world.filters.countriesOnly') }}
    </AuButton>
    <AuButton
      variant="ghost"
      size="sm"
      v-if="activeFilterCount"
      @click="$emit('clear')"
    >
      <template #icon><i class="pi pi-times" /></template>
      {{ t('common.actions.clear') }}
    </AuButton>
  </div>
</template>
