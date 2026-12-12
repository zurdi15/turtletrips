<script setup lang="ts">
import { AuTimeField } from 'audhumla'
import { computed } from 'vue'

// Hora del día con `Date` (1970-01-01THH:mm) como modelo, la convención de los
// formularios de agenda y reservas, sobre AuTimeField, que trabaja con "HH:mm".
defineProps<{ placeholder?: string }>()

const model = defineModel<Date | null>({ default: null })

const text = computed({
  get: () =>
    model.value
      ? `${String(model.value.getHours()).padStart(2, '0')}:${String(model.value.getMinutes()).padStart(2, '0')}`
      : null,
  set: (value: string | null) => (model.value = value ? new Date(`1970-01-01T${value}`) : null),
})
</script>

<template>
  <AuTimeField v-model="text" :placeholder="placeholder" clearable />
</template>
