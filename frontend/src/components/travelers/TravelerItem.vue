<script setup lang="ts">
import { AuChip, AuIconButton, AuInput, AuTooltip } from 'audhumla'
import { inject, ref, watch } from 'vue'
import RowActions from '../ui/RowActions.vue'
import type { Traveler } from '../../api/types'
import { FALLBACK_CATEGORY_COLOR } from '../../stores/categories'
import { renameRequestKey } from './renameRequest'

const props = defineProps<{
  traveler: Traveler
  /** es el viajero de la sesión actual */
  isSelf: boolean
  /** puede renombrar / cambiar color-foto (propio, virtual o admin) */
  canEdit: boolean
  /** puede borrarse (solo virtuales, con permisos) */
  canRemove: boolean
  /** menú de administración (cuenta y familia), solo admin */
  showAdminMenu: boolean
  /** nombre de la cuenta: solo lo ven el admin (panel) y uno mismo */
  username?: string | null
}>()
const emit = defineEmits<{
  rename: [name: string]
  remove: []
  /** clic en el dot/foto: el padre abre su ColorSwatchPopover */
  'pick-color': [event: Event]
  /** clic en el menú admin: el padre abre su Popover compartido */
  'open-menu': [event: Event]
}>()

const editing = ref(false)
const editName = ref('')

function startEdit() {
  editing.value = true
  editName.value = props.traveler.name
}

// con menú de administración, renombrar llega desde ese menú
const renameRequest = inject(renameRequestKey, null)
if (renameRequest) {
  watch(renameRequest, (id) => {
    if (id !== props.traveler.id) return
    startEdit()
    renameRequest.value = null
  })
}

function confirmEdit() {
  const name = editName.value.trim()
  if (!name) return
  emit('rename', name)
  editing.value = false
}
</script>

<template>
  <li class="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-surface-hover group">
    <AuTooltip :content="canEdit ? $t('common.actions.changeColor') : undefined" side="top">
      <button
        class="w-6 h-6 rounded-full shrink-0 ring-1 ring-line transition-transform overflow-hidden"
        :class="canEdit ? 'hover:scale-110' : 'cursor-default'"
        :style="
        traveler.avatar_url
          ? undefined
          : { background: traveler.color ?? FALLBACK_CATEGORY_COLOR }
      "
        :disabled="!canEdit"
        @click="$emit('pick-color', $event)"
      >
      <img
        v-if="traveler.avatar_url"
        :src="traveler.avatar_url"
        :alt="traveler.name"
        class="w-full h-full object-cover"
      />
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
      <span class="flex-1 min-w-0 flex items-baseline gap-2">
        <span class="text-ink font-medium truncate">{{ traveler.name }}</span>
        <span v-if="username" class="text-xs text-ink-faint font-mono truncate">
          @{{ username }}
        </span>
      </span>
      <AuChip size="sm" tone="info" v-if="isSelf" class="tt-pop-in">{{ $t('travelers.badges.you') }}</AuChip>
      <AuTooltip v-else-if="traveler.has_user" :content="$t('travelers.badges.accountTooltip')" side="top">
        <AuChip size="sm" tone="accent" class="tt-pop-in"><template #leading><i class="pi pi-user" /></template>
        {{ $t('travelers.badges.account') }}
      </AuChip>
      </AuTooltip>
      <!-- extras del contexto (p. ej. el toggle de permiso de maletas en Familia) -->
      <slot />
      <!-- con menú de administración, editar y borrar viven dentro de él -->
      <AuIconButton
        v-if="showAdminMenu"
        :label="$t('common.actions.more')"
        variant="ghost"
        size="sm"
        @click="$emit('open-menu', $event)"
      >
        <template #icon><i class="pi pi-ellipsis-v" /></template>
      </AuIconButton>
      <RowActions
        v-else-if="canEdit && canRemove"
        always
        @edit="startEdit"
        @remove="$emit('remove')"
      />
      <AuIconButton
        v-else-if="canEdit"
        :label="$t('common.actions.edit')"
        variant="ghost"
        size="sm"
        @click="startEdit"
      >
        <template #icon><i class="pi pi-pencil" /></template>
      </AuIconButton>
    </template>
  </li>
</template>
