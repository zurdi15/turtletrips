<script setup lang="ts">
import { AuIconButton, AuInput, AuTooltip } from 'audhumla'
import { ref } from 'vue'
import RowActions from './RowActions.vue'

const props = defineProps<{
  name: string
  /** color del punto redondo; null usa el fallback */
  color?: string | null
  colorFallback?: string
  /** foto: sustituye al punto de color (el clic sigue abriendo el picker) */
  avatarUrl?: string | null
}>()
const emit = defineEmits<{
  rename: [name: string]
  remove: []
  /** clic en el punto de color: el padre abre su ColorSwatchPopover */
  'pick-color': [event: Event]
}>()

const editing = ref(false)
const editName = ref('')

function startEdit() {
  editing.value = true
  editName.value = props.name
}

function confirmEdit() {
  const name = editName.value.trim()
  if (!name) return
  emit('rename', name)
  editing.value = false
}
</script>

<template>
  <li class="flex min-h-10 items-center gap-3 px-3 py-1 rounded-lg hover:bg-surface-hover group">
    <AuTooltip :content="$t('common.actions.changeColor')" side="top">
      <button
        class="w-5 h-5 rounded-full shrink-0 ring-1 ring-line hover:scale-110 transition-transform overflow-hidden"
        :style="avatarUrl ? undefined : { background: color ?? colorFallback }"
        @click="$emit('pick-color', $event)"
      >
      <img v-if="avatarUrl" :src="avatarUrl" :alt="name" class="w-full h-full object-cover" />
    </button>
    </AuTooltip>
    <template v-if="editing">
      <AuInput
        v-model="editName"
        class="flex-1"
        size="sm"
        autofocus
        @keyup.enter="confirmEdit"
        @keyup.escape="editing = false"
      />
      <AuIconButton
        :label="$t('common.actions.save')"
        variant="ghost"
        size="sm"
        @click="confirmEdit"
      >
        <template #icon><i class="pi pi-check" /></template>
      </AuIconButton>
      <AuIconButton
        :label="$t('common.actions.cancel')"
        variant="ghost"
        size="sm"
        @click="editing = false"
      >
        <template #icon><i class="pi pi-times" /></template>
      </AuIconButton>
    </template>
    <template v-else>
      <span class="flex-1 text-ink font-medium">{{ name }}</span>
      <slot />
      <RowActions @edit="startEdit" @remove="$emit('remove')" />
    </template>
  </li>
</template>
