<script setup lang="ts">
import { InfoIcon } from '@lucide/vue'
import { AuIcon, AuTooltip } from 'audhumla'
defineProps<{
  title: string
  /** texto del tooltip informativo (icono ⓘ junto al título) */
  info?: string
}>()
</script>

<template>
  <!-- sin margen propio: el call site decide (mb-6, mb-1…) vía class -->
  <div class="flex items-center gap-2">
    <h1 class="text-2xl font-bold text-ink-heading">{{ title }}</h1>
    <AuTooltip v-if="info" :content="info" side="bottom">
      <button
        class="text-ink-faint hover:text-ink-secondary transition-colors"
        :aria-label="$t('common.pageHeader.infoAria', { title: title.toLowerCase() })"
      >
      <AuIcon :icon="InfoIcon" />
    </button>
    </AuTooltip>
    <span v-if="$slots.actions" class="flex-1" />
    <slot name="actions" />
  </div>
</template>
