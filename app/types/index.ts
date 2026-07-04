export interface Item {
  id: string
  title: string
  description: string
  status: 'active' | 'archived'
  createdAt: string
}

export interface FontOption {
  name: string
  category: 'sans-serif' | 'serif' | 'monospace'
  variable?: boolean
}

export interface TypographyConfig {
  sansFont: string
  serifFont: string
  monoFont: string
  tracking: number
}

export interface ThemeConfig {
  /** Named palette preset id (e.g. 'mocha'). Empty string = no preset (default look). */
  theme: string
  /** Accent override (Tailwind color name). Empty string = use the preset's signature accent. */
  primaryColor: string
  neutralColor: string
  typography: TypographyConfig
}

export type ThemeMode = 'dark' | 'light'

export interface ThemeMeta {
  id: string
  name: string
  group: 'Dark' | 'Light'
  mode: ThemeMode
  /** Representative color shown as the dot in pickers. */
  swatch: string
  /** Nearest Tailwind color name for Nuxt UI's primary. */
  uiPrimary: string
  /** Nearest Tailwind neutral name for Nuxt UI's neutral. */
  uiNeutral: string
  /** Featured marker (shows a star). */
  featured?: boolean
}

export interface GraphNode {
  id: string
  label: string
  description?: string
  type: string
  x?: number
  y?: number
}

export interface GraphEdge {
  id: string
  source: string
  target: string
  label?: string
}

export interface Notification {
  id: string
  title: string
  description?: string
  type: 'info' | 'success' | 'warning' | 'error'
  read: boolean
  createdAt: string
}

export interface ActivityEvent {
  id: string
  action: 'item.created' | 'item.updated' | 'item.deleted' | 'user.login' | 'user.register'
  subject: string
  detail?: string
  userId?: string
  userName?: string
  createdAt: string
}

export type UserRole = 'admin' | 'editor' | 'viewer'
