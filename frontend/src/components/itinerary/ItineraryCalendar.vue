<script setup lang="ts">
import { iconElement } from '../../utils/iconHtml'
import { computed, type Component } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import FullCalendar from '@fullcalendar/vue3'
import dayGridPlugin from '@fullcalendar/daygrid'
import timeGridPlugin from '@fullcalendar/timegrid'
import interactionPlugin from '@fullcalendar/interaction'
import esLocale from '@fullcalendar/core/locales/es'
import type { CalendarOptions, EventDropArg } from '@fullcalendar/core'
import type { Booking, ItineraryItem, Trip } from '../../api/types'
import { BOOKING_TYPE_ICONS, isTransport } from '../../constants'
import { ALLDAY_EVENT_COLOR, BOOKING_MARKER_COLORS, FALLBACK_COLOR } from '../../theme'
import { useItineraryStore } from '../../stores/itinerary'
import { parseIsoDate, toIsoDate } from '../../composables/useMoney'
import { rangeNights, transportLabel } from '../../utils/itinerary'
import { segmentLabel } from '../../utils/segments'

const props = defineProps<{ trip: Trip; bookings: Booking[] }>()
const emit = defineEmits<{ edit: [item: ItineraryItem] }>()

const store = useItineraryStore()
const { locale } = useI18n()
const router = useRouter()

// id de evento → reserva: `b-{id}` o `b-{id}-s{tramo}`; null si es un item
function bookingIdOf(eventId: string): number | null {
  const m = /^b-(\d+)/.exec(eventId)
  return m ? Number(m[1]) : null
}

