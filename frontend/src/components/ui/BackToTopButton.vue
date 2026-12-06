<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import Button from 'primevue/button'

const visible = ref(false)

function update() {
  visible.value = window.scrollY > 420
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
    <Button
      v-if="visible"
      class="fixed right-4 bottom-24 sm:bottom-6 z-header shadow-lift"
      icon="pi pi-arrow-up"
      severity="secondary"
      rounded
      :aria-label="$t('common.actions.backToTop')"
      v-tooltip.top="$t('common.actions.backToTop')"
      @click="goToTop"
    />
  </Transition>
</template>