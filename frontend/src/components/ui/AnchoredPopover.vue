<script setup lang="ts">
import { AuPopover } from 'audhumla'
import { ref } from 'vue'

// Panel flotante que se abre desde el elemento que recibió el evento, y no
// desde un disparador propio: un mismo panel sirve a varias filas (menú por
// viajero, selector de color) y a botones que ya tienen su tooltip.
const open = ref(false)
const anchor = ref<HTMLElement | null>(null)

function toggle(event: Event) {
  const target = event.currentTarget as HTMLElement | null
  if (open.value && anchor.value === target) {
    open.value = false
    return
  }
  anchor.value = target
  open.value = true
}

function hide() {
  open.value = false
}

defineExpose({ toggle, hide })
</script>

<template>
  <AuPopover v-model:open="open" :anchor-to="anchor" class="w-auto p-1">
    <slot />
  </AuPopover>
</template>
