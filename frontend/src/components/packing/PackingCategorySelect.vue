<script setup lang="ts">
import { AuIconButton, AuInput, AuSelect, AuTooltip } from 'audhumla'
import { computed, nextTick, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { FALLBACK_CATEGORY_COLOR, useCategoriesStore } from '../../stores/categories'
import { useNotify } from '../../composables/useNotify'
import { CATEGORY_PALETTE } from '../../theme'

// selector de categoría de maleta con "Nueva categoría" como primera opción:
// elegirla cambia el selector por un campo de nombre y la categoría se crea
// en el acto (Intro o ✓), así sirve igual en la barra de añadir, en el diálogo
// y en la edición inline de la plantilla
defineProps<{ size?: 'small' }>()
const model = defineModel<string>({ required: true })

const categories = useCategoriesStore()
const notify = useNotify()
const { t } = useI18n()

// centinela de "nueva categoría": las categorías de verdad son nombres que nunca lo contienen
const NEW_CATEGORY = '\u0000new'

const options = computed(() => [
  { value: NEW_CATEGORY, label: t('packing.categorySelect.new'), color: null as string | null },
  ...categories.packing.map((c) => ({
    value: c.name,
    label: c.name,
    color: c.color ?? FALLBACK_CATEGORY_COLOR,
  })),
])
const selected = computed(() => options.value.find((o) => o.value === model.value) ?? null)

const creating = ref(false)
const saving = ref(false)
const newName = ref('')
const nameInput = ref<{ focus: () => void } | null>(null)

function pick(value: string | undefined) {
  if (value === undefined) return
  if (value !== NEW_CATEGORY) {
    model.value = value
    return
  }
  newName.value = ''
  creating.value = true
  // autofocus no vale en un campo que aparece después, y el Select se queda el
  // foco al cerrarse
  nextTick(() => setTimeout(() => nameInput.value?.focus()))
}

async function create() {
  const name = newName.value.trim()
  if (!name || saving.value) return
  // si ya existe (en otra capitalización) se elige esa en vez de chocar con el 409
  const existing = categories.packing.find((c) => c.name.toLowerCase() === name.toLowerCase())
  if (existing) {
    model.value = existing.name
    creating.value = false
    return
  }
  saving.value = true
  try {
    // color de la paleta por turno, como al crearla desde Ajustes (se cambia allí)
    const color = CATEGORY_PALETTE[categories.packing.length % CATEGORY_PALETTE.length]
    const category = await categories.create('packing', name, color)
    model.value = category.name
    creating.value = false
  } catch (err) {
    notify.error(t('packing.categorySelect.createError'), err)
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <div v-if="creating" class="relative flex items-center min-w-0">
    <AuInput
      ref="nameInput"
      v-model="newName"
      :size="size === 'small' ? 'sm' : 'md'"
      :placeholder="t('packing.categorySelect.namePlaceholder')"
      :aria-label="t('packing.categorySelect.namePlaceholder')"
      class="w-full min-w-0 pr-16!"
      @keydown.enter.prevent.stop="create"
      @keydown.esc.prevent.stop="creating = false"
    />
    <span class="absolute right-0.5 flex">
      <AuTooltip :content="t('packing.categorySelect.create')" side="top">
        <AuIconButton
          :label="t('packing.categorySelect.create')"
          variant="ghost"
          size="sm"
          :loading="saving"
          :disabled="!newName.trim()"
          @click="create"
        >
        <template #icon><i class="pi pi-check" /></template>
      </AuIconButton>
      </AuTooltip>
      <AuIconButton
        :label="t('common.actions.cancel')"
        variant="ghost"
        size="sm"
        @click="creating = false"
      >
        <template #icon><i class="pi pi-times" /></template>
      </AuIconButton>
    </span>
  </div>
  <AuSelect
    :items="options"
    v-else
    :modelValue="model"
    @update:modelValue="pick"
  >
    <template #item="{ item }">
      <span class="flex items-center gap-2 min-w-0">
        <i v-if="item.value === NEW_CATEGORY" class="pi pi-plus-circle text-accent" />
        <span v-else class="w-2.5 h-2.5 rounded-full shrink-0" :style="{ background: item.color ?? undefined }" />
        <span class="truncate">{{ item.label }}</span>
      </span>
    </template>
    <template #value="{ placeholder }">
      <span v-if="selected" class="flex items-center gap-2 min-w-0">
        <span class="w-2.5 h-2.5 rounded-full shrink-0" :style="{ background: selected.color ?? undefined }" />
        <span class="truncate">{{ selected.label }}</span>
      </span>
      <!-- categoría huérfana (borrada en Ajustes): se enseña tal cual -->
      <span v-else-if="model" class="truncate">{{ model }}</span>
      <span v-else>{{ placeholder || '&nbsp;' }}</span>
    </template>
  </AuSelect>
</template>
