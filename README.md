# Nuxt 3 Boilerplate

A production-ready starter template with Nuxt 3, Nuxt UI v3, VueFlow, Tailwind CSS, and Bun. Pre-wired with authentication, RBAC, i18n, real-time features, and a polished design system.

## Quick Start

```bash
# Install dependencies
bun install

# Push database schema
bun run db:push

# Start dev server
bun run dev
```

Open [http://localhost:3000](http://localhost:3000). Register an account — the first user gets the `admin` role.

## Features

### Core

- **Collapsible sidebar** with icon + label navigation, active route highlighting, and dark/light mode toggle
- **Dashboard** with animated stat counters, Chart.js sparkline and doughnut charts, quick actions, and ambient gradient glow
- **CRUD items** with card grid, data table (server-side pagination + sorting), and kanban board with drag-and-drop
- **VueFlow graph** with custom nodes, minimap, controls, staggered entrance animations, and hover highlighting
- **Theme picker** with live primary + neutral color swatches and font customization
- **Activity timeline** tracking item and auth events with server-side logging

### Authentication & Authorization

- **Cookie-based session auth** with login, register, and logout
- **OAuth providers** — GitHub, Google, Microsoft (configured via environment variables)
- **Role-based access control** — admin, editor, viewer roles with composable + middleware
- **Password reset** flow with email via Resend
- **Admin user management** page with role editing and deletion

### Real-Time & Communication

- **WebSocket** — real-time shared counter synced across browser tabs
- **Server-Sent Events** — live server event stream with composable
- **Notification center** — bell icon with unread badge, popover dropdown, mark-as-read

### Data & Validation

- **SQLite + Drizzle ORM** — replaces JSON file storage with proper database
- **Zod schemas** shared between client forms and server endpoints
- **Data export/import** — JSON and CSV formats for items
- **File upload** with drag-and-drop component

### Internationalization

- **i18n** with `@nuxtjs/i18n` — English and Hebrew locales
- **Language switcher** in sidebar with RTL support
- **Translated navigation** labels via `$t()` composable

### Developer Experience

- **Global search** (Cmd+K) command palette for pages and items
- **Keyboard shortcuts** panel (press `?`) with `G+H/I/A/S` navigation
- **Breadcrumb navigation** on all pages
- **Error pages** (404 and 500) with clean design
- **Loading skeletons** for dashboard and items pages
- **SEO meta tags** with `useSeoMeta()` on every page
- **Dark mode asset swapping** via `ColorModeImage` component
- **Mobile responsive** sidebar with overlay

### Demo Pages

Located at `/demo` — showcasing boilerplate patterns:

| Demo | Description |
|------|-------------|
| Toast Notifications | Success, error, warning, info toasts |
| Markdown Renderer | Live GFM editor with split-pane preview |
| Environment | Server and client runtime info |
| WebSocket | Real-time counter synced across tabs |
| File Upload | Drag-and-drop with file listing |
| SEO Meta | Dynamic meta tags with OG preview |
| Notifications | Notification center with trigger buttons |
| Server-Sent Events | Live server event stream |

### Production Ready

- **Docker** multi-stage build with Bun + `docker-compose.yml`
- **Health check** endpoint (`/api/health`) with database status
- **API rate limiting** middleware (60 req/min general, 10 req/min auth)
- **Playwright E2E tests** for auth, items, and navigation
- **TypeScript** throughout with strict type checking

## Design System

The CSS design system (`app/assets/css/main.css`) provides:

- **Color system** with light/dark mode via CSS custom properties
- **Typography scale** — Clash Display (headings), Geist Sans (body), Geist Mono (code)
- **Spring animations** — `--ease-spring`, `--ease-bounce` easing variables
- **Cinematic page transitions** with scale + blur effects
- **Stagger animations** with parallax-depth reveal
- **Hover patterns** — `.hover-card`, `.hover-lift`, `.hover-stat` with spring physics
- **Micro-interactions** — bell wobble, badge bounce, card appear, sidebar crossfade
- **Ambient effects** — gradient glow orbs, warm skeleton shimmer
- **Utility classes** — `.bg-card`, `.text-label`, `.press-scale`, `.focus-ring`
- **Respects `prefers-reduced-motion`** — all animations disabled for accessibility

## Project Structure

```
app/
  pages/              # Auto-routed pages
    index.vue         #   Dashboard with charts and stats
    items/            #   Card grid, data table, kanban, detail/edit
    graph.vue         #   VueFlow interactive visualization
    activity.vue      #   Activity timeline
    settings.vue      #   Theme and color picker
    auth/             #   Login, register, forgot/reset password
    admin/            #   User management (admin only)
    demo/             #   Feature demo pages (8 demos)
  components/         # Auto-imported Vue components (14)
  composables/        # Composition API utilities (8)
  types/              # TypeScript interfaces
  assets/css/         # Design system (main.css)
  middleware/         # Route middleware (auth + RBAC)
server/
  api/                # Nitro API routes
    items/            #   CRUD + list + export/import
    auth/             #   Login, register, OAuth, password reset
    notifications/    #   CRUD + mark-all-read
    admin/            #   User management (admin only)
    stats.get.ts      #   Dashboard statistics
    activity.get.ts   #   Activity log
    health.get.ts     #   Health check
    events.get.ts     #   SSE endpoint
    upload.post.ts    #   File upload
    env.get.ts        #   Environment info
  routes/             # WebSocket handler
  middleware/         # Rate limiting
  db/                 # Drizzle ORM schema and connection
  utils/              # DB helpers, auth helpers, email, activity logger
shared/
  schemas/            # Zod validation schemas (shared client + server)
i18n/
  locales/            # Translation files (en.json, he.json)
e2e/                  # Playwright E2E test specs
data/                 # SQLite database and uploads
```

## Commands

```bash
bun install            # Install dependencies
bun run dev            # Start dev server (http://localhost:3000)
bun run build          # Production build
bun run preview        # Preview production build
bun run typecheck      # TypeScript validation
bun run db:push        # Push Drizzle schema to SQLite
bun run db:generate    # Generate Drizzle migrations
bun run db:studio      # Open Drizzle Studio GUI
bun run test:e2e       # Run Playwright E2E tests
bun run test:e2e:ui    # Run Playwright tests with UI
```

## Environment Variables

```bash
# Auth session (required)
NUXT_SESSION_PASSWORD=at-least-32-characters-long-secret

# OAuth providers (optional)
GITHUB_CLIENT_ID=
GITHUB_CLIENT_SECRET=
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
MICROSOFT_CLIENT_ID=
MICROSOFT_CLIENT_SECRET=
MICROSOFT_TENANT_ID=common

# Email (optional — password reset)
RESEND_API_KEY=
```

## Docker

```bash
# Build and run
docker compose up -d

# Or build manually
docker build -t nuxt-boilerplate .
docker run -p 3000:3000 nuxt-boilerplate
```

## API Routes

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/items` | List all items |
| POST | `/api/items` | Create item (Zod validated) |
| GET | `/api/items/:id` | Get item by ID |
| PUT | `/api/items/:id` | Update item (Zod validated) |
| DELETE | `/api/items/:id` | Delete item |
| GET | `/api/items/list` | Paginated list with sort + search |
| GET | `/api/items/export` | Export items (JSON or CSV) |
| POST | `/api/items/import` | Import items from JSON |
| POST | `/api/auth/login` | Login with email + password |
| POST | `/api/auth/register` | Register new account |
| POST | `/api/auth/logout` | Logout (clear session) |
| GET | `/api/auth/me` | Get current user |
| GET | `/api/auth/github` | GitHub OAuth redirect |
| GET | `/api/auth/google` | Google OAuth redirect |
| GET | `/api/auth/microsoft` | Microsoft OAuth redirect |
| POST | `/api/auth/forgot-password` | Request password reset email |
| POST | `/api/auth/reset-password` | Reset password with token |
| GET | `/api/notifications` | List notifications |
| POST | `/api/notifications` | Create notification |
| PUT | `/api/notifications/:id` | Mark notification as read |
| POST | `/api/notifications/read-all` | Mark all as read |
| GET | `/api/admin/users` | List users (admin only) |
| PUT | `/api/admin/users/:id` | Update user role (admin only) |
| DELETE | `/api/admin/users/:id` | Delete user (admin only) |
| GET | `/api/stats` | Dashboard statistics |
| GET | `/api/activity` | Activity log events |
| GET | `/api/health` | Health check with DB status |
| GET | `/api/events` | SSE event stream |
| GET | `/api/settings` | Get theme settings |
| PUT | `/api/settings` | Update theme settings |
| GET | `/api/env` | Server environment info |
| POST | `/api/upload` | File upload (multipart) |
| GET | `/api/uploads` | List uploaded files |
| GET | `/api/hello` | Hello world |

## Tech Stack

| Component | Technology |
|-----------|-----------|
| Framework | [Nuxt 3](https://nuxt.com) |
| UI Components | [Nuxt UI v3](https://ui.nuxt.com) (Radix + Tailwind) |
| Graph Visualization | [VueFlow](https://vueflow.dev) |
| CSS | [Tailwind CSS](https://tailwindcss.com) + custom design system |
| Database | SQLite via [Drizzle ORM](https://orm.drizzle.team) |
| Validation | [Zod](https://zod.dev) (shared client + server) |
| Charts | [Chart.js](https://www.chartjs.org) + vue-chartjs |
| Markdown | [marked](https://marked.js.org) |
| Drag & Drop | [vuedraggable](https://sortablejs.github.io/vue.draggable.next) |
| i18n | [@nuxtjs/i18n](https://i18n.nuxtjs.org) |
| Email | [Resend](https://resend.com) |
| E2E Tests | [Playwright](https://playwright.dev) |
| Icons | Lucide via `@iconify-json/lucide` (`i-lucide-*`) |
| Fonts | Clash Display, Geist Sans, Geist Mono |
| Package Manager | [Bun](https://bun.sh) |
