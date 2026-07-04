<script setup lang="ts">
import { Line, Doughnut } from 'vue-chartjs'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  ArcElement,
  Tooltip,
  Filler,
} from 'chart.js'

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, ArcElement, Tooltip, Filler)

const props = defineProps<{
  type: 'line' | 'doughnut'
  data: any
  options?: any
}>()

const defaultOptions = computed(() => ({
  responsive: true,
  maintainAspectRatio: false,
  plugins: { legend: { display: false }, tooltip: { enabled: true } },
  scales: props.type === 'line'
    ? {
        x: { display: false },
        y: { display: false },
      }
    : undefined,
  elements: props.type === 'line'
    ? {
        line: { tension: 0.4, borderWidth: 2 },
        point: { radius: 0 },
      }
    : undefined,
  ...props.options,
}))
</script>

<template>
  <div class="relative h-full w-full">
    <ClientOnly>
      <Line
        v-if="type === 'line'"
        :data="data"
        :options="defaultOptions"
      />
      <Doughnut
        v-else-if="type === 'doughnut'"
        :data="data"
        :options="defaultOptions"
      />
    </ClientOnly>
  </div>
</template>
