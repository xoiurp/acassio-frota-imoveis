import type { EntityStatus, ImageAsset, SeoFields } from './common'

export type ProductType = 'investment' | 'curation' | 'off-market' | 'seller-service' | 'developer-service' | 'other'

export type Product = {
  id: string
  slug: string
  title: string
  description: string
  type: ProductType
  status: EntityStatus
  image?: ImageAsset
  ctaLabel?: string
  ctaUrl?: string
  order: number
  seo?: SeoFields
}

/** Payload de criação/edição de produto (oferta editorial/comercial). */
export type CreateProductInput = {
  title: string
  description: string
  type: ProductType
  status: EntityStatus
  ctaLabel?: string
  ctaUrl?: string
  order: number
}

export type UpdateProductInput = CreateProductInput
