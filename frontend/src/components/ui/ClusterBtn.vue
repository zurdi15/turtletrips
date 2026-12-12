<script setup lang="ts" generic="T extends string">
import { AuSegmented } from 'audhumla'
import { computed, useAttrs } from 'vue'

import { useMediaQuery } from '../../composables/useMediaQuery'
import { fontIcon } from '../../utils/fontIcon'

// Segmented control: opciones con icono de fuente (pi/mdi) sobre AuSegmented,
// que ya trae la pastilla deslizante y el foco por flechas.
const props = withDefaults(
  defineProps<{
    options: readonly { value: T; label?: string; icon?: string }[]
    size?: 'normal' | 'small'
    /** solo icono (`mobile`: solo por debajo de sm); el label queda como nombre accesible */
    iconOnly?: boolean | 'mobile'
  }>(),
  { size: 'normal', iconOnly: false },
)

const model = defineModel<T>({ required: true })
const attrs = useAttrs()
const narrow = useMediaQuery('(max-width: 639px)')
const compact = computed(() => props.iconOnly === true || (props.iconOnly === 'mobile' && narrow.value))

const items = computed(() =>
  props.options.map((option) => ({
    value: option.value,
    label: option.label ?? option.value,
    icon: option.icon ? fontIcon(option.icon) : undefined,
    iconOnly: compact.value || !option.label,
  })),
)
</script>

<template>
  <AuSegmented
    v-model="model"
    :items="items"
    :label="String(attrs['aria-label'] ?? '')"
    :size="size === 'small' ? 'sm' : 'md'"
  />
</template>
