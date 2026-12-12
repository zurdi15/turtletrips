<script setup lang="ts">
import { AuAutoComplete, AuInput, AuSelect, AuTextarea } from 'audhumla'
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import TimeField from '../ui/TimeField.vue'
import DateRangePicker from '../DateRangePicker.vue'
import FormDialog from '../ui/FormDialog.vue'
import FormField from '../ui/FormField.vue'
import type { GeocodeResult, ItineraryItem, Place } from '../../api/types'
import { useItineraryStore } from '../../stores/itinerary'
import { useTripsStore } from '../../stores/trips'
import { usePlacesStore } from '../../stores/places'
import { useBookingsStore } from '../../stores/bookings'
import { useFormDialog } from '../../composables/useFormDialog'
import { useGeocodeSearch } from '../../composables/useGeocode'
import { useNotify } from '../../composables/useNotify'
import { parseIsoDate, toIsoDate } from '../../composables/useMoney'

const props = defineProps<{ item?: ItineraryItem | null; presetDay?: string | null }>()
const visible = defineModel<boolean>('visible', { required: true })
const emit = defineEmits<{ saved: [] }>()

const { t } = useI18n()
const notify = useNotify()
const store = useItineraryStore()
// el viaje en curso: sus fechas pintan la franja de duración en el calendario
const trip = computed(() => useTripsStore().current)
const places = usePlacesStore()
const bookings = useBookingsStore()
const { results: geoResults, search: geoSearch } = useGeocodeSearch()

const day = ref<Date | null>(new Date())
const endDay = ref<Date | null>(null)
const title = ref('')
const startTime = ref<Date | null>(null)
const endTime = ref<Date | null>(null)
const notes = ref('')
const bookingId = ref<number | null>(null)

// --- sitio: buscar entre los sitios del viaje o en el mapa (Nominatim) ---

interface PlaceOption {
  kind: 'place' | 'geo'
  label: string
  sub?: string
  place?: Place
  geo?: GeocodeResult
}

const placeValue = ref<string | PlaceOption>('')
const placeQuery = ref('')

function onPlaceComplete(query: string) {
  placeQuery.value = query
  geoSearch(query)
}

// escribir descarta el sitio elegido y deja el texto; elegir uno lo fija
const placeText = computed({
  get: () => (typeof placeValue.value === 'string' ? placeValue.value : placeValue.value.label),
  set: (text: string) => (placeValue.value = text),
})

const placeSuggestions = computed(() => {
  const q = placeQuery.value.trim().toLowerCase()
  const local: PlaceOption[] = places.items
    .filter((p) => !q || p.name.toLowerCase().includes(q))
    .map((p) => ({ kind: 'place' as const, label: p.name, place: p }))
  const geo: PlaceOption[] = geoResults.value.map((r) => ({
    kind: 'geo' as const,
    label: r.display_name.split(',')[0].trim(),
    sub: r.display_name,
    geo: r,
  }))
  return [
    ...local.map((option) => ({ ...option, group: t('itinerary.form.placeGroupTrip') })),
    ...geo.map((option) => ({ ...option, group: t('itinerary.form.placeGroupMap') })),
  ]
})

function onPlaceSelect(option: PlaceOption) {
  placeValue.value = option
  // el título se autorellena con el nombre del sitio; se puede editar después
  title.value = option.label
}

/** Resuelve el sitio enlazado, creándolo en la pestaña Sitios si hace falta. */
async function resolveLinkedPlace(): Promise<number | null> {
  const v = placeValue.value
  if (typeof v !== 'string') {
    if (v.kind === 'place' && v.place) return v.place.id
    if (v.geo) {
      const r = v.geo
      const created = await places.create({
        name: v.label,
        category: 'other',
        address: r.display_name,
        lat: r.lat,
        lon: r.lon,
      })
      notify.info(t('itinerary.form.placeCreated', { name: v.label }))
      return created.id
    }
    return null
  }
  const text = v.trim()
  if (!text) return null
  const existing = places.items.find((p) => p.name.toLowerCase() === text.toLowerCase())
  if (existing) return existing.id
  const created = await places.create({ name: text, category: 'other' })
  notify.info(t('itinerary.form.placeCreated', { name: text }))
  return created.id
}

const bookingOptions = computed(() => [
  { value: null, label: t('itinerary.form.bookingNone') },
  ...bookings.items.map((b) => ({ value: b.id, label: b.title })),
])

