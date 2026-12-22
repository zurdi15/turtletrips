<script setup lang="ts">
import { AuBottomNav } from 'audhumla'
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { useNavItems } from '../../composables/useNavItems'

// Navegación principal en móvil: barra FLOTANTE al pie (el pulgar llega, y la
// cabecera se queda solo con el logo y el avatar). En desktop no se monta: ahí
// las secciones viven en la cabecera con su guion viajero (AppNav).
const { items, activeIndex, pendingTo } = useNavItems()

const navItems = computed(() =>
  items.value.map(({ to, label, icon }) => ({ value: to, to, label, icon })),
)
</script>

<template>
  <AuBottomNav
    floating
    class="print:hidden"
    :items="navItems"
    :active="items[activeIndex]?.to"
    :as="RouterLink"
    @select="(to) => (pendingTo = to)"
  />
</template>
