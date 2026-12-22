<script setup lang="ts">
import { BriefcaseIcon, UsersIcon } from '@lucide/vue'
import { AuIcon, AuSwitch, AuTooltip } from 'audhumla'
import { computed, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import PageHeader from '../components/ui/PageHeader.vue'
import ColorSwatchPopover from '../components/ui/ColorSwatchPopover.vue'
import EmptyState from '../components/EmptyState.vue'
import DocumentsSection from '../components/family/DocumentsSection.vue'
import TravelerItem from '../components/travelers/TravelerItem.vue'
import type { Traveler } from '../api/types'
import { useBagPermissionsStore } from '../stores/bagPermissions'
import { useSessionStore } from '../stores/session'
import { useTravelersStore } from '../stores/travelers'
import { useConfirmDelete } from '../composables/useConfirmDelete'
import { useNotify } from '../composables/useNotify'

// Tu familia: quiénes son y qué les dejas hacer con TUS maletas (default:
// permitido, aquí se revoca). La gestión de cuentas y familias vive en el
// panel de administración (/admin), no aquí.

const travelers = useTravelersStore()
const session = useSessionStore()
const bagPerms = useBagPermissionsStore()
const confirmAction = useConfirmDelete()
const notify = useNotify()
const { t } = useI18n()

const myFamilyId = computed(() => session.me?.traveler.family_id ?? null)
const familyName = computed(() => session.me?.family?.name ?? t('family.title'))

onMounted(() => {
  travelers.load(true)
  if (myFamilyId.value != null) bagPerms.load(true)
})

// yo primero, luego el resto de cuentas y al final los virtuales
const members = computed(() => {
  const mine = travelers.items.filter((trav) => trav.family_id === myFamilyId.value)
  const self = mine.filter((trav) => trav.id === session.travelerId)
  const accounts = mine.filter((trav) => trav.id !== session.travelerId && trav.has_user)
  const virtuals = mine.filter((trav) => trav.id !== session.travelerId && !trav.has_user)
  const byName = (a: Traveler, b: Traveler) => a.name.localeCompare(b.name)
  return [...self, ...accounts.sort(byName), ...virtuals.sort(byName)]
})

function canEdit(traveler: Traveler): boolean {
  return session.isAdmin || !traveler.has_user || traveler.id === session.travelerId
}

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

// --- permiso de maletas: default permitido, el toggle revoca/devuelve ---

function bagAllowed(traveler: Traveler): boolean {
  return !bagPerms.revoked.has(traveler.id)
}

async function setBagAllowed(traveler: Traveler, allowed: boolean) {
  try {
    await bagPerms.setAllowed(traveler.id, allowed)
  } catch (err) {
    notify.error(t('family.toast.permissionError'), err)
  }
}
</script>

<template>
  <div class="max-w-2xl mx-auto flex flex-col gap-6">
    <PageHeader :title="t('family.title')" :info="t('family.info')" />

    <EmptyState
      v-if="myFamilyId == null"
      :icon="UsersIcon"
      :title="t('family.empty.title')"
      :subtitle="t('family.empty.subtitle')"
    />

    <section v-else class="tt-anim-rise bg-surface rounded-card border border-line p-4">
      <div class="flex items-center gap-2 mb-2 px-3">
        <AuIcon :icon="UsersIcon" />
        <h2 class="flex-1 font-semibold text-ink truncate">{{ familyName }}</h2>
        <span class="text-2xs text-ink-faint">{{ members.length }}</span>
      </div>
      <TransitionGroup tag="ul" name="tt-list" class="relative flex flex-col gap-1">
        <TravelerItem
          v-for="member in members"
          :key="member.id"
          :traveler="member"
          :is-self="member.id === session.travelerId"
          :username="member.id === session.travelerId ? (session.me?.user.username ?? null) : null"
          :can-edit="canEdit(member)"
          :can-remove="canEdit(member) && !member.has_user"
          :show-admin-menu="false"
          @rename="(name) => rename(member, name)"
          @remove="remove(member)"
          @pick-color="(event) => openColorPicker(event, member)"
        >
          <!-- si este miembro puede gestionar TUS maletas (default: sí) -->
          <AuTooltip v-if="member.has_user && member.id !== session.travelerId" :content="t('family.bagPermissionTooltip', { name: member.name })" side="top">
            <AuSwitch
              :modelValue="bagAllowed(member)"
              class="shrink-0 scale-75"
              @update:modelValue="(value: boolean) => setBagAllowed(member, value)"
            />
          </AuTooltip>
        </TravelerItem>
      </TransitionGroup>
      <!-- la pista explica el interruptor: sin interruptores en la lista, sobra -->
      <p
        v-if="members.some((m) => m.has_user && m.id !== session.travelerId)"
        class="text-xs text-ink-faint px-3 pt-3"
      >
        <AuIcon :icon="BriefcaseIcon" /> {{ t('family.bagPermissionHint') }}
      </p>
    </section>

    <!-- documentos personales de la familia (DNI, pasaporte, carnet…) -->
    <DocumentsSection v-if="myFamilyId != null" :members="members" class="tt-anim-rise" />

    <ColorSwatchPopover ref="colorPopover" @select="pickColor" />
  </div>
</template>
