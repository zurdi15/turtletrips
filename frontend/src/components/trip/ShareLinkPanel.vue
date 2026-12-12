<script setup lang="ts">
import { AuAlert, AuButton, AuCheckbox, AuIconButton, AuInput, AuTooltip } from 'audhumla'
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { api } from '../../api/client'
import type { ShareScope, ShareState, Trip } from '../../api/types'
import { useNotify } from '../../composables/useNotify'
import { useConfirmDelete } from '../../composables/useConfirmDelete'
import { useTripsStore } from '../../stores/trips'

const props = defineProps<{ trip: Trip }>()

const { t } = useI18n()
const notify = useNotify()
const trips = useTripsStore()
const confirmAction = useConfirmDelete()
const working = ref(false)

const SCOPES: ShareScope[] = ['itinerary', 'bookings', 'map']
const scopes = ref<ShareScope[]>([])

// las secciones marcadas salen del viaje (TripRead ya trae token y scopes) y se
// resincronizan tras cada guardado. Un viaje sin compartir llega con la lista
// VACÍA, no nula: sin este length el panel arrancaría con todo desmarcado y
// crearía un enlace que no enseña nada
watch(
  () => props.trip,
  (trip) => {
    scopes.value = trip.share_scopes?.length ? [...trip.share_scopes] : [...SCOPES]
  },
  { immediate: true },
)

const url = computed(() =>
  props.trip.share_token ? `${window.location.origin}/s/${props.trip.share_token}` : null,
)

async function run(call: () => Promise<unknown>, errorKey: string) {
  working.value = true
  try {
    await call()
    await trips.loadTrip(props.trip.id)
  } catch (err) {
    notify.error(t(errorKey), err)
  } finally {
    working.value = false
  }
}

function share() {
  return run(
    () => api.put<ShareState>(`/trips/${props.trip.id}/share`, { scopes: scopes.value }),
    'share.link.saveError',
  )
}

function rotate() {
  confirmAction({
    message: t('share.link.confirmRotate'),
    header: t('share.link.rotate'),
    acceptLabel: t('share.link.rotate'),
    accept: () =>
      run(
        () => api.post<ShareState>(`/trips/${props.trip.id}/share/rotate`, {}),
        'share.link.saveError',
      ),
  })
}

function stop() {
  confirmAction({
    message: t('share.link.confirmStop'),
    header: t('share.link.stop'),
    acceptLabel: t('share.link.stop'),
    accept: () => run(() => api.delete(`/trips/${props.trip.id}/share`), 'share.link.saveError'),
  })
}

function copy() {
  if (!url.value) return
  navigator.clipboard?.writeText(url.value)
  notify.info(t('share.link.copied'))
}
</script>

<template>
  <div class="flex flex-col gap-4 text-sm text-ink-secondary">
    <p>{{ t('share.link.intro') }}</p>

    <div class="flex flex-col gap-2">
      <span class="text-xs font-medium text-ink-muted uppercase tracking-wide">
        {{ t('share.link.sections') }}
      </span>
      <label v-for="scope in SCOPES" :key="scope" class="flex items-center gap-2 cursor-pointer">
        <AuCheckbox
          :id="`scope-${scope}`"
          :model-value="scopes.includes(scope)"
          @update:model-value="scopes = $event ? [...scopes, scope] : scopes.filter((s) => s !== scope)"
        />
        <span>{{ t(`share.scopes.${scope}`) }}</span>
      </label>
    </div>

    <template v-if="url">
      <div class="flex gap-2">
        <AuInput
          :modelValue="url"
          readonly
          class="flex-1 font-mono text-xs!"
          @focus="($event.target as HTMLInputElement).select()"
        />
        <AuTooltip :content="t('share.link.copyTooltip')" side="top">
          <AuIconButton
            :label="t('share.link.copyTooltip')"
            variant="secondary"
            @click="copy"
          >
          <template #icon><i class="pi pi-copy" /></template>
        </AuIconButton>
        </AuTooltip>
      </div>
      <div class="flex flex-wrap items-center gap-2">
        <AuButton
          variant="primary"
          size="sm"
          :loading="working"
          @click="share"
        >
          <template #icon><i class="pi pi-check" /></template>
          {{ t('share.link.save') }}
        </AuButton>
        <AuTooltip :content="t('share.link.rotateTooltip')" side="top">
          <AuButton
            variant="ghost"
            size="sm"
            @click="rotate"
          >
          <template #icon><i class="pi pi-refresh" /></template>
          {{ t('share.link.rotate') }}
        </AuButton>
        </AuTooltip>
        <AuButton
          variant="ghost"
          tone="danger"
          size="sm"
          class="ml-auto"
          @click="stop"
        >
          <template #icon><i class="pi pi-times-circle" /></template>
          {{ t('share.link.stop') }}
        </AuButton>
      </div>
    </template>
    <AuButton
      variant="primary"
      v-else
      class="w-fit"
      :loading="working"
      @click="share"
    >
      <template #icon><i class="pi pi-share-alt" /></template>
      {{ t('share.link.start') }}
    </AuButton>

    <!-- qué nunca sale del enlace: una nota discreta, no un aviso -->
    <p class="flex gap-2 text-xs text-ink-faint">
      <i class="pi pi-lock mt-0.5 shrink-0 text-3xs" />
      <span>{{ t('share.link.privacy') }}</span>
    </p>
  </div>
</template>
