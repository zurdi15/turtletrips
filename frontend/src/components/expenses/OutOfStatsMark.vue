<script setup lang="ts">
import { EyeOffIcon } from '@lucide/vue'
import { AuIcon, AuTooltip } from 'audhumla'
// bajo el importe de un gasto marcado fuera de estadísticas, igual en la tabla
// y en la lista: el importe es real (presupuesto, saldos), solo no hace media
</script>

<template>
  <AuTooltip :content="$t('expenses.table.outOfStatsTooltip')" side="top">
    <div
      class="inline-flex items-center gap-1 text-2xs text-ink-faint whitespace-nowrap"
    >
    <!-- .pi fija 1rem y gana a las utilidades de tamaño: que herede el del texto -->
    <AuIcon :icon="EyeOffIcon" style="font-size: inherit" />
    {{ $t('expenses.table.outOfStats') }}
  </div>
  </AuTooltip>
</template>
