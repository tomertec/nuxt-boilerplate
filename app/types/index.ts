export interface Item {
  id: string
  title: string
  description: string
  status: 'active' | 'archived'
  createdAt: string
}

export interface ThemeConfig {
  primaryColor: string
  neutralColor: string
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
