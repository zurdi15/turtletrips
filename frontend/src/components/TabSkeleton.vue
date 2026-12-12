<script setup lang="ts">
import { AuSkeleton } from 'audhumla'

withDefaults(
  defineProps<{
    variant?: 'stats' | 'table' | 'cards' | 'list'
    rows?: number
  }>(),
  { variant: 'list', rows: 5 },
)
</script>

<template>
  <!-- stats: rejilla de métricas (gastos) -->
  <div v-if="variant === 'stats'" class="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3">
    <div v-for="i in 6" :key="i" class="bg-surface rounded-card border border-line p-3.5">
      <AuSkeleton class="mb-3" style="width: 60%; height: 0.6rem" />
      <AuSkeleton class="mb-2" style="width: 80%; height: 1.25rem" />
      <AuSkeleton style="width: 40%; height: 0.6rem" />
    </div>
  </div>

  <!-- table: tarjeta con filas tipo tabla -->
  <div
    v-else-if="variant === 'table'"
    class="bg-surface rounded-card border border-line p-4 flex flex-col gap-3.5"
  >
    <div v-for="i in rows" :key="i" class="flex items-center gap-3">
      <AuSkeleton class="shrink-0 rounded-pill" style="width: 1.25rem; height: 1.25rem" />
      <AuSkeleton class="shrink-0" style="width: 5rem; height: 0.9rem" />
      <AuSkeleton :style="[{ height: '0.9rem' }, { width: i % 2 ? '40%' : '55%' }]" />
      <AuSkeleton class="ml-auto! shrink-0" style="width: 4rem; height: 0.9rem" />
    </div>
  </div>

  <!-- cards: tarjetas apiladas (reservas, sitios…) -->
  <div v-else-if="variant === 'cards'" class="flex flex-col gap-4">
    <div v-for="i in rows" :key="i" class="bg-surface rounded-card border border-line p-4">
      <div class="flex items-center gap-3 mb-3">
        <AuSkeleton class="shrink-0 rounded-pill" style="width: 2rem; height: 2rem" />
        <AuSkeleton :style="[{ height: '1rem' }, { width: i % 2 ? '30%' : '45%' }]" />
      </div>
      <AuSkeleton class="mb-2" style="width: 70%; height: 0.75rem" />
      <AuSkeleton style="width: 50%; height: 0.75rem" />
    </div>
  </div>

  <!-- list: líneas sueltas (maleta, ficheros…) -->
  <div v-else class="flex flex-col gap-3">
    <div v-for="i in rows" :key="i" class="flex items-center gap-3">
      <AuSkeleton class="shrink-0 rounded-pill" style="width: 1.1rem; height: 1.1rem" />
      <AuSkeleton
        :style="[{ height: '0.9rem' }, { width: i % 3 === 0 ? '35%' : i % 3 === 1 ? '55%' : '45%' }]"
      />
    </div>
  </div>
</template>
