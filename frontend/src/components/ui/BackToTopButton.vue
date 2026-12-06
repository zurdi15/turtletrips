<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import Button from 'primevue/button'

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
      <Button
        class="pointer-events-auto shadow-lift"
        icon="pi pi-arrow-up"
        severity="secondary"
        rounded
        :aria-label="$t('common.actions.backToTop')"
        v-tooltip.top="$t('common.actions.backToTop')"
        @click="goToTop"
      />
    </div>
  </Transition>
</template>