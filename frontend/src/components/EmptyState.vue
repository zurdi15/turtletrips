<script setup lang="ts">
import type { Component } from 'vue'
import { AuIcon } from 'audhumla'
defineProps<{ icon: Component; title: string; subtitle?: string }>()
</script>

<template>
  <div class="tt-empty flex flex-col items-center justify-center px-6 py-14 text-center">
    <AuIcon :icon="icon" size="xl" class="tt-empty-icon text-ink-disabled mb-3" />
    <p class="font-medium text-ink-secondary">{{ title }}</p>
    <p v-if="subtitle" class="text-sm text-ink-faint mt-1">{{ subtitle }}</p>
    <div class="mt-4">
      <slot />
    </div>
  </div>
</template>

<style scoped>
/* keyframes globales de style.css; reduced-motion lo cubre el guard global */
.tt-empty {
  animation: tt-fade-in var(--tt-dur-300) ease both;
}
.tt-empty-icon {
  animation: tt-pop-in var(--tt-dur-450) var(--tt-ease-spring) 80ms both;
}
</style>
