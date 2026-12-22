<script setup lang="ts">
import { ArrowRightIcon, BedDoubleIcon, BedSingleIcon } from '@lucide/vue'
import { RouterLink } from 'vue-router'
import { AuButton, AuChip, AuIcon } from 'audhumla'
import { computed } from 'vue'
import type { Booking, Trip } from '../../api/types'
import { fmtDayShort } from '../../utils/itinerary'
import { hasLodgingBookings, lodgingCoverage, type LodgingGap } from '../../utils/lodging'

// Aviso de noches sin cama. Solo aparece si el viaje TIENE alojamiento apuntado:
// en un viaje donde se duerme en casa de alguien no hay nada que avisar.
const props = defineProps<{ trip: Trip; bookings: Booking[] }>()

const coverage = computed(() => lodgingCoverage(props.trip, props.bookings))
const tracked = computed(() => hasLodgingBookings(props.bookings))

// las noches a bordo (vuelo nocturno) no son huecos: se cuentan las de los tramos
const uncovered = computed(() => coverage.value.gaps.reduce((n, gap) => n + gap.nights, 0))
const show = computed(
  () => tracked.value && (coverage.value.gaps.length > 0 || coverage.value.overlapNights.length > 0),
)

function gapLabel(gap: LodgingGap): string {
  return gap.nights === 1 ? fmtDayShort(gap.from) : `${fmtDayShort(gap.from)} – ${fmtDayShort(gap.to)}`
}
</script>

<template>
  <div v-if="show" class="tt-pop-in bg-surface rounded-card border border-line p-4">
    <div class="flex items-start gap-3">
      <span
        class="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-warn-tint text-warn-strong"
      >
        <AuIcon :icon="BedSingleIcon" />
      </span>
      <div class="min-w-0 flex-1">
        <h3 v-if="uncovered" class="text-sm font-semibold text-ink-heading">
          {{ $t('trips.lodging.gapsTitle', { n: uncovered }, uncovered) }}
        </h3>
        <h3 v-else class="text-sm font-semibold text-ink-heading">
          {{ $t('trips.lodging.overlapTitle') }}
        </h3>
        <p class="text-xs text-ink-muted mt-0.5">
          {{
            $t('trips.lodging.coverage', {
              covered: coverage.covered,
              total: coverage.totalNights,
            })
          }}
        </p>
        <div v-if="coverage.gaps.length" class="flex flex-wrap gap-1.5 mt-2">
          <AuChip size="sm" tone="warning" v-for="gap in coverage.gaps" :key="gap.from">
            {{ gapLabel(gap) }}
          </AuChip>
        </div>
        <p v-if="coverage.overlapNights.length" class="text-xs text-ink-faint mt-2">
          <AuIcon :icon="BedDoubleIcon" />
          {{
            $t(
              'trips.lodging.overlapHint',
              { n: coverage.overlapNights.length },
              coverage.overlapNights.length,
            )
          }}
        </p>
      </div>
      <AuButton
        :as="RouterLink"
        :to="{ name: 'trip-bookings', params: { id: trip.id } }"
        class="shrink-0"
        collapse-label
        variant="ghost"
        size="sm"
      >
        {{ $t('trips.lodging.viewBookings') }}
        <template #icon-end><AuIcon :icon="ArrowRightIcon" /></template>
      </AuButton>
    </div>
  </div>
</template>
