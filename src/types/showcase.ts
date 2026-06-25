import type { EntityStatus, TimestampLike } from './common'

export type ShowcasePlacement = 'home' | 'search' | 'region' | 'custom'
export type ShowcaseMode = 'manual' | 'dynamic'
export type ShowcaseItemType = 'property' | 'development' | 'product' | 'mixed'

export type Showcase = {
  id: string
  slug: string
  title: string
  description?: string
  type: ShowcaseMode
  status: EntityStatus
  placement: ShowcasePlacement
  itemType: ShowcaseItemType
  itemIds: string[]
  filters?: Record<string, string | number | boolean | string[]>
  order: number
  createdAt: TimestampLike
  updatedAt: TimestampLike
}

/**
 * Payload de criação/edição de vitrine. Para vitrines manuais, itemIds vem do
 * formulário; filtros dinâmicos ficam para um editor dedicado no Plano 4.
 */
export type CreateShowcaseInput = {
  title: string
  description?: string
  type: ShowcaseMode
  status: EntityStatus
  placement: ShowcasePlacement
  itemType: ShowcaseItemType
  itemIds: string[]
  order: number
}

export type UpdateShowcaseInput = CreateShowcaseInput
