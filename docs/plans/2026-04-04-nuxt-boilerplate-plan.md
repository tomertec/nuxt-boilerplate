# Nuxt 3 Boilerplate Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build a generic Nuxt 3 starter template with sidebar nav, dashboard, CRUD page, VueFlow graph, theme picker, and dark/light mode — all pre-wired and ready to customize.

**Architecture:** Nuxt 3 with `app/` directory structure. Frontend uses Nuxt UI v3 components + custom CSS design system (CSS custom properties). Server uses Nitro API routes with JSON file persistence. VueFlow for graph visualization. Bun as package manager.

**Tech Stack:** Nuxt 3, Vue 3, Nuxt UI v3, Tailwind CSS, VueFlow, Bun, TypeScript, Lucide icons

---

### Task 1: Project Scaffolding

**Files:**
- Create: `package.json`
- Create: `nuxt.config.ts`
- Create: `app.config.ts`
- Create: `tsconfig.json`
- Create: `.gitignore`

**Step 1: Create package.json**

```json
{
  "name": "nuxt-boilerplate",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "nuxt dev",
    "build": "nuxt build",
    "preview": "nuxt preview",
    "postinstall": "nuxt prepare",
    "typecheck": "nuxt typecheck"
  },
  "dependencies": {
    "@nuxt/ui": "^3",
    "@vue-flow/controls": "^1.1",
    "@vue-flow/core": "^1.41",
    "@vue-flow/minimap": "^1.5",
    "nuxt": "^3.16"
  },
  "devDependencies": {
    "@iconify-json/lucide": "^1.2",
    "typescript": "^5.7"
  }
}
```

**Step 2: Create nuxt.config.ts**

```ts
export default defineNuxtConfig({
  modules: ['@nuxt/ui'],
  devtools: { enabled: true },
  future: { compatibilityVersion: 4 },
  css: ['~/assets/css/main.css'],
  compatibilityDate: '2025-01-15',
  app: {
    head: {
      title: 'Nuxt Boilerplate',
      htmlAttrs: { lang: 'en' },
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      ],
      link: [
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        { rel: 'stylesheet', href: 'https://api.fontshare.com/v2/css?f[]=clash-display@400,500,600,700&display=swap' },
        { rel: 'stylesheet', href: 'https://cdn.jsdelivr.net/npm/@fontsource/geist-sans@5.0.3/index.css' },
        { rel: 'stylesheet', href: 'https://cdn.jsdelivr.net/npm/@fontsource/geist-mono@5.0.3/index.css' },
      ],
    },
    pageTransition: { name: 'page', mode: 'out-in' },
  },
  colorMode: {
    preference: 'light',
  },
})
```

**Step 3: Create app.config.ts**

```ts
export default defineAppConfig({
  ui: {
    colors: {
      primary: 'teal',
      neutral: 'zinc',
    },
  },
})
```

**Step 4: Create tsconfig.json**

```json
{
  "extends": "./.nuxt/tsconfig.json"
}
```

**Step 5: Create .gitignore**

```
node_modules
.nuxt
.output
dist
.DS_Store
*.log
bun.lockb
```

**Step 6: Install dependencies with Bun**

Run: `bun install`
Expected: Dependencies installed, bun.lockb created

**Step 7: Initialize git and commit**

```bash
git init
git add -A
git commit -m "feat: scaffold nuxt 3 project with nuxt ui, vueflow, bun"
```

---

### Task 2: CSS Design System

**Files:**
- Create: `app/assets/css/main.css`

**Step 1: Create the full design system CSS**

