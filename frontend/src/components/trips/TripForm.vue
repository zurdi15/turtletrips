<script setup lang="ts">
import { AuButton, AuIconButton, AuInput, AuMultiSelect, AuNumberInput, AuSelect } from 'audhumla'
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import DateRangePicker from '../DateRangePicker.vue'
import MemberChip from '../MemberChip.vue'
import CountrySelect from '../ui/CountrySelect.vue'
import FormField from '../ui/FormField.vue'
import ImageFramer from '../ui/ImageFramer.vue'
import TravelerAvatar from '../ui/TravelerAvatar.vue'
import type { Focus } from '../../utils/imageFocus'
import type { Traveler, Trip, TripStatus } from '../../api/types'
import { api } from '../../api/client'
import { CURRENCIES, TRIP_STATUS_KEYS, toSelectOptions } from '../../constants'
import { intlLocale } from '../../i18n'
import { countryName } from '../../countries'
import { useSessionStore } from '../../stores/session'
import { useTripsStore } from '../../stores/trips'
import { useTravelersStore } from '../../stores/travelers'
import { useNotify } from '../../composables/useNotify'
import { parseIsoDate, toIsoDate } from '../../composables/useMoney'

// Campos del viaje compartidos entre TripFormDialog (crear) y la tab Ajustes
// (editar inline). Se monta fresco en cada uso, así que el estado se
// inicializa directamente desde la entidad; el padre orquesta validate/submit.
const props = withDefaults(defineProps<{ trip?: Trip | null; autofocus?: boolean }>(), {
  trip: null,
  autofocus: false,
})

const { t } = useI18n()
const notify = useNotify()
const store = useTripsStore()
const travelersStore = useTravelersStore()
const session = useSessionStore()
travelersStore.load()

const name = ref(props.trip?.name ?? '')
const countries = ref<string[]>(props.trip?.countries ? [...props.trip.countries] : [])
// al crear, el propio viajero viene preseleccionado (el backend lo garantiza
// igualmente, pero así el formulario lo enseña desde el principio)
const travelerIds = ref<number[]>(
  props.trip?.travelers?.map((tr) => tr.id) ??
    (session.travelerId !== null ? [session.travelerId] : []),
)
const startDate = ref<Date | null>(props.trip?.start_date ? parseIsoDate(props.trip.start_date) : null)
const endDate = ref<Date | null>(props.trip?.end_date ? parseIsoDate(props.trip.end_date) : null)
const baseCurrency = ref(props.trip?.base_currency ?? 'EUR')
const secondaryCurrency = ref<string | null>(props.trip?.secondary_currency ?? null)
// la secundaria no puede ser la base (sería la misma opción dos veces)
const secondaryOptions = computed(() => CURRENCIES.filter((c) => c !== baseCurrency.value))
const budget = ref<number | null>(props.trip?.budget_amount ?? null)
const albumUrl = ref(props.trip?.album_url ?? '')
// 'auto' como centinela: un valor null se pintaba como selector vacío
const statusOverride = ref<TripStatus | 'auto'>(props.trip?.status_override ?? 'auto')
const uploadingCover = ref(false)
const coverInput = ref<HTMLInputElement>()
// encuadre de la portada: se guarda con el resto del formulario
const coverFocus = ref<Focus>({
  x: props.trip?.cover_focus_x ?? 0.5,
  y: props.trip?.cover_focus_y ?? 0.5,
})
// portada nueva → el backend recentra el encuadre y el formulario le sigue (si
// no, el recuadro de la foto anterior se quedaría puesto sobre otra distinta)
watch(
  () => props.trip?.cover_url,
  () => {
    coverFocus.value = { x: props.trip?.cover_focus_x ?? 0.5, y: props.trip?.cover_focus_y ?? 0.5 }
  },
)

const statusOptions = computed<{ value: TripStatus | 'auto'; label: string }[]>(() => [
  { value: 'auto', label: t('trips.form.statusAuto') },
  ...toSelectOptions(TRIP_STATUS_KEYS, t),
])

const numberLocale = computed(() => intlLocale())

// --- buscador de fotos online para la portada (Wikimedia Commons) ---
interface ImageResult {
  title: string
  thumb_url: string
  image_url: string
}
const showPhotoSearch = ref(false)
const photoQuery = ref('')
const photoResults = ref<ImageResult[]>([])
const photoSearched = ref(false)
const searchingPhotos = ref(false)
const applyingPhoto = ref<string | null>(null)

function togglePhotoSearch() {
  showPhotoSearch.value = !showPhotoSearch.value
  if (showPhotoSearch.value && !photoQuery.value) {
    photoQuery.value = countries.value.length
      ? countryName(countries.value[0])
      : name.value
  }
}

