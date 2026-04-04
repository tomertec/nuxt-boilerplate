import type { ThemeConfig } from '~/types'

const themeConfig = ref<ThemeConfig>({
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

export function useTheme() {
  const { loadFont, buildFontStack } = useGoogleFonts()

  async function load() {
    try {
      const config = await $fetch<ThemeConfig>('/api/settings')
      // Ensure typography defaults exist for older settings files
      if (!config.typography) {
        config.typography = { sansFont: '', serifFont: '', monoFont: '', tracking: 0 }
      }
      themeConfig.value = config
      applyTheme(config)
    } catch {
      // Use defaults
    }
  }

  async function save() {
    await $fetch('/api/settings', { method: 'PUT', body: themeConfig.value })
    applyTheme(themeConfig.value)
  }

  function applyTheme(config: ThemeConfig) {
    const appConfig = useAppConfig()
    if (appConfig.ui?.colors) {
      appConfig.ui.colors.primary = config.primaryColor
      appConfig.ui.colors.neutral = config.neutralColor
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
      } else {
        root.style.setProperty('--font-display', '"Clash Display", "Geist Sans", system-ui, sans-serif')
      }

      // Letter spacing / tracking
      root.style.setProperty('--tracking', `${tracking}em`)
      document.body.style.letterSpacing = `${tracking}em`
    }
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
    setPrimary,
    setNeutral,
    setSansFont,
    setSerifFont,
    setMonoFont,
    setTracking,
  }
}
