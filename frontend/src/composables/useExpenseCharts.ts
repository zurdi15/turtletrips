import { ArrowUpRightIcon, CalendarIcon, ChartColumnIcon, ChartLineIcon, ChartPieIcon, MapPinIcon, TagIcon, UserIcon } from '@lucide/vue'
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import type { Expense, Trip } from '../api/types'
import { CATEGORY_PALETTE } from '../theme'
import { FALLBACK_CATEGORY_COLOR } from '../stores/categories'
import { aggregate, cumulative } from '../utils/expenses'
import { formatDate, formatMoney } from './useMoney'

export type ChartDim = 'category' | 'payer' | 'place' | 'day'
export type ChartKind = 'pie' | 'bar' | 'line' | 'cumulative'

/** Series del gráfico de gastos (dimensión + tipo) para los gráficos de Audhumla. */
export function useExpenseCharts(ctx: {
  filtered: () => Expense[]
  trip: () => Trip
  catColor: (name: string) => string
  payerName: (e: Expense) => string
  placeNameOf: (e: Expense) => string
}) {
  const { t } = useI18n()
  const chartDim = ref<ChartDim>('category')
  const chartType = ref<ChartKind>('pie')

  const dimOptions = computed(
    () =>
      [
        { value: 'category', label: t('expenses.charts.dim.category'), icon: TagIcon },
        { value: 'payer', label: t('expenses.charts.dim.payer'), icon: UserIcon },
        { value: 'place', label: t('expenses.charts.dim.place'), icon: MapPinIcon },
        { value: 'day', label: t('expenses.charts.dim.day'), icon: CalendarIcon },
      ] as const,
  )

  // la línea pide al menos dos días: con uno solo, barras
  const dayCount = computed(() => new Set(ctx.filtered().map((e) => e.day)).size)

  const typeOptions = computed(() =>
    chartDim.value === 'day'
      ? ([
          { value: 'bar', label: t('expenses.charts.type.bar'), icon: ChartColumnIcon, iconOnly: true },
          { value: 'line', label: t('expenses.charts.type.line'), icon: ChartLineIcon, iconOnly: true },
          {
            value: 'cumulative',
            label: t('expenses.charts.type.cumulative'),
            icon: ArrowUpRightIcon,
            iconOnly: true,
          },
        ] as const).filter((o) => o.value === 'bar' || dayCount.value > 1)
      : ([
          { value: 'pie', label: t('expenses.charts.type.pie'), icon: ChartPieIcon, iconOnly: true },
          { value: 'bar', label: t('expenses.charts.type.bar'), icon: ChartColumnIcon, iconOnly: true },
        ] as const),
  )

  // si cambia la dimensión y el tipo actual no aplica, elegir el primero válido
  watch([chartDim, dayCount], () => {
    if (!typeOptions.value.some((o) => o.value === chartType.value)) {
      chartType.value = typeOptions.value[0].value as ChartKind
    }
  })

  const chartSeries = computed(() => {
    if (chartDim.value === 'category') {
      return aggregate(ctx.filtered(), (e) => e.category)
        .sort((a, b) => b.value - a.value)
        .map((d) => ({ ...d, color: ctx.catColor(d.label) }))
    }
    if (chartDim.value === 'payer') {
      return aggregate(ctx.filtered(), ctx.payerName)
        .sort((a, b) => b.value - a.value)
        .map((d) => {
          const traveler = ctx.trip().travelers.find((t) => t.name === d.label)
          return { ...d, color: traveler?.color ?? FALLBACK_CATEGORY_COLOR }
        })
    }
    if (chartDim.value === 'place') {
      return aggregate(ctx.filtered(), ctx.placeNameOf)
        .sort((a, b) => b.value - a.value)
        .map((d, idx) => ({
          ...d,
          color:
            d.label === t('expenses.noPlace')
              ? FALLBACK_CATEGORY_COLOR
              : CATEGORY_PALETTE[idx % CATEGORY_PALETTE.length],
        }))
    }
    // por día, en orden cronológico
    const series = aggregate(ctx.filtered(), (e) => e.day).sort((a, b) =>
      a.label.localeCompare(b.label),
    )
    const points = chartType.value === 'cumulative' ? cumulative(series) : series
    return points.map((d) => ({ ...d, color: FALLBACK_CATEGORY_COLOR }))
  })

  const chartTotal = computed(() => ctx.filtered().reduce((acc, e) => acc + e.amount_base, 0))

  const money = (v: number) => formatMoney(v, ctx.trip().base_currency)
  /** el eje va en números redondos: sin los ",00" */
  const moneyTick = (v: number) => money(v).replace(/[.,]00(?=\D*$)/, '')

  /** dona: cada parte con su color de dominio (categoría, viajero, sitio) */
  const donutItems = computed(() =>
    chartSeries.value.map((d) => ({ label: d.label, value: d.value, color: d.color })),
  )

  /** barras: una serie, cada barra con su color (por día, todas en el tono de la línea) */
  const barProps = computed(() => ({
    labels: chartSeries.value.map((d) => (chartDim.value === 'day' ? formatDate(d.label) : d.label)),
    series: [
      {
        values: chartSeries.value.map((d) => d.value),
        tone: 'info' as const,
        colors: chartDim.value === 'day' ? undefined : chartSeries.value.map((d) => d.color),
      },
    ],
  }))

  /** línea por día (la acumulada, rellena) */
  const lineProps = computed(() => ({
    times: chartSeries.value.map((d) => Date.parse(`${d.label}T12:00:00Z`)),
    series: [
      {
        label: t('expenses.charts.dim.day'),
        values: chartSeries.value.map((d) => d.value),
        tone: 'info' as const,
        area: chartType.value === 'cumulative',
      },
    ],
  }))

  return {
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
  }
}
