export type EntityStatus = 'draft' | 'published' | 'hidden' | 'archived'

export type PublishableStatus = EntityStatus | 'sold' | 'reserved'

export type TimestampLike = string

export type ImageAsset = {
  id: string
  url: string
  path?: string
  alt: string
  order: number
  isCover?: boolean
}

export type SeoFields = {
  title?: string
  description?: string
  ogImage?: string
}

export type MoneyAmount = {
  value: number
  currency: 'BRL'
  visible: boolean
}

export type OrderedEntity = {
  id: string
  slug: string
  name: string
  order: number
  active: boolean
}
