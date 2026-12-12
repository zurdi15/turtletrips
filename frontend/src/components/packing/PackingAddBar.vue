<script setup lang="ts">
import { AuButton, AuIconButton, AuInput, AuTooltip } from 'audhumla'
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import QuantityStepper from '../ui/QuantityStepper.vue'
import PackingCategorySelect from './PackingCategorySelect.vue'

export interface PackingAddPayload {
  name: string
  category: string
  url: string | null
  quantity: number
}

const props = withDefaults(
  defineProps<{
    placeholder: string
    defaultCategory?: string
    /** función-prop: el componente espera la promesa y limpia su estado solo
     *  si tuvo éxito (si lanza, el texto se conserva y el padre notifica) */
    onAdd: (payload: PackingAddPayload) => Promise<void>
  }>(),
  { defaultCategory: 'Ropa' },
)
const { t } = useI18n()

const name = ref('')
const category = ref(props.defaultCategory)
const quantity = ref(1)
const url = ref('')
const showUrlField = ref(false)

async function add() {
  const trimmed = name.value.trim()
  if (!trimmed) return
  await props.onAdd({
    name: trimmed,
    category: category.value,
    url: url.value.trim() || null,
    quantity: quantity.value,
  })
  // la categoría se queda (se suelen apuntar varias cosas de la misma); la
  // cantidad vuelve a 1, que lo normal es llevar una
  name.value = ''
  quantity.value = 1
  url.value = ''
  showUrlField.value = false
}
</script>

<template>
  <div class="flex flex-wrap items-center gap-2">
    <AuInput v-model="name" :placeholder="placeholder" class="w-full sm:w-56" @keyup.enter="add" />
    <QuantityStepper v-model="quantity" :label="t('packing.quantity')" size="small" class="shrink-0" />
    <PackingCategorySelect v-model="category" class="flex-1 min-w-0 sm:flex-none sm:w-44" />
    <AuTooltip :content="t('packing.addBar.linkTooltip')" side="top">
      <AuIconButton
        :label="t('packing.addBar.linkTooltip')"
        variant="secondary"
        :aria-pressed="showUrlField"
        :class="showUrlField && 'bg-surface-sunken'"
        @click="showUrlField = !showUrlField"
      >
        <template #icon><i class="pi pi-link" /></template>
      </AuIconButton>
    </AuTooltip>
    <AuInput
      v-if="showUrlField"
      v-model="url"
      :placeholder="t('packing.addBar.urlPlaceholder')"
      class="w-full sm:w-56"
      @keyup.enter="add"
    />
    <AuButton
      collapse-label
      variant="primary"
      class="shrink-0"
      @click="add"
    >
      <template #icon><i class="pi pi-plus" /></template>
      {{ t('common.actions.add') }}
    </AuButton>
  </div>
</template>
