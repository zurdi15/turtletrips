<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import AutoComplete from 'primevue/autocomplete'
import Button from 'primevue/button'
import InputText from 'primevue/inputtext'
import Select from 'primevue/select'
import Textarea from 'primevue/textarea'
import CountrySelect from '../ui/CountrySelect.vue'
import FormDialog from '../ui/FormDialog.vue'
import FormField from '../ui/FormField.vue'
import UploadButton from '../ui/UploadButton.vue'
import type { WorldPlace, WorldPlaceKind } from '../../api/types'
import { intlLocale } from '../../i18n'
import { displayName } from '../../utils/worldGrouping'
import { inferCountryCode } from '../../utils/worldGrouping'
import { useGeocodeSearch } from '../../composables/useGeocode'
import { visitMonths, visitYears } from '../../utils/worldDates'
import ImageFramer from '../ui/ImageFramer.vue'
import type { Focus } from '../../utils/imageFocus'
import { useWorldPlacesStore } from '../../stores/worldPlaces'
import { useFormDialog } from '../../composables/useFormDialog'
import { useNotify } from '../../composables/useNotify'

export interface WorldPlacePrefill {
  name: string
  kind: WorldPlaceKind
  lat: number | null
  lon: number | null
  country_code: string | null
}

const props = defineProps<{
  /** lugar a editar; null = alta */
  place: WorldPlace | null
  /** valores iniciales para el alta (p. ej. desde geocoding) */
  prefill?: WorldPlacePrefill | null
}>()

const emit = defineEmits<{ saved: [created: boolean] }>()

const visible = defineModel<boolean>('visible', { required: true })

const { t } = useI18n()
const store = useWorldPlacesStore()
const notify = useNotify()

const formName = ref('')
const formKind = ref<WorldPlaceKind>('city')
const formNote = ref('')
const formLat = ref<number | null>(null)
const formLon = ref<number | null>(null)
const formCountry = ref<string | null>(null)
// cuándo se visitó (opcional, retroactivo): alimenta las estadísticas anuales
const formYear = ref<number | null>(null)
const formMonth = ref<number | null>(null)
const searchValue = ref<string | null>(null)
const { results: geoResults, loading: geoLoading, search: geoSearch } = useGeocodeSearch()

const kindOptions = computed(() => [
  { value: 'city', label: t('world.kind.city') },
  { value: 'place', label: t('world.kind.place') },
  { value: 'country', label: t('world.kind.country') },
  // las regiones se marcan desde el mapa (necesitan su código ISO 3166-2):
  // aquí solo aparecen al editar una, para no dejar el selector en blanco
  ...(props.place?.kind === 'region'
    ? [{ value: 'region', label: t('world.kind.region') }]
    : []),
])

const noCountryOption = computed(() => ({ value: null, label: t('world.noCountry') }))

function onGeocodeSelect(event: { value: { display_name: string; lat: number; lon: number } }) {
  const result = event.value
  formName.value = result.display_name.split(',')[0].trim()
  formLat.value = result.lat
  formLon.value = result.lon
  formCountry.value = inferCountryCode(result.display_name)
  searchValue.value = null
}

// ---- postal (solo países ya guardados; se sube al momento) ----

const photoUrl = ref<string | null>(null)
const uploadingPhoto = ref(false)
const photoFocus = ref<Focus>({ x: 0.5, y: 0.5 })

async function onPhotoChosen(file: File) {
  if (!props.place) return
  uploadingPhoto.value = true
  try {
    const updated = await store.uploadPhoto(props.place.id, file)
    photoUrl.value = updated.photo_url
    // el backend recentra al subir: el encuadre de la postal anterior no vale
    photoFocus.value = { x: updated.photo_focus_x, y: updated.photo_focus_y }
  } catch (err) {
    notify.error(t('world.toast.photoError'), err)
  } finally {
    uploadingPhoto.value = false
  }
}

async function removePhoto() {
  if (!props.place) return
  await store.removePhoto(props.place.id)
  photoUrl.value = null
}

// mismas opciones que la tarjeta de alta rápida del mapa
const yearOptions = computed(() => [
  { value: null as number | null, label: t('world.form.noYear') },
  ...visitYears().map((year) => ({ value: year as number | null, label: String(year) })),
])

const monthOptions = computed(() => [
  { value: null as number | null, label: '—' },
  ...visitMonths(intlLocale()).map((m) => ({ value: m.value as number | null, label: m.label })),
])

