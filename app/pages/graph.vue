<script setup lang="ts">
import { VueFlow } from '@vue-flow/core'
import { Controls } from '@vue-flow/controls'
import { MiniMap } from '@vue-flow/minimap'
import '@vue-flow/core/dist/style.css'
import '@vue-flow/core/dist/theme-default.css'
import '@vue-flow/controls/dist/style.css'
import '@vue-flow/minimap/dist/style.css'

useSeoMeta({
  title: 'Graph — Nuxt Boilerplate',
  ogTitle: 'Graph — Nuxt Boilerplate',
  description: 'Interactive graph visualization with VueFlow.',
  ogDescription: 'Interactive graph visualization with VueFlow.',
})

const showLegend = ref(true)

// Layout constants
const NODE_WIDTH = 220
const COL_GAP = NODE_WIDTH + 60
const Y_GAP = 80

// Example data: Services, Databases, APIs
const categories = [
  {
    type: 'service',
    label: 'Services',
    icon: 'i-lucide-server',
    color: '#6366f1',
    items: [
      { id: 'auth', label: 'Auth Service', description: 'Authentication & authorization' },
      { id: 'gateway', label: 'API Gateway', description: 'Request routing & rate limiting' },
      { id: 'worker', label: 'Worker', description: 'Background job processing' },
    ],
  },
  {
    type: 'database',
    label: 'Databases',
    icon: 'i-lucide-database',
    color: '#059669',
    items: [
      { id: 'postgres', label: 'PostgreSQL', description: 'Primary data store' },
      { id: 'redis', label: 'Redis', description: 'Cache & sessions' },
    ],
  },
  {
    type: 'api',
    label: 'APIs',
    icon: 'i-lucide-globe',
    color: '#d97706',
    items: [
      { id: 'rest', label: 'REST API', description: 'Public HTTP endpoints' },
      { id: 'graphql', label: 'GraphQL', description: 'Query API for frontend' },
    ],
  },
]

// Build nodes
const nodes = computed(() => {
  const result: any[] = []

  categories.forEach((cat, colIndex) => {
    const x = colIndex * COL_GAP + 40

    // Column header
    result.push({
      id: `header-${cat.type}`,
      type: 'columnHeader',
      position: { x, y: -20 },
      data: { label: cat.label },
      selectable: false,
      draggable: false,
      connectable: false,
    })

    // Entity nodes
    cat.items.forEach((item, i) => {
      result.push({
        id: item.id,
        type: 'custom',
        position: { x, y: i * Y_GAP + 40 },
        data: {
          label: item.label,
          description: item.description,
          icon: cat.icon,
          color: cat.color,
        },
      })
    })
  })

  return result
})

// Build edges
const edges = computed(() => [
  { id: 'e1', source: 'gateway', target: 'auth', type: 'smoothstep', animated: true, label: 'authenticates', style: { stroke: '#6366f1', strokeWidth: 2 } },
  { id: 'e2', source: 'gateway', target: 'rest', type: 'smoothstep', label: 'routes to', style: { stroke: '#d97706', strokeWidth: 1 } },
  { id: 'e3', source: 'gateway', target: 'graphql', type: 'smoothstep', label: 'routes to', style: { stroke: '#d97706', strokeWidth: 1 } },
  { id: 'e4', source: 'auth', target: 'postgres', type: 'smoothstep', label: 'reads/writes', style: { stroke: '#059669', strokeWidth: 1 } },
  { id: 'e5', source: 'auth', target: 'redis', type: 'smoothstep', label: 'caches', style: { stroke: '#059669', strokeWidth: 1 } },
  { id: 'e6', source: 'worker', target: 'postgres', type: 'smoothstep', label: 'processes', style: { stroke: '#059669', strokeWidth: 1 } },
  { id: 'e7', source: 'worker', target: 'redis', type: 'smoothstep', animated: true, label: 'dequeues', style: { stroke: '#059669', strokeWidth: 2 } },
])

// Hover state
const hoveredNodeId = ref<string | null>(null)
const graphCanvasRef = ref<HTMLElement | null>(null)

function onNodeMouseEnter(event: any) {
  const node = event.node || event
  if (!node?.id || node.id.startsWith('header-')) return
  hoveredNodeId.value = node.id

  nextTick(() => {
    const el = graphCanvasRef.value
    if (!el) return
    el.classList.add('graph-dimmed')

    // Build connected set
    const connected = new Set<string>([node.id])
    edges.value.forEach((e) => {
      if (e.source === node.id) connected.add(e.target)
      if (e.target === node.id) connected.add(e.source)
    })

    el.querySelectorAll('.vue-flow__node').forEach((nodeEl) => {
      const id = nodeEl.getAttribute('data-id')
      if (id && connected.has(id)) {
        nodeEl.classList.add('graph-highlighted')
      }
      else {
        nodeEl.classList.remove('graph-highlighted')
      }
    })

    el.querySelectorAll('.vue-flow__edge').forEach((edgeEl) => {
      const id = edgeEl.getAttribute('data-id')
      const edge = edges.value.find(e => e.id === id)
      if (edge && (edge.source === node.id || edge.target === node.id)) {
        edgeEl.classList.add('graph-edge-highlighted')
      }
      else {
        edgeEl.classList.remove('graph-edge-highlighted')
      }
    })
  })
}

