<script setup lang="ts">
import { AuButton, AuCollapse, AuIconButton, AuMenu, AuSelect, type AuMenuEntry } from 'audhumla'
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute } from 'vue-router'
import ClusterBtn from '../../components/ui/ClusterBtn.vue'
import { fontIcon } from '../../utils/fontIcon'
import ExpenseFormDialog from '../../components/expenses/ExpenseFormDialog.vue'
import ExpenseImportDialog from '../../components/expenses/ExpenseImportDialog.vue'
import EmptyState from '../../components/EmptyState.vue'
import ExpenseStatsCards from '../../components/expenses/ExpenseStatsCards.vue'
import ExpenseFilterPanel from '../../components/expenses/ExpenseFilterPanel.vue'
import ExpenseBulkBar from '../../components/expenses/ExpenseBulkBar.vue'
import ExpenseTable from '../../components/expenses/ExpenseTable.vue'
import ExpenseList from '../../components/expenses/ExpenseList.vue'
import ExpenseChartsPanel from '../../components/expenses/ExpenseChartsPanel.vue'
import BalancesPanel from '../../components/expenses/BalancesPanel.vue'
import TabSkeleton from '../../components/TabSkeleton.vue'
import CurrencyConverterDialog from '../../components/expenses/CurrencyConverterDialog.vue'
import type { Expense, Trip } from '../../api/types'
import { useExpensesStore } from '../../stores/expenses'
import { useBookingsStore } from '../../stores/bookings'
import { useAttachmentsStore } from '../../stores/attachments'
import { useCategoriesStore } from '../../stores/categories'
import { usePlacesStore } from '../../stores/places'
import { useExpenseFilters } from '../../composables/useExpenseFilters'
import { useConfirmDelete } from '../../composables/useConfirmDelete'
import { useCrudView } from '../../composables/useCrudView'
import { useMediaQuery } from '../../composables/useMediaQuery'
import { useNotify } from '../../composables/useNotify'
import { useRafDeferred } from '../../composables/useRafDeferred'
import { useTripTabData } from '../../composables/useTripTabData'
import {
  budgetPercent,
  buildRows,
  computeStats,
  currencyBreakdown,
  groupTotals as computeGroupTotals,
  partitionForStats,
  spreadLodgingExpensesForStats,
  sortRows,
  tripDayCount,
  type ExpenseGroupBy,
  type ExpenseRow,
} from '../../utils/expenses'

const props = defineProps<{ trip: Trip }>()
const { t } = useI18n()
const store = useExpensesStore()
const bookings = useBookingsStore()
const attachments = useAttachmentsStore()
const categoriesStore = useCategoriesStore()
const places = usePlacesStore()
const confirmAction = useConfirmDelete()
const notify = useNotify()

function catColor(name: string): string {
  return categoriesStore.colorOf('expense', name)
}

const showImport = ref(false)
const showConverter = ref(false)

// acciones secundarias de la barra: al menú, a la derecha de "Nuevo gasto"
const actionItems = computed<AuMenuEntry[]>(() => [
  { label: t('expenses.actions.importCsv'), icon: fontIcon('pi pi-file-import'), onSelect: () => (showImport.value = true) },
  { label: t('expenses.actions.exportCsv'), icon: fontIcon('pi pi-file-export'), href: store.exportUrl(), download: true },
  {
    label: t('expenses.actions.converter'),
    icon: fontIcon('pi pi-arrow-right-arrow-left'),
    onSelect: () => (showConverter.value = true),
  },
])

// bajo `sm` la tabla se sustituye por la lista apilada (sin scroll lateral)
const isDesktop = useMediaQuery('(min-width: 640px)')

const tableGroup = ref<ExpenseGroupBy>('none')
const tableGroupOptions = computed<{ value: ExpenseGroupBy; label: string }[]>(() => [
  { value: 'none', label: t('expenses.group.none') },
  { value: 'day', label: t('expenses.group.byDay') },
  { value: 'category', label: t('expenses.group.byCategory') },
  { value: 'payer_name', label: t('expenses.group.byPayer') },
  { value: 'place_name', label: t('expenses.group.byPlace') },
])

const viewMode = ref<'table' | 'charts' | 'balances'>('table')
const viewOptions = computed(
  () =>
    [
      { value: 'table', label: t('expenses.view.table'), icon: 'pi pi-table' },
      { value: 'charts', label: t('expenses.view.charts'), icon: 'pi pi-chart-pie' },
      { value: 'balances', label: t('expenses.view.balances'), icon: 'pi pi-users' },
    ] as const,
)

// el cambio de vista se pinta en dos fases: primero el botón + skeleton (frame
// inmediato) y en el siguiente frame se monta la vista pesada — así el click
// responde al instante en vez de congelarse mientras renderiza la tabla
const { deferred: renderedView } = useRafDeferred(() => viewMode.value)

const route = useRoute()
// llegar desde una reserva/sitio/itinerario (?expense=id) enciende ese gasto
const highlightId = ref<number | null>(null)

