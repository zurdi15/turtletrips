<script setup lang="ts">
import { AuAlert, AuButton, AuChip, AuDataTable, AuDialog } from 'audhumla'
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import UploadButton from '../ui/UploadButton.vue'
import type { ImportResult, Trip } from '../../api/types'
import { useExpensesStore } from '../../stores/expenses'
import { formatDate, formatMoney } from '../../composables/useMoney'
import { useNotify } from '../../composables/useNotify'

const props = defineProps<{ trip: Trip }>()
const visible = defineModel<boolean>('visible', { required: true })
const emit = defineEmits<{ imported: [count: number] }>()

const { t } = useI18n()
const notify = useNotify()
const store = useExpensesStore()

const file = ref<File | null>(null)
const preview = ref<ImportResult | null>(null)
const loading = ref(false)
const importing = ref(false)

const columns = computed(() => [
  { key: 'day', header: t('expenses.fields.date') },
  { key: 'category', header: t('expenses.fields.category') },
  { key: 'description', header: t('expenses.fields.description') },
  { key: 'amount', header: t('expenses.fields.amount') },
  { key: 'amount_base', header: t('expenses.import.inCurrency', { currency: props.trip.base_currency }) },
  { key: 'paid_by', header: t('expenses.fields.paidBy') },
  { key: 'place', header: t('expenses.fields.place') },
  { key: 'notes', header: t('expenses.fields.notes') },
])

function reset() {
  file.value = null
  preview.value = null
}

watch(visible, (open) => {
  if (!open) reset()
})

async function onFileChosen(chosen: File) {
  file.value = chosen
  loading.value = true
  try {
    preview.value = await store.importCsv(chosen, true)
  } catch (err) {
    notify.error(t('expenses.import.readError'), err)
    reset()
  } finally {
    loading.value = false
  }
}

async function confirmImport() {
  if (!file.value) return
  importing.value = true
  try {
    const result = await store.importCsv(file.value, false)
    notify.success(t('expenses.import.imported', { n: result.imported }))
    emit('imported', result.imported)
    visible.value = false
    reset()
  } catch (err) {
    notify.error(t('expenses.import.importError'), err)
  } finally {
    importing.value = false
  }
}

</script>

<template>
  <AuDialog v-model:open="visible" :title="$t('expenses.import.title')" size="lg">
    <div v-if="!preview" class="flex flex-col gap-4">
      <p class="text-sm text-ink-secondary">
        {{ $t('expenses.import.introColumns') }}
        <code class="text-xs bg-surface-muted px-1 rounded-sm">{{ $t('expenses.import.columnsExample') }}</code>
        {{ $t('expenses.import.introAmounts') }}
        <code class="text-xs bg-surface-muted px-1 rounded-sm">1.528,00 €</code> {{ $t('expenses.import.introDates') }}
        <code class="text-xs bg-surface-muted px-1 rounded-sm">{{ $t('expenses.import.dateFormat') }}</code> {{ $t('expenses.import.or') }}
        <code class="text-xs bg-surface-muted px-1 rounded-sm">10 febrero 2026</code>.
        {{ $t('expenses.import.introRest') }}
      </p>
      <UploadButton
        :label="$t('expenses.import.chooseFile')"
        icon="pi pi-upload"
        accept=".csv,text/csv"
        :loading="loading"
        @file="onFileChosen"
      />
    </div>

    <div v-else class="flex flex-col gap-4">
      <div class="flex items-center gap-3 flex-wrap">
        <AuChip
          tone="success"
        >{{ $t('expenses.import.validRows', { n: preview.valid_rows.length }) }}</AuChip>
        <AuChip
          tone="danger"
          v-if="preview.errors.length"
        >{{ $t('expenses.import.errorRows', { n: preview.errors.length }) }}</AuChip>
        <AuButton
          variant="ghost"
          size="sm"
          @click="reset"
        >
          <template #icon><i class="pi pi-arrow-left" /></template>
          {{ $t('expenses.import.chooseAnother') }}
        </AuButton>
      </div>

      <AuAlert
        tone="warning"
        v-if="preview.errors.length"
      >
        <ul class="m-0 pl-4">
          <li v-for="err in preview.errors.slice(0, 8)" :key="err.row">
            {{ $t('expenses.import.rowError', { row: err.row, error: err.error }) }}
          </li>
          <li v-if="preview.errors.length > 8">{{ $t('expenses.import.moreErrors', { n: preview.errors.length - 8 }) }}</li>
        </ul>
      </AuAlert>

      <AuDataTable
        :rows="preview.valid_rows"
        :columns="columns"
        :row-key="(row) => row.row"
        scroll-height="320px"
        min-width="540px"
      >
        <template #cell-day="{ row }">{{ formatDate(row.day) }}</template>
        <template #cell-amount="{ row }">{{ formatMoney(row.amount, row.currency) }}</template>
        <template #cell-amount_base="{ row }">{{ formatMoney(row.amount_base, trip.base_currency) }}</template>
      </AuDataTable>
    </div>

    <template #footer>
      <AuButton variant="ghost" @click="visible = false">{{ $t('common.actions.cancel') }}</AuButton>
      <AuButton
        variant="primary"
        v-if="preview"
        :disabled="!preview.valid_rows.length"
        :loading="importing"
        @click="confirmImport"
      >
        <template #icon><i class="pi pi-check" /></template>
        {{ $t('expenses.import.confirm', { n: preview.valid_rows.length }) }}
      </AuButton>
    </template>
  </AuDialog>
</template>
