# Nuxt 3 Boilerplate — Design Document

**Goal:** Generic starter template pre-wired with Nuxt 3, Nuxt UI v3, VueFlow, Tailwind CSS, and Bun. Includes sidebar navigation, dashboard, example CRUD page with JSON file persistence, VueFlow graph page, theme/color picker, and dark/light mode.

**Based on:** `claude-code-agents-ui` UI patterns — same design system (CSS custom properties, sidebar layout, card patterns, VueFlow integration).

## Tech Stack

- Nuxt 3 (v3.16+) with Vue 3
- Nuxt UI v3 (`@nuxt/ui`) — components + Tailwind CSS
- VueFlow (`@vue-flow/core`, `@vue-flow/controls`, `@vue-flow/minimap`)
- Bun (package manager + runtime)
- TypeScript
- Lucide icons (`@iconify-json/lucide`)

## Features

1. **Collapsible sidebar** — icon + label nav, active route highlighting, dark/light toggle
2. **Dashboard** — welcome card, stat counters with animated numbers, quick action links
3. **CRUD Items page** — card grid list, create/edit forms via Nuxt UI, JSON file persistence via Nitro API
4. **VueFlow graph page** — example interactive graph with custom nodes, controls, minimap
5. **Theme picker** — choose primary + neutral Tailwind colors, live preview, persisted to JSON
6. **Dark mode** — toggle in sidebar via `@nuxtjs/color-mode`
7. **Design system** — full CSS custom properties for light/dark, same as reference project
8. **Page transitions** — fade + slide animations
9. **Server API** — Nitro routes with full CRUD for items + theme settings, JSON file storage
