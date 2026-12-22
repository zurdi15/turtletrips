import { BanknoteIcon, BedIcon, BikeIcon, BookOpenIcon, BookUserIcon, BookmarkIcon, BriefcaseMedicalIcon, Building2Icon, BusIcon, CameraIcon, CarIcon, CardSimIcon, FileTextIcon, FolderIcon, FootprintsIcon, GlobeIcon, HouseIcon, LandmarkIcon, LightbulbIcon, MapIcon, MapPinIcon, MartiniIcon, MountainIcon, PlaneIcon, ShipIcon, ShoppingBagIcon, StarIcon, StoreIcon, SunIcon, TicketIcon, TrainFrontIcon, TreePalmIcon, UtensilsIcon, WarehouseIcon } from '@lucide/vue'
import type { Component } from 'vue'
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

export const PLACE_CATEGORY_ICONS: Record<PlaceCategory, Component> = {
  city: Building2Icon,
  town: HouseIcon,
  sight: LandmarkIcon,
  food: StoreIcon,
  museum: WarehouseIcon,
  nature: SunIcon,
  viewpoint: CameraIcon,
  shopping: ShoppingBagIcon,
  lodging: BedIcon,
  other: MapPinIcon,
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

/** el componente Lucide de cada nombre guardado (los grupos guardan el nombre
 * mdi de siempre; uno desconocido cae en la carpeta) */
const LINK_GROUP_ICON_COMPONENTS: Record<string, Component> = {
  'folder': FolderIcon,
  'bed': BedIcon,
  'airplane': PlaneIcon,
  'train': TrainFrontIcon,
  'bus': BusIcon,
  'car': CarIcon,
  'ferry': ShipIcon,
  'passport': BookUserIcon,
  'file-document': FileTextIcon,
  'sim': CardSimIcon,
  'silverware-fork-knife': UtensilsIcon,
  'glass-cocktail': MartiniIcon,
  'ticket': TicketIcon,
  'map': MapIcon,
  'camera': CameraIcon,
  'shopping': ShoppingBagIcon,
  'cash': BanknoteIcon,
  'medical-bag': BriefcaseMedicalIcon,
  'hiking': MountainIcon,
  'beach': TreePalmIcon,
  'star': StarIcon,
  'lightbulb': LightbulbIcon,
  'book-open-variant': BookOpenIcon,
  'web': GlobeIcon,
}

export function linkGroupIcon(name: string | null | undefined): Component {
  return (name && LINK_GROUP_ICON_COMPONENTS[name]) || FolderIcon
}

export const BOOKING_TYPE_ICONS: Record<BookingType, Component> = {
  hotel: BedIcon,
  flight: PlaneIcon,
  train: TrainFrontIcon,
  bus: BusIcon,
  ferry: ShipIcon,
  car_rental: CarIcon,
  activity: TicketIcon,
  other: BookmarkIcon,
}

// modo con el que se estiman los traslados entre paradas de un día
export const TRANSFER_MODE_KEYS: Record<TransferMode, string> = {
  walk: 'common.transferMode.walk',
  bike: 'common.transferMode.bike',
  transit: 'common.transferMode.transit',
  car: 'common.transferMode.car',
}

export const TRANSFER_MODE_ICONS: Record<TransferMode, Component> = {
  walk: FootprintsIcon,
  bike: BikeIcon,
  transit: BusIcon,
  car: CarIcon,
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
