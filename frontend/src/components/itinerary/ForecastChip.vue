<script setup lang="ts">
import { DropletsIcon } from '@lucide/vue'
import { AuIcon, AuTooltip } from 'audhumla'
import type { DayForecast } from '../../api/types'
import { RAIN_ALERT_PCT, weatherIcon } from '../../utils/weather'

// previsión compacta de la agenda: cielo, máx/mín y la lluvia solo si amenaza.
// La misma en la cabecera del día y en las actividades
defineProps<{ forecast: DayForecast }>()
</script>

<template>
  <span class="inline-flex items-center gap-1.5 text-xs whitespace-nowrap">
    <AuIcon :icon="weatherIcon(forecast.weather_code)" size="sm" />
    <span class="tabular-nums">
      {{ Math.round(forecast.t_max) }}° / {{ Math.round(forecast.t_min) }}°
    </span>
    <AuTooltip v-if="(forecast.precip_prob ?? 0) >= RAIN_ALERT_PCT" :content="$t('itinerary.agenda.rainProb', { pct: forecast.precip_prob })" side="top">
      <span
        class="text-info"
      >
      <AuIcon :icon="DropletsIcon" size="xs" />{{ forecast.precip_prob }}%
    </span>
    </AuTooltip>
  </span>
</template>
