<script setup lang="ts">
import { AuButton, AuIconButton, AuInput, AuStepper, AuTooltip } from 'audhumla'
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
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
    <!-- móvil en dos filas: nombre + añadir, y debajo cantidad, categoría (con todo el
         ancho sobrante, que es lo que hay que poder leer) y enlace. En escritorio, una -->
    <AuInput v-model="name" :placeholder="placeholder" class="min-w-0 flex-1 sm:order-1 sm:flex-none sm:w-56" @keyup.enter="add" />
    <AuButton
      collapse-label
      variant="primary"
      class="shrink-0 sm:order-6"
      @click="add"
    >
      <template #icon><i class="pi pi-plus" /></template>
      {{ t('common.actions.add') }}
    </AuButton>
    <span class="basis-full sm:hidden" />
    <AuStepper v-model="quantity" :label="t('packing.quantity')" :min="1" :max="99" size="compact" editable :precision="0" disable-at-limits class="w-32 shrink-0 sm:order-2" />
    <PackingCategorySelect v-model="category" class="flex-1 min-w-0 sm:order-3 sm:flex-none sm:w-44" />
    <AuTooltip :content="t('packing.addBar.linkTooltip')" side="top">
      <AuIconButton
        :label="t('packing.addBar.linkTooltip')"
        variant="secondary"
        :aria-pressed="showUrlField"
        :class="['sm:order-4', showUrlField && 'bg-surface-sunken']"
        @click="showUrlField = !showUrlField"
      >
        <template #icon><i class="pi pi-link" /></template>
      </AuIconButton>
    </AuTooltip>
    <AuInput
      v-if="showUrlField"
      v-model="url"
      :placeholder="t('packing.addBar.urlPlaceholder')"
      class="w-full sm:order-5 sm:w-56"
      @keyup.enter="add"
    />
  </div>
</template>
