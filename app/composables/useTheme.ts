import type { ThemeConfig } from '~/types'

const themeConfig = ref<ThemeConfig>({
  theme: '',
  primaryColor: 'teal',
  neutralColor: 'zinc',
  typography: {
    sansFont: '',
    serifFont: '',
    monoFont: '',
    tracking: 0,
  },
})

const TAILWIND_COLORS = [
  'red', 'orange', 'amber', 'yellow', 'lime', 'green', 'emerald', 'teal',
  'cyan', 'sky', 'blue', 'indigo', 'violet', 'purple', 'fuchsia', 'pink', 'rose',
]

const NEUTRAL_COLORS = ['slate', 'gray', 'zinc', 'neutral', 'stone']

// Tailwind color palette (500 shade for accent, 600 for hover)
const COLOR_VALUES: Record<string, { base: string, hover: string }> = {
  red: { base: '#ef4444', hover: '#dc2626' },
  orange: { base: '#f97316', hover: '#ea580c' },
  amber: { base: '#f59e0b', hover: '#d97706' },
  yellow: { base: '#eab308', hover: '#ca8a04' },
  lime: { base: '#84cc16', hover: '#65a30d' },
  green: { base: '#22c55e', hover: '#16a34a' },
  emerald: { base: '#10b981', hover: '#059669' },
  teal: { base: '#14b8a6', hover: '#0d9488' },
  cyan: { base: '#06b6d4', hover: '#0891b2' },
  sky: { base: '#0ea5e9', hover: '#0284c7' },
  blue: { base: '#3b82f6', hover: '#2563eb' },
  indigo: { base: '#6366f1', hover: '#4f46e5' },
  violet: { base: '#8b5cf6', hover: '#7c3aed' },
  purple: { base: '#a855f7', hover: '#9333ea' },
  fuchsia: { base: '#d946ef', hover: '#c026d3' },
  pink: { base: '#ec4899', hover: '#db2777' },
  rose: { base: '#f43f5e', hover: '#e11d48' },
}

function hexToRgb(hex: string): { r: number, g: number, b: number } {
  const n = parseInt(hex.slice(1), 16)
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 }
}

