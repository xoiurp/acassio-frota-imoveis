import type { ImageAsset, PublishableStatus, SeoFields, TimestampLike } from './common'

export type PropertyPurpose = 'sale' | 'rent' | 'seasonal'

export type CrmProperty = {
  id: string
  slug: string
  code: string
  title: string
  subtitle?: string
  description: string
  shortDescription?: string
  status: PublishableStatus
  purpose: PropertyPurpose
  categoryId: string
  regionId: string
  city: string
  neighborhood: string
  addressPublic: string
  addressPrivate?: string
  lat?: number
  lng?: number
  ownerId?: string
  price: number
  priceVisible: boolean
  condominiumPrice?: number
  iptu?: number
  bedrooms: number
  suites?: number
  bathrooms: number
  parkingSpaces?: number
  areaPrivate: number
  areaTotal?: number
  amenities: string[]
  images: ImageAsset[]
  featured: boolean
  showcaseIds: string[]
  seo?: SeoFields
  whatsappMessage?: string
  createdAt: TimestampLike
  updatedAt: TimestampLike
  publishedAt?: TimestampLike
  createdBy?: string
  updatedBy?: string
}

export type PublicProperty = {
  id: string
  slug: string
  code: string
  title: string
  description: string
  shortDescription?: string
  status: 'published'
  purpose: PropertyPurpose
  categoryId: string
  categoryName: string
  regionId: string
  regionName: string
  city: string
  neighborhood: string
  publicLocation: string
  lat?: number
  lng?: number
  price: number
  priceVisible: boolean
  bedrooms: number
  suites?: number
  bathrooms: number
  parkingSpaces?: number
  areaPrivate: number
  areaTotal?: number
  amenities: string[]
  images: string[]
  imageAssets: ImageAsset[]
  featured: boolean
  showcaseIds: string[]
  seo?: SeoFields
  whatsappMessage: string
  createdAt: TimestampLike
}

export type Property = PublicProperty

export type PublicPropertyFilters = {
  categoryId?: string | null
  regionId?: string | null
  minBedrooms?: number | null
  orderBy?: 'recent' | 'price_asc' | 'price_desc' | 'area_desc' | null
}

/**
 * Payload de criação de imóvel no futuro CRM.
 *
 * Mantém apenas os campos editáveis pelo corretor — id, slug, timestamps,
 * autoria e imagens (upload) são responsabilidade da camada de persistência
 * (Firestore/Storage), que ainda não existe. Por isso ficam fora do input.
 */
export type CreatePropertyInput = {
  title: string
  subtitle?: string
  code: string
  description: string
  shortDescription?: string
  status: PublishableStatus
  purpose: PropertyPurpose
  categoryId: string
  regionId: string
  city: string
  neighborhood: string
  addressPublic: string
  addressPrivate?: string
  lat?: number
  lng?: number
  price: number
  priceVisible: boolean
  condominiumPrice?: number
  iptu?: number
  bedrooms: number
  suites?: number
  bathrooms: number
  parkingSpaces?: number
  areaPrivate: number
  areaTotal?: number
  amenities: string[]
  featured: boolean
  whatsappMessage?: string
}

/**
 * Payload de atualização de imóvel. Reaproveita o de criação porque, no CRM,
 * editar é substituir o conjunto de campos do formulário; o id chega à parte.
 */
export type UpdatePropertyInput = CreatePropertyInput
