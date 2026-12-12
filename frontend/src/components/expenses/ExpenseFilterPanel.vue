<script setup lang="ts">
import { AuButton, AuInput, AuMultiSelect, AuSelect } from 'audhumla'
import DateRangePicker from '../DateRangePicker.vue'
import PayerSelect from '../PayerSelect.vue'
import type { Traveler } from '../../api/types'
import type { ExpenseFilterState } from '../../utils/expenses'

interface Option<T> {
  value: T
  label: string
}

defineProps<{
  filters: ExpenseFilterState
  categoryOptions: Option<string>[]
  excludeOptions: Option<string>[]
  travelers: Traveler[]
  placeOptions: Option<number | 'all' | 'none'>[]
  activeFilterCount: number
}>()

defineEmits<{ clear: [] }>()
</script>

<template>
  <div
    class="flex flex-wrap items-center gap-2 bg-surface-muted border border-line rounded-card p-3"
  >
    <AuInput
      v-model="filters.searchText"
      :placeholder="$t('expenses.filters.searchPlaceholder')"
      class="w-full lg:w-auto lg:flex-1"
    />
    <DateRangePicker
      v-model:start="filters.dateFrom"
      v-model:end="filters.dateTo"
      :startLabel="$t('expenses.filters.from')"
      :endLabel="$t('expenses.filters.to')"
      clearable
      class="w-full sm:w-72"
    />
    <AuSelect
      :items="categoryOptions"
      v-model="filters.category"
      class="flex-1 min-w-menu sm:flex-none sm:w-48"
    />
    <AuMultiSelect
      v-model="filters.excludedCategories"
      :items="excludeOptions"
      :placeholder="$t('expenses.filters.excludePlaceholder')"
      display="chips"
      class="flex-1 min-w-menu sm:flex-none sm:w-52"
    />
    <PayerSelect
      v-model="filters.payer"
      :travelers="travelers"
      lead="all"
      includeNone
      class="flex-1 min-w-menu sm:flex-none sm:w-44"
    />
    <AuSelect
      :items="placeOptions"
      v-model="filters.place"
      searchable
      class="flex-1 min-w-menu sm:flex-none sm:w-44"
    />
    <AuButton
      variant="ghost"
      size="sm"
      v-if="activeFilterCount"
      @click="$emit('clear')"
    >
      <template #icon><i class="pi pi-times" /></template>
      {{ $t('common.actions.clear') }}
    </AuButton>
  </div>
</template>
