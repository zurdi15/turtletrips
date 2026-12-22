<script setup lang="ts">
import { ExternalLinkIcon, MenuIcon } from '@lucide/vue'
import { AuIcon, AuMedia, AuTooltip } from 'audhumla'
import RowActions from '../ui/RowActions.vue'
import type { TripLink } from '../../api/types'
import { linkHost } from '../../utils/links'

defineProps<{
  link: TripLink
  /** modo Ordenar: aparece el asa del drag & drop */
  reorderable?: boolean
}>()
defineEmits<{ edit: []; remove: [] }>()
</script>

<template>
  <!-- fila single-root: vive dentro del <draggable> del bloque -->
  <div class="flex items-start gap-3 px-3 py-2.5 group/item hover:bg-surface-hover">
    <AuTooltip v-if="reorderable" :content="$t('links.dragHint')" side="top">
      <AuIcon :icon="MenuIcon" class="text-ink-faint hover:text-ink-secondary tt-drag-handle cursor-grab active:cursor-grabbing shrink-0" />
    </AuTooltip>
    <AuTooltip :content="$t('links.openLink')" side="top">
      <a
        :href="link.url"
        target="_blank"
        rel="noopener"
        class="flex-1 min-w-0 no-underline"
      >
      <div class="min-w-0">
        <!-- en móvil nombre y dominio van SIEMPRE en filas propias (con el
             wrap, un nombre corto dejaba el dominio pegado y uno largo no) -->
        <div class="flex flex-col gap-0.5 sm:flex-row sm:items-center sm:gap-2 sm:flex-wrap">
          <span
            class="text-sm font-medium text-ink group-hover/item:text-primary transition-colors duration-200"
          >
            {{ link.title }}
          </span>
          <span
            class="inline-flex items-center gap-1 text-2xs text-ink-faint truncate max-w-full sm:max-w-56"
          >
            <AuIcon :icon="ExternalLinkIcon" />
            {{ linkHost(link.url) }}
          </span>
        </div>
        <p v-if="link.notes" class="text-xs text-ink-faint mt-0.5 whitespace-pre-line max-w-note">
          {{ link.notes }}
        </p>
      </div>
      <!-- miniatura OG (hoteles de Booking/Agoda…): la descarga el servidor.
           Va en su propia fila, debajo del texto, para que se vea de verdad -->
      <AuMedia
        v-if="link.image_url"
        :src="link.image_url"
        :alt="link.title"
        image-class="w-full h-full object-cover transition-[opacity,transform] duration-300 group-hover/item:scale-[1.03]"
        class="mt-2 w-full sm:w-80 h-40 rounded-lg bg-surface-muted"
      />
    </a>
    </AuTooltip>
    <RowActions always class="justify-end shrink-0" @edit="$emit('edit')" @remove="$emit('remove')" />
  </div>
</template>
