<script setup lang="ts">
import { AuStepper } from 'audhumla'

// contador − n +: los botones cubren el caso normal (2-5 unidades) y el número
// se puede escribir para los grandes (20 calcetines)
withDefaults(
  defineProps<{
    /** nombre accesible del grupo ("Cantidad") */
    label: string
    min?: number
    max?: number
    size?: 'small'
  }>(),
  { min: 1, max: 99, size: undefined },
)
const model = defineModel<number>({ required: true })
</script>

<template>
  <AuStepper v-model="model" :label="label" :min="min" :max="max" :size="size === 'small' ? 'compact' : 'md'" :class="size === 'small' ? 'w-32' : 'w-40'" editable :precision="0" disable-at-limits />
</template>
