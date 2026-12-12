<script setup lang="ts">
import { AuChip, AuDataTable, AuIconButton, AuTooltip } from 'audhumla'
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import EntityLink from '../trip/EntityLink.vue'
import type { Attachment } from '../../api/types'
import { useAttachmentsStore } from '../../stores/attachments'
import { formatDate } from '../../composables/useMoney'
import { useMediaQuery } from '../../composables/useMediaQuery'
import { fileIcon, formatSize } from '../../utils/files'

// Una sección de la pestaña Ficheros (documentación del viaje o recibos de
// gastos): tabla en escritorio y, en móvil, tarjetas con cada dato en su
// fila — como la lista de gastos — para no obligar a hacer scroll lateral.
const props = defineProps<{
  items: Attachment[]
  kind: 'trip' | 'receipts'
  tripId: number
  bookingTitle: Map<number, string>
  expenseDesc: Map<number, string>
  /** adjunto enlazado desde un gasto: se enciende */
  highlightId: number | null
}>()
defineEmits<{ remove: [id: number, name: string]; rename: [file: Attachment] }>()

const { t } = useI18n()
const store = useAttachmentsStore()
const columns = computed(() => [
  { key: 'file', header: t('bookings.files.columns.file') },
  {
    key: 'link',
    header: props.kind === 'trip' ? t('bookings.files.columns.booking') : t('bookings.files.columns.expense'),
    class: 'w-64',
  },
  { key: 'size', header: t('bookings.files.columns.size'), class: 'w-24' },
  { key: 'uploaded', header: t('bookings.files.columns.uploaded'), class: 'w-32' },
  { key: 'actions', class: 'w-32' },
])
const isDesktop = useMediaQuery('(min-width: 640px)')

function rowClass(row: Attachment): string {
  return row.id === props.highlightId ? 'tt-row-flash' : ''
}
</script>

