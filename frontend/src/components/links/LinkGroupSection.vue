<script setup lang="ts">
import { AuIconButton, AuTooltip } from 'audhumla'
import { useI18n } from 'vue-i18n'
import draggable from 'vuedraggable'
import LinkRow from './LinkRow.vue'
import type { LinkGroup, TripLink } from '../../api/types'
import { LINK_GROUP_ICONS } from '../../constants'

defineProps<{
  /** null = enlaces sin bloque */
  group: LinkGroup | null
  /** espejo local del padre: el <draggable> lo reordena en sitio */
  links: TripLink[]
  /** sin cabecera (único cubo cuando aún no hay bloques) */
  bare?: boolean
  /** modo Ordenar: asas visibles y drag & drop activo */
  reorderable?: boolean
}>()
defineEmits<{
  edit: []
  remove: []
  add: []
  editLink: [link: TripLink]
  removeLink: [link: TripLink]
  /** fin de un arrastre de enlaces (el padre persiste la disposición entera) */
  reorder: []
}>()
const { t } = useI18n()
const DEFAULT_ICON = LINK_GROUP_ICONS[0]
</script>

<template>
  <section class="bg-surface rounded-card border border-line overflow-hidden">
    <header
      v-if="!bare"
      class="flex items-center gap-2 px-3 py-2 border-b border-line-subtle bg-surface-soft"
    >
      <!-- asa del drag & drop de BLOQUES (el <draggable> exterior vive en la pestaña) -->
      <AuTooltip v-if="group && reorderable" :content="t('links.dragHint')" side="top">
        <i
          class="pi pi-bars text-xs text-ink-faint hover:text-ink-secondary tt-group-handle cursor-grab active:cursor-grabbing"
        />
      </AuTooltip>
      <i
        :class="group ? `mdi mdi-${group.icon ?? DEFAULT_ICON}` : 'mdi mdi-tray'"
        class="text-lg text-ink-muted leading-none"
      />
      <h3 class="flex-1 font-semibold text-ink truncate text-sm">
        {{ group?.name ?? t('links.noGroup') }}
      </h3>
      <span class="text-2xs text-ink-faint whitespace-nowrap">
        {{ t('links.count', links.length) }}
      </span>
      <AuTooltip :content="t('links.addHere')" side="top">
        <AuIconButton
          :label="t('links.addHere')"
          variant="ghost"
          size="sm"
          @click="$emit('add')"
        >
        <template #icon><i class="pi pi-plus" /></template>
      </AuIconButton>
      </AuTooltip>
      <div v-if="group" class="flex gap-1">
        <AuIconButton
          :label="$t('common.actions.edit')"
          variant="ghost"
          size="sm"
          @click="$emit('edit')"
        >
          <template #icon><i class="pi pi-pencil" /></template>
        </AuIconButton>
        <AuIconButton
          :label="$t('common.actions.delete')"
          variant="ghost"
          tone="danger"
          size="sm"
          @click="$emit('remove')"
        >
          <template #icon><i class="pi pi-trash" /></template>
        </AuIconButton>
      </div>
    </header>

    <!-- alto mínimo: un bloque vacío sigue siendo destino del arrastre, y la
         pista se pinta encima (absoluta) para no ser hija del <draggable> -->
    <div class="relative">
      <draggable
        :list="links"
        group="links"
        item-key="id"
        handle=".tt-drag-handle"
        :disabled="!reorderable"
        ghost-class="opacity-40"
        tag="div"
        class="tt-stagger divide-y divide-line-subtle min-h-11"
        @end="$emit('reorder')"
      >
        <template #item="{ element }">
          <LinkRow
            :link="element"
            :reorderable="reorderable"
            @edit="$emit('editLink', element)"
            @remove="$emit('removeLink', element)"
          />
        </template>
      </draggable>
      <p
        v-if="!links.length"
        class="absolute inset-0 flex items-center px-4 text-xs text-ink-faint pointer-events-none"
      >
        {{ t('links.groupEmpty') }}
      </p>
    </div>
  </section>
</template>
