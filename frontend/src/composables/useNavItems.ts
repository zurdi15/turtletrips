import { BriefcaseIcon, CompassIcon, GlobeIcon, UsersIcon } from '@lucide/vue'
import { computed, ref, watch, type Component } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'

export interface NavItem {
  /** la ruta es también su identidad en las dos barras */
  value: string
  to: string
  label: string
  icon: Component
  match: (path: string) => boolean
}

/**
 * Secciones de la navegación principal y cuál está activa. Lo comparten la
 * cabecera (desktop) y la barra flotante inferior (móvil), que nunca están
 * montadas a la vez.
 */
export function useNavItems() {
  const { t } = useI18n()
  const route = useRoute()

  const items = computed<NavItem[]>(() => [
    // solo la lista: dentro del detalle de un viaje (/trips/:id) ninguna
    // sección de la nav queda marcada como activa
    { value: '/', to: '/', label: t('common.nav.trips'), icon: CompassIcon, match: (p) => p === '/' },
    { value: '/map', to: '/map', label: t('common.nav.map'), icon: GlobeIcon, match: (p) => p.startsWith('/map') },
    {
      value: '/packing',
      to: '/packing',
      label: t('common.nav.packing'),
      icon: BriefcaseIcon,
      match: (p) => p.startsWith('/packing'),
    },
    // tu familia y los permisos que le das (el panel de administración vive
    // en el menú del avatar, no aquí)
    {
      value: '/family',
      to: '/family',
      label: t('common.nav.family'),
      icon: UsersIcon,
      match: (p) => p.startsWith('/family'),
    },
  ])

  // la sección clicada se marca activa al momento (optimista), sin esperar al router
  const pendingTo = ref<string | null>(null)
  const activePath = computed(() => pendingTo.value ?? route.path)
  watch(
    () => route.path,
    () => (pendingTo.value = null),
  )
  const active = computed(() => items.value.find((item) => item.match(activePath.value))?.value)

  return { items, active, pendingTo }
}