Port the complete CSS design system from the reference project. This includes:
- CSS custom properties for light/dark mode (surfaces, borders, text, accents, semantic colors)
- Font declarations (Clash Display, Geist Sans, Geist Mono)
- Typography scale (.text-page-title, .text-section-title, .text-section-label, .text-mono)
- Form elements (.field-group, .field-label, .field-input, .field-select, .field-textarea, .field-search)
- VueFlow graph canvas styles (.graph-canvas, .graph-node, .graph-col-header, .graph-tooltip)
- Page transitions (.page-enter-active, .page-leave-active)
- Semantic text colors (.text-label, .text-meta, .text-body)
- Semantic surfaces (.bg-card, .bg-overlay)
- Badge system (.badge, .badge-subtle, .badge-accent, .badge-success)
- Utility classes (.focus-ring, .glow-accent, scrollbar styling)
- Hover patterns (.hover-row, .hover-card, .hover-lift, .hover-stat, .hover-bg, .press-scale)
- Staggered animations (.stagger-item, .stagger-section)
- Loading skeleton (.skeleton-shine)
- Counter animation (.counter-animate, .stat-number, .stat-label)
- Reduced motion media query
- Color picker styles (.color-picker, .color-picker__swatch)
- Toggle switch (.field-toggle)
- Accent gradient buttons (.btn-accent-gradient)

Copy the full `main.css` from the reference project (`C:\Users\tomer.TEC\projects\claude-code-agents-ui\app\assets\css\main.css`). This is the design system foundation.

**Step 2: Commit**

```bash
git add app/assets/css/main.css
git commit -m "feat: add complete CSS design system with light/dark mode"
```

---

### Task 3: TypeScript Types

**Files:**
- Create: `app/types/index.ts`

**Step 1: Define shared types**

```ts
export interface Item {
  id: string
  title: string
  description: string
  status: 'active' | 'archived'
  createdAt: string
}

export interface ThemeConfig {
  primaryColor: string
  neutralColor: string
}

export interface GraphNode {
  id: string
  label: string
  description?: string
  type: string
  x?: number
  y?: number
}

export interface GraphEdge {
  id: string
  source: string
  target: string
  label?: string
}
```

**Step 2: Commit**

```bash
git add app/types/index.ts
git commit -m "feat: add shared TypeScript type definitions"
```

---

### Task 4: Server API — JSON DB Utility + Item CRUD

**Files:**
- Create: `server/utils/db.ts`
- Create: `data/items.json`
- Create: `server/api/items/index.get.ts`
- Create: `server/api/items/index.post.ts`
- Create: `server/api/items/[id].get.ts`
- Create: `server/api/items/[id].put.ts`
- Create: `server/api/items/[id].delete.ts`
- Create: `server/api/hello.get.ts`

**Step 1: Create JSON DB utility**

`server/utils/db.ts` — a simple utility that reads/writes a JSON file. Uses `fs/promises`. Exports `readDb<T>(file)` and `writeDb<T>(file, data)`. Path is resolved relative to project root `data/` directory.

**Step 2: Create initial data file**

`data/items.json` — start with an empty array: `[]`

**Step 3: Create CRUD endpoints**

All 5 endpoints follow this pattern:
- `index.get.ts` — reads items.json, returns array
- `index.post.ts` — reads body, generates UUID, pushes to array, writes back, returns new item
- `[id].get.ts` — finds by id, returns item or 404
- `[id].put.ts` — finds by id, merges body fields, writes back, returns updated
- `[id].delete.ts` — filters out by id, writes back, returns `{ ok: true }`

**Step 4: Create hello endpoint**

`server/api/hello.get.ts` — returns `{ message: 'Hello from Nuxt Boilerplate!' }`

**Step 5: Commit**

```bash
git add server/ data/
git commit -m "feat: add server API with JSON file persistence and item CRUD"
```

---

### Task 5: Server API — Theme Settings

**Files:**
- Create: `data/settings.json`
- Create: `server/api/settings.get.ts`
- Create: `server/api/settings.put.ts`

**Step 1: Create initial settings file**

`data/settings.json`:
```json
{
  "primaryColor": "teal",
  "neutralColor": "zinc"
}
```

**Step 2: Create settings endpoints**

- `settings.get.ts` — reads and returns settings.json
- `settings.put.ts` — reads body, writes to settings.json, returns updated settings

**Step 3: Commit**

```bash
git add data/settings.json server/api/settings.*
git commit -m "feat: add theme settings API with JSON persistence"
```

---

### Task 6: Composables

**Files:**
- Create: `app/composables/useItems.ts`
- Create: `app/composables/useTheme.ts`

**Step 1: Create useItems composable**

