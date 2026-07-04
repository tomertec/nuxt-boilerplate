import type { ThemeMeta } from '~/types'

/**
 * Named palette presets. The actual colors live in `app/assets/css/main.css`
 * under `.dark[data-theme="<id>"]` / `:root[data-theme="<id>"]` blocks.
 * This list is metadata only (picker labels, swatch dots, Nuxt UI mapping).
 */
export const THEMES: ThemeMeta[] = [
  // ---- Dark ----
  { id: 'mocha', name: 'Mocha', group: 'Dark', mode: 'dark', swatch: '#1e1e2e', uiPrimary: 'violet', uiNeutral: 'slate', featured: true },
  { id: 'macchiato', name: 'Macchiato', group: 'Dark', mode: 'dark', swatch: '#24273a', uiPrimary: 'violet', uiNeutral: 'slate', featured: true },
  { id: 'frappe', name: 'Frappé', group: 'Dark', mode: 'dark', swatch: '#303446', uiPrimary: 'violet', uiNeutral: 'slate', featured: true },
  { id: 'nord', name: 'Nord', group: 'Dark', mode: 'dark', swatch: '#4c566a', uiPrimary: 'sky', uiNeutral: 'slate' },
  { id: 'dracula', name: 'Dracula', group: 'Dark', mode: 'dark', swatch: '#282a36', uiPrimary: 'violet', uiNeutral: 'zinc' },
  { id: 'tokyo-night', name: 'Tokyo Night', group: 'Dark', mode: 'dark', swatch: '#1a1b26', uiPrimary: 'blue', uiNeutral: 'slate' },
  { id: 'cherry', name: 'Cherry', group: 'Dark', mode: 'dark', swatch: '#e0507a', uiPrimary: 'rose', uiNeutral: 'zinc' },
  { id: 'ocean', name: 'Ocean', group: 'Dark', mode: 'dark', swatch: '#3d93d6', uiPrimary: 'blue', uiNeutral: 'slate' },
  { id: 'amber', name: 'Amber', group: 'Dark', mode: 'dark', swatch: '#e5a93e', uiPrimary: 'amber', uiNeutral: 'zinc' },
  { id: 'mint', name: 'Mint', group: 'Dark', mode: 'dark', swatch: '#5bbf8f', uiPrimary: 'emerald', uiNeutral: 'zinc' },
  // ---- Light ----
  { id: 'latte', name: 'Latte', group: 'Light', mode: 'light', swatch: '#eff1f5', uiPrimary: 'violet', uiNeutral: 'slate', featured: true },
  { id: 'rose-pine-dawn', name: 'Rosé Pine Dawn', group: 'Light', mode: 'light', swatch: '#faf4ed', uiPrimary: 'rose', uiNeutral: 'stone' },
  { id: 'gruvbox-light', name: 'Gruvbox Light', group: 'Light', mode: 'light', swatch: '#fbf1c7', uiPrimary: 'orange', uiNeutral: 'stone' },
]

export const THEMES_BY_ID: Record<string, ThemeMeta> = Object.fromEntries(
  THEMES.map(t => [t.id, t]),
)

export const DARK_THEMES = THEMES.filter(t => t.group === 'Dark')
export const LIGHT_THEMES = THEMES.filter(t => t.group === 'Light')
