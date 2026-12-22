<script setup lang="ts">
import { computed } from 'vue'
import { AuBarChart, AuDonutChart, AuTimeSeries } from 'audhumla'
import ClusterBtn from '../ui/ClusterBtn.vue'
import type { Expense, Trip } from '../../api/types'
import { useExpenseCharts } from '../../composables/useExpenseCharts'
import { formatMoney } from '../../composables/useMoney'

const props = defineProps<{
  filtered: Expense[]
  trip: Trip
  catColor: (name: string) => string
  payerName: (e: Expense) => string
  placeNameOf: (e: Expense) => string
  excludedCategories: string[]
  /** gastos que no llegan al gráfico por estar fuera de estadísticas */
  excludedCount: number
}>()

const {
  chartDim,
  chartType,
  dimOptions,
  typeOptions,
  chartSeries,
  chartTotal,
  money,
  moneyTick,
  donutItems,
  barProps,
  lineProps,
} = useExpenseCharts({
  filtered: () => props.filtered,
  trip: () => props.trip,
  catColor: (name) => props.catColor(name),
  payerName: (e) => props.payerName(e),
  placeNameOf: (e) => props.placeNameOf(e),
})

// nombre accesible del gráfico: la dimensión elegida ("Categoría", "Día"…)
const chartLabel = computed(() => dimOptions.value.find((o) => o.value === chartDim.value)?.label ?? '')
</script>

<template>
  <div class="bg-surface rounded-card border border-line p-4 sm:p-5">
    <div class="flex items-center gap-2 mb-4">
      <ClusterBtn
        v-model="chartDim"
        :options="dimOptions"
        size="small"
        icon-only="mobile"
        block="mobile"
        :aria-label="$t('expenses.charts.groupBy')"
        class="max-sm:flex-1"
      />
      <span class="hidden sm:block flex-1" />
      <ClusterBtn v-model="chartType" :options="typeOptions" size="small" iconOnly :aria-label="$t('expenses.charts.typeLabel')" />
    </div>
    <p v-if="!chartSeries.length" class="text-sm text-ink-faint text-center py-10">
      {{ $t('expenses.charts.empty') }}
    </p>
    <template v-else>
      <AuDonutChart
        v-if="chartType === 'pie'"
        :key="chartDim"
        :items="donutItems"
        :label="chartLabel"
        :format="money"
        class="mx-auto max-w-xl"
      />
      <AuBarChart
        v-else-if="chartType === 'bar'"
        :key="`${chartDim}-bar`"
        v-bind="barProps"
        :label="chartLabel"
        :format="money"
        :tick-format="moneyTick"
        plot-class="h-72 sm:h-88"
      />
      <AuTimeSeries
        v-else
        :key="`${chartDim}-${chartType}`"
        v-bind="lineProps"
        :label="chartLabel"
        :format="money"
        :tick-format="moneyTick"
        :min="0"
        plot-class="h-72 sm:h-88"
      />
    </template>
    <p class="text-xs text-ink-faint mt-3 text-center">
      {{ $t('expenses.charts.total', { amount: formatMoney(chartTotal, trip.base_currency) }) }}
      <template v-if="excludedCategories.length">
        {{ $t('expenses.charts.excluding', { list: excludedCategories.join(', ') }) }}
      </template>
      <template v-if="excludedCount">
        {{ $t('expenses.charts.outOfStats', { n: excludedCount }, excludedCount) }}
      </template>
    </p>
  </div>
</template>
