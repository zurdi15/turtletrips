<script setup lang="ts">
import { AuCheckbox, AuChip, AuDataTable, AuTooltip } from 'audhumla'
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import PayerBadge from './PayerBadge.vue'
import RowActions from '../ui/RowActions.vue'
import EntityLink from '../trip/EntityLink.vue'
import ExpenseNote from './ExpenseNote.vue'
import OutOfStatsMark from './OutOfStatsMark.vue'
import type { Expense, Place, Traveler, Trip } from '../../api/types'
import {
  isGroupSelected,
  rowGroupKey,
  toggleGroupSelection,
  type ExpenseGroupBy,
  type ExpenseRow,
} from '../../utils/expenses'
import { formatDate, formatMoney } from '../../composables/useMoney'
import { useRowFlash } from '../../composables/useRowFlash'

const props = defineProps<{
  rows: ExpenseRow[]
  groupBy: ExpenseGroupBy
  groupTotals: Map<string, { total: number; count: number }>
  memberById: Map<number, Traveler>
  placeById: Map<number, Place>
  trip: Trip
  catColor: (name: string) => string
  highlightId?: number | null
  /** primer recibo de cada gasto: paperclip que lleva a Ficheros con highlight */
  receiptIds?: Map<number, number>
}>()

defineEmits<{ edit: [expense: Expense]; remove: [expense: Expense] }>()

const selected = defineModel<ExpenseRow[]>('selection', { required: true })

function groupLabel(row: ExpenseRow): string {
  if (props.groupBy === 'day') return formatDate(row.day)
  if (props.groupBy === 'category') return row.category
  if (props.groupBy === 'place_name') return row.place_name
  return row.payer_name
}

// --- resaltar un gasto al llegar enlazado (?expense=id desde reserva/sitio/itinerario) ---

const { t } = useI18n()
const tableRef = ref<{ $el?: HTMLElement } | null>(null)
const first = ref(0)
const pageRows = ref(50)

const columns = computed(() => [
  { key: 'day', header: t('expenses.fields.date'), class: 'w-28 whitespace-nowrap' },
  { key: 'category', header: t('expenses.fields.category'), class: 'w-36' },
  { key: 'description', header: t('expenses.fields.description') },
  { key: 'amount', header: t('expenses.fields.amount'), class: 'w-32', align: 'end' as const },
  { key: 'payer', header: t('expenses.table.paid'), class: 'w-28' },
  { key: 'actions', class: 'w-24' },
])

const { rowClass } = useRowFlash({
  rows: () => props.rows,
  highlightId: () => props.highlightId,
  first,
  pageRows,
  root: () => tableRef.value?.$el,
})
</script>

<template>
  <AuDataTable
    ref="tableRef"
    v-model:selection="selected"
    v-model:first="first"
    v-model:page-size="pageRows"
    :rows="rows"
    :columns="columns"
    :row-key="(row) => row.id"
    selectable
    :page-sizes="[25, 50, 100, 200]"
    :row-class="rowClass"
    min-width="640px"
    :group-by="groupBy !== 'none' ? (row) => rowGroupKey(row, groupBy) : undefined"
    :class="{ 'tt-grouped': groupBy !== 'none' }"
  >
    <template #group="{ row }">
      <div class="flex items-center gap-3 py-0.5">
        <AuTooltip :content="$t('expenses.table.selectGroup')" side="right">
          <AuCheckbox
            :modelValue="isGroupSelected(rows, selected, row, groupBy)"
            @update:modelValue="selected = toggleGroupSelection(rows, selected, row, groupBy)"
            @click.stop
          />
        </AuTooltip>
        <span class="font-semibold text-ink">{{ groupLabel(row) }}</span>
        <span class="text-xs text-ink-faint">
          {{ $t('expenses.table.groupCount', { n: groupTotals.get(rowGroupKey(row, groupBy))?.count ?? 0 }) }}
        </span>
        <span class="ml-auto font-semibold text-ink">
          {{ formatMoney(groupTotals.get(rowGroupKey(row, groupBy))?.total ?? 0, trip.base_currency) }}
        </span>
      </div>
    </template>
    <template #cell-day="{ row }">{{ formatDate(row.day) }}</template>
    <template #cell-category="{ row }">
        <AuChip
          :style="{
            background: `${catColor(row.category)}20`,
            color: catColor(row.category),
          }"
        >{{ row.category }}</AuChip>
      </template>
    <template #cell-description="{ row }">
        <span>{{ row.description }}</span>
        <!-- reserva y sitio como iconos agrupados: fila propia en móvil
             (como en las tarjetas de reserva), en línea desde sm -->
        <span
          v-if="row.booking_id || (row.place_id && placeById.get(row.place_id)) || receiptIds?.has(row.id)"
          class="mt-1.5 flex items-center gap-2 sm:mt-0 sm:ml-2 sm:inline-flex sm:align-middle"
        >
          <EntityLink
            v-if="receiptIds?.has(row.id)"
            type="attachment"
            :tripId="trip.id"
            :targetId="receiptIds.get(row.id)!"
            :tooltip="$t('expenses.table.viewReceipt')"
          />
          <EntityLink v-if="row.booking_id" type="booking" :tripId="trip.id" :targetId="row.booking_id" />
          <EntityLink
            v-if="row.place_id && placeById.get(row.place_id)"
            type="place"
            :tripId="trip.id"
            :targetId="row.place_id"
            :tooltip="$t('expenses.table.placeTooltip', { name: placeById.get(row.place_id)!.name })"
          />
        </span>
        <ExpenseNote v-if="row.notes" :text="row.notes" />
      </template>
    <template #cell-amount="{ row }">
        <div class="text-right">
          <!-- lo pagado manda; la conversión a la moneda base va de caption -->
          <div class="font-medium">{{ formatMoney(row.amount, row.currency) }}</div>
          <div v-if="row.currency !== trip.base_currency" class="text-xs text-ink-faint">
            ≈ {{ formatMoney(row.amount_base, trip.base_currency) }}
          </div>
          <OutOfStatsMark v-if="!row.in_stats" />
        </div>
      </template>
    <template #cell-payer="{ row }">
        <PayerBadge :expense="row" :memberById="memberById">
          <span class="text-ink-disabled text-xs">—</span>
        </PayerBadge>
      </template>
    <template #cell-actions="{ row }">
        <RowActions
          always
          class="justify-end"
          @edit="$emit('edit', row)"
          @remove="$emit('remove', row)"
        />
      </template>
  </AuDataTable>
</template>

<style scoped>
/* con agrupación, las filas de datos (no el encabezado del grupo) se indentan
   para distinguir qué pertenece a cada agrupación */
.tt-grouped :deep(tbody > tr:not(:has(> td[colspan])) > td:nth-child(2)) {
  padding-left: 1.75rem;
}

/* gasto enlazado desde otra pestaña: se enciende y se apaga suave al limpiar */
:deep(tbody > tr > td) {
  transition: background-color var(--tt-dur-600) ease;
}
:deep(tbody > tr.tt-row-flash > td) {
  background: color-mix(in srgb, var(--color-accent) 14%, transparent);
}
</style>
