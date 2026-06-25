import type { EntityStatus, ImageAsset, SeoFields, TimestampLike } from './common'

export type DevelopmentStatus = EntityStatus | 'launched' | 'delivered'

export type Development = {
  id: string
  slug: string
  code: string
  title: string
  developerName?: string
  description: string
  status: DevelopmentStatus
  regionId: string
  city: string
  neighborhood: string
  deliveryDate?: string
  priceFrom?: number
  areaFrom?: number
  areaTo?: number
  bedroomsFrom?: number
  bedroomsTo?: number
  unitsAvailable?: number
  images: ImageAsset[]
  floorPlans: ImageAsset[]
  amenities: string[]
  relatedPropertyIds: string[]
  showcaseIds: string[]
  seo?: SeoFields
  createdAt: TimestampLike
  updatedAt: TimestampLike
}
