# Named Theme Presets — Design

**Date:** 2026-07-04
**Status:** Approved

## Goal

Add a set of named, full-palette color themes (Catppuccin Mocha/Macchiato/Frappé/Latte,
Nord, Dracula, Tokyo Night, Rosé Pine Dawn, Gruvbox Light, plus custom Cherry/Ocean/Amber/Mint),
selectable from a header dropdown and the settings page, grouped DARK / LIGHT. Each preset
redefines the entire CSS-variable palette (surfaces, text, borders, accent) and auto-switches
dark/light mode. The existing accent/neutral pickers remain for fine-tuning on top.

## Theme list (13)

- **Dark:** Mocha ★, Macchiato ★, Frappé ★, Nord, Dracula, Tokyo Night, Cherry, Ocean, Amber, Mint
- **Light:** Latte ★, Rosé Pine Dawn, Gruvbox Light

★ = static "featured" marker (Catppuccin family). Not user-toggleable favorites.

## Mechanism

1. **Palettes live in `main.css`** as attribute-scoped overrides of the existing variable system:
   - Dark: `.dark[data-theme="<id>"] { --surface-base: …; --text-primary: …; --accent: …; … }`
   - Light: `:root[data-theme="<id>"] { … }`
   Each block overrides only surfaces (base/raised/overlay/hover/inset), text
   (primary/secondary/tertiary/disabled), accent (accent/hover/glow/muted/gradient), and
   sidebar-bg. Everything else (borders, semantic colors, helpers) inherits the base
   `:root` / `.dark` blocks. No `data-theme` = today's exact look (fully backward compatible).

2. **Metadata** in `app/utils/themes.ts` — `THEMES: ThemeMeta[]`, each:
   `{ id, name, group: 'Dark'|'Light', mode: 'dark'|'light', swatch, uiPrimary, uiNeutral, featured? }`.
   `uiPrimary`/`uiNeutral` = nearest Tailwind color names so Nuxt UI components stay on-theme.

3. **State** — `ThemeConfig` gains `theme: string` (`''` = none). Accent override becomes opt-in:
   - `setTheme(id)` sets `theme`, clears `primaryColor` to `''` (→ signature accent from CSS shows),
     sets `neutralColor` to the theme's `uiNeutral`, and forces `colorMode.preference` to the
     theme's mode.
   - `applyTheme()` sets/removes `data-theme` on `<html>`; when `primaryColor` is `''` it
     REMOVES the inline `--accent*` overrides (CSS drives accent), otherwise writes them
     (manual override wins). Nuxt UI `primary = primaryColor || theme.uiPrimary || 'teal'`.
   - Accent swatch picker still works and layers on top; a "Theme default" reset sets
     `primaryColor = ''`.

## UI

- **`ThemeMenu.vue`** — header dropdown (in `app.vue` sidebar footer, near the light/dark toggle):
  popover grouped DARK / LIGHT, each row = color dot + name + optional ★, active row checked.
- **`ThemeGallery.vue`** — settings page section above the existing `ThemePicker`; same themes as
  selectable cards. Accent + neutral pickers stay below as "fine-tuning", with a "Theme default"
  reset for the accent.

## Verification

- `bun run typecheck` passes.
- Manually: pick several themes from header + settings → surfaces/text/accent all change,
  dark/light auto-switches, accent override + reset works, reload persists.

## Known caveat

Theme applies client-side on load (parity with the existing accent system), so a hard reload
briefly flashes the default palette before the saved theme applies. Zero-flash would need an
early inline script like Nuxt color-mode uses; out of scope unless requested.