Reactive state for items list. Functions: `fetchAll()`, `create(data)`, `update(id, data)`, `remove(id)`, `getById(id)`. All use `$fetch` to call `/api/items/...`.

**Step 2: Create useTheme composable**

Reactive state for theme config (primaryColor, neutralColor). Functions: `load()`, `save()`. On load, applies the selected colors by updating Nuxt UI's app config. Exposes available color options (all Tailwind color names that work with Nuxt UI).

**Step 3: Commit**

```bash
git add app/composables/
git commit -m "feat: add useItems and useTheme composables"
```

---

### Task 7: App Layout (app.vue) — Sidebar + Main Content

**Files:**
- Create: `app/app.vue`

**Step 1: Build the root layout**

Based on the reference project's `app.vue` pattern but simplified for the boilerplate:
- Collapsible sidebar with navigation links (Dashboard, Items, Graph, Settings)
- Brand area at top with app name + icon
- Primary nav section with icons + labels + badge counts
- Dark/light mode toggle button at bottom of sidebar
- Main content area with `<NuxtPage />`
- Same styling approach: CSS custom properties, `var(--sidebar-bg)`, etc.
- Active route indicator bar (accent-colored left border)
- Sidebar collapsed state stored in `useState`

Nav links:
```ts
const navLinks = [
  { label: 'Dashboard', icon: 'i-lucide-layout-dashboard', to: '/' },
  { label: 'Items', icon: 'i-lucide-box', to: '/items' },
  { label: 'Graph', icon: 'i-lucide-workflow', to: '/graph' },
  { label: 'Settings', icon: 'i-lucide-settings', to: '/settings' },
]
```

**Step 2: Commit**

```bash
git add app/app.vue
git commit -m "feat: add root layout with collapsible sidebar navigation"
```

---

### Task 8: Dashboard Page

**Files:**
- Create: `app/pages/index.vue`
- Create: `app/components/PageHeader.vue`

**Step 1: Create PageHeader component**

Reusable page header with title prop. Styled with `.text-page-title`. Optional subtitle slot.

**Step 2: Create dashboard page**

Based on reference's index.vue pattern but generic:
- PageHeader with "Dashboard" title
- Stat cards grid (2x2 on mobile, 4-col on desktop) showing item count + links
- Quick action cards linking to Items, Graph, Settings
- Animated counters using same easeOutCubic animation approach
- Stagger animation on sections
- Same card styling: `bg-card`, `hover-stat`, accent gradient on hover

**Step 3: Commit**

```bash
git add app/pages/index.vue app/components/PageHeader.vue
git commit -m "feat: add dashboard page with stat cards and quick actions"
```

---

### Task 9: Items CRUD Pages

**Files:**
- Create: `app/pages/items/index.vue`
- Create: `app/pages/items/[id].vue`
- Create: `app/components/ItemCard.vue`

**Step 1: Create ItemCard component**

Card component displaying item title, description, status badge, and created date. Uses `bg-card` styling, `hover-card` animation. Click navigates to detail page.

**Step 2: Create items list page**

- PageHeader with "Items" title + count badge + "New Item" button
- Search/filter input using `.field-search`
- Grid of ItemCard components (responsive: 1-col mobile, 2-col md, 3-col lg)
- Empty state when no items
- Stagger animation on cards (`.stagger-item`)
- Create modal/form using Nuxt UI `UModal` + form fields

**Step 3: Create item detail/edit page**

- Fetch item by route param `[id]`
- Form with: title (UInput), description (UTextarea), status (USelect: active/archived)
- Save button calls `useItems().update()`
- Delete button with confirmation
- Back navigation
- Toast notifications on save/delete using `useToast()`

**Step 4: Commit**

```bash
git add app/pages/items/ app/components/ItemCard.vue
git commit -m "feat: add items CRUD pages with list, detail, and card components"
```

---

### Task 10: VueFlow Graph Page

**Files:**
- Create: `app/pages/graph.vue`

**Step 1: Build the graph page**

