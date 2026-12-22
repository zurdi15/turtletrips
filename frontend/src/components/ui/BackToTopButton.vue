<script setup lang="ts">
import { ArrowUpIcon } from '@lucide/vue'
import { AuIcon, AuIconButton, AuTooltip } from 'audhumla'
import { onBeforeUnmount, onMounted, ref } from 'vue'

// Solo aparece al subir: mientras se lee hacia abajo taparía justo lo que se
// está leyendo (una leyenda, un importe), y quien sube es quien lo necesita.
const visible = ref(false)
let lastTop = 0

function update() {
  const top = document.documentElement.scrollTop || document.body.scrollTop
  if (top <= 240) visible.value = false
  else if (top < lastTop - 4) visible.value = true
  else if (top > lastTop + 4) visible.value = false
  lastTop = top
}

function goToTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

onMounted(() => {
  update()
  window.addEventListener('scroll', update, { passive: true })
})

onBeforeUnmount(() => window.removeEventListener('scroll', update))
</script>

<template>
  <Transition name="tt-fade">
    <div
      v-if="visible"
      class="pointer-events-none fixed right-4 bottom-0 pb-4 sm:pb-6 z-map-overlay"
      style="margin-bottom: var(--au-dock-bottom)"
    >
      <AuTooltip :content="$t('common.actions.backToTop')" side="top">
        <AuIconButton
          :label="$t('common.actions.backToTop')"
          variant="secondary"
          class="pointer-events-auto shadow-lift"
          @click="goToTop" :icon="ArrowUpIcon">
      </AuIconButton>
      </AuTooltip>
    </div>
  </Transition>
</template>