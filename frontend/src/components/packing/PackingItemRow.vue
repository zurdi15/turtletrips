<script setup lang="ts">
import { MenuIcon, ShoppingCartIcon } from '@lucide/vue'
import { AuCheckbox, AuIcon, AuTooltip } from 'audhumla'
import RowActions from '../ui/RowActions.vue'
import PackingQuantity from './PackingQuantity.vue'
import type { PackingItem } from '../../api/types'

defineProps<{
  item: PackingItem
  /** maleta de solo consulta: ni check ni acciones */
  editable: boolean
  /** modo Ordenar: aparece el asa del drag & drop */
  reorderable?: boolean
}>()
defineEmits<{ toggle: []; edit: []; remove: [] }>()
</script>

<template>
  <!-- fila single-root: vive dentro del <draggable> de su categoría -->
  <li
    class="flex items-center gap-3 px-4 py-2 border-b border-line-faint last:border-b-0 hover:bg-surface-hover group/item"
  >
    <AuTooltip v-if="reorderable" :content="$t('packing.dragHint')" side="top">
      <AuIcon :icon="MenuIcon" class="text-ink-faint hover:text-ink-secondary tt-drag-handle cursor-grab active:cursor-grabbing shrink-0" />
    </AuTooltip>
    <AuCheckbox :modelValue="item.checked" :disabled="!editable" @update:modelValue="$emit('toggle')" />
    <span
      class="flex-1 transition-colors duration-200"
      :class="{ 'line-through text-ink-faint': item.checked }"
    >
      {{ item.name }}
      <PackingQuantity :quantity="item.quantity" />
      <AuTooltip v-if="item.url" :content="$t('packing.purchaseLink')" side="top">
        <a
          :href="item.url"
          target="_blank"
          rel="noopener"
          class="ml-1 text-info hover:underline text-xs"
          @click.stop
        >
        <AuIcon :icon="ShoppingCartIcon" />
      </a>
      </AuTooltip>
    </span>
    <RowActions v-if="editable" @edit="$emit('edit')" @remove="$emit('remove')" />
  </li>
</template>