useTripTabData(() => props.trip, {
  load(tripId) {
    store.load(tripId)
    bookings.load(tripId)
    categoriesStore.load('expense')
    places.load(tripId)
    attachments.load(tripId)
  },
  afterFirstLoad() {
    const fromQuery = Number(route.query.expense)
    if (fromQuery) {
      highlightId.value = fromQuery
      setTimeout(() => (highlightId.value = null), 4000)
    }
  },
})

const placeById = computed(() => new Map(places.items.map((p) => [p.id, p])))

// primer recibo de cada gasto → id del adjunto (enlace cruzado a Ficheros)
const receiptIds = computed(() => {
  const map = new Map<number, number>()
  for (const a of [...attachments.items].reverse()) {
    if (a.expense_id != null) map.set(a.expense_id, a.id)
  }
  return map
})

// primera carga (sin datos aún): skeleton en vez de métricas a cero
const initialLoading = computed(() => store.loading && !store.items.length)

const {
  filters,
  showFilters,
  filtered,
  activeFilterCount,
  clearFilters,
  memberById,
  placeNameOf,
  payerName,
  allCategoryNames,
  categoryFilterOptions,
  excludeOptions,
  placeFilterOptions,
} = useExpenseFilters({
  trip: () => props.trip,
  items: () => store.items,
  categoryNames: () => categoriesStore.expense.map((c) => c.name),
  placeById: () => placeById.value,
})

// ---- métricas ----
// los gastos marcados fuera de estadísticas (vuelos…) siguen en la tabla, pero
// ni tarjetas ni gráficas los cuentan
const forStats = computed(() => {
  const partition = partitionForStats(filtered.value)
  return {
    ...partition,
    counted: spreadLodgingExpensesForStats(partition.counted, bookings.items),
  }
})
const stats = computed(() =>
  computeStats(
    forStats.value.counted,
    props.trip.travelers.length,
    tripDayCount(props.trip.start_date, props.trip.end_date, forStats.value.counted),
  ),
)
const breakdown = computed(() =>
  currencyBreakdown(forStats.value.counted, props.trip.base_currency),
)
const budgetPct = computed(() => budgetPercent(store.summary))

// ---- tabla ----
const rows = computed(() =>
  sortRows(buildRows(filtered.value, payerName, placeNameOf), tableGroup.value),
)
const groupTotals = computed(() => computeGroupTotals(rows.value, tableGroup.value))

// ---- selección múltiple y acciones en bloque ----
const selected = ref<ExpenseRow[]>([])
const bulkWorking = ref(false)

// la barra sigue montada mientras se recoge: conservar el último recuento
// evita que el rótulo cambie a "0 seleccionados" durante la animación
const bulkCount = ref(0)
watch(
  () => selected.value.length,
  (n) => {
    if (n) bulkCount.value = n
  },
)

const bulkCategoryOptions = computed(() =>
  allCategoryNames.value.map((name) => ({ value: name, label: name })),
)
function bulkPayerPayload(value: number | 'none' | 'common') {
  if (value === 'common') return { paid_by_common: true }
  if (value === 'none') return { paid_by_id: null, paid_by_common: false }
  return { paid_by_id: value }
}

async function applyBulk(payload: {
  category?: string
  paid_by_id?: number | null
  paid_by_common?: boolean
}) {
  bulkWorking.value = true
  try {
    const count = selected.value.length
    await store.bulkUpdate(selected.value.map((e) => e.id), payload)
    notify.success(t('expenses.toast.bulkUpdated', { n: count }))
    selected.value = []
  } finally {
    bulkWorking.value = false
  }
}

function bulkDelete() {
  const count = selected.value.length
  confirmAction({
    message: t('expenses.confirm.bulkDeleteMessage', { n: count }),
    header: t('expenses.confirm.bulkDeleteHeader'),
    acceptLabel: t('expenses.confirm.bulkDeleteAccept', { n: count }),
    accept: async () => {
      bulkWorking.value = true
      try {
        await store.bulkRemove(selected.value.map((e) => e.id))
        notify.success(t('expenses.toast.bulkDeleted', { n: count }))
        selected.value = []
      } finally {
        bulkWorking.value = false
      }
    },
  })
}

const {
  showForm,
  editing,
  openNew,
  openEdit,
  removeItem: removeExpense,
} = useCrudView<Expense>({
  confirm: (expense) => ({
    message: t('expenses.confirm.deleteMessage', { name: expense.description }),
    header: t('expenses.confirm.deleteHeader'),
  }),
  remove: (expense) => store.remove(expense.id),
})
</script>

