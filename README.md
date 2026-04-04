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