<template>
  <!-- escritorio: tabla -->
  <AuDataTable
    v-if="isDesktop"
    :rows="items"
    :columns="columns"
    :row-key="(row) => row.id"
    :row-class="rowClass"
    min-width="560px"
  >
    <template #cell-file="{ row }">
        <div class="flex items-center gap-2">
          <i :class="fileIcon(row.content_type)" />
          <a
            :href="store.downloadUrl(row.id, true)"
            target="_blank"
            rel="noopener"
            class="text-ink hover:text-info hover:underline"
          >
            {{ row.original_name }}
          </a>
        </div>
    </template>
    <template #cell-link="{ row }">
        <template v-if="kind === 'trip'">
          <AuChip
            v-if="row.booking_id && bookingTitle.get(row.booking_id)"
          >{{ bookingTitle.get(row.booking_id) }}</AuChip>
          <span v-else class="text-xs text-ink-faint">{{ $t('bookings.files.tripLevel') }}</span>
        </template>
        <span v-else class="flex items-center gap-2 min-w-0">
          <EntityLink type="expense" :tripId="tripId" :targetId="row.expense_id!" />
          <span class="text-sm text-ink-muted truncate">
            {{ expenseDesc.get(row.expense_id!) ?? '—' }}
          </span>
        </span>
    </template>
    <template #cell-size="{ row }">
        <span class="text-sm text-ink-muted">{{ formatSize(row.size_bytes) }}</span>
    </template>
    <template #cell-uploaded="{ row }">
        <span class="text-sm text-ink-muted">{{ formatDate(row.created_at) }}</span>
    </template>
    <template #cell-actions="{ row }">
        <div class="flex gap-1 justify-end">
          <AuTooltip :content="$t('bookings.files.rename.action')" side="top">
            <AuIconButton
              :label="$t('bookings.files.rename.action')"
              variant="ghost"
              size="sm"
              @click="$emit('rename', row)"
            >
            <template #icon><i class="pi pi-pencil" /></template>
          </AuIconButton>
          </AuTooltip>
          <a :href="store.downloadUrl(row.id)" download>
            <AuIconButton
              :label="$t('common.actions.download')"
              variant="ghost"
              size="sm"
            >
              <template #icon><i class="pi pi-download" /></template>
            </AuIconButton>
          </a>
          <AuIconButton
            :label="$t('common.actions.delete')"
            variant="ghost"
            tone="danger"
            size="sm"
            @click="$emit('remove', row.id, row.original_name)"
          >
            <template #icon><i class="pi pi-trash" /></template>
          </AuIconButton>
        </div>
    </template>
  </AuDataTable>

  <!-- móvil: una tarjeta por fichero, cada dato en su línea -->
  <div v-else class="tt-stagger flex flex-col gap-2">
    <div
      v-for="att in items"
      :key="att.id"
      class="bg-surface rounded-card border border-line p-3 transition-colors duration-500"
      :class="rowClass(att)"
    >
      <div class="flex items-start gap-2">
        <i :class="fileIcon(att.content_type)" class="mt-0.5 shrink-0" />
        <a
          :href="store.downloadUrl(att.id, true)"
          target="_blank"
          rel="noopener"
          class="flex-1 min-w-0 text-sm font-medium text-ink wrap-break-word hover:text-info hover:underline"
        >
          {{ att.original_name }}
        </a>
        <div class="flex gap-1 -mt-1.5 -mr-1.5 shrink-0">
          <AuIconButton
            :label="$t('bookings.files.rename.action')"
            variant="ghost"
            size="sm"
            @click="$emit('rename', att)"
          >
            <template #icon><i class="pi pi-pencil" /></template>
          </AuIconButton>
          <a :href="store.downloadUrl(att.id)" download>
            <AuIconButton
              :label="$t('common.actions.download')"
              variant="ghost"
              size="sm"
            >
              <template #icon><i class="pi pi-download" /></template>
            </AuIconButton>
          </a>
          <AuIconButton
            :label="$t('common.actions.delete')"
            variant="ghost"
            tone="danger"
            size="sm"
            @click="$emit('remove', att.id, att.original_name)"
          >
            <template #icon><i class="pi pi-trash" /></template>
          </AuIconButton>
        </div>
      </div>
      <dl class="mt-2 flex flex-col gap-1 text-xs">
        <div class="flex items-center gap-2 min-w-0">
          <dt class="text-ink-faint w-16 shrink-0">
            {{ kind === 'trip' ? $t('bookings.files.columns.booking') : $t('bookings.files.columns.expense') }}
          </dt>
          <dd class="min-w-0 flex items-center gap-2">
            <template v-if="kind === 'trip'">
              <AuChip
                v-if="att.booking_id && bookingTitle.get(att.booking_id)"
              >{{ bookingTitle.get(att.booking_id) }}</AuChip>
              <span v-else class="text-ink-faint">{{ $t('bookings.files.tripLevel') }}</span>
            </template>
            <template v-else>
              <EntityLink type="expense" :tripId="tripId" :targetId="att.expense_id!" />
              <span class="text-ink-muted truncate">{{ expenseDesc.get(att.expense_id!) ?? '—' }}</span>
            </template>
          </dd>
        </div>
        <div class="flex items-center gap-2">
          <dt class="text-ink-faint w-16 shrink-0">{{ $t('bookings.files.columns.size') }}</dt>
          <dd class="text-ink-muted">{{ formatSize(att.size_bytes) }}</dd>
        </div>
        <div class="flex items-center gap-2">
          <dt class="text-ink-faint w-16 shrink-0">{{ $t('bookings.files.columns.uploaded') }}</dt>
          <dd class="text-ink-muted">{{ formatDate(att.created_at) }}</dd>
        </div>
      </dl>
    </div>
  </div>
</template>

<style scoped>
/* adjunto enlazado desde un gasto: se enciende y se apaga suave al limpiar */
:deep(tbody > tr > td) {
  transition: background-color var(--tt-dur-600) ease;
}
:deep(tbody > tr.tt-row-flash > td),
.tt-row-flash {
  background: color-mix(in srgb, var(--color-accent) 14%, transparent);
}
</style>
