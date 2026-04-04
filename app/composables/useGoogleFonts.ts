import type { FontOption } from '~/types'

// Curated list of popular Google Fonts, grouped by category
const GOOGLE_FONTS: FontOption[] = [
  // Sans-serif
  { name: 'Inter', category: 'sans-serif', variable: true },
  { name: 'Roboto', category: 'sans-serif' },
  { name: 'Open Sans', category: 'sans-serif', variable: true },
  { name: 'Poppins', category: 'sans-serif' },
  { name: 'Montserrat', category: 'sans-serif', variable: true },
  { name: 'Lato', category: 'sans-serif' },
  { name: 'Nunito', category: 'sans-serif', variable: true },
  { name: 'Raleway', category: 'sans-serif', variable: true },
  { name: 'Ubuntu', category: 'sans-serif' },
  { name: 'Work Sans', category: 'sans-serif', variable: true },
  { name: 'DM Sans', category: 'sans-serif', variable: true },
  { name: 'Plus Jakarta Sans', category: 'sans-serif', variable: true },
  { name: 'Manrope', category: 'sans-serif', variable: true },
  { name: 'Outfit', category: 'sans-serif', variable: true },
  { name: 'Space Grotesk', category: 'sans-serif', variable: true },
  { name: 'Sora', category: 'sans-serif', variable: true },
  { name: 'Figtree', category: 'sans-serif', variable: true },
  { name: 'Geist', category: 'sans-serif', variable: true },
  { name: 'Onest', category: 'sans-serif', variable: true },
  { name: 'Albert Sans', category: 'sans-serif', variable: true },

  // Serif
  { name: 'Merriweather', category: 'serif' },
  { name: 'Playfair Display', category: 'serif', variable: true },
  { name: 'Lora', category: 'serif', variable: true },
  { name: 'PT Serif', category: 'serif' },
  { name: 'Noto Serif', category: 'serif', variable: true },
  { name: 'Source Serif 4', category: 'serif', variable: true },
  { name: 'IBM Plex Serif', category: 'serif' },
  { name: 'Crimson Text', category: 'serif' },
  { name: 'Bitter', category: 'serif', variable: true },
  { name: 'Libre Baskerville', category: 'serif' },
  { name: 'EB Garamond', category: 'serif', variable: true },
  { name: 'Cormorant Garamond', category: 'serif' },

  // Monospace
  { name: 'JetBrains Mono', category: 'monospace', variable: true },
  { name: 'Fira Code', category: 'monospace', variable: true },
  { name: 'Source Code Pro', category: 'monospace', variable: true },
  { name: 'IBM Plex Mono', category: 'monospace' },
  { name: 'Roboto Mono', category: 'monospace', variable: true },
  { name: 'Space Mono', category: 'monospace' },
  { name: 'Ubuntu Mono', category: 'monospace' },
  { name: 'Inconsolata', category: 'monospace', variable: true },
  { name: 'Geist Mono', category: 'monospace', variable: true },
  { name: 'DM Mono', category: 'monospace' },
]

const POPULAR_SANS = ['Inter', 'Roboto', 'Open Sans', 'Poppins', 'Montserrat', 'DM Sans']
const POPULAR_SERIF = ['Merriweather', 'Playfair Display', 'Lora', 'PT Serif', 'Noto Serif']
const POPULAR_MONO = ['JetBrains Mono', 'Fira Code', 'Source Code Pro', 'IBM Plex Mono', 'Roboto Mono']

// Track loaded font stylesheets to avoid duplicates
const loadedFonts = new Set<string>()

export function useGoogleFonts() {
  function getFontsByCategory(category: FontOption['category']) {
    return GOOGLE_FONTS.filter(f => f.category === category)
  }

  function getPopularFonts(category: FontOption['category']): string[] {
    if (category === 'sans-serif') return POPULAR_SANS
    if (category === 'serif') return POPULAR_SERIF
    return POPULAR_MONO
  }

  function loadFont(fontName: string) {
    if (!fontName || loadedFonts.has(fontName) || !import.meta.client) return

    const family = fontName.replace(/ /g, '+')
    const link = document.createElement('link')
    link.rel = 'stylesheet'
    link.href = `https://fonts.googleapis.com/css2?family=${family}:wght@300;400;500;600;700&display=swap`
    document.head.appendChild(link)
    loadedFonts.add(fontName)
  }

  function buildFontStack(fontName: string, category: FontOption['category']): string {
    if (!fontName) {
      if (category === 'sans-serif') return '"Geist Sans", "Geist", system-ui, sans-serif'
      if (category === 'serif') return 'Georgia, "Times New Roman", serif'
      return '"Geist Mono", "SF Mono", ui-monospace, monospace'
    }
    const fallback = category === 'monospace'
      ? 'ui-monospace, monospace'
      : category === 'serif'
        ? 'Georgia, serif'
        : 'system-ui, sans-serif'
    return `"${fontName}", ${fallback}`
  }

  return {
    GOOGLE_FONTS,
    getFontsByCategory,
    getPopularFonts,
    loadFont,
    buildFontStack,
  }
}
