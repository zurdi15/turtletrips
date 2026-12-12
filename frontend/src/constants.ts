import type { BookingType, PlaceCategory, TripStatus } from './api/types'
import type { TransferMode } from './utils/transfers'

// Claves i18n (common.*) de los enums de la API; traducir con t(...KEYS[valor])
export const TRIP_STATUS_KEYS: Record<TripStatus, string> = {
  planning: 'common.tripStatus.planning',
  upcoming: 'common.tripStatus.upcoming',
  ongoing: 'common.tripStatus.ongoing',
  done: 'common.tripStatus.done',
}

export const TRIP_STATUS_TONE: Record<TripStatus, 'info' | 'success' | 'neutral'> = {
  planning: 'info',
  upcoming: 'success',
  ongoing: 'success',
  done: 'neutral',
}

export const PLACE_CATEGORY_KEYS: Record<PlaceCategory, string> = {
  city: 'common.placeCategory.city',
  town: 'common.placeCategory.town',
  sight: 'common.placeCategory.sight',
  food: 'common.placeCategory.food',
  museum: 'common.placeCategory.museum',
  nature: 'common.placeCategory.nature',
  viewpoint: 'common.placeCategory.viewpoint',
  shopping: 'common.placeCategory.shopping',
  lodging: 'common.placeCategory.lodging',
  other: 'common.placeCategory.other',
}

export const PLACE_CATEGORY_ICONS: Record<PlaceCategory, string> = {
  city: 'pi pi-building',
  town: 'pi pi-home',
  sight: 'pi pi-building-columns',
  food: 'pi pi-shop',
  museum: 'pi pi-warehouse',
  nature: 'pi pi-sun',
  viewpoint: 'pi pi-camera',
  shopping: 'pi pi-shopping-bag',
  lodging: 'mdi mdi-bed',
  other: 'pi pi-map-marker',
}

export const BOOKING_TYPE_KEYS: Record<BookingType, string> = {
  hotel: 'common.bookingType.hotel',
  flight: 'common.bookingType.flight',
  train: 'common.bookingType.train',
  bus: 'common.bookingType.bus',
  ferry: 'common.bookingType.ferry',
  car_rental: 'common.bookingType.car_rental',
  activity: 'common.bookingType.activity',
  other: 'common.bookingType.other',
}

// reservas que son desplazamientos (cabecera azul en la agenda, día de salida)
export const TRANSPORT_TYPES: BookingType[] = ['flight', 'train', 'bus', 'ferry']

export function isTransport(type: BookingType): boolean {
  return TRANSPORT_TYPES.includes(type)
}

// MDI para lo que PrimeIcons no cubre bien (cama, avión, tren, ferry…)
/** Iconos elegibles para un bloque de enlaces (nombres mdi sin prefijo; el
 * backend solo valida el formato). El primero es el default. */
export const LINK_GROUP_ICONS = [
  'folder',
  'bed',
  'airplane',
  'train',
  'bus',
  'car',
  'ferry',
  'passport',
  'file-document',
  'sim',
  'silverware-fork-knife',
  'glass-cocktail',
  'ticket',
  'map',
  'camera',
  'shopping',
  'cash',
  'medical-bag',
  'hiking',
  'beach',
  'star',
  'lightbulb',
  'book-open-variant',
  'web',
] as const

export const BOOKING_TYPE_ICONS: Record<BookingType, string> = {
  hotel: 'mdi mdi-bed',
  flight: 'mdi mdi-airplane',
  train: 'mdi mdi-train',
  bus: 'mdi mdi-bus',
  ferry: 'mdi mdi-ferry',
  car_rental: 'mdi mdi-car',
  activity: 'mdi mdi-ticket-outline',
  other: 'mdi mdi-bookmark-outline',
}

// modo con el que se estiman los traslados entre paradas de un día
export const TRANSFER_MODE_KEYS: Record<TransferMode, string> = {
  walk: 'common.transferMode.walk',
  bike: 'common.transferMode.bike',
  transit: 'common.transferMode.transit',
  car: 'common.transferMode.car',
}

export const TRANSFER_MODE_ICONS: Record<TransferMode, string> = {
  walk: 'mdi mdi-walk',
  bike: 'mdi mdi-bike',
  transit: 'mdi mdi-bus',
  car: 'mdi mdi-car',
}

// Monedas del BCE (frankfurter) más las de destinos habituales: para estas
// últimas la tasa sale del proveedor de respaldo (services/rates.py)
export const CURRENCIES = [
  'EUR', 'USD', 'GBP', 'JPY', 'CHF', 'AUD', 'BGN', 'BRL', 'CAD', 'CNY',
  'CZK', 'DKK', 'HKD', 'HUF', 'IDR', 'ILS', 'INR', 'ISK', 'KRW', 'MXN',
  'MYR', 'NOK', 'NZD', 'PHP', 'PLN', 'RON', 'SEK', 'SGD', 'THB', 'TRY', 'ZAR',
  // fuera del BCE
  'AED', 'ARS', 'BDT', 'BOB', 'CLP', 'COP', 'CRC', 'DOP', 'EGP', 'GEL',
  'GTQ', 'JOD', 'KES', 'KHR', 'KZT', 'LAK', 'LKR', 'MAD', 'MMK', 'MNT',
  'MUR', 'MVR', 'NPR', 'OMR', 'PEN', 'PKR', 'QAR', 'RSD', 'SAR', 'TWD',
  'TZS', 'UAH', 'UYU', 'UZS', 'VND',
]

/** Opciones para selects a partir de un mapa de claves i18n (t traduce el label) */
export function toSelectOptions<T extends string>(
  keys: Record<T, string>,
  t: (key: string) => string,
) {
  return (Object.entries(keys) as [T, string][]).map(([value, key]) => ({ value, label: t(key) }))
}
