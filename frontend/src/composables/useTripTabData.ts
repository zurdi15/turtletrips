import { onMounted, watch } from 'vue'
import type { Trip } from '../api/types'

interface TripTabDataOptions {
  /** carga los stores que necesita la pestaña; puede devolver promesa */
  load: (tripId: number) => void | Promise<unknown>
  /** tras la PRIMERA carga (esperada si load devuelve promesa): highlight
   *  desde ?query, scroll, selección inicial… */
  afterFirstLoad?: () => void | Promise<void>
}

/**
 * Preámbulo de datos común a todas las pestañas de un viaje: cargar al
 * entrar y recargar si cambia el viaje (misma vista, otro trip.id).
 *
 * La carga arranca en el setup, no en onMounted: así `loading` ya es true en
 * el primer render y sale el skeleton. Desde onMounted se pintaba antes la
 * pestaña vacía, y en el Resumen eso montaba un mapa que se tiraba al
 * instante ("Map container not found").
 */
export function useTripTabData(trip: () => Trip, opts: TripTabDataOptions): void {
  const firstLoad = opts.load(trip().id)
  onMounted(async () => {
    await firstLoad
    await opts.afterFirstLoad?.()
  })
  watch(
    () => trip().id,
    (tripId) => opts.load(tripId),
  )
}