async function searchPhotos() {
  const q = photoQuery.value.trim()
  if (q.length < 2) return
  searchingPhotos.value = true
  try {
    photoResults.value = await api.get<ImageResult[]>(
      `/image-search?q=${encodeURIComponent(q)}`,
    )
  } catch {
    photoResults.value = []
  } finally {
    photoSearched.value = true
    searchingPhotos.value = false
  }
}

async function applyPhoto(result: ImageResult) {
  if (!props.trip) return
  applyingPhoto.value = result.image_url
  try {
    await store.setCoverFromUrl(props.trip.id, result.image_url)
    notify.success(t('trips.toast.coverUpdated'))
    showPhotoSearch.value = false
  } catch (err) {
    notify.error(t('trips.toast.coverSaveError'), err)
  } finally {
    applyingPhoto.value = null
  }
}

function travelerById(id: number): Traveler | undefined {
  return travelersStore.items.find((t) => t.id === id)
}

async function onCoverChosen(event: Event) {
  if (!props.trip) return
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]
  if (!file) return
  uploadingCover.value = true
  try {
    await store.uploadCover(props.trip.id, file)
    notify.success(t('trips.toast.coverUpdated'))
  } catch (err) {
    notify.error(t('trips.toast.coverUploadError'), err)
  } finally {
    uploadingCover.value = false
    target.value = ''
  }
}

async function removeCover() {
  if (!props.trip) return
  await store.deleteCover(props.trip.id)
}

function validate(): string | null {
  return name.value.trim() ? null : t('trips.form.nameRequired')
}

async function submit(): Promise<Trip> {
  const payload = {
    name: name.value.trim(),
    countries: countries.value,
    start_date: startDate.value ? toIsoDate(startDate.value) : null,
    end_date: endDate.value ? toIsoDate(endDate.value) : null,
    base_currency: baseCurrency.value,
    secondary_currency:
      secondaryCurrency.value && secondaryCurrency.value !== baseCurrency.value
        ? secondaryCurrency.value
        : null,
    budget_amount: budget.value,
    album_url: albumUrl.value.trim() || null,
    status_override: statusOverride.value === 'auto' ? null : statusOverride.value,
    traveler_ids: travelerIds.value,
    // al crear no hay portada todavía: el encuadre no pinta nada
    ...(props.trip ? { cover_focus_x: coverFocus.value.x, cover_focus_y: coverFocus.value.y } : {}),
  }
  return props.trip
    ? await store.updateTrip(props.trip.id, payload)
    : await store.createTrip(payload)
}

defineExpose({ validate, submit })
</script>

