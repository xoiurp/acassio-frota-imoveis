import { draftId, slugify } from './mock-persist'
import type { CreateDevelopmentInput, Development } from '../../types/development'

/**
 * Monta o Development que SERIA gravado a partir do payload do formulário.
 * Imagens, plantas e relações são preservadas do registro existente (edição)
 * ou ficam vazias (criação). No admin real o id vem do Firestore.
 */
export function buildDevelopmentFromInput(
  input: CreateDevelopmentInput,
  options: { id?: string; existing?: Development } = {},
): Development {
  const now = new Date().toISOString()
  const existing = options.existing
  const id = options.id ?? existing?.id ?? draftId('development')

  return {
    id,
    slug: existing?.slug ?? (slugify(input.title) || id),
    code: input.code,
    title: input.title,
    developerName: input.developerName,
    description: input.description,
    status: input.status,
    regionId: input.regionId,
    city: input.city,
    neighborhood: input.neighborhood,
    lat: input.lat,
    lng: input.lng,
    deliveryDate: input.deliveryDate,
    priceFrom: input.priceFrom,
    areaFrom: input.areaFrom,
    areaTo: input.areaTo,
    bedroomsFrom: input.bedroomsFrom,
    bedroomsTo: input.bedroomsTo,
    unitsAvailable: input.unitsAvailable,
    images: existing?.images ?? [],
    floorPlans: existing?.floorPlans ?? [],
    amenities: input.amenities,
    relatedPropertyIds: existing?.relatedPropertyIds ?? [],
    showcaseIds: existing?.showcaseIds ?? [],
    seo: existing?.seo,
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
    // preserva a landing de PDF: o form legado usa setDoc (substitui o doc
    // inteiro); sem isso, editar os dados apaga pageData/publishedData/etc.
    pageData: existing?.pageData,
    publishedData: existing?.publishedData,
    galleryAssets: existing?.galleryAssets,
    landingStatus: existing?.landingStatus,
    landingStep: existing?.landingStep,
    landingError: existing?.landingError,
    pdfKey: existing?.pdfKey,
  }
}
