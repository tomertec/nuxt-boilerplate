import type { ThemeConfig } from '~/types'

const themeConfig = ref<ThemeConfig>({
  primaryColor: 'teal',
  neutralColor: 'zinc',
})

const TAILWIND_COLORS = [
  'red', 'orange', 'amber', 'yellow', 'lime', 'green', 'emerald', 'teal',
  'cyan', 'sky', 'blue', 'indigo', 'violet', 'purple', 'fuchsia', 'pink', 'rose',
]

const NEUTRAL_COLORS = ['slate', 'gray', 'zinc', 'neutral', 'stone']

export function useTheme() {
  async function load() {
    try {
      const config = await $fetch<ThemeConfig>('/api/settings')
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
  }

  function setPrimary(color: string) {
    themeConfig.value.primaryColor = color
    applyTheme(themeConfig.value)
  }

  function setNeutral(color: string) {
    themeConfig.value.neutralColor = color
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
  }
}