<template>
  <div class="flex flex-col gap-4">
    <FormField :label="t('trips.form.name')" required>
      <AuInput v-model="name" :placeholder="t('trips.form.namePlaceholder')" :autofocus="autofocus" />
    </FormField>
    <FormField :label="t('trips.form.countries')">
      <CountrySelect
        v-model="countries"
        multiple
        :placeholder="t('trips.form.countriesPlaceholder')"
      />
    </FormField>
    <FormField :label="t('trips.form.travelers')">
      <AuMultiSelect
        v-model="travelerIds"
        :items="travelersStore.items.map((trav) => ({ ...trav, value: trav.id, label: trav.name }))"
        searchable
        display="chips"
        :placeholder="t('trips.form.travelersPlaceholder')"
        :max-labels="8"
      >
        <template #item="{ item }">
          <span class="flex items-center gap-2">
            <span class="w-4 h-4 grid place-items-center overflow-hidden shrink-0">
              <TravelerAvatar
                :name="item.name"
                :color="item.color"
                :avatar-url="item.avatar_url"
                :focus-x="item.avatar_focus_x"
                :focus-y="item.avatar_focus_y"
                size="xs"
              />
            </span>
            {{ item.name }}
          </span>
        </template>
        <!-- chips seleccionados con el dot de color de cada viajero -->
        <template #chip="{ item, remove }">
          <MemberChip :member="item" removable @remove="remove" />
        </template>
      </AuMultiSelect>
      <template #hint>
        <span class="text-xs text-ink-faint">
          {{ t('trips.form.travelersHint') }}
        </span>
      </template>
    </FormField>
    <FormField :label="t('trips.form.dates')">
      <DateRangePicker v-model:start="startDate" v-model:end="endDate" clearable />
    </FormField>
    <div class="grid grid-cols-2 gap-3">
      <FormField :label="t('trips.form.baseCurrency')">
        <AuSelect
          :items="CURRENCIES.map((option) => ({ value: option, label: option }))"
          v-model="baseCurrency"
          searchable
        />
      </FormField>
      <FormField :label="t('trips.form.secondaryCurrency')">
        <AuSelect
          :items="secondaryOptions.map((option) => ({ value: option, label: option }))"
          v-model="secondaryCurrency"
          searchable
          :placeholder="t('trips.form.secondaryNone')"
        />
        <template #hint>
          <p class="text-xs text-ink-faint">{{ t('trips.form.secondaryCurrencyHint') }}</p>
        </template>
      </FormField>
    </div>
    <FormField :label="t('trips.form.budget')">
      <AuNumberInput
        v-model="budget"
        :currency="baseCurrency"
        :locale="numberLocale"
        :min="0"
        :placeholder="t('trips.form.budgetPlaceholder')"
      />
    </FormField>
    <FormField :label="t('trips.form.status')">
      <AuSelect :items="statusOptions" v-model="statusOverride" />
    </FormField>
    <div v-if="trip" class="flex flex-col gap-1">
      <label class="text-sm font-medium">{{ t('trips.form.cover') }}</label>
      <div class="flex items-center gap-2">
        <input ref="coverInput" type="file" accept="image/*" class="hidden" @change="onCoverChosen" />
        <AuButton
          variant="secondary"
          size="sm"
          :loading="uploadingCover"
          @click="coverInput?.click()"
        >
          <template #icon><i class="pi pi-image" /></template>
          {{ trip.cover_url ? t('trips.form.changePhoto') : t('trips.form.uploadPhoto') }}
        </AuButton>
        <AuButton
          variant="secondary"
          size="sm"
          @click="togglePhotoSearch"
        >
          <template #icon><i class="pi pi-search" /></template>
          {{ t('trips.form.searchOnline') }}
        </AuButton>
        <AuButton
          variant="ghost"
          tone="danger"
          size="sm"
          v-if="trip.cover_url"
          @click="removeCover"
        >
          {{ t('trips.form.removePhoto') }}
        </AuButton>
      </div>
      <span v-if="!trip.cover_url" class="text-xs text-ink-faint">
        {{ t('trips.form.noCoverHint') }}
      </span>
      <!-- vista previa arrastrable: la portada sale recortada en la cabecera y
           en las tarjetas, y aquí se elige por dónde -->
      <ImageFramer
        v-if="trip.cover_url"
        v-model="coverFocus"
        :src="trip.cover_url"
        aspect="16 / 7"
        :hint="t('common.image.frameHint')"
        class="mt-1 max-w-sm"
      />

      <!-- buscador de fotos (Wikimedia Commons): clic en una para usarla -->
      <div v-if="showPhotoSearch" class="flex flex-col gap-2 mt-1">
        <div class="flex gap-2">
          <AuInput
            v-model="photoQuery"
            :placeholder="t('trips.form.photoSearchPlaceholder')"
            class="flex-1"
            @keyup.enter="searchPhotos"
          />
          <AuIconButton
            :label="$t('common.actions.search')"
            variant="primary"
            :loading="searchingPhotos"
            @click="searchPhotos"
          >
            <template #icon><i class="pi pi-search" /></template>
          </AuIconButton>
        </div>
        <div v-if="photoResults.length" class="grid grid-cols-3 gap-2 max-h-60 overflow-y-auto">
          <button
            v-for="r in photoResults"
            :key="r.image_url"
            type="button"
            class="relative aspect-video rounded-lg overflow-hidden border border-line hover:ring-2 hover:ring-primary cursor-pointer"
            :title="r.title"
            @click="applyPhoto(r)"
          >
            <img :src="r.thumb_url" class="w-full h-full object-cover" loading="lazy" alt="" />
            <span
              v-if="applyingPhoto === r.image_url"
              class="absolute inset-0 bg-black/40 flex items-center justify-center text-white"
            >
              <i class="pi pi-spinner pi-spin" />
            </span>
          </button>
        </div>
        <p v-else-if="photoSearched && !searchingPhotos" class="text-xs text-ink-faint">
          {{ t('trips.form.photoNoResults') }}
        </p>
        <p class="text-xs text-ink-faint">{{ t('trips.form.photoCredit') }}</p>
      </div>
    </div>
    <FormField :label="t('trips.form.album')">
      <AuInput v-model="albumUrl" type="url" placeholder="https://photos.app.goo.gl/…" />
      <template #hint>
        <span class="text-xs text-ink-faint">
          {{ t('trips.form.albumHint') }}
        </span>
      </template>
    </FormField>
  </div>
</template>