const { saving, save } = useFormDialog({
  visible,
  entity: () => props.place,
  reset(place) {
    if (place) {
      formName.value = displayName(place)
      formKind.value = place.kind
      formNote.value = place.note ?? ''
      formLat.value = place.lat
      formLon.value = place.lon
      formCountry.value = place.country_code
      formYear.value = place.visited_year
      formMonth.value = place.visited_month
      photoUrl.value = place.photo_url
      photoFocus.value = { x: place.photo_focus_x, y: place.photo_focus_y }
    } else {
      formName.value = props.prefill?.name ?? ''
      formKind.value = props.prefill?.kind ?? 'city'
      formNote.value = ''
      formLat.value = props.prefill?.lat ?? null
      formLon.value = props.prefill?.lon ?? null
      formCountry.value = props.prefill?.country_code ?? null
      formYear.value = null
      formMonth.value = null
      photoUrl.value = null
      photoFocus.value = { x: 0.5, y: 0.5 }
    }
    searchValue.value = null
  },
  validate: () => (formName.value.trim() ? null : t('world.form.nameRequired')),
  submit() {
    const payload = {
      name: formName.value.trim(),
      kind: formKind.value,
      note: formNote.value.trim() || null,
      lat: formLat.value,
      lon: formLon.value,
      country_code:
        formKind.value === 'country'
          ? (formCountry.value ?? props.place?.country_code)
          : formCountry.value,
      visited_year: formYear.value,
      // el mes sin año no significa nada
      visited_month: formYear.value != null ? formMonth.value : null,
      photo_focus_x: photoFocus.value.x,
      photo_focus_y: photoFocus.value.y,
    }
    return props.place ? store.update(props.place.id, payload) : store.create(payload)
  },
  onSaved: () => emit('saved', !props.place),
})
</script>

<template>
  <FormDialog
    v-model:visible="visible"
    :header="place ? t('world.form.editTitle') : t('world.form.addTitle')"
    width="md"
    :saving="saving"
    :saveLabel="place ? t('common.actions.save') : t('common.actions.add')"
    @save="save"
  >
    <FormField :label="t('world.form.searchLocation')">
      <AutoComplete
        v-model="searchValue"
        :suggestions="geoResults"
        optionLabel="display_name"
        :placeholder="t('world.form.searchLocationPlaceholder')"
        :loading="geoLoading"
        class="w-full [&_input]:w-full"
        @complete="(event) => geoSearch(event.query)"
        @item-select="onGeocodeSelect"
      />
    </FormField>
    <FormField :label="t('world.form.name')" required>
      <InputText v-model="formName" autofocus />
    </FormField>
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
      <FormField :label="t('world.form.kind')">
        <Select v-model="formKind" :options="kindOptions" optionLabel="label" optionValue="value" />
      </FormField>
      <FormField v-if="formKind !== 'country'" :label="t('world.form.country')">
        <CountrySelect v-model="formCountry" :emptyOption="noCountryOption" />
      </FormField>
    </div>
    <!-- cuándo se visitó (retroactivo): da sentido a las estadísticas anuales -->
    <div class="grid grid-cols-2 gap-3">
      <FormField :label="t('world.form.visitedYear')">
        <Select
          v-model="formYear"
          :options="yearOptions"
          optionLabel="label"
          optionValue="value"
          filter
        />
      </FormField>
      <FormField :label="t('world.form.visitedMonth')">
        <Select
          v-model="formMonth"
          :options="monthOptions"
          optionLabel="label"
          optionValue="value"
          :disabled="formYear == null"
        />
      </FormField>
    </div>
    <FormField :label="t('world.form.note')">
      <Textarea
        v-model="formNote"
        rows="3"
        autoResize
        :placeholder="t('world.form.notePlaceholder')"
      />
    </FormField>
    <!-- postal del país: una foto que lo resuma (solo al editar) -->
    <div v-if="place && place.kind === 'country'" class="flex flex-col gap-2">
      <label class="text-sm font-medium">{{ t('world.form.photo') }}</label>
      <!-- la postal se ve recortada en la ficha del mapa: se encuadra aquí -->
      <ImageFramer
        v-if="photoUrl"
        v-model="photoFocus"
        :src="photoUrl"
        aspect="16 / 9"
        :hint="t('common.image.frameHint')"
      />
      <div class="flex items-center gap-2">
        <UploadButton
          :label="photoUrl ? t('world.form.changePhoto') : t('world.form.uploadPhoto')"
          icon="pi pi-image"
          severity="secondary"
          outlined
          size="small"
          accept="image/*"
          :loading="uploadingPhoto"
          @file="onPhotoChosen"
        />
        <Button
          v-if="photoUrl"
          :label="t('world.form.removePhoto')"
          severity="danger"
          text
          size="small"
          @click="removePhoto"
        />
      </div>
    </div>
    <p v-if="place?.auto" class="text-xs text-ink-faint">
      <i class="pi pi-info-circle" /> {{ t('world.form.autoInfo', { origin: place.origin }) }}
    </p>
  </FormDialog>
</template>
