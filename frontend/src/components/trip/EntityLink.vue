<script setup lang="ts">
import { MapPinIcon, PaperclipIcon, TicketIcon, WalletIcon } from '@lucide/vue'
import { AuIcon, AuTooltip } from 'audhumla'
import { computed, type Component } from 'vue'

type EntityType = 'place' | 'booking' | 'expense' | 'attachment'

const props = withDefaults(
  defineProps<{
    type: EntityType
    tripId: number
    targetId: number
    /** tooltip específico ("Sitio: Fushimi Inari"); si no, el genérico del tipo */
    tooltip?: string
    /** hereda el color del texto (chips dentro de bandas coloreadas) */
    inheritColor?: boolean
    /** atenuado hasta pasar el ratón (el chip "volver a la reserva" de las bandas) */
    dimmed?: boolean
    /** tamaño del icono */
    size?: 'xs' | '2xs'
  }>(),
  { inheritColor: false, dimmed: false, size: 'xs' },
)

// enlaces cruzados sitio/reserva/gasto: cada tipo lleva su pestaña, su query
// de highlight, su icono y su color de dominio
const META: Record<EntityType, { route: string; query: string; icon: Component; color: string; tooltipKey: string }> = {
  place: {
    route: 'trip-places',
    query: 'place',
    icon: MapPinIcon,
    color: 'text-brand',
    tooltipKey: 'common.entityLink.viewPlace',
  },
  booking: {
    route: 'trip-bookings',
    query: 'booking',
    icon: TicketIcon,
    color: 'text-lodging',
    tooltipKey: 'common.entityLink.viewBooking',
  },
  expense: {
    route: 'trip-expenses',
    query: 'expense',
    icon: WalletIcon,
    color: 'text-warn',
    tooltipKey: 'common.entityLink.viewExpense',
  },
  attachment: {
    route: 'trip-files',
    query: 'attachment',
    icon: PaperclipIcon,
    color: 'text-ink-muted',
    tooltipKey: 'common.entityLink.viewAttachment',
  },
}

const meta = computed(() => META[props.type])
const to = computed(() => ({
  name: meta.value.route,
  params: { id: props.tripId },
  query: { [meta.value.query]: props.targetId },
}))
</script>

<template>
  <AuTooltip :content="tooltip ?? $t(meta.tooltipKey)" side="top">
    <router-link
      :to="to"
      class="no-underline"
      :class="[inheritColor ? 'text-inherit' : meta.color, dimmed ? 'opacity-50 hover:opacity-100' : '']"
      @click.stop
    >
      <AuIcon :icon="meta.icon" :size="size === '2xs' ? 'sm' : 'md'" />
  </router-link>
  </AuTooltip>
</template>
