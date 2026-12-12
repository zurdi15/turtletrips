<script setup lang="ts">
import { AuButton, AuIconButton, AuInput, AuSelect, AuTooltip } from 'audhumla'
import { computed, reactive, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import draggable from 'vuedraggable'
import EmptyState from '../../components/EmptyState.vue'
import TabSkeleton from '../../components/TabSkeleton.vue'
import FormDialog from '../../components/ui/FormDialog.vue'
import ProgressMeter from '../../components/ui/ProgressMeter.vue'
import TravelerAvatar from '../../components/ui/TravelerAvatar.vue'
import BagSelector, { type BagOption } from '../../components/packing/BagSelector.vue'
import PackingAddBar, { type PackingAddPayload } from '../../components/packing/PackingAddBar.vue'
import PackingCategoryCard from '../../components/packing/PackingCategoryCard.vue'
import PackingItemDialog from '../../components/packing/PackingItemDialog.vue'
import PackingItemRow from '../../components/packing/PackingItemRow.vue'
import type { PackingItem, Trip } from '../../api/types'
import { usePackingStore } from '../../stores/packing'
import { useBagPermissionsStore } from '../../stores/bagPermissions'
import { useCategoriesStore } from '../../stores/categories'
import { useSessionStore } from '../../stores/session'
import { useTravelersStore } from '../../stores/travelers'
import { useConfirmDelete } from '../../composables/useConfirmDelete'
import { useNotify } from '../../composables/useNotify'
import { useTripTabData } from '../../composables/useTripTabData'
import { groupPackingItems, packingBuckets } from '../../utils/packing'

const props = defineProps<{ trip: Trip }>()
const store = usePackingStore()
const bagPerms = useBagPermissionsStore()
const categories = useCategoriesStore()
const session = useSessionStore()
const travelers = useTravelersStore()
const confirmAction = useConfirmDelete()
const notify = useNotify()
const { t } = useI18n()

// --- matriz familiar (espejo del backend) ---
// En el viaje, ver = poder editar: la común, tu maleta y las de TU familia
// (con o sin cuenta); las de otras familias ni aparecen (el servidor tampoco
// devuelve sus elementos). El admin lo ve todo.

const myFamilyId = computed(() => session.me?.traveler.family_id ?? null)

function bagVisible(traveler: Trip['travelers'][number]): boolean {
  if (session.isAdmin || traveler.id === session.travelerId) return true
  return traveler.family_id != null && traveler.family_id === myFamilyId.value
}

// la maleta de otro USUARIO se ve siempre, pero su dueño puede haberte
// revocado la gestión (página Familia): entonces queda en solo-consulta
function canEditBag(travelerId: number | null): boolean {
  if (travelerId === null || travelerId === session.travelerId || session.isAdmin) return true
  const traveler = props.trip.travelers.find((trav) => trav.id === travelerId)
  if (traveler && !traveler.has_user) return true
  return !bagPerms.restrictedBy.has(travelerId)
}

// puede nacer una plantilla de esta maleta (el dueño sería tú o un virtual tuyo)
function canTemplateBag(travelerId: number | null): boolean {
  if (travelerId === null || travelerId === session.travelerId || session.isAdmin) return true
  const traveler = props.trip.travelers.find((trav) => trav.id === travelerId)
  return (
    !!traveler &&
    !traveler.has_user &&
    traveler.family_id != null &&
    traveler.family_id === myFamilyId.value
  )
}

// puede escribirse esta plantilla (sync): tuya o de un virtual de tu familia
function canEditTemplate(templateId: number | null): boolean {
  if (templateId == null) return false
  const template = store.templates.find((t) => t.id === templateId)
  if (!template) return false
  if (session.isAdmin || template.traveler_id === session.travelerId) return true
  const owner = travelers.items.find((trav) => trav.id === template.traveler_id)
  return (
    !!owner && !owner.has_user && owner.family_id != null && owner.family_id === myFamilyId.value
  )
}

// maleta activa: null = común, número = viajero. Arranca en la primera del
// selector (la común, que siempre preside la lista).
const activeTraveler = ref<number | null>(null)
const selectedTemplate = ref<number | null>(null)

const editing = ref<PackingItem | null>(null)
const showEdit = ref(false)

const showSaveTemplate = ref(false)
const templateName = ref('')

useTripTabData(() => props.trip, {
  load(tripId) {
    store.load(tripId).then(syncSelectedTemplate)
    categories.load('packing')
    travelers.load() // para resolver dueños de plantillas que no viajan
    bagPerms.load().catch(() => {}) // best-effort: el servidor manda igualmente
  },
})

// al cambiar de maleta, refleja la plantilla que tiene asociada
function syncSelectedTemplate() {
  selectedTemplate.value = store.selectionFor(activeTraveler.value)
}
watch(activeTraveler, syncSelectedTemplate)
watch(() => store.selections, syncSelectedTemplate, { deep: true })

function bagProgress(travelerId: number | null): { done: number; total: number } {
  const items = store.itemsFor(travelerId)
  return { done: items.filter((i) => i.checked).length, total: items.length }
}

// orden del selector: la común SIEMPRE primera, luego tu maleta y el resto de
// tu familia (virtuales primero); las maletas de otras familias no aparecen
const bags = computed<BagOption[]>(() => {
  const visible = props.trip.travelers.filter(bagVisible)
  const mine = visible.filter((trav) => trav.id === session.travelerId)
  const virtuals = visible.filter((trav) => trav.id !== session.travelerId && !trav.has_user)
  const others = visible.filter((trav) => trav.id !== session.travelerId && trav.has_user)
  const toBag = (trav: (typeof visible)[number]): BagOption => ({
    travelerId: trav.id,
    label: trav.name,
    color: trav.color,
    avatarUrl: trav.avatar_url,
    ...bagProgress(trav.id),
  })
  const common: BagOption = {
    travelerId: null,
    label: t('packing.commonBag'),
    color: null,
    ...bagProgress(null),
  }
  return [common, ...mine.map(toBag), ...virtuals.map(toBag), ...others.map(toBag)]
})

const canTemplateActive = computed(() => canTemplateBag(activeTraveler.value))
const canSyncSelected = computed(() => canEditTemplate(selectedTemplate.value))
const canEditActive = computed(() => canEditBag(activeTraveler.value))

const activeItems = computed(() => store.itemsFor(activeTraveler.value))

const activeProgress = computed(() => {
  const { done, total } = bagProgress(activeTraveler.value)
  return { done, total, pct: total ? Math.round((done / total) * 100) : 0 }
})

const activeBagLabel = computed(
  () => bags.value.find((b) => b.travelerId === activeTraveler.value)?.label ?? t('packing.commonBag'),
)

// mover elementos: cualquier maleta visible que además puedas editar
const bagMoveOptions = computed(() =>
  bags.value
    .filter((b) => canEditBag(b.travelerId))
    .map((b) => ({ value: b.travelerId, label: b.label })),
)

// cada plantilla lleva el chip de su dueño (dot o avatar) para distinguirlas
const templateOptions = computed(() =>
  store.templates.map((template) => {
    const owner =
      template.traveler_id === session.travelerId
        ? (session.me?.traveler ?? null)
        : (travelers.items.find((trav) => trav.id === template.traveler_id) ?? null)
    return {
      value: template.id,
      name: template.name,
      count: template.item_count,
      owner,
      // label plano para el filtrado y lectores de pantalla
      label: `${template.name}${owner ? ` · ${owner.name}` : ''} (${template.item_count})`,
    }
  }),
)

const selectedTemplateOption = computed(
  () => templateOptions.value.find((o) => o.value === selectedTemplate.value) ?? null,
)

const activeTemplateName = computed(() => {
  const id = store.selectionFor(activeTraveler.value)
  return store.templates.find((t) => t.id === id)?.name ?? null
})

// la maleta tiene plantilla asociada pero es de un viajero que no puedes ver
const foreignSelection = computed(() => {
  const id = store.selectionFor(activeTraveler.value)
  return id != null && !store.templates.some((t) => t.id === id)
})

const grouped = computed(() =>
  groupPackingItems(
    activeItems.value,
    categories.packing.map((c) => c.name),
    (name) => categories.colorOf('packing', name),
  ),
)

// modo Ordenar: las asas del drag & drop solo aparecen mientras está activo
const reordering = ref(false)
// cambiar de maleta con el modo abierto dejaba asas sobre una lista distinta
watch(activeTraveler, () => (reordering.value = false))

// espejo local por categoría: el <draggable> reordena en sitio (y mueve entre
// tarjetas, que es cambiar de categoría) y luego se persiste la disposición
const lists = reactive<Record<string, PackingItem[]>>({})
watch(
  grouped,
  (groups) => {
    for (const key of Object.keys(lists)) delete lists[key]
    for (const group of groups) lists[group.name] = [...group.items]
  },
  { immediate: true, deep: true },
)

async function persistOrder() {
  try {
    await store.reorder(packingBuckets(lists), activeTraveler.value)
  } catch (err) {
    notify.error(t('packing.toast.reorderError'), err)
    store.load(props.trip.id)
  }
}

async function addItem(payload: PackingAddPayload) {
  try {
    await store.create({ ...payload, traveler_id: activeTraveler.value })
  } catch (err) {
    notify.error(t('packing.toast.addError'), err)
    throw err // PackingAddBar conserva el texto si falla
  }
}

function openEdit(item: PackingItem) {
  editing.value = item
  showEdit.value = true
}

function removeItem(item: PackingItem) {
  confirmAction({
    message: t('packing.confirmRemoveItem.message', { name: item.name }),
    header: t('packing.confirmRemoveItem.header'),
    accept: () => store.remove(item.id),
  })
}

// quita la asociación maleta ↔ plantilla (los elementos de la maleta quedan)
async function unlinkTemplate() {
  try {
    await store.clearSelection(activeTraveler.value)
  } catch (err) {
    notify.error(t('packing.toast.saveError'), err)
  }
}

async function applyTemplate() {
  if (selectedTemplate.value == null) return
  await store.applyTemplate(selectedTemplate.value, activeTraveler.value)
  notify.success(
    t('packing.toast.templateApplied', { bag: activeBagLabel.value }),
    t('packing.toast.templateAppliedDetail'),
  )
}

function syncTemplate() {
  if (selectedTemplate.value == null) return
  const template = store.templates.find((t) => t.id === selectedTemplate.value)
  confirmAction({
    message: t('packing.syncDialog.message', {
      name: template?.name,
      count: activeItems.value.length,
      bag: activeBagLabel.value,
    }),
    header: t('packing.syncDialog.header'),
    icon: 'pi pi-sync',
    acceptLabel: t('packing.syncDialog.accept'),
    acceptSeverity: undefined,
    accept: async () => {
      await store.syncTemplateFromTrip(selectedTemplate.value!, activeTraveler.value)
      notify.success(t('packing.toast.templateUpdated'))
    },
  })
}

async function saveTemplate() {
  const name = templateName.value.trim()
  if (!name) return
  try {
    await store.saveAsTemplate(name, activeTraveler.value)
    notify.success(t('packing.toast.templateSaved', { name }))
    showSaveTemplate.value = false
    templateName.value = ''
    syncSelectedTemplate()
  } catch (err) {
    notify.error(t('packing.toast.saveError'), err)
  }
}
</script>

<template>
  <div>
    <!-- selector de maleta: común + una por viajero -->
    <BagSelector v-model:active="activeTraveler" :bags="bags" class="mb-4">
      <p v-if="!trip.travelers.length" class="shrink-0 text-xs text-ink-faint sm:ml-2">
        {{ $t('packing.noTravelersHint') }}
      </p>
    </BagSelector>

    <!-- barra de la maleta activa: plantilla + progreso -->
    <div class="bg-surface rounded-card border border-line p-4 mb-4">
      <div class="flex flex-wrap items-center gap-2">
        <span class="text-sm font-semibold text-ink-secondary mr-1">
          {{ $t('packing.bagOf', { bag: activeBagLabel }) }}
        </span>
        <!-- el dueño de esta maleta te ha revocado la gestión: solo consulta -->
        <AuTooltip v-if="!canEditActive" :content="$t('packing.bagReadOnlyHint')" side="bottom">
          <span
            class="tt-pop-in inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-surface-muted text-ink-muted"
          >
          <i class="pi pi-lock text-3xs" /> {{ $t('packing.readOnly') }}
        </span>
        </AuTooltip>
        <span
          v-if="activeTemplateName"
          class="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-info-tint text-info-strong"
        >
          <i class="pi pi-briefcase text-3xs" /> {{ $t('packing.templateBadge', { name: activeTemplateName }) }}
          <AuTooltip v-if="canEditActive" :content="$t('packing.unlinkTemplate')" side="bottom">
            <button
              type="button"
              class="flex items-center opacity-70 hover:opacity-100 cursor-pointer"
              @click="unlinkTemplate"
            >
            <i class="pi pi-times-circle text-xs" />
          </button>
          </AuTooltip>
        </span>
        <!-- selección que apunta a una plantilla de otra familia (no legible) -->
        <span
          v-else-if="foreignSelection"
          class="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-surface-muted text-ink-muted"
        >
          <i class="pi pi-briefcase text-3xs" /> {{ $t('packing.templateForeign') }}
          <AuTooltip v-if="canEditActive" :content="$t('packing.unlinkTemplate')" side="bottom">
            <button
              type="button"
              class="flex items-center opacity-70 hover:opacity-100 cursor-pointer"
              @click="unlinkTemplate"
            >
            <i class="pi pi-times-circle text-xs" />
          </button>
          </AuTooltip>
        </span>
        <span class="flex-1" />
        <!-- plantilla y sus acciones en una fila; en móvil los botones se quedan en icono -->
        <div class="flex items-center gap-2 max-sm:w-full">
          <AuSelect
            :items="templateOptions"
            v-model="selectedTemplate"
            :placeholder="$t('packing.chooseTemplate')"
            class="flex-1 min-w-0 sm:flex-none sm:w-56"
          >
            <!-- chip del dueño (dot o avatar) en cada opción y en el valor -->
            <template #item="{ item }">
              <span class="flex items-center gap-2 min-w-0 w-full">
                <span class="w-4 h-4 grid place-items-center shrink-0">
                  <TravelerAvatar
                    v-if="item.owner"
                    :name="item.owner.name"
                    :color="item.owner.color"
                    :avatar-url="item.owner.avatar_url"
                    :focus-x="item.owner.avatar_focus_x"
                    :focus-y="item.owner.avatar_focus_y"
                    size="xs"
                  />
                </span>
                <span class="flex-1 truncate">{{ item.name }}</span>
                <span class="text-xs text-ink-faint shrink-0">{{ item.count }}</span>
              </span>
            </template>
            <template #value="{ placeholder }">
              <span v-if="selectedTemplateOption" class="flex items-center gap-2 min-w-0">
                <span class="w-4 h-4 grid place-items-center shrink-0">
                  <TravelerAvatar
                    v-if="selectedTemplateOption.owner"
                    :name="selectedTemplateOption.owner.name"
                    :color="selectedTemplateOption.owner.color"
                    :avatar-url="selectedTemplateOption.owner.avatar_url"
                    :focus-x="selectedTemplateOption.owner.avatar_focus_x"
                    :focus-y="selectedTemplateOption.owner.avatar_focus_y"
                    size="xs"
                  />
                </span>
                <span class="truncate">{{ selectedTemplateOption.name }}</span>
              </span>
              <span v-else>{{ placeholder }}</span>
            </template>
          </AuSelect>
          <AuTooltip v-if="selectedTemplate != null && canEditActive" :content="$t('packing.applyTooltip')" side="bottom">
            <AuButton
              variant="secondary"
              collapse-label
              @click="applyTemplate"
            >
            <template #icon><i class="pi pi-download" /></template>
            {{ $t('packing.apply') }}
          </AuButton>
          </AuTooltip>
          <!-- sincronizar escribe la plantilla: solo si es tuya o de un virtual tuyo -->
          <AuTooltip v-if="selectedTemplate != null && activeItems.length && canSyncSelected && canEditActive" :content="$t('packing.syncTooltip')" side="bottom">
            <AuIconButton
              :label="$t('packing.syncTooltip')"
              variant="secondary"
              @click="syncTemplate"
            >
            <template #icon><i class="pi pi-sync" /></template>
          </AuIconButton>
          </AuTooltip>
          <AuTooltip v-if="activeItems.length && canTemplateActive" :content="$t('packing.newTemplateTooltip')" side="bottom">
            <AuButton
              variant="secondary"
              collapse-label
              @click="showSaveTemplate = true"
            >
            <template #icon><i class="pi pi-save" /></template>
            {{ $t('packing.newTemplate') }}
          </AuButton>
          </AuTooltip>
        </div>
      </div>
      <div v-if="activeProgress.total" class="mt-3">
        <ProgressMeter :value="activeProgress.pct" />
        <p class="text-xs text-ink-faint mt-1">
          {{ $t('packing.progress', { done: activeProgress.done, total: activeProgress.total, pct: activeProgress.pct }) }}
        </p>
      </div>
    </div>

    <!-- añadir elemento a la maleta activa (en solo-consulta ni se ofrece) -->
    <PackingAddBar
      v-if="canEditActive"
      :placeholder="$t('packing.addToBagPlaceholder', { bag: activeBagLabel })"
      :onAdd="addItem"
      class="mb-3"
    />

    <!-- Ordenar en su propia fila: dentro de la barra de añadir dejaba el
         selector de categoría sin sitio en móvil. La pista va a su izquierda -->
    <div v-if="canEditActive && activeItems.length" class="flex items-center gap-2 mb-3">
      <p v-if="reordering" class="flex-1 text-xs text-ink-faint">{{ $t('packing.reorderHint') }}</p>
      <span v-else class="flex-1" />
      <AuTooltip :content="reordering ? $t('packing.reorderDone') : $t('packing.reorder')" side="bottom">
        <AuIconButton
          :label="reordering ? $t('packing.reorderDone') : $t('packing.reorder')"
                    size="sm"
          :aria-pressed="reordering"
          @click="reordering = !reordering"
        >
        <template #icon><i :class="reordering ? 'pi pi-check' : 'pi pi-sort-alt'" /></template>
      </AuIconButton>
      </AuTooltip>
    </div>

    <TabSkeleton v-if="store.loading && !store.items.length" variant="list" :rows="8" />

    <EmptyState
      v-else-if="!store.loading && !activeItems.length"
      icon="pi pi-briefcase"
      :title="$t('packing.empty.title', { bag: activeBagLabel })"
      :subtitle="$t('packing.empty.subtitle')"
    />

    <div v-else class="tt-stagger grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 items-start">
      <PackingCategoryCard
        v-for="group in grouped"
        :key="group.name"
        :name="group.name"
        :color="group.color"
        :count="`${(lists[group.name] ?? []).filter((i) => i.checked).length}/${(lists[group.name] ?? []).length}`"
      >
        <!-- una lista por categoría, todas del mismo grupo: arrastrar a otra
             tarjeta es cambiar de categoría (el orden se persiste al soltar) -->
        <draggable
          :list="lists[group.name]"
          group="packing"
          item-key="id"
          handle=".tt-drag-handle"
          :disabled="!reordering || !canEditActive"
          ghost-class="opacity-40"
          tag="ul"
          class="min-h-9"
          @end="persistOrder"
        >
          <template #item="{ element }">
            <PackingItemRow
              :item="element"
              :editable="canEditActive"
              :reorderable="reordering"
              @toggle="store.toggle(element)"
              @edit="openEdit(element)"
              @remove="removeItem(element)"
            />
          </template>
        </draggable>
      </PackingCategoryCard>
    </div>

    <!-- diálogo editar (permite mover entre maletas) -->
    <PackingItemDialog
      v-model:visible="showEdit"
      :item="editing"
      :bagOptions="bagMoveOptions"
    />

    <!-- diálogo guardar plantilla nueva -->
    <FormDialog
      v-model:visible="showSaveTemplate"
      :header="$t('packing.saveTemplateDialog.title')"
      width="md"
      @save="saveTemplate"
    >
      <i18n-t keypath="packing.saveTemplateDialog.body" tag="p" scope="global" class="text-sm text-ink-muted">
        <template #count>{{ activeItems.length }}</template>
        <template #bag><strong>{{ activeBagLabel }}</strong></template>
      </i18n-t>
      <AuInput
        v-model="templateName"
        :placeholder="$t('packing.saveTemplateDialog.namePlaceholder')"
        class="w-full"
        @keyup.enter="saveTemplate"
      />
      <template #footer>
        <AuButton
          variant="ghost"
          @click="showSaveTemplate = false"
        >
          {{ $t('common.actions.cancel') }}
        </AuButton>
        <AuButton
          variant="primary"
          @click="saveTemplate"
        >
          <template #icon><i class="pi pi-save" /></template>
          {{ $t('packing.saveTemplateDialog.save') }}
        </AuButton>
      </template>
    </FormDialog>
  </div>
</template>
