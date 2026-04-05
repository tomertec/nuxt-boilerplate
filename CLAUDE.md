# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
bun install          # Install dependencies
bun run dev          # Start dev server (http://localhost:3000)
bun run build        # Production build
bun run preview      # Preview production build
bun run typecheck    # TypeScript validation
```

Package manager is **Bun** (not npm/yarn/pnpm).

## Architecture

**Nuxt 3 boilerplate** with Nuxt UI v3, VueFlow, Tailwind CSS, and TypeScript.

### Key Config

- `nuxt.config.ts` — modules (`@nuxt/ui`), CSS, page transitions, compatibility version 4
- `app.config.ts` — UI colors (primary: teal, neutral: zinc)
- `app/assets/css/main.css` — full design system using CSS custom properties (surfaces, typography scales, semantic colors, animations). Light/dark mode via variable overrides.

### App Layer (`app/`)

- **Pages** auto-routed by Nuxt. Main routes: `/` (dashboard), `/items` (CRUD), `/graph` (VueFlow), `/settings` (theme), `/demo/*`, `/auth/*`.
- **Components** are auto-imported. Custom components live in `app/components/`.
- **Composables** (`app/composables/`) — state management via Composition API, no Pinia:
  - `useItems()` — CRUD operations backed by `/api/items`
  - `useTheme()` — runtime color/font customization, persisted via `/api/settings`
  - `useAuth()` — basic in-memory auth (not production-ready)
  - `useGoogleFonts()` — font loading helper
- **Types** in `app/types/index.ts` — `Item`, `FontOption`, `ThemeConfig`, `GraphNode`, `GraphEdge`
- **Middleware** — `auth.ts` exists but is disabled by default

### Server Layer (`server/`)

- Nitro API routes with file-based convention (e.g., `items/index.get.ts` = `GET /api/items`)
- RESTful items CRUD: GET/POST list, GET/PUT/DELETE by `[id]`, plus export (JSON/CSV) and import
- Settings API: GET/PUT `/api/settings`
- **JSON file persistence** via `server/utils/db.ts` (`readDb`/`writeDb`) — data stored in `data/*.json`

### UI & Styling

- Nuxt UI v3 components (built on Radix + Tailwind)
- Icons: Lucide via `@iconify-json/lucide` (use `i-lucide-*` pattern)
- Fonts: Clash Display (headings), Geist Sans (body), Geist Mono (code)
- CSS utility classes defined in `main.css`: `.page-title`, `.section-title`, `.stat-number`, `.focus-ring`, `.press-scale`
- Dark mode fully supported via CSS variable overrides
