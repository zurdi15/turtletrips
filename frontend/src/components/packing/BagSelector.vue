<script setup lang="ts">
import { BriefcaseIcon } from '@lucide/vue'
import { AuIcon } from 'audhumla'
import TravelerAvatar from '../ui/TravelerAvatar.vue'

export interface BagOption {
  travelerId: number | null
  label: string
  color: string | null
  avatarUrl?: string | null
  done: number
  total: number
}

defineProps<{ bags: BagOption[] }>()
const active = defineModel<number | null>('active', { required: true })
</script>

<template>
  <!-- una tira de pastillas: en móvil se desliza en horizontal (sangrada hasta
       el borde de la pantalla) en vez de apilar una fila por cada viajero -->
  <div
    class="flex items-center gap-2 max-sm:-mx-4 max-sm:overflow-x-auto max-sm:px-4 max-sm:pb-1 max-sm:[scrollbar-width:none] sm:flex-wrap"
  >
    <button
      v-for="bag in bags"
      :key="bag.travelerId ?? 'common'"
      type="button"
      :aria-pressed="active === bag.travelerId"
      class="flex h-9 shrink-0 cursor-pointer items-center gap-2 rounded-pill border px-3 text-sm transition-colors"
      :class="
        active === bag.travelerId
          ? 'border-primary bg-brand-tint text-ink-strong'
          : 'border-line bg-surface text-ink-secondary hover:border-line-strong'
      "
      @click="active = bag.travelerId"
    >
      <!-- avatar (foto o dot) del viajero; la común lleva el icono de maleta -->
      <span class="w-4 h-4 grid place-items-center overflow-hidden shrink-0">
        <TravelerAvatar
          v-if="bag.travelerId !== null"
          :name="bag.label"
          :color="bag.color"
          :avatar-url="bag.avatarUrl"
          size="xs"
        />
        <AuIcon :icon="BriefcaseIcon" v-else class="text-ink-faint" />
      </span>
      <span class="font-medium whitespace-nowrap">{{ bag.label }}</span>
      <span
        class="text-xs px-1.5 py-0.5 rounded-full shrink-0"
        :class="
          bag.total && bag.done === bag.total
            ? 'bg-brand-tint-strong text-brand-strong'
            : 'bg-surface-muted text-ink-muted'
        "
      >
        {{ bag.done }}/{{ bag.total }}
      </span>
    </button>
  </div>
</template>