Based on reference's `graph.vue` but with example/demo data:
- Import VueFlow, Controls, MiniMap + their CSS
- Generate example nodes: 3 categories (Services, Databases, APIs) arranged in columns
- Generate example edges connecting them
- Custom node templates with icons and labels (similar to reference's node templates)
- Controls at bottom-right, MiniMap at top-right
- Floating header with node/edge counts
- Graph canvas with dot-grid background (`.graph-canvas`)
- Click-to-select interactions
- Hover highlighting (dim non-connected nodes)
- Legend panel

Example data:
- Services: "Auth Service", "API Gateway", "Worker"
- Databases: "PostgreSQL", "Redis"
- APIs: "REST API", "GraphQL"
- Edges showing connections between them

**Step 2: Commit**

```bash
git add app/pages/graph.vue
git commit -m "feat: add VueFlow graph page with example nodes and interactions"
```

---

### Task 11: Settings Page with Theme Picker

**Files:**
- Create: `app/pages/settings.vue`
- Create: `app/components/ThemePicker.vue`

**Step 1: Create ThemePicker component**

- Grid of color swatches for primary color (red, orange, amber, yellow, lime, green, emerald, teal, cyan, sky, blue, indigo, violet, purple, fuchsia, pink, rose)
- Grid of neutral swatches (slate, gray, zinc, neutral, stone)
- Uses `.color-picker` and `.color-picker__swatch` CSS classes from design system
- Active swatch has ring indicator (`.color-picker__swatch--active`)
- Emits `update:primary` and `update:neutral` events
- Live preview — colors apply immediately

**Step 2: Create settings page**

- PageHeader with "Settings" title
- Theme section with ThemePicker
- "Save" button persists to server via `useTheme().save()`
- Toast confirmation on save
- Additional section showing current app info (name, version, tech stack) as a reference card

**Step 3: Commit**

```bash
git add app/pages/settings.vue app/components/ThemePicker.vue
git commit -m "feat: add settings page with theme/color picker"
```

---

### Task 12: Final Polish + README

**Files:**
- Create: `README.md`
- Create: `public/favicon.svg`

**Step 1: Create favicon**

Simple SVG favicon — a rounded square with a lightning bolt or similar generic icon.

**Step 2: Write README**

```markdown
# Nuxt 3 Boilerplate

A starter template with Nuxt 3, Nuxt UI v3, VueFlow, Tailwind CSS, and Bun.

## Features
- Collapsible sidebar navigation with dark/light mode
- Dashboard with animated stat cards
- Example CRUD pages with JSON file persistence
- VueFlow graph visualization page
- Theme/color picker (primary + neutral colors)
- Full CSS design system with custom properties
- TypeScript throughout
- Page transitions and stagger animations

## Quick Start

```bash
# Install dependencies
bun install

# Start dev server
bun run dev

# Build for production
bun run build
```

## Project Structure

```
app/
  pages/          # Route pages (dashboard, items, graph, settings)
  components/     # Vue components (PageHeader, ItemCard, ThemePicker)
  composables/    # Composition API utilities (useItems, useTheme)
  types/          # TypeScript interfaces
  assets/css/     # Design system (main.css)
server/
  api/            # Nitro API routes (items CRUD, settings, hello)
  utils/          # Server utilities (JSON file DB)
data/             # Persisted JSON data files
```

## Tech Stack
- [Nuxt 3](https://nuxt.com)
- [Nuxt UI v3](https://ui.nuxt.com)
- [VueFlow](https://vueflow.dev)
- [Tailwind CSS](https://tailwindcss.com)
- [Bun](https://bun.sh)
```

**Step 3: Commit**

```bash
git add README.md public/
git commit -m "feat: add README and favicon"
```

---

### Task 13: Verify Everything Works

**Step 1: Run dev server**

Run: `bun run dev`
Expected: Server starts on http://localhost:3000

**Step 2: Verify all pages**

- Dashboard loads with stat cards
- Items page shows empty state, can create/edit/delete items
- Graph page renders VueFlow with example nodes
- Settings page shows theme picker, colors apply live
- Sidebar navigation works, collapses, dark/light mode toggles
- Page transitions animate

**Step 3: Fix any issues found**

**Step 4: Final commit if fixes were needed**
