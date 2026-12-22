<script setup lang="ts">
import { PlaneIcon } from '@lucide/vue'
import { AuIcon, AuMedia } from 'audhumla'
import { focusStyle } from '../../utils/imageFocus'
import type { Trip } from '../../api/types'
import { daysUntil } from '../../utils/dates'
import { tripDateRange } from '../../utils/trips'
import { flagEmoji } from '../../countries'

defineProps<{ trip: Trip; image: string | null }>()
</script>

<template>
  <router-link :to="`/trips/${trip.id}/overview`" class="no-underline block">
    <div class="relative rounded-2xl overflow-hidden bg-slate-800 group">
      <!-- ajustada a los laterales (sin zoom): ancho completo y alto según la imagen -->
      <!-- mientras carga, el min-h del img deja hueco y el skeleton lo rellena -->
      <AuMedia
        v-if="image"
        :src="image"
        image-class="size-auto w-full h-52 sm:h-auto sm:min-h-40 sm:max-h-104 object-cover group-hover:scale-105 transition-[opacity,transform] duration-700"
        :image-style="{ objectPosition: focusStyle(trip.cover_url ? trip.cover_focus_x : null, trip.cover_url ? trip.cover_focus_y : null) }"
      />
      <div v-else class="h-52 bg-linear-to-br from-emerald-600 to-emerald-950" />
      <div
        class="absolute inset-0 bg-linear-to-t from-black/80 via-black/20 to-transparent"
      />
      <div class="absolute bottom-0 left-0 right-0 p-4 sm:p-6 text-white">
        <div class="flex items-end justify-between gap-3 sm:gap-4 flex-wrap">
          <div class="min-w-0">
            <p class="text-xs font-semibold uppercase tracking-widest text-white/70 mb-1">
              <template v-if="trip.status === 'ongoing'">
                <AuIcon :icon="PlaneIcon" size="xs" /> {{ $t('common.tripStatus.ongoing') }}
              </template>
              <template v-else>{{ $t('trips.hero.upcoming') }}</template>
            </p>
            <h2 class="text-xl sm:text-3xl font-bold flex items-center gap-2 sm:gap-3 flex-wrap">
              {{ trip.name }}
              <span class="text-lg sm:text-2xl">
                {{ trip.countries.map(flagEmoji).join(' ') }}
              </span>
            </h2>
            <p class="text-white/80 mt-1 text-xs sm:text-sm">
              {{ tripDateRange(trip) ?? $t('trips.noDates') }}
            </p>
          </div>
          <div
            v-if="daysUntil(trip.start_date)"
            class="text-center bg-white/15 backdrop-blur-sm rounded-card px-3 py-2 sm:px-5 sm:py-3"
          >
            <p class="text-xl sm:text-3xl font-bold leading-none">{{ daysUntil(trip.start_date) }}</p>
            <p class="text-xs text-white/80 mt-1">{{ $t('trips.stats.daysToStart') }}</p>
          </div>
        </div>
      </div>
    </div>
  </router-link>
</template>
