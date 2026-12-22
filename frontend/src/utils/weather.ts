import type { Component } from 'vue'
import { CloudFogIcon, CloudIcon, CloudLightningIcon, CloudRainIcon, CloudRainWindIcon, CloudSnowIcon, CloudSunIcon, CloudSunRainIcon, SunIcon } from '@lucide/vue'
import type { Booking, DayForecast, ItineraryItem, Place } from '../api/types'

export interface Coord {
  lat: number
  lon: number
}

/** icono Lucide para cada código WMO de Open-Meteo (agrupados por familia) */
export function weatherIcon(code: number): Component {
  if (code === 0) return SunIcon
  if (code <= 2) return CloudSunIcon
  if (code === 3) return CloudIcon
  if (code === 45 || code === 48) return CloudFogIcon
  if (code >= 51 && code <= 57) return CloudSunRainIcon
  if (code === 61 || code === 63 || code === 66) return CloudRainIcon
  if (code === 65 || code === 67 || (code >= 80 && code <= 82)) return CloudRainWindIcon
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return CloudSnowIcon
  if (code >= 95) return CloudLightningIcon
  return CloudSunIcon
}

/** la agenda solo avisa de lluvia desde este % de probabilidad */
export const RAIN_ALERT_PCT = 30

/**
 * ¿Dice lo mismo que la otra previsión? Mismo icono, máx/mín a ±1° y el mismo
 * aviso de lluvia (sí/no, no el % exacto). La agenda la usa para no repetir en
 * cada actividad el tiempo que ya enseña la cabecera del día.
 */
export function sameForecast(a: DayForecast, b: DayForecast): boolean {
  const rains = (f: DayForecast) => (f.precip_prob ?? 0) >= RAIN_ALERT_PCT
  return (
    weatherIcon(a.weather_code) === weatherIcon(b.weather_code) &&
    Math.abs(Math.round(a.t_max) - Math.round(b.t_max)) <= 1 &&
    Math.abs(Math.round(a.t_min) - Math.round(b.t_min)) <= 1 &&
    rains(a) === rains(b)
  )
}

/** clave de agrupación: ~11 km de resolución, suficiente para previsión diaria */
export function coordKey(c: Coord): string {
  return `${c.lat.toFixed(1)}:${c.lon.toFixed(1)}`
}

function bookingCoord(b: Booking, placeById: Map<number, Place>): Coord | null {
  if (b.lat != null && b.lon != null) return { lat: b.lat, lon: b.lon }
  const place = b.place_id != null ? placeById.get(b.place_id) : undefined
  if (place?.lat != null && place.lon != null) return { lat: place.lat, lon: place.lon }
  return null
}

/**
 * Coordenada de la cabecera de cada día: SOLO el alojamiento de esa noche
 * (lodgingByDay ya reparte la estancia en todas sus noches, así que las
 * cabeceras de los días "sigue" también la llevan). Las actividades tienen su
 * previsión propia por sitio — un mismo día puede tocar varias zonas.
 */
export function pickDayCoords(
  days: string[],
  lodgingByDay: Map<string, Booking[]>,
  placeById: Map<number, Place>,
): Map<string, Coord> {
  const result = new Map<string, Coord>()
  for (const day of days) {
    for (const booking of lodgingByDay.get(day) ?? []) {
      const coord = bookingCoord(booking, placeById)
      if (coord) {
        result.set(day, coord)
        break
      }
    }
  }
  return result
}

/** coordenada del sitio de una actividad (null si no está localizada) */
export function itemCoord(item: ItineraryItem, placeById: Map<number, Place>): Coord | null {
  const place = item.place_id != null ? placeById.get(item.place_id) : undefined
  if (place?.lat != null && place.lon != null) return { lat: place.lat, lon: place.lon }
  return null
}
