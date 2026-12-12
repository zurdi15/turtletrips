<script setup lang="ts">
import { AuButton, AuIconButton, AuTooltip } from 'audhumla'
import { computed, reactive, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import draggable from 'vuedraggable'
import EmptyState from '../../components/EmptyState.vue'
import TabSkeleton from '../../components/TabSkeleton.vue'
import LinkDialog from '../../components/links/LinkDialog.vue'
import LinkGroupDialog from '../../components/links/LinkGroupDialog.vue'
import LinkGroupSection from '../../components/links/LinkGroupSection.vue'
import type { LinkGroup, Trip, TripLink } from '../../api/types'
import { useLinksStore } from '../../stores/links'
import { useLinkGroupsStore } from '../../stores/linkGroups'
import { useConfirmDelete } from '../../composables/useConfirmDelete'
import { useCrudView } from '../../composables/useCrudView'
import { useNotify } from '../../composables/useNotify'
import { useTripTabData } from '../../composables/useTripTabData'
import { NO_GROUP_KEY, bucketKey, bucketsFromLists, groupLinks } from '../../utils/links'

const props = defineProps<{ trip: Trip }>()
const { t } = useI18n()
const links = useLinksStore()
const groups = useLinkGroupsStore()
const notify = useNotify()
const confirmAction = useConfirmDelete()

useTripTabData(() => props.trip, {
  load(tripId) {
    links.load(tripId)
    groups.load(tripId)
  },
})

const initialLoading = computed(
  () => (links.loading || groups.loading) && !links.items.length && !groups.items.length,
)
const isEmpty = computed(() => !links.items.length && !groups.items.length)

// espejos locales para los dos <draggable> (bloques y enlaces por cubo): el
// drag reordena en sitio y luego se persiste la disposición entera
const groupList = ref<LinkGroup[]>([])
const lists = reactive<Record<string, TripLink[]>>({})

watch(
  [() => groups.items, () => links.items],
  () => {
    const sections = groupLinks(groups.items, links.items)
    groupList.value = sections.flatMap((s) => (s.group ? [s.group] : []))
    for (const key of Object.keys(lists)) delete lists[key]
    for (const s of sections) lists[bucketKey(s.group?.id ?? null)] = s.links
  },
  { immediate: true, deep: true },
)

// "sin bloque": único cubo (sin cabecera) mientras no hay bloques; con
// bloques solo aparece si tiene algo, para no dejar una caja vacía perpetua
const showUngrouped = computed(
  () => !groupList.value.length || (lists[NO_GROUP_KEY]?.length ?? 0) > 0,
)

async function persistLinkOrder() {
  try {
    await links.reorder(bucketsFromLists(lists))
  } catch (err) {
    notify.error(t('links.toast.reorderError'), err)
    links.load(props.trip.id)
  }
}

async function persistGroupOrder() {
  const ids = groupList.value.map((g) => g.id)
  try {
    await groups.reorder(ids)
    // espejo en el store: groupLinks ordena por position
    for (const g of groups.items) g.position = ids.indexOf(g.id)
  } catch (err) {
    notify.error(t('links.toast.reorderError'), err)
    groups.load(props.trip.id)
  }
}

// ---- enlaces ----

const defaultGroupId = ref<number | null>(null)

const { showForm, editing, openNew, openEdit, removeItem } = useCrudView<TripLink>({
  confirm: (link) => ({
    message: t('links.confirm.message', { name: link.title }),
    header: t('links.confirm.header'),
  }),
  remove: (link) => links.remove(link.id),
})

function openNewIn(groupId: number | null) {
  defaultGroupId.value = groupId
  openNew()
}

// ---- bloques ----

const showGroupForm = ref(false)
const editingGroup = ref<LinkGroup | null>(null)

function openGroupForm(group: LinkGroup | null) {
  editingGroup.value = group
  showGroupForm.value = true
}

// modo Ordenar: las asas del drag & drop solo aparecen mientras está activo
const reordering = ref(false)

function removeGroup(group: LinkGroup) {
  confirmAction({
    message: t('links.confirm.groupMessage', { name: group.name }),
    header: t('links.confirm.groupHeader'),
    async accept() {
      try {
        await groups.remove(group.id)
        links.detachGroup(group.id)
      } catch (err) {
        notify.error(t('links.toast.deleteError'), err)
      }
    },
  })
}
</script>

<template>
  <div>
    <!-- los bloques se crean desde el propio enlace ("Nuevo bloque" en su
         selector); Ordenar queda de icono a la derecha, en la misma fila -->
    <div class="flex items-center gap-2 mb-4">
      <AuButton
        variant="primary"
        class="flex-1 sm:flex-none"
        @click="openNewIn(null)"
      >
        <template #icon><i class="pi pi-plus" /></template>
        {{ $t('links.newLink') }}
      </AuButton>
      <AuTooltip v-if="!isEmpty" :content="reordering ? $t('links.reorderDone') : $t('links.reorder')" side="bottom">
        <AuIconButton
          :label="reordering ? $t('links.reorderDone') : $t('links.reorder')"
          :variant="!reordering ? 'secondary' : 'secondary'"
          :aria-pressed="reordering"
          class="ml-auto shrink-0"
          @click="reordering = !reordering"
        >
        <template #icon><i :class="reordering ? 'pi pi-check' : 'pi pi-sort-alt'" /></template>
      </AuIconButton>
      </AuTooltip>
    </div>
    <p v-if="reordering" class="text-xs text-ink-faint -mt-2 mb-4">
      {{ $t('links.reorderHint') }}
    </p>

    <TabSkeleton v-if="initialLoading" variant="list" :rows="6" />

    <EmptyState
      v-else-if="isEmpty"
      icon="pi pi-link"
      :title="t('links.empty.title')"
      :subtitle="t('links.empty.subtitle')"
    />

    <div v-else class="flex flex-col gap-4">
      <!-- bloques: cascada al montar y drag & drop por el asa de la cabecera -->
      <draggable
        :list="groupList"
        item-key="id"
        handle=".tt-group-handle"
        :disabled="!reordering"
        group="link-groups"
        ghost-class="opacity-40"
        tag="div"
        class="tt-stagger flex flex-col gap-4 empty:hidden"
        @end="persistGroupOrder"
      >
        <template #item="{ element }">
          <LinkGroupSection
            :group="element"
            :links="lists[bucketKey(element.id)] ?? []"
            :reorderable="reordering"
            @edit="openGroupForm(element)"
            @remove="removeGroup(element)"
            @add="openNewIn(element.id)"
            @edit-link="openEdit"
            @remove-link="removeItem"
            @reorder="persistLinkOrder"
          />
        </template>
      </draggable>

      <LinkGroupSection
        v-if="showUngrouped"
        :group="null"
        :links="lists[NO_GROUP_KEY] ?? []"
        :bare="!groupList.length"
        :reorderable="reordering"
        @add="openNewIn(null)"
        @edit-link="openEdit"
        @remove-link="removeItem"
        @reorder="persistLinkOrder"
      />
    </div>

    <LinkDialog v-model:visible="showForm" :link="editing" :defaultGroupId="defaultGroupId" />
    <LinkGroupDialog v-model:visible="showGroupForm" :group="editingGroup" />
  </div>
</template>
