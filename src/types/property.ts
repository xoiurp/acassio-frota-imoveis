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
}

export type Property = PublicProperty

export type PublicPropertyFilters = {
  categoryId?: string | null
  regionId?: string | null
  minBedrooms?: number | null
  orderBy?: 'recent' | 'price_asc' | 'price_desc' | 'area_desc' | null
}
