import { PROPERTIES_SEED } from '../data/mock/properties.seed'
import { getPropertyCategoryBySlug } from './categories.repository'
import { getRegionBySlug } from './regions.repository'
import type {
  CreatePropertyInput,
  CrmProperty,
  PublicProperty,
  PublicPropertyFilters,
  UpdatePropertyInput,
} from '../../types/property'

function toPublicProperty(property: CrmProperty): PublicProperty | null {
  if (property.status !== 'published') return null

  const region = getRegionBySlug(property.regionId)
  const category = getPropertyCategoryBySlug(property.categoryId)

  if (!region || !category) return null

  return {
    id: property.id,
    slug: property.slug,
    code: property.code,
    title: property.title,
    description: property.description,
    shortDescription: property.shortDescription,
    status: 'published',
    purpose: property.purpose,
    categoryId: property.categoryId,
    categoryName: category.name,
    regionId: property.regionId,
    regionName: region.name,
    city: property.city,
    neighborhood: property.neighborhood,
    publicLocation: property.addressPublic,
    price: property.price,
    priceVisible: property.priceVisible,
    bedrooms: property.bedrooms,
    suites: property.suites,
    bathrooms: property.bathrooms,
    parkingSpaces: property.parkingSpaces,
    areaPrivate: property.areaPrivate,
    areaTotal: property.areaTotal,
    amenities: property.amenities,
    images: property.images.sort((a, b) => a.order - b.order).map((image) => image.url),
    imageAssets: property.images.sort((a, b) => a.order - b.order),
    featured: property.featured,
    showcaseIds: property.showcaseIds,
    seo: property.seo,
    whatsappMessage:
      property.whatsappMessage ??
      `Olá! Tenho interesse no imóvel ${property.title} (código ${property.code}). Podemos conversar?`,
  }
}

function publicProperties(): PublicProperty[] {
  return PROPERTIES_SEED.map(toPublicProperty).filter((property): property is PublicProperty => Boolean(property))
}

export function listPublicProperties(filters: PublicPropertyFilters = {}): PublicProperty[] {
  let properties = publicProperties()

  if (filters.categoryId) {
    properties = properties.filter((property) => property.categoryId === filters.categoryId)
  }

  if (filters.regionId) {
    properties = properties.filter((property) => property.regionId === filters.regionId)
  }

  if (filters.minBedrooms !== null && filters.minBedrooms !== undefined) {
    properties = properties.filter((property) => property.bedrooms >= Number(filters.minBedrooms))
  }

  switch (filters.orderBy) {
    case 'price_asc':
      return [...properties].sort((a, b) => a.price - b.price)
    case 'price_desc':
      return [...properties].sort((a, b) => b.price - a.price)
    case 'area_desc':
      return [...properties].sort((a, b) => b.areaPrivate - a.areaPrivate)
    default:
      return properties
  }
}

export function getPublicPropertyBySlug(slug: string): PublicProperty | undefined {
  return publicProperties().find((property) => property.slug === slug)
}

export function listFeaturedProperties(): PublicProperty[] {
  return publicProperties().filter((property) => property.featured)
}

export function listPropertiesByRegion(
  regionId: string,
  options: { excludeId?: string; limit?: number } = {},
): PublicProperty[] {
  let properties = listPublicProperties({ regionId })

  if (options.excludeId) {
    properties = properties.filter((property) => property.id !== options.excludeId)
  }

  if (options.limit) {
    properties = properties.slice(0, options.limit)
  }

  return properties
}

export function listPropertyStaticParams() {
  return publicProperties().map((property) => ({ slug: property.slug }))
}

/** Lista todos os imóveis do CRM (qualquer status), para o painel admin. */
export function listCrmProperties(): CrmProperty[] {
  return [...PROPERTIES_SEED]
}

/** Busca um imóvel do CRM pelo id, para a tela de edição. */
export function getCrmPropertyById(id: string): CrmProperty | undefined {
  return PROPERTIES_SEED.find((property) => property.id === id)
}

function slugifyTitle(title: string): string {
  return title
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

/**
 * Monta o objeto CrmProperty que SERIA persistido a partir do payload do
 * formulário. NÃO grava em lugar nenhum — Firestore/Storage entram no Plano 4.
 * Retornar o objeto montado permite testar o mapeamento e mostrar um preview.
 */
export function buildCrmPropertyFromInput(
  input: CreatePropertyInput,
  options: { id?: string; existing?: CrmProperty } = {},
): CrmProperty {
  const now = new Date().toISOString()
  const existing = options.existing
  const id = options.id ?? existing?.id ?? `draft-${Date.now()}`

  return {
    id,
    slug: existing?.slug ?? (slugifyTitle(input.title) || id),
    code: input.code,
    title: input.title,
    subtitle: input.subtitle,
    description: input.description,
    shortDescription: input.shortDescription,
    status: input.status,
    purpose: input.purpose,
    categoryId: input.categoryId,
    regionId: input.regionId,
    city: input.city,
    neighborhood: input.neighborhood,
    addressPublic: input.addressPublic,
    addressPrivate: input.addressPrivate,
    ownerId: existing?.ownerId,
    price: input.price,
    priceVisible: input.priceVisible,
    condominiumPrice: input.condominiumPrice,
    iptu: input.iptu,
    bedrooms: input.bedrooms,
    suites: input.suites,
    bathrooms: input.bathrooms,
    parkingSpaces: input.parkingSpaces,
    areaPrivate: input.areaPrivate,
    areaTotal: input.areaTotal,
    amenities: input.amenities,
    images: existing?.images ?? [],
    featured: input.featured,
    showcaseIds: existing?.showcaseIds ?? [],
    seo: existing?.seo,
    whatsappMessage: input.whatsappMessage,
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
    publishedAt:
      input.status === 'published' ? existing?.publishedAt ?? now : existing?.publishedAt,
    createdBy: existing?.createdBy,
    updatedBy: existing?.updatedBy,
  }
}

export type MockPersistResult = {
  persisted: false
  reason: 'firebase-not-connected'
  property: CrmProperty
}

/**
 * "Cria" um imóvel — mockado. Valida o mapeamento e devolve o objeto que será
 * gravado quando o Firebase existir, com persisted:false explícito.
 */
export function createPropertyMock(input: CreatePropertyInput): MockPersistResult {
  return {
    persisted: false,
    reason: 'firebase-not-connected',
    property: buildCrmPropertyFromInput(input),
  }
}

/**
 * "Atualiza" um imóvel — mockado. Preserva campos não-editáveis do registro
 * existente (slug, imagens, autoria) e devolve o resultado sem persistir.
 */
export function updatePropertyMock(id: string, input: UpdatePropertyInput): MockPersistResult {
  const existing = getCrmPropertyById(id)
  return {
    persisted: false,
    reason: 'firebase-not-connected',
    property: buildCrmPropertyFromInput(input, { id, existing }),
  }
}

export { toPublicProperty }