export function useTheme() {
  const { loadFont, buildFontStack } = useGoogleFonts()
  const colorMode = useColorMode()

  async function load() {
    try {
      const config = await $fetch<ThemeConfig>('/api/settings')
      // Backfill defaults for settings files written before these fields existed
      if (!config.typography) {
        config.typography = { sansFont: '', serifFont: '', monoFont: '', tracking: 0 }
      }
      if (config.theme === undefined) config.theme = ''
      if (config.primaryColor === undefined) config.primaryColor = ''
      themeConfig.value = config

      // A named preset dictates dark/light mode
      const meta = config.theme ? THEMES_BY_ID[config.theme] : undefined
      if (meta) colorMode.preference = meta.mode

      applyTheme(config)
    }
    catch {
      // Use defaults
    }
  }

  async function save() {
    await $fetch('/api/settings', { method: 'PUT', body: themeConfig.value })
    applyTheme(themeConfig.value)
  }

  /** Re-apply the current in-memory config (used when dark/light mode changes). */
  function reapply() {
    applyTheme(themeConfig.value)
  }

  function applyTheme(config: ThemeConfig) {
    const appConfig = useAppConfig()
    const meta = config.theme ? THEMES_BY_ID[config.theme] : undefined

    const uiColors = (appConfig as { ui?: { colors?: { primary: string, neutral: string } } }).ui?.colors
    if (uiColors) {
      uiColors.primary = config.primaryColor || meta?.uiPrimary || 'teal'
      uiColors.neutral = config.neutralColor || meta?.uiNeutral || 'zinc'
    }

    if (import.meta.client) {
      const root = document.documentElement

      // Named preset palette is driven by the data-theme attribute (see main.css)
      if (meta) root.setAttribute('data-theme', meta.id)
      else root.removeAttribute('data-theme')

      // Accent: a manual override wins; otherwise let CSS (preset or base) drive it
      const colorVal = config.primaryColor ? COLOR_VALUES[config.primaryColor] : undefined
      if (colorVal) {
        const { r, g, b } = hexToRgb(colorVal.base)
        const isDark = root.classList.contains('dark')

        root.style.setProperty('--accent', colorVal.base)
        root.style.setProperty('--accent-hover', colorVal.hover)
        root.style.setProperty('--accent-glow', `rgba(${r}, ${g}, ${b}, ${isDark ? 0.15 : 0.12})`)
        root.style.setProperty('--accent-muted', `rgba(${r}, ${g}, ${b}, 0.08)`)
        root.style.setProperty('--accent-gradient', `linear-gradient(135deg, ${colorVal.base} 0%, ${colorVal.hover} 100%)`)
      }
      else {
        root.style.removeProperty('--accent')
        root.style.removeProperty('--accent-hover')
        root.style.removeProperty('--accent-glow')
        root.style.removeProperty('--accent-muted')
        root.style.removeProperty('--accent-gradient')
      }
    }

    // Apply typography
    if (import.meta.client && config.typography) {
      const { sansFont, serifFont, monoFont, tracking } = config.typography

      // Load Google Fonts
      if (sansFont) loadFont(sansFont)
      if (serifFont) loadFont(serifFont)
      if (monoFont) loadFont(monoFont)

      // Update CSS custom properties
      const root = document.documentElement
      root.style.setProperty('--font-sans', buildFontStack(sansFont, 'sans-serif'))
      root.style.setProperty('--font-mono', buildFontStack(monoFont, 'monospace'))

      // For serif, set a custom property (not used by default but available)
      root.style.setProperty('--font-serif', buildFontStack(serifFont, 'serif'))

      // If a sans font is set, also update --font-display to use it
      if (sansFont) {
        root.style.setProperty('--font-display', `"${sansFont}", "Clash Display", system-ui, sans-serif`)
      }
      else {
        root.style.setProperty('--font-display', '"Clash Display", "Geist Sans", system-ui, sans-serif')
      }

      // Letter spacing / tracking
      root.style.setProperty('--tracking', `${tracking}em`)
      document.body.style.letterSpacing = `${tracking}em`
    }
  }

  /** Select a named palette preset. Clears any manual accent override and forces its mode. */
  function setTheme(id: string) {
    const meta = id ? THEMES_BY_ID[id] : undefined
    themeConfig.value.theme = meta ? id : ''
    themeConfig.value.primaryColor = '' // fall back to the preset's signature accent
    if (meta) {
      themeConfig.value.neutralColor = meta.uiNeutral
      colorMode.preference = meta.mode
    }
    applyTheme(themeConfig.value)
  }

  /** Clear the manual accent override, reverting to the preset's signature accent. */
  function resetAccent() {
    setPrimary('')
  }

  function setPrimary(color: string) {
    themeConfig.value.primaryColor = color
    applyTheme(themeConfig.value)
  }

  function setNeutral(color: string) {
    themeConfig.value.neutralColor = color
    applyTheme(themeConfig.value)
  }

  function setSansFont(font: string) {
    themeConfig.value.typography.sansFont = font
    applyTheme(themeConfig.value)
  }

  function setSerifFont(font: string) {
    themeConfig.value.typography.serifFont = font
    applyTheme(themeConfig.value)
  }

  function setMonoFont(font: string) {
    themeConfig.value.typography.monoFont = font
    applyTheme(themeConfig.value)
  }

  function setTracking(value: number) {
    themeConfig.value.typography.tracking = value
    applyTheme(themeConfig.value)
  }

  return {
    themeConfig,
    TAILWIND_COLORS,
    NEUTRAL_COLORS,
    load,
    save,
    reapply,
    setTheme,
    resetAccent,
    setPrimary,
    setNeutral,
    setSansFont,
    setSerifFont,
    setMonoFont,
    setTracking,
  }
}