<template>
  <div>
    <div v-if="initialLoading" class="flex flex-col gap-5">
      <TabSkeleton variant="stats" />
      <TabSkeleton variant="table" :rows="8" />
    </div>

    <template v-else>
    <ExpenseStatsCards
      :stats="stats"
      :summary="store.summary"
      :budgetPct="budgetPct"
      :currency="trip.base_currency"
      :activeFilterCount="activeFilterCount"
      :currencyBreakdown="breakdown"
      :excludedCount="forStats.excludedCount"
      :excludedTotal="forStats.excludedTotal"
    />

    <!-- barra de acciones: alta + menú (importar, exportar, conversor) y la
         vista a la derecha (solo iconos en móvil); debajo, filtros y agrupar
         con su panel -->
    <div class="flex flex-wrap items-center gap-2 mb-3">
      <AuButton variant="primary" @click="openNew">
        <template #icon><i class="pi pi-plus" /></template>
        {{ $t('expenses.actions.newExpense') }}
      </AuButton>
      <AuMenu :items="actionItems" :title="$t('common.actions.more')">
        <template #trigger>
          <AuIconButton :label="$t('common.actions.more')" variant="secondary" tooltip tooltip-side="bottom" class="shrink-0">
            <template #icon><i class="pi pi-ellipsis-h" /></template>
          </AuIconButton>
        </template>
      </AuMenu>
      <span class="flex-1" />
      <ClusterBtn v-model="viewMode" :options="viewOptions" icon-only="mobile" :aria-label="$t('expenses.view.label')" />
      <div v-if="viewMode !== 'balances'" class="basis-full flex items-center gap-2">
        <AuButton
          collapse-label
          :pressed="showFilters"
          :count="activeFilterCount || undefined"
          @click="showFilters = !showFilters"
        >
          <template #icon><i class="pi pi-sliders-h" /></template>
          {{ $t('common.actions.filters') }}
        </AuButton>
        <AuSelect
          :items="tableGroupOptions"
          v-if="viewMode === 'table'"
          v-model="tableGroup"
          class="flex-1 sm:flex-none sm:w-52"
        />
      </div>
      <!-- -mt-2 anula el gap extra de la línea fantasma cerrada -->
      <div v-if="viewMode !== 'balances'" class="w-full -mt-2">
        <AuCollapse :open="showFilters">
        <div class="pt-2">
          <ExpenseFilterPanel
            :filters="filters"
            :categoryOptions="categoryFilterOptions"
            :excludeOptions="excludeOptions"
            :travelers="trip.travelers"
            :placeOptions="placeFilterOptions"
            :activeFilterCount="activeFilterCount"
            @clear="clearFilters"
          />
        </div>
      </AuCollapse></div>
    </div>

    <EmptyState
      v-if="!store.loading && !store.items.length"
      icon="pi pi-wallet"
      :title="$t('expenses.empty.title')"
      :subtitle="$t('expenses.empty.subtitle')"
    />

    <div v-else>
      <TabSkeleton
        v-if="renderedView !== viewMode"
        :variant="viewMode === 'table' ? 'table' : 'cards'"
        :rows="8"
      />
      <p
        v-else-if="renderedView !== 'balances' && !filtered.length"
        class="text-center text-sm text-ink-faint py-10"
      >
        {{ $t('expenses.empty.noMatch') }}
      </p>
      <div v-else-if="renderedView === 'table'" class="tt-anim-rise">
        <!-- la barra de acciones en bloque despliega y recoge como el panel de
             filtros: la tabla se desplaza con ella en vez de dar un salto -->
        <AuCollapse :open="!!selected.length">
          <ExpenseBulkBar
            :count="bulkCount"
            :working="bulkWorking"
            :categoryOptions="bulkCategoryOptions"
            :travelers="trip.travelers"
            @set-category="(name) => applyBulk({ category: name })"
            @set-payer="(value) => applyBulk(bulkPayerPayload(value))"
            @delete="bulkDelete"
            @clear="selected = []"
          />
        </AuCollapse>

        <component
          :is="isDesktop ? ExpenseTable : ExpenseList"
          v-model:selection="selected"
          :rows="rows"
          :groupBy="tableGroup"
          :groupTotals="groupTotals"
          :memberById="memberById"
          :placeById="placeById"
          :trip="trip"
          :catColor="catColor"
          :highlightId="highlightId"
          :receiptIds="receiptIds"
          @edit="openEdit"
          @remove="removeExpense"
        />
      </div>

      <div v-else-if="renderedView === 'charts'" class="tt-anim-rise">
        <ExpenseChartsPanel
          :filtered="forStats.counted"
          :trip="trip"
          :catColor="catColor"
          :payerName="payerName"
          :placeNameOf="placeNameOf"
          :excludedCategories="filters.excludedCategories"
          :excludedCount="forStats.excludedCount"
        />
      </div>

      <div v-else class="tt-anim-rise">
        <BalancesPanel :trip="trip" />
      </div>
    </div>
    </template>

    <ExpenseFormDialog v-model:visible="showForm" :trip="trip" :expense="editing" />
    <CurrencyConverterDialog v-model:visible="showConverter" :baseCurrency="trip.base_currency" />
    <ExpenseImportDialog v-model:visible="showImport" :trip="trip" />
  </div>
</template>
