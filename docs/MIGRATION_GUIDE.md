# Migration Guide — Adapting the Boilerplate to an Existing Project

Use this guide when starting a new Claude Code session to redesign an existing project using this boilerplate as the foundation.

## Setup

```bash
# Clone from template
npx degit tomertec/nuxt-boilerplate my-project
cd my-project
bun install
bun run db:push
```

## Prompt Template

Open Claude Code in the new project directory and paste this, filling in the blanks:

---

**I'm redesigning an existing project using a Nuxt 3 boilerplate template (cloned from `tomertec/nuxt-boilerplate`). The boilerplate README.md documents everything it includes.**

**Existing project:** [name and what it does in 1-2 sentences]

**Entities (replacing the boilerplate's `Item`):**
- [Entity 1] — [fields and purpose]
- [Entity 2] — [fields and purpose]
- ...

**Pages needed:**
- [Page 1] — [what it shows, closest boilerplate equivalent]
- [Page 2] — [what it shows]
- ...

**Integrations / external APIs:**
- [Service 1] — [what it does]
- ...

**Auth requirements:** [same as boilerplate / custom / none]

**Branding:** [app name, primary color, any specific design notes]

**What to remove from boilerplate:** [demo pages, graph page, etc.]

**Please brainstorm this migration, then create an implementation plan.**

---

## What the Boilerplate Provides (don't rebuild these)

### Ready to Use As-Is
- Auth system (login, register, OAuth, password reset, sessions)
- RBAC (admin/editor/viewer roles, middleware, composable)
- Notification center (bell icon, dropdown, API)
- Global search (Cmd+K), keyboard shortcuts (?), breadcrumbs
- Error pages (404/500), loading skeletons, mobile responsive sidebar
- i18n infrastructure (English + Hebrew, language switcher)
- Design system (colors, typography, animations, dark mode)
- Docker, health check, rate limiting, E2E test setup

### Patterns to Copy Per Entity
Each entity in your project should follow the Items pattern:

| Layer | Boilerplate Reference | What to Create |
|-------|----------------------|----------------|
| Types | `app/types/index.ts` (Item) | Add your entity interface |
| Zod Schema | `shared/schemas/item.ts` | Create + update schemas |
| DB Schema | `server/db/schema.ts` (items table) | Add Drizzle table |
| API CRUD | `server/api/items/*.ts` | Copy and rename endpoints |
| Composable | `app/composables/useItems.ts` | `useYourEntity()` composable |
| List Page | `app/pages/items/index.vue` | Card grid with search + create |
| Detail Page | `app/pages/items/[id].vue` | Edit form with validation |
| Table View | `app/pages/items/table.vue` | Server-side paginated table |
| Kanban View | `app/pages/items/kanban.vue` | Drag-and-drop status board |
| Card Component | `app/components/ItemCard.vue` | Entity card for grid view |

### Dashboard Customization
- Edit `app/pages/index.vue` — change stat cards, chart data, quick actions
- Edit `server/api/stats.get.ts` — return your domain-specific metrics
- The Chart.js component (`DashboardChart.vue`) supports line and doughnut types

### Branding Checklist
- `app.config.ts` — primary and neutral colors
- `app/app.vue` — sidebar brand name and icon
- `public/favicon.svg` — favicon
- `public/img/logo-light.svg` + `logo-dark.svg` — dark mode logos
- `app/assets/css/main.css` — accent color variables in `:root` and `.dark`
- `i18n/locales/*.json` — translated app name and nav labels
- `nuxt.config.ts` — `app.head.title`

## Migration Order

1. **Data model** — types, Zod schemas, Drizzle schema, `db:push`
2. **Server API** — CRUD endpoints per entity (copy items pattern)
3. **Composables** — `useYourEntity()` per entity
4. **Pages** — list, detail, table views per entity
5. **Dashboard** — stats, charts, quick actions for your domain
6. **Navigation** — update sidebar links in `app/app.vue`
7. **Cleanup** — remove demo pages, unused boilerplate pages
8. **Branding** — colors, name, favicon, logos
9. **i18n** — update translation keys for your content
10. **Activity log** — wire `logActivity()` into your new endpoints
