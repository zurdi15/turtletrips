<script setup lang="ts">
import { AuIconButton, AuInput, AuStepper, AuTooltip } from 'audhumla'
import { ref } from 'vue'
import RowActions from '../ui/RowActions.vue'
import PackingCategorySelect from './PackingCategorySelect.vue'
import PackingQuantity from './PackingQuantity.vue'
import type { PackingTemplateItem } from '../../api/types'
import type { PackingAddPayload } from './PackingAddBar.vue'

const props = defineProps<{
  item: PackingTemplateItem
  /** plantilla de otro viajero: fila de solo consulta */
  readonly?: boolean
  /** modo Ordenar: aparece el asa del drag & drop */
  reorderable?: boolean
}>()
const emit = defineEmits<{
  save: [payload: PackingAddPayload]
  remove: []
}>()

// fila con edición inline (nombre + cantidad + categoría + enlace, sin diálogo)
const editing = ref(false)
const editName = ref('')
const editQuantity = ref(1)
const editCategory = ref('')
const editUrl = ref('')

function startEdit() {
  editing.value = true
  editName.value = props.item.name
  editQuantity.value = props.item.quantity
  editCategory.value = props.item.category
  editUrl.value = props.item.url ?? ''
}

function save() {
  if (!editName.value.trim()) return
  emit('save', {
    name: editName.value.trim(),
    category: editCategory.value,
    url: editUrl.value.trim() || null,
    quantity: editQuantity.value,
  })
  editing.value = false
}
</script>

<template>
  <li
    class="flex flex-wrap items-center gap-2 px-3 py-1.5 border-b border-line-faint last:border-b-0 hover:bg-surface-hover group/item text-sm"
  >
    <template v-if="editing">
      <AuInput v-model="editName" size="sm" class="flex-1 min-w-32" @keyup.enter="save" />
      <AuStepper v-model="editQuantity" :label="$t('packing.quantity')" :min="1" :max="99" size="compact" editable :precision="0" disable-at-limits class="w-32" />
      <PackingCategorySelect v-model="editCategory" size="small" class="w-36" />
      <AuInput v-model="editUrl" size="sm" placeholder="https://…" class="w-32" />
      <AuIconButton
        :label="$t('common.actions.save')"
        variant="ghost"
        size="sm"
        @click="save"
      >
        <template #icon><i class="pi pi-check" /></template>
      </AuIconButton>
      <AuIconButton
        :label="$t('common.actions.cancel')"
        variant="ghost"
        size="sm"
        @click="editing = false"
      >
        <template #icon><i class="pi pi-times" /></template>
      </AuIconButton>
    </template>
    <template v-else>
      <AuTooltip v-if="reorderable" :content="$t('packing.dragHint')" side="top">
        <i
          class="pi pi-bars text-xs text-ink-faint hover:text-ink-secondary tt-drag-handle cursor-grab active:cursor-grabbing shrink-0"
        />
      </AuTooltip>
      <span class="flex-1 text-ink">
        {{ item.name }}
        <PackingQuantity :quantity="item.quantity" />
        <AuTooltip v-if="item.url" :content="$t('packing.purchaseLink')" side="top">
          <a
            :href="item.url"
            target="_blank"
            rel="noopener"
            class="ml-1 text-info hover:underline text-xs"
          >
          <i class="pi pi-shopping-cart" />
        </a>
        </AuTooltip>
      </span>
      <RowActions v-if="!readonly" @edit="startEdit" @remove="$emit('remove')" />
    </template>
  </li>
</template>