function onNodeMouseLeave() {
  hoveredNodeId.value = null
  const el = graphCanvasRef.value
  if (!el) return
  el.classList.remove('graph-dimmed')
  el.querySelectorAll('.graph-highlighted').forEach(e => e.classList.remove('graph-highlighted'))
  el.querySelectorAll('.graph-edge-highlighted').forEach(e => e.classList.remove('graph-edge-highlighted'))
}
</script>

<template>
  <div class="relative h-screen flex flex-col">
    <!-- Floating header -->
    <div
      class="absolute top-0 left-0 right-0 z-10 h-14 flex items-center gap-3 px-6"
      style="background: color-mix(in srgb, var(--surface-base) 85%, transparent); backdrop-filter: blur(12px); border-bottom: 1px solid var(--border-subtle);"
    >
      <h1 class="text-page-title flex-1">
        Graph
      </h1>
      <span
        class="font-mono text-[11px]"
        style="color: var(--text-disabled);"
      >
        {{ nodes.filter(n => n.type !== 'columnHeader').length }} nodes
      </span>
      <span
        class="font-mono text-[11px]"
        style="color: var(--text-disabled);"
      >
        {{ edges.length }} edges
      </span>
      <button
        class="font-mono text-[11px] px-2 py-1 rounded focus-ring"
        style="color: var(--text-tertiary); background: var(--surface-raised); border: 1px solid var(--border-default);"
        @click="showLegend = !showLegend"
      >
        {{ showLegend ? 'Hide' : 'Show' }} Legend
      </button>
    </div>

    <div
      ref="graphCanvasRef"
      class="flex-1 graph-canvas"
      style="padding-top: 56px;"
    >
      <VueFlow
        :nodes="nodes"
        :edges="edges"
        fit-view-on-init
        :default-edge-options="{ type: 'smoothstep' }"
        :min-zoom="0.3"
        :max-zoom="2"
        @node-mouse-enter="onNodeMouseEnter"
        @node-mouse-leave="onNodeMouseLeave"
      >
        <!-- Column header -->
        <template #node-columnHeader="{ data }">
          <div class="graph-col-header">
            {{ data.label }}
          </div>
        </template>

        <!-- Custom node -->
        <template #node-custom="{ data }">
          <div
            class="graph-node"
            :style="{ borderColor: data.color + '30' }"
          >
            <div class="flex items-center gap-2">
              <div
                class="size-2.5 rounded-full shrink-0"
                :style="{ background: data.color }"
              />
              <UIcon
                :name="data.icon"
                class="size-3.5 shrink-0"
                :style="{ color: data.color }"
              />
              <span
                class="font-mono text-[11px] font-medium truncate"
                style="color: var(--text-primary);"
              >
                {{ data.label }}
              </span>
            </div>
            <div
              v-if="data.description"
              class="text-[10px] mt-1 truncate"
              style="color: var(--text-tertiary);"
            >
              {{ data.description }}
            </div>
          </div>
        </template>

        <Controls position="bottom-right" />
        <MiniMap
          position="top-right"
          :style="{ marginTop: '64px' }"
        />
      </VueFlow>

      <!-- Legend -->
      <Transition name="page">
        <div
          v-if="showLegend"
          class="absolute bottom-4 left-4 z-10 rounded-lg p-3 text-[11px] space-y-2"
          style="background: color-mix(in srgb, var(--surface-base) 92%, transparent); backdrop-filter: blur(12px); border: 1px solid var(--border-default);"
        >
          <div
            class="font-mono font-semibold mb-2"
            style="color: var(--text-secondary);"
          >
            Legend
          </div>
          <div
            v-for="cat in categories"
            :key="cat.type"
            class="flex items-center gap-2"
          >
            <div
              class="size-2.5 rounded-full"
              :style="{ background: cat.color }"
            />
            <span style="color: var(--text-tertiary);">{{ cat.label }}</span>
          </div>
          <hr style="border-color: var(--border-subtle);">
          <div class="flex items-center gap-2">
            <div
              class="w-5 h-[2px] rounded-full"
              style="background: #6366f1;"
            />
            <span style="color: var(--text-tertiary);">Animated = active flow</span>
          </div>
          <div class="flex items-center gap-2">
            <div
              class="w-5 h-[1px] rounded-full"
              style="background: var(--text-disabled);"
            />
            <span style="color: var(--text-tertiary);">Static = reference</span>
          </div>
          <div
            class="mt-1"
            style="color: var(--text-disabled);"
          >
            Hover a node to highlight connections
          </div>
        </div>
      </Transition>
    </div>
  </div>
</template>
