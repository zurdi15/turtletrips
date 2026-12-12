<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { AuButton, AuCheckbox } from 'audhumla'
import type { PrintOptions } from '../../utils/print'

// Barra de controles: NO se imprime (print:hidden). El interruptor de gastos
// solo aparece donde puede haberlos.
defineProps<{ backTo: string; allowExpenses: boolean }>()
const options = defineModel<PrintOptions>('options', { required: true })
defineEmits<{ print: [] }>()
</script>

<template>
  <div
    class="print:hidden sticky top-0 z-header bg-surface border-b border-line px-4 py-2.5 flex flex-wrap items-center gap-x-5 gap-y-2"
  >
    <AuButton
  :as="RouterLink"
  :to="backTo"
        variant="ghost"
        size="sm"
      >
        <template #icon><i class="pi pi-arrow-left" /></template>
        {{ $t('print.back') }}
      </AuButton>

    <label class="flex items-center gap-2 text-sm text-ink-secondary cursor-pointer">
      <AuCheckbox v-model="options.map" />
      {{ $t('print.toggleMap') }}
    </label>
    <label class="flex items-center gap-2 text-sm text-ink-secondary cursor-pointer">
      <AuCheckbox v-model="options.notes" />
      {{ $t('print.toggleNotes') }}
    </label>
    <label
      v-if="allowExpenses"
      class="flex items-center gap-2 text-sm text-ink-secondary cursor-pointer"
    >
      <AuCheckbox v-model="options.expenses" />
      {{ $t('print.toggleExpenses') }}
    </label>

    <AuButton
      variant="primary"
      size="sm"
      class="ml-auto"
      @click="$emit('print')"
    >
      <template #icon><i class="pi pi-print" /></template>
      {{ $t('print.action') }}
    </AuButton>
  </div>
</template>
