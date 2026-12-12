<script setup lang="ts">
import { AuButton, AuInput, AuMenu, type AuMenuEntry } from 'audhumla'
import { computed, onMounted, provide, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import draggable from 'vuedraggable'
import PageHeader from '../components/ui/PageHeader.vue'
import ColorSwatchPopover from '../components/ui/ColorSwatchPopover.vue'
import FamilyGroup from '../components/travelers/FamilyGroup.vue'
import TravelerFormDialog from '../components/travelers/TravelerFormDialog.vue'
import { renameRequestKey } from '../components/travelers/renameRequest'
import AccountCreateDialog from '../components/travelers/AccountCreateDialog.vue'
import ResetPasswordDialog from '../components/travelers/ResetPasswordDialog.vue'
import type { Traveler } from '../api/types'
import { useFamiliesStore } from '../stores/families'
import { useSessionStore } from '../stores/session'
import { useTravelersStore } from '../stores/travelers'
import { useUsersStore } from '../stores/users'
import { useConfirmDelete } from '../composables/useConfirmDelete'
import { useNotify } from '../composables/useNotify'
import { fontIcon } from '../utils/fontIcon'

const travelers = useTravelersStore()
const families = useFamiliesStore()
const users = useUsersStore()
const session = useSessionStore()
const confirmAction = useConfirmDelete()
const notify = useNotify()
const { t } = useI18n()

onMounted(() => {
  travelers.load(true)
  families.load(true)
  if (session.isAdmin) users.load(true)
})

// viajeros por familia (null = huérfanos, se pintan en su propio grupo al final)
const travelersByFamily = computed(() => {
  const map = new Map<number | null, Traveler[]>()
  for (const traveler of travelers.items) {
    const key = traveler.family_id
    map.set(key, [...(map.get(key) ?? []), traveler])
  }
  return map
})
const orphans = computed(() => travelersByFamily.value.get(null) ?? [])

// mapa traveler → user para las acciones de cuenta (solo lo carga el admin)
const userByTraveler = computed(
  () => new Map(users.items.map((user) => [user.traveler.id, user])),
)

// ---- alta y CRUD de viajeros ----

const showTravelerForm = ref(false)

async function rename(traveler: Traveler, name: string) {
  try {
    await travelers.update(traveler.id, { name })
  } catch (err) {
    notify.error(t('travelers.toast.renameError'), err)
  }
}

function remove(traveler: Traveler) {
  confirmAction({
    message: t('travelers.confirmDelete.message', { name: traveler.name }),
    header: t('travelers.confirmDelete.header'),
    accept: async () => {
      try {
        await travelers.remove(traveler.id)
      } catch (err) {
        notify.error(t('travelers.toast.deleteError'), err)
      }
    },
  })
}

// ---- color ----

const colorTargetId = ref<number | null>(null)
const colorPopover = ref<InstanceType<typeof ColorSwatchPopover>>()

function openColorPicker(event: Event, traveler: Traveler) {
  colorTargetId.value = traveler.id
  colorPopover.value?.toggle(event)
}

async function pickColor(color: string) {
  if (colorTargetId.value == null) return
  const updated = await travelers.update(colorTargetId.value, { color })
  session.setTraveler(updated)
}

// ---- familias: alta rápida y orden con drag & drop (admin) ----

const newFamilyName = ref('')

async function addFamily() {
  const name = newFamilyName.value.trim()
  if (!name) return
  try {
    await families.create({ name })
    newFamilyName.value = ''
  } catch (err) {
    notify.error(t('travelers.families.toast.addError'), err)
  }
}

async function persistFamilyOrder() {
  // draggable ya reordenó families.items en sitio; solo hay que persistirlo
  try {
    await families.reorder(families.items.map((family) => family.id))
  } catch (err) {
    notify.error(t('travelers.families.toast.reorderError'), err)
    families.load(true)
  }
}

// ---- menú admin por viajero (cuenta + familia) ----

const menuOpen = ref(false)
const menuAnchor = ref<HTMLElement | null>(null)
const menuTarget = ref<Traveler | null>(null)
const menuUser = computed(() =>
  menuTarget.value ? (userByTraveler.value.get(menuTarget.value.id) ?? null) : null,
)
const menuIsSelf = computed(() => menuTarget.value?.id === session.travelerId)

function openMenu(event: Event, traveler: Traveler) {
  menuTarget.value = traveler
  menuAnchor.value = event.currentTarget as HTMLElement
  menuOpen.value = true
}

const renameRequest = ref<number | null>(null)
provide(renameRequestKey, renameRequest)

// un solo menú por fila: nombre, cuenta, familia y, al final, borrar
const menuItems = computed<AuMenuEntry[]>(() => {
  const traveler = menuTarget.value
  if (!traveler) return []
  const user = menuUser.value
  const entries: AuMenuEntry[] = [
    { label: t('common.actions.rename'), icon: fontIcon('pi pi-pencil'), onSelect: () => (renameRequest.value = traveler.id) },
    { type: 'separator' },
  ]
  if (!traveler.has_user) {
    entries.push({ label: t('travelers.account.createAction'), icon: fontIcon('pi pi-user-plus'), onSelect: createAccount })
  } else if (user) {
    entries.push(
      { label: t('travelers.account.resetPassword'), icon: fontIcon('pi pi-key'), onSelect: resetPassword },
      {
        label: user.is_admin ? t('travelers.account.revokeAdmin') : t('travelers.account.makeAdmin'),
        icon: fontIcon('pi pi-shield'),
        disabled: menuIsSelf.value,
        onSelect: toggleAdmin,
      },
      {
        label: t('travelers.account.deleteAction'),
        icon: fontIcon('pi pi-user-minus'),
        tone: 'danger',
        disabled: menuIsSelf.value,
        onSelect: removeAccount,
      },
    )
  }
  entries.push(
    { type: 'separator' },
    { type: 'label', label: t('travelers.families.moveTitle') },
    ...families.items.map((family) => ({
      label: family.name,
      checked: traveler.family_id === family.id,
      onSelect: () => moveFamily(family.id),
    })),
    { label: t('travelers.families.none'), checked: traveler.family_id === null, onSelect: () => moveFamily(null) },
  )
  if (!traveler.has_user) {
    entries.push(
      { type: 'separator' },
      { label: t('common.actions.delete'), icon: fontIcon('pi pi-trash'), tone: 'danger', onSelect: () => remove(traveler) },
    )
  }
  return entries
})

const showAccountForm = ref(false)
const showReset = ref(false)

function createAccount() {
  showAccountForm.value = true
}

function resetPassword() {
  showReset.value = true
}

async function toggleAdmin() {
  const user = menuUser.value
  if (!user) return
  try {
    await users.update(user.id, { is_admin: !user.is_admin })
  } catch (err) {
    notify.error(t('travelers.account.toast.updateError'), err)
  }
}

function removeAccount() {
  const user = menuUser.value
  if (!user) return
  confirmAction({
    message: t('travelers.account.confirmDelete.message', { name: user.username }),
    header: t('travelers.account.confirmDelete.header'),
    accept: async () => {
      try {
        await users.remove(user.id)
        travelers.load(true)
      } catch (err) {
        notify.error(t('travelers.account.toast.deleteError'), err)
      }
    },
  })
}

async function moveFamily(familyId: number | null) {
  const traveler = menuTarget.value
  if (!traveler || traveler.family_id === familyId) return
  try {
    await travelers.update(traveler.id, { family_id: familyId })
  } catch (err) {
    notify.error(t('travelers.families.toast.assignError'), err)
  }
}
</script>

<template>
  <div class="max-w-2xl mx-auto">
    <PageHeader :title="t('travelers.adminTitle')" :info="t('travelers.adminInfo')" class="mb-6" />

    <div class="flex flex-col gap-4">
      <!-- tarjetas de familia: cascada al montar y drag & drop para ordenarlas (admin) -->
      <draggable
        :list="families.items"
        item-key="id"
        handle=".tt-drag-handle"
        :disabled="!session.isAdmin"
        ghost-class="opacity-40"
        tag="div"
        class="tt-stagger flex flex-col gap-4 empty:hidden"
        @end="persistFamilyOrder"
      >
        <template #item="{ element }">
          <FamilyGroup
            :family="element"
            :travelers="travelersByFamily.get(element.id) ?? []"
            @rename="rename"
            @remove="remove"
            @pick-color="openColorPicker"
            @open-menu="openMenu"
          />
        </template>
      </draggable>

      <FamilyGroup
        v-if="orphans.length"
        class="tt-anim-rise"
        :family="null"
        :travelers="orphans"
        @rename="rename"
        @remove="remove"
        @pick-color="openColorPicker"
        @open-menu="openMenu"
      />

      <p v-if="!travelers.items.length" class="text-sm text-ink-faint px-3 py-2 text-center">
        {{ t('travelers.empty') }}
      </p>

      <div class="tt-anim-rise bg-surface rounded-card border border-line p-4 flex flex-col gap-2">
        <AuButton
          variant="primary"
          class="self-start"
          @click="showTravelerForm = true"
        >
          <template #icon><i class="pi pi-user-plus" /></template>
          {{ t('travelers.newAction') }}
        </AuButton>
        <div v-if="session.isAdmin" class="flex gap-2">
          <AuInput
            v-model="newFamilyName"
            :placeholder="t('travelers.families.newPlaceholder')"
            class="flex-1 min-w-0"
            @keyup.enter="addFamily"
          />
          <AuButton
            collapse-label
            variant="secondary" class="shrink-0"
            @click="addFamily"
          >
            <template #icon><i class="pi pi-plus" /></template>
      {{ t('common.actions.add') }}
    </AuButton>
        </div>
      </div>
    </div>

    <ColorSwatchPopover ref="colorPopover" @select="pickColor" />

    <!-- menú admin compartido: cuenta del viajero + familia -->
    <AuMenu
      v-model:open="menuOpen"
      :items="menuItems"
      :title="menuTarget?.name ?? ''"
      :anchor="menuAnchor"
    />

    <TravelerFormDialog v-model:visible="showTravelerForm" />
    <AccountCreateDialog v-model:visible="showAccountForm" :traveler="menuTarget" />
    <ResetPasswordDialog v-model:visible="showReset" :user="menuUser" />
  </div>
</template>
