<script setup lang="ts">
import { AuDateField } from 'audhumla'
import { computed } from 'vue'

import { parseIsoDate, toIsoDate } from '../../composables/useMoney'
import { intlLocale } from '../../i18n'

// Fecha suelta con `Date` como modelo (la convención de la app) sobre
// AuDateField, que trabaja con ISO. Las fechas del viaje no se pintan aquí: el
// selector de rango es quien las enseña de fondo.
defineProps<{
  tripStart?: string | null
  tripEnd?: string | null
  clearable?: boolean
}>()

const model = defineModel<Date | null>({ default: null })

const iso = computed({
  get: () => (model.value ? toIsoDate(model.value) : null),
  set: (value: string | null) => (model.value = value ? parseIsoDate(value) : null),
})
</script>

<template>
  <AuDateField v-model="iso" :clearable="clearable" :locale="intlLocale()" />
</template>
