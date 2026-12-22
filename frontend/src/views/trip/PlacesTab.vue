<script setup lang="ts">
import { AsteriskIcon, CircleCheckIcon, ClockIcon, LayoutGridIcon, ListIcon, MapIcon, MapPinIcon, PlusIcon, SlidersHorizontalIcon } from '@lucide/vue'
import { AuButton, AuCollapse, AuInput, AuSelect } from 'audhumla'
import { computed, nextTick, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import ClusterBtn from '../../components/ui/ClusterBtn.vue'
import PlaceMap from '../../components/PlaceMap.vue'
import PlaceFormDialog from '../../components/places/PlaceFormDialog.vue'
import PlaceCard from '../../components/places/PlaceCard.vue'
import EmptyState from '../../components/EmptyState.vue'
import TabSkeleton from '../../components/TabSkeleton.vue'
import type { Booking, Expense, Place, Trip } from '../../api/types'
import { PLACE_CATEGORY_KEYS, toSelectOptions } from '../../constants'
import { usePlacesStore } from '../../stores/places'
import { useBookingsStore } from '../../stores/bookings'
import { useExpensesStore } from '../../stores/expenses'
import { useItineraryStore } from '../../stores/itinerary'
import { buildRoute } from '../../utils/itinerary'
import { useCrudView } from '../../composables/useCrudView'
import { useMediaQuery } from '../../composables/useMediaQuery'
import { useTripTabData } from '../../composables/useTripTabData'

const props = defineProps<{ trip: Trip }>()
const { t } = useI18n()
const store = usePlacesStore()
const bookings = useBookingsStore()
const expenses = useExpensesStore()
const itinerary = useItineraryStore()

const selectedId = ref<number | null>(null)
const searchText = ref('')
const filterCategory = ref<string>('all')
const filterVisited = ref<'all' | 'pending' | 'visited'>('all')
const showFilters = ref(false)
const activeFilterCount = computed(
  () => Number(!!searchText.value.trim()) + Number(filterCategory.value !== 'all') + Number(filterVisited.value !== 'all'),
)

// vista de la tab: lista, mapa a todo el ancho, o ambos lado a lado.
// "Ambos" solo existe donde caben las dos columnas (lg): en pantallas
// estrechas apilaba lista y mapa — ahí es lista O mapa, y arranca en lista.
const isWide = useMediaQuery('(min-width: 1024px)')
const panel = ref<'list' | 'both' | 'map'>(isWide.value ? 'both' : 'list')
const mapRef = ref<InstanceType<typeof PlaceMap> | null>(null)
const panelOptions = computed(() => [
  { value: 'list', label: t('places.view.list'), icon: ListIcon },
  ...(isWide.value
    ? [{ value: 'both', label: t('places.view.both'), icon: LayoutGridIcon }]
    : []),
  { value: 'map', label: t('places.view.map'), icon: MapIcon },
])

watch(isWide, (wide) => {
  if (!wide && panel.value === 'both') panel.value = 'list'
})

watch(panel, async (value) => {
  if (value === 'list') return
  await nextTick()
  // Leaflet no conoce su tamaño si se montó oculto o cambia el ancho
  setTimeout(() => mapRef.value?.refresh(), 60)
})

const route = useRoute()

useTripTabData(() => props.trip, {
  load(tripId) {
    bookings.load(tripId)
    expenses.load(tripId)
    itinerary.load(tripId)
    return store.load(tripId)
  },
  // llegar desde un gasto enlazado (?place=id) selecciona y centra ese sitio
  afterFirstLoad() {
    const fromQuery = Number(route.query.place)
    if (fromQuery) selectedId.value = fromQuery
  },
})

const categoryOptions = computed(() => [
  { value: 'all', label: t('places.filters.allCategories') },
  ...toSelectOptions(PLACE_CATEGORY_KEYS, t),
])
// "Todos" en el centro, igual que "Ambos" en el selector de panel
const visitedOptions = computed(
  () =>
    [
      { value: 'pending', label: t('places.filters.pending'), icon: ClockIcon },
      { value: 'all', label: t('places.filters.all'), icon: AsteriskIcon },
      { value: 'visited', label: t('places.filters.visited'), icon: CircleCheckIcon },
    ] as const,
)

// reservas enlazadas a cada sitio (chip → pestaña Reservas)
const bookingsByPlace = computed(() => {
  const map = new Map<number, Booking[]>()
  for (const b of bookings.items) {
    if (b.place_id != null) map.set(b.place_id, [...(map.get(b.place_id) ?? []), b])
  }
  return map
})

// gastos enlazados a cada sitio (chip → pestaña Gastos, con highlight)
const expensesByPlace = computed(() => {
  const map = new Map<number, Expense[]>()
  for (const e of expenses.items) {
    if (e.place_id != null) map.set(e.place_id, [...(map.get(e.place_id) ?? []), e])
  }
  return map
})

// ruta del itinerario sobre TODOS los sitios (filtrar no debe romper la línea)
const itineraryRoute = computed(() =>
  buildRoute(itinerary.items, new Map(store.items.map((p) => [p.id, p]))),
)

const filtered = computed(() =>
  store.items.filter((p) => {
    if (filterCategory.value !== 'all' && p.category !== filterCategory.value) return false
    if (filterVisited.value === 'pending' && p.visited) return false
    if (filterVisited.value === 'visited' && !p.visited) return false
    if (searchText.value && !p.name.toLowerCase().includes(searchText.value.toLowerCase()))
      return false
    return true
  }),
)

const {
  showForm,
  editing,
  openNew,
  openEdit,
  removeItem: removePlace,
} = useCrudView<Place>({
  confirm: (place) => ({
    message: t('places.confirm.message', { name: place.name }),
    header: t('places.confirm.header'),
  }),
  remove: (place) => store.remove(place.id),
})
</script>

<template>
  <div>
    <!-- una fila de acciones (nuevo sitio · vista · filtros) y los filtros
         plegados debajo, como en Gastos y en la lista de viajes -->
    <div class="flex flex-col gap-3 mb-4">
      <div class="flex items-center gap-2">
        <AuButton variant="primary" @click="openNew" :icon="PlusIcon">
          {{ t('places.form.newTitle') }}
        </AuButton>
        <span class="hidden sm:block text-sm text-ink-faint">
          {{
            t('places.visitedCount', {
              visited: store.items.filter((p) => p.visited).length,
              total: store.items.length,
            })
          }}
        </span>
        <span class="flex-1" />
        <ClusterBtn v-model="panel" :options="panelOptions" icon-only="mobile" :aria-label="t('places.view.label')" />
        <AuButton
          collapse-label
          :pressed="showFilters"
          :count="activeFilterCount || undefined"
          @click="showFilters = !showFilters" :icon="SlidersHorizontalIcon">
          {{ $t('common.actions.filters') }}
        </AuButton>
      </div>
      <!-- -mt-3 anula el gap del padre con el panel cerrado; el pt-3 interno lo repone animado -->
      <div class="-mt-3">
      <AuCollapse :open="showFilters">
        <div class="pt-3 flex flex-wrap items-center gap-2">
          <AuInput
            v-model="searchText"
            :placeholder="t('places.filters.searchPlaceholder')"
            class="flex-1 min-w-48"
          />
          <AuSelect :items="categoryOptions" v-model="filterCategory" class="flex-1 min-w-40 sm:max-w-56" />
          <ClusterBtn v-model="filterVisited" :options="visitedOptions" block="mobile" class="sm:w-auto" />
        </div>
      </AuCollapse></div>
    </div>

    <div class="grid grid-cols-1 gap-6" :class="panel === 'both' ? 'lg:grid-cols-2' : ''">
      <div
        class="tt-stagger flex-col gap-2 max-h-[70vh] lg:max-h-[600px] overflow-y-auto pr-1"
        :class="panel === 'map' ? 'hidden' : 'flex'"
      >
        <PlaceCard
          v-for="place in filtered"
          :key="place.id"
          :place="place"
          :tripId="trip.id"
          :bookings="bookingsByPlace.get(place.id) ?? []"
          :expenses="expensesByPlace.get(place.id) ?? []"
          :baseCurrency="trip.base_currency"
          :selected="selectedId === place.id"
          @select="selectedId = place.id"
          @edit="openEdit(place)"
          @remove="removePlace(place)"
          @toggle-visited="store.toggleVisited(place)"
        />
        <TabSkeleton
          v-if="store.loading && !store.items.length"
          variant="cards"
          :rows="4"
        />
        <EmptyState
          v-else-if="!store.items.length"
          :icon="MapPinIcon"
          :title="t('places.empty.title')"
          :subtitle="t('places.empty.subtitle')"
        />
        <p v-else-if="!filtered.length" class="text-center text-sm text-ink-faint py-8">
          {{ t('places.empty.noMatches') }}
        </p>
      </div>

      <div
        class="h-[65vh] lg:h-[600px]"
        :class="[
          panel === 'list' ? 'hidden' : 'block',
          panel === 'both' ? 'lg:sticky lg:top-20' : '',
        ]"
      >
        <PlaceMap
          ref="mapRef"
          :places="filtered"
          :bookings="bookings.items"
          :selectedId="selectedId"
          :countryCode="trip.countries[0]"
          :route="itineraryRoute"
          @select="(id) => (selectedId = id)"
        />
      </div>
    </div>

    <PlaceFormDialog v-model:visible="showForm" :place="editing" />
  </div>
</template>