// autocompletar el título al enlazar una reserva (si sigue vacío)
watch(bookingId, (id) => {
  if (id != null && !title.value.trim()) {
    title.value = bookings.items.find((b) => b.id === id)?.title ?? ''
  }
})

function toTime(d: Date | null): string | null {
  if (!d) return null
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}:00`
}

const { saving, save } = useFormDialog({
  visible,
  entity: () => props.item,
  reset(i) {
    day.value = i
      ? parseIsoDate(i.day)
      : props.presetDay
        ? parseIsoDate(props.presetDay)
        : new Date()
    endDay.value = i?.end_day ? parseIsoDate(i.end_day) : null
    title.value = i?.title ?? ''
    startTime.value = i?.start_time ? new Date(`1970-01-01T${i.start_time}`) : null
    endTime.value = i?.end_time ? new Date(`1970-01-01T${i.end_time}`) : null
    notes.value = i?.notes ?? ''
    bookingId.value = i?.booking_id ?? null
    const linked = i?.place_id != null ? places.items.find((p) => p.id === i.place_id) : null
    placeValue.value = linked ? { kind: 'place', label: linked.name, place: linked } : ''
    placeQuery.value = ''
  },
  validate() {
    if (!title.value.trim()) return t('itinerary.form.titleRequired')
    if (!day.value) return t('itinerary.form.dayRequired')
    return null
  },
  async submit() {
    const payload = {
      day: toIsoDate(day.value!),
      end_day: endDay.value && endDay.value > day.value! ? toIsoDate(endDay.value) : null,
      title: title.value.trim(),
      start_time: toTime(startTime.value),
      end_time: toTime(endTime.value),
      notes: notes.value || null,
      place_id: await resolveLinkedPlace(),
      booking_id: bookingId.value,
    }
    return props.item ? store.update(props.item.id, payload) : store.create(payload)
  },
  onSaved: () => emit('saved'),
})
</script>

<template>
  <FormDialog
    v-model:visible="visible"
    :header="item ? t('itinerary.form.headerEdit') : t('itinerary.form.headerNew')"
    :saving="saving"
    :saveLabel="item ? t('common.actions.save') : t('common.actions.add')"
    @save="save"
  >
    <FormField :label="t('itinerary.form.place')">
      <AuAutoComplete
        v-model="placeText"
        :suggestions="placeSuggestions"
        :item-label="(option) => option.label"
        :item-group="(option) => option.group"
        :placeholder="t('itinerary.form.placePlaceholder')"
        autofocus
        @search="onPlaceComplete"
        @select="onPlaceSelect"
      >
        <template #item="{ item }">
          <div class="flex flex-col">
            <span>{{ item.label }}</span>
            <span v-if="item.sub" class="text-xs text-ink-faint truncate max-w-96">
              {{ item.sub }}
            </span>
          </div>
        </template>
      </AuAutoComplete>
      <template #hint>
        <p class="text-xs text-ink-faint">
          {{ t('itinerary.form.placeHint') }}
        </p>
      </template>
    </FormField>
    <FormField :label="t('itinerary.form.title')" required>
      <AuInput v-model="title" :placeholder="t('itinerary.form.titlePlaceholder')" />
    </FormField>
    <FormField :label="t('itinerary.form.days')" required>
      <DateRangePicker
        v-model:start="day"
        v-model:end="endDay"
        :startLabel="t('itinerary.form.from')"
        :endLabel="t('itinerary.form.to')"
        :tripStart="trip?.start_date"
        :tripEnd="trip?.end_date"
      />
    </FormField>
    <div class="grid grid-cols-2 gap-3">
      <FormField :label="t('itinerary.form.startTime')">
        <TimeField v-model="startTime" />
      </FormField>
      <FormField :label="t('itinerary.form.endTime')">
        <TimeField v-model="endTime" />
      </FormField>
    </div>
    <p class="text-xs text-ink-faint -mt-2">
      {{ t('itinerary.form.rangeHint') }}
    </p>
    <FormField :label="t('itinerary.form.linkedBooking')">
      <AuSelect :items="bookingOptions" v-model="bookingId" searchable />
    </FormField>
    <FormField :label="t('itinerary.form.notes')">
      <AuTextarea v-model="notes" rows="2" />
    </FormField>
  </FormDialog>
</template>
