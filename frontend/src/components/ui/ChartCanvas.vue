<script setup lang="ts">
import { Chart, registerables, type ChartConfiguration, type ChartType } from 'chart.js'
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'

// Lienzo de Chart.js sin más: crea el gráfico al montar, lo actualiza cuando
// cambian datos u opciones y lo destruye al desmontar. Quien lo usa remonta
// con `:key` si cambia el tipo.
Chart.register(...registerables)

const props = defineProps<{
  type: ChartType
  data: object
  options: object
}>()

const canvas = ref<HTMLCanvasElement | null>(null)
let chart: Chart | null = null

onMounted(() => {
  if (!canvas.value) return
  chart = new Chart(canvas.value, {
    type: props.type,
    data: JSON.parse(JSON.stringify(props.data)),
    options: props.options,
  } as ChartConfiguration)
})

watch(
  () => [props.data, props.options] as const,
  ([data, options]) => {
    if (!chart) return
    chart.data = JSON.parse(JSON.stringify(data))
    chart.options = options as typeof chart.options
    chart.update()
  },
  { deep: true },
)

onBeforeUnmount(() => chart?.destroy())
</script>

<template>
  <div class="relative h-full w-full">
    <canvas ref="canvas" />
  </div>
</template>
