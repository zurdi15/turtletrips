<script setup lang="ts" generic="T extends string[] | string | null">
import { AuMultiSelect, AuSelect } from 'audhumla'
import { computed } from 'vue'
import { countryOptions } from '../../countries'

// Selector de países ÚNICO de la app: mismo listado (bandera + nombre en el
// idioma activo, ordenado por locale), buscador y scroller virtual en todos los
// sitios donde se eligen países. `multiple` decide entre chips o desplegable.
// La cabecera lleva SOLO el buscador: marcar los ~200 países de golpe no
// significa nada en ningún sitio donde se usa (de ahí showToggleAll=false).
const props = withDefaults(
  defineProps<{
    /** varios países (chips) en vez de uno solo */
    multiple?: boolean
    /** limitar el listado a estos códigos (p. ej. los que ya hay en el diario) */
    codes?: string[] | null
    /** ocultar estos códigos (p. ej. los países ya marcados) */
    exclude?: string[] | null
    /** primera opción sin país concreto ("Sin país", "Todos los países") */
    emptyOption?: { value: string | null; label: string } | null
    /** 'chip' pinta cada país seleccionado como chip; 'comma' los lista */
    display?: 'chip' | 'comma'
    placeholder?: string
    maxSelectedLabels?: number
    disabled?: boolean
  }>(),
  {
    multiple: false,
    codes: null,
    exclude: null,
    emptyOption: null,
    display: 'chip',
    placeholder: undefined,
    maxSelectedLabels: 6,
    disabled: false,
  },
)

const model = defineModel<T>({ required: true })

const options = computed(() => {
  const excluded = new Set(props.exclude ?? [])
  const allowed = props.codes ? new Set(props.codes) : null
  const list = countryOptions()
    .filter((o) => !excluded.has(o.code) && (!allowed || allowed.has(o.code)))
    .map((o) => ({ value: o.code as string | null, label: o.label }))
  return props.emptyOption ? [props.emptyOption, ...list] : list
})

const multiModel = computed({
  get: () => (model.value ?? []) as string[],
  set: (value: string[]) => (model.value = value as T),
})
const singleModel = computed({
  get: () => model.value as string | null,
  set: (value: string | null | undefined) => (model.value = (value ?? null) as T),
})
const multiItems = computed(() => options.value.filter((o): o is { value: string; label: string } => o.value !== null))
</script>

<template>
  <AuMultiSelect
    v-if="multiple"
    v-model="multiModel"
    :items="multiItems"
    searchable
    :display="display === 'chip' ? 'chips' : 'comma'"
    :placeholder="placeholder"
    :max-labels="maxSelectedLabels"
    :disabled="disabled"
  />
  <AuSelect
    :items="options"
    v-else
    v-model="singleModel"
    searchable
    :placeholder="placeholder"
    :disabled="disabled"
  />
</template>
