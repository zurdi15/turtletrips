<script setup lang="ts">
// La paleta de la app (CATEGORY_PALETTE) en un AuPopover colgado del elemento
// que se pulsó: un mismo panel sirve a todas las filas de una lista (viajeros,
// categorías), así que el padre guarda "para quién" y llama a toggle(event).
import { AuColorSwatches, AuPopover } from 'audhumla'
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { CATEGORY_PALETTE } from '../../theme'

const props = withDefaults(defineProps<{ colors?: string[] }>(), { colors: () => CATEGORY_PALETTE })
const emit = defineEmits<{ select: [color: string] }>()

const { t } = useI18n()
const open = ref(false)
const anchor = ref<HTMLElement | null>(null)
const swatches = computed(() =>
  props.colors.map((value, index) => ({ value, label: t('common.actions.colorSwatch', { n: index + 1 }) })),
)

function toggle(event: Event) {
  const target = event.currentTarget as HTMLElement | null
  open.value = !(open.value && anchor.value === target)
  anchor.value = target
}

function hide() {
  open.value = false
}

function pick(color: string) {
  emit('select', color)
  hide()
}

defineExpose({ toggle, hide })
</script>

<template>
  <AuPopover v-model:open="open" :anchor-to="anchor" :label="t('common.actions.changeColor')" class="w-auto p-2">
    <AuColorSwatches
      model-value=""
      :swatches="swatches"
      :label="t('common.actions.changeColor')"
      :clearable="false"
      :custom="false"
      class="grid grid-cols-6"
      @update:model-value="pick"
    />
  </AuPopover>
</template>