// options en computed: al leer locale aquí, el calendario se re-localiza en caliente
const calendarOptions = computed<CalendarOptions>(() => ({
  plugins: [dayGridPlugin, timeGridPlugin, interactionPlugin],
  initialView: 'dayGridMonth',
  initialDate: props.trip.start_date ?? undefined,
  locale: locale.value === 'es' ? esLocale : 'en',
  firstDay: 1,
  headerToolbar: { left: 'prev,next today', center: 'title', right: 'dayGridMonth,timeGridWeek' },
  height: 'auto',
  editable: true,
  events: [
    ...store.items.map((item) => {
      // items de varios días: evento all-day con fin exclusivo (día siguiente al último)
      if (item.end_day && item.end_day > item.day) {
        const endExclusive = parseIsoDate(item.end_day)
        endExclusive.setDate(endExclusive.getDate() + 1)
        return {
          id: `i-${item.id}`,
          title: item.title,
          start: item.day,
          end: toIsoDate(endExclusive),
          allDay: true,
          backgroundColor: ALLDAY_EVENT_COLOR,
          borderColor: ALLDAY_EVENT_COLOR,
        }
      }
      return {
        id: `i-${item.id}`,
        title: item.title,
        start: item.start_time ? `${item.day}T${item.start_time}` : item.day,
        end: item.start_time && item.end_time ? `${item.day}T${item.end_time}` : undefined,
        allDay: !item.start_time,
        backgroundColor: 'var(--p-primary-color)',
        borderColor: 'var(--p-primary-color)',
      }
    }),
    ...props.bookings.flatMap((b) => {
      // transporte con tramos: un evento por tramo con sus horas reales
      // (la escala se ve como el hueco entre eventos)
      const segs = isTransport(b.type) ? b.segments.filter((s) => s.departure_dt) : []
      if (segs.length) {
        return segs.map((seg) => ({
          id: `b-${b.id}-s${seg.position}`,
          title: segmentLabel(seg) ?? b.title,
          start: seg.departure_dt!,
          end: seg.arrival_dt ?? undefined,
          editable: false,
          classNames: ['cursor-pointer'],
          backgroundColor: BOOKING_MARKER_COLORS.transport,
          borderColor: BOOKING_MARKER_COLORS.transport,
          extendedProps: { icon: BOOKING_TYPE_ICONS[b.type] },
        }))
      }
      if (!b.start_dt) return []
      // hoteles: banda all-day del check-in al check-out
      if (b.type === 'hotel' && b.end_dt && b.end_dt.slice(0, 10) > b.start_dt.slice(0, 10)) {
        const endExclusive = parseIsoDate(b.end_dt.slice(0, 10))
        endExclusive.setDate(endExclusive.getDate() + 1)
        return [{
          id: `b-${b.id}`,
          title: b.title,
          start: b.start_dt.slice(0, 10),
          end: toIsoDate(endExclusive),
          allDay: true,
          editable: false,
          classNames: ['cursor-pointer'],
          backgroundColor: BOOKING_MARKER_COLORS.hotel,
          borderColor: BOOKING_MARKER_COLORS.hotel,
          extendedProps: { icon: BOOKING_TYPE_ICONS[b.type] },
        }]
      }
      const transport = isTransport(b.type)
      const color = b.type === 'hotel'
        ? BOOKING_MARKER_COLORS.hotel
        : transport
          ? BOOKING_MARKER_COLORS.transport
          : FALLBACK_COLOR
      return [{
        id: `b-${b.id}`,
        title: transport ? transportLabel({ b, kind: 'departure', dt: b.start_dt }) : b.title,
        start: b.start_dt,
        end: b.end_dt ?? undefined,
        editable: false,
        classNames: ['cursor-pointer'],
        backgroundColor: color,
        borderColor: color,
        extendedProps: { icon: BOOKING_TYPE_ICONS[b.type] },
      }]
    }),
  ],
  // icono (Lucide) delante del título — los eventos de reservas lo declaran
  // en extendedProps.icon; los de itinerario se renderizan igual pero sin él
  eventContent: (arg) => {
    const icon = arg.event.extendedProps.icon as Component | undefined
    const wrap = document.createElement('div')
    wrap.className = 'flex items-center gap-1 overflow-hidden px-0.5'
    if (icon) wrap.append(iconElement(icon, { size: 12, class: 'shrink-0' }))
    const text = document.createElement('span')
    text.className = 'truncate'
    text.textContent = arg.timeText ? `${arg.timeText} ${arg.event.title}` : arg.event.title
    wrap.append(text)
    return { domNodes: [wrap] }
  },
  eventDrop: onEventDrop,
  // items: abrir su formulario; reservas: a la pestaña Reservas, resaltada
  // (como los chips de reserva de la agenda)
  eventClick: (info) => {
    const bookingId = bookingIdOf(info.event.id)
    if (bookingId != null) {
      router.push({
        name: 'trip-bookings',
        params: { id: props.trip.id },
        query: { booking: bookingId },
      })
      return
    }
    if (!info.event.id.startsWith('i-')) return
    const item = store.items.find((i) => i.id === Number(info.event.id.slice(2)))
    if (item) emit('edit', item)
  },
}))

function onEventDrop(info: EventDropArg) {
  if (!info.event.id.startsWith('i-') || !info.event.start) {
    info.revert()
    return
  }
  const id = Number(info.event.id.slice(2))
  const item = store.items.find((i) => i.id === id)
  const start = info.event.start
  const newDay = toIsoDate(start)
  const payload: { day: string; end_day?: string | null; start_time?: string | null } = {
    day: newDay,
  }
  // desplazar también el fin del rango manteniendo la duración
  if (item?.end_day && item.end_day > item.day) {
    const shifted = parseIsoDate(newDay)
    shifted.setDate(shifted.getDate() + rangeNights(item))
    payload.end_day = toIsoDate(shifted)
  }
  if (!info.event.allDay) {
    payload.start_time = `${String(start.getHours()).padStart(2, '0')}:${String(
      start.getMinutes(),
    ).padStart(2, '0')}:00`
  }
  store.update(id, payload).catch(() => info.revert())
}
</script>

<template>
  <FullCalendar :options="calendarOptions" />
</template>
