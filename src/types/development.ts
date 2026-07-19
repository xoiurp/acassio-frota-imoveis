import type { EntityStatus, ImageAsset, SeoFields, TimestampLike } from './common'
import type { PuckData } from '@/lib/lancamento/types'

export type DevelopmentStatus = EntityStatus | 'launched' | 'delivered'

/** Landing page-builder (lançamento criado a partir de PDF). Opcional: só os
 *  developments vindos do fluxo de PDF têm esses campos. */
export type LandingFields = {
  pageData?: PuckData
  publishedData?: PuckData
  galleryAssets?: { url: string; page: number }[]
  landingStatus?: 'processing' | 'ready' | 'failed'
  landingStep?: string
  landingError?: string
  pdfKey?: string
}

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
  lat?: number
  lng?: number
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
} & LandingFields

/**
 * Payload de criação/edição de lançamento. Imagens, plantas e relações ficam
 * para a camada de persistência (Plano 4); aqui só os campos do formulário.
 */
export type CreateDevelopmentInput = {
  title: string
  code: string
  developerName?: string
  description: string
  status: DevelopmentStatus
  regionId: string
  city: string
  neighborhood: string
  lat?: number
  lng?: number
  deliveryDate?: string
  priceFrom?: number
  areaFrom?: number
  areaTo?: number
  bedroomsFrom?: number
  bedroomsTo?: number
  unitsAvailable?: number
  amenities: string[]
}

export type UpdateDevelopmentInput = CreateDevelopmentInput
