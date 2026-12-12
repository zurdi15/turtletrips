<script setup lang="ts">
import { AuDateRangeField } from 'audhumla'
import { computed } from 'vue'

import { parseIsoDate, toIsoDate } from '../composables/useMoney'
import { intlLocale } from '../i18n'

// Rango de fechas del viaje: API con `Date` (la de toda la app) sobre
// AuDateRangeField, que trabaja con ISO. Las fechas del viaje se pintan de
// fondo para situar la selección dentro de él.
const props = defineProps<{
  clearable?: boolean
  tripStart?: string | null
  tripEnd?: string | null
}>()

const start = defineModel<Date | null>('start', { default: null })
const end = defineModel<Date | null>('end', { default: null })

const startIso = computed({
  get: () => (start.value ? toIsoDate(start.value) : null),
  set: (value: string | null) => (start.value = value ? parseIsoDate(value) : null),
})
const endIso = computed({
  get: () => (end.value ? toIsoDate(end.value) : null),
  set: (value: string | null) => (end.value = value ? parseIsoDate(value) : null),
})
const context = computed(() =>
  props.tripStart || props.tripEnd ? { start: props.tripStart ?? null, end: props.tripEnd ?? null } : undefined,
)
</script>

<template>
  <AuDateRangeField
    v-model:start="startIso"
    v-model:end="endIso"
    :context="context"
    :clearable="clearable"
    :locale="intlLocale()"
  />
</template>
