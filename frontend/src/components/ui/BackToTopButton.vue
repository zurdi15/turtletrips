<script setup lang="ts">
import { AuIconButton, AuTooltip } from 'audhumla'
import { onBeforeUnmount, onMounted, ref } from 'vue'

const visible = ref(false)

function update() {
  const top = document.documentElement.scrollTop || document.body.scrollTop
  visible.value = top > 240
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
      class="pointer-events-none fixed right-4 bottom-24 sm:bottom-6 z-map-overlay"
    >
      <AuTooltip :content="$t('common.actions.backToTop')" side="top">
        <AuIconButton
          :label="$t('common.actions.backToTop')"
          variant="secondary"
          class="pointer-events-auto shadow-lift"
          @click="goToTop"
        >
        <template #icon><i class="pi pi-arrow-up" /></template>
      </AuIconButton>
      </AuTooltip>
    </div>
  </Transition>
</template>