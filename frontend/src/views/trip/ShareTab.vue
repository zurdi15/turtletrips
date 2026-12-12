<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { AuButton } from 'audhumla'
import { useI18n } from 'vue-i18n'
import ShareLinkPanel from '../../components/trip/ShareLinkPanel.vue'
import type { Trip } from '../../api/types'

const props = defineProps<{ trip: Trip }>()

const { t } = useI18n()

// la versión imprimible del enlace público sale de su propio token: aquí se
// enseña la del viaje, con gastos, que es la que solo ve quien tiene cuenta
const printTo = `/trips/${props.trip.id}/print`
</script>

<template>
  <div class="max-w-3xl mx-auto flex flex-col gap-6">
    <section class="bg-surface rounded-card border border-line p-4 sm:p-6">
      <h3 class="text-sm font-semibold text-ink-secondary">{{ t('share.section.title') }}</h3>
      <!-- sin enlace, la introducción del panel ya explica qué es -->
      <p v-if="trip.share_token" class="text-sm text-ink-muted mt-1">{{ t('share.section.active') }}</p>
      <ShareLinkPanel :trip="trip" class="mt-3" />
    </section>

    <section class="bg-surface rounded-card border border-line p-4 sm:p-6">
      <div class="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 class="text-sm font-semibold text-ink-secondary mb-1">{{ t('print.openTitle') }}</h3>
          <p class="text-sm text-ink-muted">{{ t('print.openHint') }}</p>
        </div>
        <AuButton
          :as="RouterLink"
          :to="printTo"
          variant="secondary"
        >
          <template #icon><i class="pi pi-print" /></template>
          {{ t('print.open') }}
        </AuButton>
      </div>
    </section>
  </div>
</template>
